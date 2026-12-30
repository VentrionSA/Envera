// The working parts of Trade Control: name matching, the 50 percent rule, dark-gap reach and the findings
// they lead to. Pure functions over lib/control/data.ts; nothing leaves the browser.
import { DEALS, GEO_TIERS, PARTIES, PORTS, STAKES, VESSELS, WATCHLIST, WINDOW_HOURS, WINDOW_START, type Deal, type Port, type Vessel } from "./data";

export type Status = "Clear" | "Review" | "Locked";
export type FindingKind = "name" | "ownership" | "darkgap" | "geography";
export type Decision = { outcome: "released" | "upheld"; reason: string; note: string; at: string };
export type Finding = {
  id: string;
  kind: FindingKind;
  effect: "Review" | "Locked";
  subject: { type: "party" | "vessel" | "deal"; id: string };
  title: string;
  why: string;
  dealIds: string[];
};
export type LogEntry = { at: string; action: string; subject: string; detail: string };

export const party = new Map(PARTIES.map((p) => [p.id, p]));
export const port = new Map(PORTS.map((p) => [p.id, p]));
export const vessel = new Map(VESSELS.map((v) => [v.id, v]));
export const deal = new Map(DEALS.map((d) => [d.id, d]));
export const KIND_LABEL: Record<FindingKind, string> = { name: "Name match", ownership: "Ownership", darkgap: "AIS gap", geography: "Jurisdiction" };

// ---- Name matching --------------------------------------------------------------------------------

// Dropped outright: legal forms say how a company is registered, not who it is.
const LEGAL = new Set("ltd limited llc llp inc corp corporation co company sa as ag plc pte fze fzco dmcc gmbh group grp holding holdings bv nv".split(" "));
// Kept but discounted: words half the trade has in its name.
const GENERIC = new Set("trading trade shipping shipbrokers marine maritime freight forwarding logistics international resources resource supply export partners minerals capital agro inputs handel chemical tankers petro".split(" "));

export function tokens(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ph/g, "f")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter((t) => t && !LEGAL.has(t));
}

function jaroWinkler(a: string, b: string) {
  if (a === b) return 1;
  const reach = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const usedB = new Array<boolean>(b.length).fill(false);
  const hitsA: string[] = [];
  for (let i = 0; i < a.length; i++) {
    for (let j = Math.max(0, i - reach); j < Math.min(b.length, i + reach + 1); j++) {
      if (!usedB[j] && a[i] === b[j]) {
        usedB[j] = true;
        hitsA.push(a[i]);
        break;
      }
    }
  }
  if (!hitsA.length) return 0;
  const hitsB = [...b].filter((_, j) => usedB[j]);
  const swaps = hitsA.filter((c, i) => c !== hitsB[i]).length / 2;
  const m = hitsA.length;
  const jaro = (m / a.length + m / b.length + (m - swaps) / m) / 3;
  let prefix = 0;
  while (prefix < 4 && a[prefix] && a[prefix] === b[prefix]) prefix++;
  return jaro + prefix * 0.1 * (1 - jaro);
}

export type Pair = { a: string; b: string | null; score: number; generic: boolean };
export type Match = { entry: (typeof WATCHLIST)[number]; score: number; pairs: Pair[] };

const weight = (t: string) => (GENERIC.has(t) ? 0.2 : 1) * Math.min(8, t.length);

/** Every word on each side looks for its closest partner on the other, longer and rarer words counting for more. */
export function compare(name: string, entry: (typeof WATCHLIST)[number]): Match {
  const a = tokens(name);
  const b = tokens(entry.name);
  const best = (t: string, others: string[]) => {
    let top = { b: null as string | null, score: 0 };
    for (const o of others) {
      const s = jaroWinkler(t, o);
      if (s > top.score) top = { b: o, score: s };
    }
    // Below this two words are simply different words, and partial credit would only add noise.
    return top.score < 0.75 ? { b: null, score: 0 } : top;
  };
  const pairs = a.map((t) => ({ a: t, ...best(t, b), generic: GENERIC.has(t) }));
  let sum = 0;
  let total = 0;
  for (const p of pairs) {
    sum += p.score * weight(p.a);
    total += weight(p.a);
  }
  for (const t of b) {
    sum += best(t, a).score * weight(t);
    total += weight(t);
  }
  return { entry, pairs, score: total ? Math.round((sum / total) * 100) : 0 };
}

export const screen = (name: string) => WATCHLIST.map((w) => compare(name, w)).sort((x, y) => y.score - x.score);

/** The best watchlist match for each party. Independent of the threshold, so worked out once. */
export const BEST = new Map(PARTIES.map((p) => [p.id, screen(p.name)[0]]));

