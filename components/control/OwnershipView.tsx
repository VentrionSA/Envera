"use client";

import { useMemo, useState } from "react";
import { PARTIES, STAKES, VESSELS } from "@/lib/control/data";
import { party, type Status } from "@/lib/control/engine";
import { mt, useDesk, type Pick } from "./state";
import { StatusMark } from "./ui";

type Node = { key: string; col: number; pick: Pick; name: string; sub: string; status: Status | null };
type Edge = { from: string; to: string; stake?: string };
const COLS = ["Individuals", "Holding companies and ship owners", "Counterparties and ships", "Deals"];
const NODE_W = 196;
const GAP_X = 92;
const ROW = 54;
const NODE_H = 42;

/** A link chart read left to right: who owns whom, and which deals that reaches. */
export function OwnershipView() {
  const { deals, result, select, pick } = useDesk();
  const [only, setOnly] = useState(true);

  const { nodes, edges } = useMemo(() => {
    const edges: Edge[] = [];
    const wanted = new Set<string>();
    for (const d of deals) {
      wanted.add(d.id);
      for (const p of [d.sellerId, d.buyerId]) edges.push({ from: p, to: d.id });
      edges.push({ from: d.vesselId, to: d.id });
      [d.sellerId, d.buyerId, d.vesselId].forEach((k) => wanted.add(k));
    }
    for (const v of VESSELS) if (wanted.has(v.id)) { wanted.add(v.ownerId); edges.push({ from: v.ownerId, to: v.id }); }
    for (let grew = true; grew; ) {
      grew = false;
      for (const s of STAKES) if (wanted.has(s.owned) && !wanted.has(s.owner)) { wanted.add(s.owner); grew = true; }
    }
    for (const s of STAKES) if (wanted.has(s.owned)) edges.push({ from: s.owner, to: s.owned, stake: s.id });

    const cols: Node[][] = [[], [], [], []];
    for (const p of PARTIES) {
      if (!wanted.has(p.id)) continue;
      const col = p.role === "Individual" ? 0 : p.role === "Holding company" || p.role === "Ship owner" ? 1 : 2;
      const sub = result.listed.has(p.id) ? "Matches the watchlist" : result.blocked.has(p.id) ? `Blocked owners hold ${result.share.get(p.id)}%` : p.role;
      cols[col].push({ key: p.id, col, pick: { type: "party", id: p.id }, name: p.name, sub, status: result.blocked.has(p.id) ? "Locked" : null });
    }
    for (const v of VESSELS) if (wanted.has(v.id)) cols[2].push({ key: v.id, col: 2, pick: { type: "vessel", id: v.id }, name: v.name, sub: "Ship", status: result.open.some((f) => f.subject.id === v.id) ? "Review" : null });
    for (const d of deals) cols[3].push({ key: d.id, col: 3, pick: { type: "deal", id: d.id }, name: d.id, sub: mt(d.tonnes), status: result.status.get(d.id)! });

    // Each node settles near the average height of what it is tied to, which untangles most crossings.
    for (let pass = 0; pass < 8; pass++) {
      const pos = new Map(cols.flatMap((c) => c.map((n, i) => [n.key, (i + 0.5) / c.length] as const)));
      for (const c of cols) {
        const score = new Map(c.map((n) => {
          const near = edges.flatMap((e) => (e.from === n.key ? [pos.get(e.to)!] : e.to === n.key ? [pos.get(e.from)!] : []));
          return [n.key, near.length ? near.reduce((a, b) => a + b, 0) / near.length : 0.5] as const;
        }));
        c.sort((a, b) => score.get(a.key)! - score.get(b.key)!);
      }
    }
    return { nodes: cols, edges };
  }, [deals, result]);

  // Everything upstream and downstream of the selection.
  const anchor = pick?.type === "stake" ? STAKES.find((s) => s.id === pick.id)!.owned : pick?.id;
  const lit = useMemo(() => {
    if (!anchor || !nodes.some((c) => c.some((n) => n.key === anchor))) return null;
    const seen = new Set([anchor]);
    const walk = (k: string, from: "from" | "to", to: "from" | "to") => edges.forEach((e) => { if (e[from] === k && !seen.has(e[to])) { seen.add(e[to]); walk(e[to], from, to); } });
    walk(anchor, "from", "to");
    walk(anchor, "to", "from");
    return seen;
  }, [anchor, nodes, edges]);

  const shown = only && lit ? nodes.map((c) => c.filter((n) => lit.has(n.key))) : nodes;
  const height = Math.max(...shown.map((c) => c.length), 1) * ROW + 12;
  const pos = new Map(shown.flatMap((c, col) => c.map((n, i) => [n.key, { x: col * (NODE_W + GAP_X), y: ((i + 0.5) * (height - 12)) / c.length }] as const)));

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[var(--tc-line)] px-4 py-2">
        <p className="max-w-[78ch] text-[13px] leading-[1.5] text-[var(--tc-soft)]">A company is blocked when blocked owners together hold 50% or more of it. Select a percentage to change it and see which deals lock.</p>
        <label className={`flex items-center gap-2 text-[13px] ${lit ? "cursor-pointer" : "opacity-50"}`}>
          <input type="checkbox" checked={only} disabled={!lit} onChange={() => setOnly((o) => !o)} className="accent-[#e9d45e]" />
          Only what the selection touches
        </label>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-4">
        <div className="relative" style={{ width: 4 * NODE_W + 3 * GAP_X }}>
          <div className="flex pb-3 text-[12px] text-[var(--tc-dim)]" style={{ gap: GAP_X }}>
            {COLS.map((c) => <p key={c} style={{ width: NODE_W }}>{c}</p>)}
          </div>
          <div className="relative" style={{ height }}>
            <svg className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              {/* Blocked links last, so a harmless one never covers them. */}
              {[...edges].sort((m, n) => +result.blocked.has(m.from) - +result.blocked.has(n.from)).map((e, i) => {
                const a = pos.get(e.from);
                const b = pos.get(e.to);
                if (!a || !b) return null;
                const on = !!lit?.has(e.from) && lit.has(e.to);
                const bad = result.blocked.has(e.from);
                const x0 = a.x + NODE_W;
                const mid = Math.min(60, (b.x - x0) / 2);
                return <path key={i} d={`M${x0} ${a.y}C${x0 + mid} ${a.y} ${b.x - mid} ${b.y} ${b.x} ${b.y}`} fill="none" stroke={bad ? "#d8454f" : "#8fa3bd"} strokeWidth={on ? 1.8 : 1} strokeOpacity={lit ? (on ? 0.95 : 0.08) : bad ? 0.65 : 0.3} />;
              })}
            </svg>
            {shown.flat().map((n) => {
              const p = pos.get(n.key)!;
              return (
                <button
                  key={n.key}
                  type="button"
                  aria-pressed={anchor === n.key}
                  onClick={() => select(n.pick)}
                  className="tc-node absolute z-10 flex items-center gap-2 px-2.5 text-left"
                  style={{ left: p.x, top: p.y - NODE_H / 2, width: NODE_W, height: NODE_H, opacity: lit && !lit.has(n.key) ? 0.3 : 1 }}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] leading-tight text-[var(--tc-ink)]">{n.name}</span>
                    <span className="block truncate text-[12px] leading-tight text-[var(--tc-dim)]">{n.sub}</span>
                  </span>
                  {n.status ? <StatusMark status={n.status} /> : null}
                </button>
              );
            })}
            {edges.map((e) => {
              const b = pos.get(e.to);
              const a = pos.get(e.from);
              if (!e.stake || !a || !b) return null;
              const s = STAKES.find((k) => k.id === e.stake)!;
              const v = result.pct(s.id, s.pct);
              // Stacked just left of the company they add up in, in the order their lines arrive, so they never cover a name.
              const into = edges.filter((o) => o.stake && o.to === e.to && pos.has(o.from)).sort((m, n) => pos.get(m.from)!.y - pos.get(n.from)!.y);
              const x = b.x - 27;
              const y = b.y + (into.indexOf(e) - (into.length - 1) / 2) * 20;
              return (
                <button key={e.stake} type="button" aria-pressed={pick?.type === "stake" && pick.id === e.stake} aria-label={`${party.get(e.from)!.name} holds ${v}% of ${party.get(e.to)!.name}. Change it`} onClick={() => select({ type: "stake", id: e.stake! })} className="tc-pct absolute z-20" style={{ left: x, top: y, opacity: lit && !(lit.has(e.from) && lit.has(e.to)) ? 0.25 : 1 }}>
                  {v}%{v !== s.pct ? "*" : ""}
                </button>
              );
            })}
          </div>
        </div>
        {!deals.length ? <p className="text-[13px] text-[var(--tc-soft)]">No deals fit these filters.</p> : null}
      </div>
    </div>
  );
}