// ---- Jurisdictions --------------------------------------------------------------------------------

export function tiersOf(country: string) {
  return GEO_TIERS.flatMap((t, i) => t.groups.filter((g) => g.names.includes(country)).map((g) => ({ tier: i + 1, group: g.label, def: t })));
}
export const strictest = (country: string): number => tiersOf(country)[0]?.tier ?? 0;

// ---- Distance and time ----------------------------------------------------------------------------

export const SERVICE_SPEED = 12.5;
export const TOP_SPEED = 14.5;
const RAD = Math.PI / 180;

export function nm([lon1, lat1]: [number, number], [lon2, lat2]: [number, number]) {
  const h = Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 2 * 3440.065 * Math.asin(Math.sqrt(h));
}

/** Where the ship is at an hour of the window, and whether anybody could see it. */
export function position(v: Vessel, hour: number) {
  const t = Math.max(0, hour - v.departs);
  const g = v.gap;
  // The idle hours are spread evenly across the gap.
  const lost = g ? (Math.max(0, Math.min(t, g.to) - g.from) / (g.to - g.from)) * g.idle : 0;
  let left = (t - lost) * SERVICE_SPEED;
  const dark = !!g && t > g.from && t < g.to;
  for (let i = 1; i < v.path.length; i++) {
    const leg = nm(v.path[i - 1], v.path[i]);
    if (left <= leg) {
      const f = left / leg;
      const at: [number, number] = [v.path[i - 1][0] + (v.path[i][0] - v.path[i - 1][0]) * f, v.path[i - 1][1] + (v.path[i][1] - v.path[i - 1][1]) * f];
      return { at, dark, state: t === 0 ? "Loading" : "Under way" };
    }
    left -= leg;
  }
  return { at: v.path[v.path.length - 1], dark: false, state: "Arrived" };
}

export type Gap = { hours: number; start: number; end: number; a: [number, number]; b: [number, number]; straight: number; reach: number; ports: { port: Port; detour: number; tier: number }[] };

/**
 * What a silent ship could have done: any point where last-report to point to next-report is no longer than
 * the distance it could steam in the time. Straight lines over land included, so it errs towards more ports.
 */
export function gapOf(v: Vessel): Gap | null {
  if (!v.gap) return null;
  const start = v.departs + v.gap.from;
  const end = v.departs + v.gap.to;
  const a = position(v, start).at;
  const b = position(v, end).at;
  const hours = end - start;
  const reach = hours * TOP_SPEED;
  const ports = PORTS.map((p) => ({ port: p, detour: nm(a, p.at) + nm(p.at, b), tier: strictest(p.country) }))
    .filter((p) => p.detour <= reach)
    .sort((x, y) => (x.tier || 9) - (y.tier || 9) || x.detour - y.detour);
  return { hours, start, end, a, b, straight: nm(a, b), reach, ports };
}
export const GAPS = new Map(VESSELS.map((v) => [v.id, gapOf(v)]));

/** The outline of that reach, found by walking out from the midpoint until the detour is too long. */
export function reachOutline(g: Gap) {
  const mid: [number, number] = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2];
  return Array.from({ length: 72 }, (_, i) => {
    const th = (i / 72) * 2 * Math.PI;
    let lo = 0;
    let hi = 40;
    for (let k = 0; k < 18; k++) {
      const r = (lo + hi) / 2;
      const p: [number, number] = [mid[0] + r * Math.cos(th), mid[1] + r * Math.sin(th)];
      if (Math.abs(p[1]) < 85 && nm(g.a, p) + nm(p, g.b) <= g.reach) lo = r;
      else hi = r;
    }
    return [mid[0] + lo * Math.cos(th), mid[1] + lo * Math.sin(th)] as [number, number];
  });
}

export const hourLabel = (h: number) =>
  new Date(WINDOW_START + h * 3600000).toLocaleString("en-GB", { timeZone: "UTC", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
export const LAST_HOUR = WINDOW_HOURS;
export const coord = ([lon, lat]: [number, number]) => `${Math.abs(lat).toFixed(2)}°${lat < 0 ? "S" : "N"} ${Math.abs(lon).toFixed(2)}°${lon < 0 ? "W" : "E"}`;

// ---- Findings -------------------------------------------------------------------------------------

export type Settings = { threshold: number; stakes: Record<string, number>; decisions: Record<string, Decision> };

export const dealsOfParty = (id: string) => DEALS.filter((d) => [d.sellerId, d.buyerId, d.brokerId, d.forwarderId].includes(id) || vessel.get(d.vesselId)!.ownerId === id);

export function evaluate({ threshold, stakes, decisions }: Settings) {
  const pct = (id: string, base: number) => stakes[id] ?? base;
  const findings: Finding[] = [];
  const released = (id: string) => decisions[id]?.outcome === "released";

  // Names first: whoever matches the list is treated as listed until somebody releases the match.
  const listed = new Set<string>();
  for (const p of PARTIES) {
    const m = BEST.get(p.id)!;
    if (m.score < threshold) continue;
    const id = `name:${p.id}`;
    if (!released(id)) listed.add(p.id);
    findings.push({ id, kind: "name", effect: "Locked", subject: { type: "party", id: p.id }, title: p.name, why: `${m.score}% match to watchlist entry “${m.entry.name}”`, dealIds: dealsOfParty(p.id).map((d) => d.id) });
  }

  // The 50 percent rule, repeated until nothing changes: a blocked owner's whole stake counts,
  // and an owner that is not itself blocked contributes nothing.
  const blocked = new Set(listed);
  const share = new Map<string, number>();
  for (let changed = true; changed; ) {
    changed = false;
    for (const p of PARTIES) {
      const s = STAKES.filter((k) => k.owned === p.id && blocked.has(k.owner)).reduce((n, k) => n + pct(k.id, k.pct), 0);
      share.set(p.id, s);
      if (s >= 50 && !blocked.has(p.id) && !released(`own:${p.id}`)) {
        blocked.add(p.id);
        changed = true;
      }
    }
  }
  for (const p of PARTIES) {
    if ((share.get(p.id) ?? 0) < 50) continue;
    findings.push({ id: `own:${p.id}`, kind: "ownership", effect: "Locked", subject: { type: "party", id: p.id }, title: p.name, why: `Blocked owners hold ${share.get(p.id)}%; the line is 50%`, dealIds: dealsOfParty(p.id).map((d) => d.id) });
  }

  for (const v of VESSELS) {
    const g = GAPS.get(v.id);
    if (!g || g.hours < 12) continue;
    const tier1 = g.ports.filter((x) => x.tier === 1);
    findings.push({
      id: `gap:${v.id}`, kind: "darkgap", effect: "Review", subject: { type: "vessel", id: v.id }, title: v.name,
      why: `${g.hours} h without AIS${tier1.length ? `; ${tier1.map((x) => x.port.name).join(", ")} within reach` : ""}`,
      dealIds: DEALS.filter((d) => d.vesselId === v.id).map((d) => d.id),
    });
  }

  for (const d of DEALS) {
    const places = new Set([party.get(d.sellerId)!.country, party.get(d.buyerId)!.country, port.get(d.load)!.country, port.get(d.discharge)!.country]);
    const hits = [...places].filter((c) => strictest(c) === 1 || strictest(c) === 2);
    if (!hits.length) continue;
    const top = Math.min(...hits.map(strictest));
    findings.push({ id: `geo:${d.id}`, kind: "geography", effect: top === 1 ? "Locked" : "Review", subject: { type: "deal", id: d.id }, title: d.id, why: `${hits.join(", ")}: Tier ${top}`, dealIds: [d.id] });
  }

  // An upheld finding locks its deals even if it only asked for a review.
  const status = new Map<string, Status>(DEALS.map((d) => [d.id, "Clear"]));
  for (const f of findings) {
    if (released(f.id)) continue;
    const effect = decisions[f.id]?.outcome === "upheld" ? "Locked" : f.effect;
    for (const id of f.dealIds) if (effect === "Locked" || status.get(id) === "Clear") status.set(id, effect);
  }
  const open = findings.filter((f) => !decisions[f.id]);
  return { findings, open, status, listed, blocked, share, pct };
}
/** What a release would really achieve: run it, and see which deals stop being held. */
export function freedBy(id: string, settings: Settings) {
  const now = evaluate(settings).status;
  const after = evaluate({ ...settings, decisions: { ...settings.decisions, [id]: { outcome: "released", reason: "", note: "", at: "" } } }).status;
  return DEALS.filter((d) => now.get(d.id) !== "Clear" && after.get(d.id) === "Clear");
}
export type Result = ReturnType<typeof evaluate>;

export const tonnes = (n: number) => n.toLocaleString("en-GB");
export const monthLabel = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" });
export const dealRoute = (d: Deal) => `${port.get(d.load)!.name} to ${port.get(d.discharge)!.name}`;

export function download(name: string, rows: (string | number)[][]) {
  // A cell opening with = + - @ would run as a formula in a spreadsheet.
  const cell = (c: string | number) => `"${String(c).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
