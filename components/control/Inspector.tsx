"use client";

import { useState, type ReactNode } from "react";
import { DEALS, GEO_AS_OF, PARTIES, STAKES, VESSELS } from "@/lib/control/data";
import { BEST, GAPS, KIND_LABEL, TOP_SPEED, coord, deal, dealRoute, dealsOfParty, freedBy, hourLabel, monthLabel, party, port, strictest, tiersOf, vessel, type Finding } from "@/lib/control/engine";
import { mt, sum, useDesk, type Pick } from "./state";
import { CountryLink, Go, PartyLink, StatusTag, VesselLink } from "./ui";
import { Words } from "./ScreenView";

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[13px]">
      {rows.map(([k, v]) => [<dt key={k} className="text-[var(--tc-dim)]">{k}</dt>, <dd key={`${k}-v`} className="min-w-0">{v}</dd>])}
    </dl>
  );
}
function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border-t border-[var(--tc-line)] py-3.5"><h3 className="tc-label">{title}</h3>{children}</section>;
}

function DealList({ ids }: { ids: string[] }) {
  const { result } = useDesk();
  if (!ids.length) return <p className="text-[13px] text-[var(--tc-soft)]">None.</p>;
  return (
    <ul className="space-y-1.5 text-[13px]">
      {ids.map((id) => {
        const d = deal.get(id)!;
        return <li key={id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_auto] gap-2"><Go to={{ type: "deal", id }} className="tabular-nums">{id}</Go><StatusTag status={result.status.get(id)!} /><span className="tabular-nums text-[var(--tc-soft)]">{mt(d.tonnes)}</span></li>;
      })}
    </ul>
  );
}

function FindingList({ list, none }: { list: Finding[]; none: string }) {
  const { decisions } = useDesk();
  if (!list.length) return <p className="text-[13px] leading-[1.5] text-[var(--tc-soft)]">{none}</p>;
  return (
    <ul className="space-y-2.5 text-[13px]">
      {list.map((f) => (
        <li key={f.id}>
          <p className="flex items-baseline justify-between gap-3"><Go to={{ type: "finding", id: f.id }}>{KIND_LABEL[f.kind]}{f.kind === "geography" ? "" : `: ${f.title}`}</Go><span className="text-[12px]">{decisions[f.id] ? (decisions[f.id].outcome === "released" ? "Released" : "Upheld") : <StatusTag status={f.effect} />}</span></p>
          <p className="mt-0.5 leading-[1.5] text-[var(--tc-soft)]">{f.why}</p>
        </li>
      ))}
    </ul>
  );
}

/** The owner's instruction: the button explains itself and sends nothing until there is somewhere to send it. */
function OwnershipRequest({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-3">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="tc-btn">Request ownership investigation</button>
      {open ? (
        <div className="mt-2 bg-white/[0.04] p-3 text-[13px] leading-[1.55] text-[var(--tc-soft)]">
          <p className="text-[var(--tc-ink)]">Not connected yet. Nothing has been sent.</p>
          <p className="mt-1.5">Once connected, this will ask Envera’s corporate-intelligence investigator to trace who really controls {party.get(id)!.name}, using company registries and ownership databases. The finding comes back to this record before the deal can be released.</p>
        </div>
      ) : null}
    </div>
  );
}

function Owners({ id }: { id: string }) {
  const { result } = useDesk();
  const own = STAKES.filter((s) => s.owned === id);
  const holds = STAKES.filter((s) => s.owner === id);
  const total = own.reduce((n, s) => n + result.pct(s.id, s.pct), 0);
  const p = party.get(id)!;
  return (
    <>
      {p.role !== "Individual" ? (
        <Block title="Owned by">
          <ul className="space-y-1.5 text-[13px]">
            {own.map((s) => (
              <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto_3rem] gap-2"><PartyLink id={s.owner} />{result.blocked.has(s.owner) ? <span className="text-[12px]"><StatusTag status="Locked" /></span> : <span />}<Go to={{ type: "stake", id: s.id }} className="!text-right tabular-nums">{result.pct(s.id, s.pct)}%</Go></li>
            ))}
            {total < 100 ? <li className="grid grid-cols-[minmax(0,1fr)_3rem] gap-2 text-[var(--tc-soft)]"><span>Not accounted for</span><span className="text-right tabular-nums">{100 - total}%</span></li> : null}
          </ul>
          <p className="mt-2 text-[13px] leading-[1.5] text-[var(--tc-soft)]">Blocked owners hold {result.share.get(id)}%. The line is 50%.{total < 100 && 100 - total + (result.share.get(id) ?? 0) >= 50 && (result.share.get(id) ?? 0) < 50 ? " The unaccounted share is large enough to cross it." : ""}</p>
          <OwnershipRequest id={id} />
        </Block>
      ) : null}
      {holds.length ? (
        <Block title="Holds"><ul className="space-y-1.5 text-[13px]">{holds.map((s) => <li key={s.id} className="flex justify-between gap-3"><PartyLink id={s.owned} /><Go to={{ type: "stake", id: s.id }} className="tabular-nums">{result.pct(s.id, s.pct)}%</Go></li>)}</ul></Block>
      ) : null}
    </>
  );
}

function PartyRecord({ id }: { id: string }) {
  const { result, threshold, setView } = useDesk();
  const p = party.get(id)!;
  const m = BEST.get(id)!;
  const ships = VESSELS.filter((v) => v.ownerId === id);
  return (
    <>
      <Facts rows={[["Role", p.role], ["Registered in", <CountryLink key="c" name={p.country} />], ["Standing", result.blocked.has(id) ? <StatusTag key="s" status="Locked" /> : "Not blocked"], ...(ships.length ? ([["Ships", <span key="v" className="flex flex-wrap gap-x-3">{ships.map((v) => <VesselLink key={v.id} id={v.id} />)}</span>]] as [string, ReactNode][]) : [])]} />
      <button type="button" onClick={() => setView("ownership")} className="tc-btn my-3.5">Show on the ownership chart</button>
      <Block title="Findings"><FindingList list={result.findings.filter((f) => f.subject.id === id)} none="None against this party." /></Block>
      <Block title="Closest watchlist entry">
        {m.score >= 40 ? (<><p className="mb-2 text-[13px]">{m.entry.name}<span className="text-[var(--tc-soft)]">, {m.score}% against an alert line of {threshold}%</span></p><Words match={m} /></>) : <p className="text-[13px] text-[var(--tc-soft)]">Nothing scores 40% or more.</p>}
      </Block>
      <Owners id={id} />
      <Block title="Deals"><DealList ids={dealsOfParty(id).map((d) => d.id)} /></Block>
    </>
  );
}

function GapEvidence({ id }: { id: string }) {
  const g = GAPS.get(id);
  if (!g) return <p className="text-[13px] text-[var(--tc-soft)]">Reported throughout the fourteen days.</p>;
  return (
    <>
      <Facts rows={[["Silent for", `${g.hours} hours`], ["Last report", <>{hourLabel(g.start)} UTC<br /><span className="tabular-nums text-[var(--tc-soft)]">{coord(g.a)}</span></>], ["Next report", <>{hourLabel(g.end)} UTC<br /><span className="tabular-nums text-[var(--tc-soft)]">{coord(g.b)}</span></>], ["Apart", `${Math.round(g.straight)} nautical miles`], ["Could steam", `${Math.round(g.reach)} nautical miles at ${TOP_SPEED} knots`]]} />
      <p className="mt-3 text-[13px] leading-[1.5] text-[var(--tc-soft)]">That leaves {Math.round(g.reach - g.straight)} nautical miles unexplained. Ports it could have reached and still made the next report:</p>
      <ul className="mt-2 space-y-1.5 text-[13px]">
        {g.ports.map((p) => <li key={p.port.id} className="flex justify-between gap-3"><span><Go to={{ type: "port", id: p.port.id }}>{p.port.name}</Go><span className="text-[var(--tc-soft)]">, {p.port.country}</span></span>{p.tier ? <span className="tc-chip">Tier {p.tier}</span> : null}</li>)}
      </ul>
      <p className="mt-2 text-[12px] leading-[1.5] text-[var(--tc-dim)]">Distances are straight lines, so this can include ports a ship could not reach by water. It leaves out time spent in port.</p>
    </>
  );
}

function VesselRecord({ id }: { id: string }) {
  const { result, setView, view } = useDesk();
  const v = vessel.get(id)!;
  return (
    <>
      <Facts rows={[["Number", v.imo], ["Owner", <PartyLink key="o" id={v.ownerId} />], ["Route", <><Go to={{ type: "port", id: v.from }}>{port.get(v.from)!.name}</Go> to <Go to={{ type: "port", id: v.to }}>{port.get(v.to)!.name}</Go></>]]} />
      {view !== "map" ? <button type="button" onClick={() => setView("map")} className="tc-btn my-3.5">Show on the map</button> : <div className="h-3.5" />}
      <Block title="Findings"><FindingList list={result.findings.filter((f) => f.subject.id === id || f.subject.id === v.ownerId)} none="None against this ship or its owner." /></Block>
      <Block title="AIS reporting"><GapEvidence id={id} /></Block>
      <Block title="Deals"><DealList ids={DEALS.filter((d) => d.vesselId === id).map((d) => d.id)} /></Block>
    </>
  );
}

function DealRecord({ id }: { id: string }) {
  const { result } = useDesk();
  const d = deal.get(id)!;
  const st = result.status.get(id)!;
  return (
    <>
      <p className="mb-3 text-[13px] leading-[1.5]"><span className="text-[16px]"><StatusTag status={st} /></span><br /><span className="text-[var(--tc-soft)]">{st === "Clear" ? "Nothing is holding this deal." : st === "Review" ? "Held until the findings below are decided." : "Cannot be executed until every locking finding below is released."}</span></p>
      <div className="pb-3.5"><Facts rows={[["Cargo", `${mt(d.tonnes)} of ${d.book}`], ["Loads", <>{monthLabel(d.month)}, <Go to={{ type: "port", id: d.load }}>{port.get(d.load)!.name}</Go></>], ["Discharges", <Go key="d" to={{ type: "port", id: d.discharge }}>{port.get(d.discharge)!.name}</Go>], ["Seller", <PartyLink key="s" id={d.sellerId} />], ["Buyer", <PartyLink key="b" id={d.buyerId} />], ["Broker", <PartyLink key="br" id={d.brokerId} />], ["Forwarder", <PartyLink key="f" id={d.forwarderId} />], ["Vessel", <VesselLink key="v" id={d.vesselId} />]]} /></div>
      <Block title="What is holding it"><FindingList list={result.findings.filter((f) => f.dealIds.includes(id))} none="No findings on the parties, the ship or the route." /></Block>
    </>
  );
}

function CountryRecord({ name }: { name: string }) {
  const { result } = useDesk();
  const tiers = tiersOf(name);
  const parties = PARTIES.filter((p) => p.country === name);
  const deals = DEALS.filter((d) => [port.get(d.load)!.country, port.get(d.discharge)!.country, party.get(d.sellerId)!.country, party.get(d.buyerId)!.country].includes(name));
  const ships = VESSELS.filter((v) => GAPS.get(v.id)?.ports.some((p) => p.port.country === name));
  const locked = deals.filter((d) => result.status.get(d.id) !== "Clear");
  return (
    <>
      {tiers.length ? tiers.map((t) => (
        <div key={t.tier + t.group} className="mb-3 text-[13px] leading-[1.5]">
          <p><span className="tc-chip mr-2">Tier {t.tier}</span>{t.group}</p>
          <p className="mt-1 text-[var(--tc-soft)]">{t.def.action}.</p>
          <p className="mt-1 flex flex-wrap gap-x-3">{t.def.sources.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noreferrer noopener" className="tc-link">{s.label} ↗</a>)}</p>
        </div>
      )) : <p className="mb-3 text-[13px] leading-[1.5] text-[var(--tc-soft)]">In none of the three tiers. Named people and companies there can still be sanctioned.</p>}
      <p className="pb-3.5 text-[12px] leading-[1.5] text-[var(--tc-dim)]">Real lists, copied on {GEO_AS_OF}. Check the source before relying on one.</p>
      <Block title="Deals touching it">{deals.length ? <p className="mb-2 text-[13px] text-[var(--tc-soft)]">{mt(sum(deals))}, of which {mt(sum(locked))} is held.</p> : null}<DealList ids={deals.map((d) => d.id)} /></Block>
      {parties.length ? <Block title="Parties registered there"><ul className="space-y-1.5 text-[13px]">{parties.map((p) => <li key={p.id}><PartyLink id={p.id} /></li>)}</ul></Block> : null}
      {ships.length ? <Block title="Ships that could have called unseen"><ul className="space-y-1.5 text-[13px]">{ships.map((v) => <li key={v.id}><VesselLink id={v.id} /></li>)}</ul></Block> : null}
    </>
  );
}

function PortRecord({ id }: { id: string }) {
  const p = port.get(id)!;
  const ships = VESSELS.filter((v) => GAPS.get(v.id)?.ports.some((x) => x.port.id === id));
  return (
    <>
      <div className="pb-3.5"><Facts rows={[["Country", <CountryLink key="c" name={p.country} />], ["Position", coord(p.at)]]} /></div>
      <Block title="Deals loading or discharging"><DealList ids={DEALS.filter((d) => d.load === id || d.discharge === id).map((d) => d.id)} /></Block>
      <Block title="Ships that could have called unseen">{ships.length ? <ul className="space-y-1.5 text-[13px]">{ships.map((v) => <li key={v.id}><VesselLink id={v.id} />, {GAPS.get(v.id)!.hours} h gap</li>)}</ul> : <p className="text-[13px] text-[var(--tc-soft)]">None.</p>}</Block>
    </>
  );
}

function StakeRecord({ id }: { id: string }) {
  const { result, setStake, stakes } = useDesk();
  const s = STAKES.find((k) => k.id === id)!;
  const v = result.pct(id, s.pct);
  const others = STAKES.filter((k) => k.owned === s.owned && k.id !== id).reduce((n, k) => n + result.pct(k.id, k.pct), 0);
  const share = result.share.get(s.owned)!;
  const isBad = result.blocked.has(s.owner);
  const need = 50 - (share - (isBad ? v : 0));
  return (
    <>
      <Facts rows={[["Owner", <PartyLink key="o" id={s.owner} />], ["Company", <PartyLink key="c" id={s.owned} />], ["On record", `${s.pct}%`]]} />
      <label className="mt-4 block text-[13px]">
        <span className="flex justify-between"><span className="text-[var(--tc-soft)]">Try another stake</span><span className="text-[16px] tabular-nums">{v}%</span></span>
        <input type="range" min={0} max={100 - others} value={v} onChange={(e) => setStake(id, +e.target.value)} className="tc-range mt-2 block w-full" />
      </label>
      {id in stakes ? <button type="button" onClick={() => setStake(id, null)} className="tc-btn mt-2">Back to {s.pct}%</button> : null}
      <p className="my-3.5 text-[13px] leading-[1.55] text-[var(--tc-soft)]">
        Blocked owners now hold <span className="text-[var(--tc-ink)]">{share}%</span> of {party.get(s.owned)!.name}, so it is {share >= 50 ? "blocked" : "not blocked by ownership"}.{" "}
        {!isBad ? "This owner is not blocked, so its stake does not count." : need > 0 && need <= 100 ? `The line falls at a stake of ${need}%.` : ""}
      </p>
      <Block title="Deals this company is in"><DealList ids={dealsOfParty(s.owned).map((d) => d.id)} /></Block>
    </>
  );
}

const REASONS = {
  name: ["Different party: identifiers do not match", "Same party: match confirmed"],
  ownership: ["Ownership disproved by registry filing", "Ownership confirmed"],
  darkgap: ["Gap explained and evidenced", "Gap not explained"],
  geography: ["Enhanced due diligence completed", "Exposure not acceptable"],
} as const;

function CaseRecord({ id }: { id: string }) {
  const { result, decisions, decide, threshold, stakes } = useDesk();
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState<"" | "Copied" | "Copying is blocked in this browser">("");
  const f = result.findings.find((x) => x.id === id);
  if (!f) return <p className="text-[13px] leading-[1.55] text-[var(--tc-soft)]">This finding no longer applies. A decision or a setting you changed has removed its cause.</p>;
  const d = decisions[id];
  const held = DEALS.filter((x) => f.dealIds.includes(x.id));
  const freed = freedBy(id, { threshold, stakes, decisions });
  const memo = ["TRADE CONTROL CASE NOTE (DEMONSTRATION DATA)", `Subject: ${f.title}`, `Found by: ${KIND_LABEL[f.kind]}`, `Finding: ${f.why}`, `Alert line: ${threshold}%`, `Deals affected: ${held.map((x) => `${x.id} (${mt(x.tonnes)}, ${dealRoute(x)})`).join("; ") || "none directly"}`, d ? `Decision: ${d.outcome}, ${d.reason}${d.note ? `. ${d.note}` : ""} (${d.at})` : "Decision: open"].join("\n");
  const rule = (outcome: "released" | "upheld", i: 0 | 1) => { decide(id, `${KIND_LABEL[f.kind]}: ${f.title}`, { outcome, reason: REASONS[f.kind][i], note: note.trim() }); setNote(""); };
  return (
    <>
      <p className="text-[14px] leading-[1.5]">{f.why}.</p>
      <p className="mt-1 text-[13px]"><span className="text-[var(--tc-soft)]">{f.subject.type === "deal" ? "Deal" : f.subject.type === "vessel" ? "Ship" : "Party"}: </span><Go to={{ type: f.subject.type, id: f.subject.id } as Pick}>{f.title}</Go></p>
      <div className="mt-4 bg-white/[0.04] p-3">
        {d ? (
          <>
            <p className="text-[13px] leading-[1.5]">{d.outcome === "released" ? "Released" : "Upheld"}: {d.reason.toLowerCase()}.{d.note ? ` ${d.note}` : ""}</p>
            <button type="button" onClick={() => decide(id, `${KIND_LABEL[f.kind]}: ${f.title}`, null)} className="tc-btn mt-2.5">Reopen case</button>
          </>
        ) : (
          <>
            <label htmlFor="tc-note" className="tc-label">Note for the audit log</label>
            <textarea id="tc-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="tc-input resize-y" placeholder="What you checked, and where" />
            <div className="mt-2.5 grid gap-2">
              <button type="button" disabled={!note.trim()} onClick={() => rule("released", 0)} className="tc-decide"><b>Release</b>{REASONS[f.kind][0]}</button>
              <button type="button" disabled={!note.trim()} onClick={() => rule("upheld", 1)} className="tc-decide"><b>Uphold</b>{REASONS[f.kind][1]}</button>
            </div>
            {!note.trim() ? <p className="mt-2 text-[12px] text-[var(--tc-soft)]">Write a note first: a decision needs a reason on file.</p> : null}
          </>
        )}
      </div>
      <button type="button" onClick={() => navigator.clipboard.writeText(memo).then(() => setCopied("Copied"), () => setCopied("Copying is blocked in this browser"))} className="tc-btn my-3.5">{copied || "Copy case note"}</button>
      {d?.outcome === "released" ? null : (
        <Block title={`Releasing this frees ${freed.length ? mt(sum(freed)) : "nothing by itself"}`}>
          {freed.length ? <DealList ids={freed.map((x) => x.id)} /> : <p className="text-[13px] leading-[1.5] text-[var(--tc-soft)]">{held.length ? "Other findings hold the same deals." : "No deal depends on this finding alone."}</p>}
        </Block>
      )}
      {held.length ? <Block title="Deals it touches"><DealList ids={f.dealIds} /></Block> : null}
      {f.kind === "name" ? <Block title="How the names compare"><Words match={BEST.get(f.subject.id)!} /></Block> : null}
      {f.kind === "darkgap" ? <Block title="Evidence"><GapEvidence id={f.subject.id} /></Block> : null}
      {f.kind === "ownership" || f.kind === "name" ? <Owners id={f.subject.id} /> : null}
      {f.kind === "geography" ? <Block title="Jurisdictions"><ul className="space-y-1.5 text-[13px]">{[...new Set([party.get(held[0].sellerId)!.country, party.get(held[0].buyerId)!.country, port.get(held[0].load)!.country, port.get(held[0].discharge)!.country])].filter((c) => strictest(c)).map((c) => <li key={c}><CountryLink name={c} /></li>)}</ul></Block> : null}
    </>
  );
}

const KIND: Record<Pick["type"], string> = { party: "Party", vessel: "Ship", deal: "Deal", country: "Jurisdiction", port: "Port", stake: "Ownership stake", finding: "Case" };

export function Inspector() {
  const { pick, select, back, result, view } = useDesk();
  const [tall, setTall] = useState(false);
  // On a phone the map and the chart have to stay visible above the record that describes them.
  const low = (view === "map" || view === "ownership") && !tall;
  if (!pick) {
    const first = [...result.open].sort((a, b) => b.dealIds.length - a.dealIds.length)[0];
    return (
      <div className="p-4 text-[13px] leading-[1.6] text-[var(--tc-soft)] max-lg:hidden">
        <p className="text-[14px] text-[var(--tc-ink)]">Select anything to open its record.</p>
        <p className="mt-2">Deals, parties, ships, ports and countries all link to one another. Charts and tiles filter every view at once.</p>
        {first ? <p className="mt-4">Most deals are held by<br /><Go to={{ type: "finding", id: first.id }} className="text-[14px]">{KIND_LABEL[first.kind]}: {first.title}</Go></p> : null}
      </div>
    );
  }
  const { type, id } = pick;
  const title = type === "party" ? party.get(id)!.name : type === "vessel" ? vessel.get(id)!.name : type === "port" ? port.get(id)!.name : type === "stake" ? `${party.get(id.split("-")[0])!.name} in ${party.get(id.split("-")[1])!.name}` : type === "finding" ? KIND_LABEL[id.startsWith("name") ? "name" : id.startsWith("own") ? "ownership" : id.startsWith("gap") ? "darkgap" : "geography"] : id;
  return (
    <div data-low={low} className="tc-sheet flex min-h-0 flex-col lg:h-full" role="region" aria-label="Record">
      <header className="flex items-start gap-2 border-b border-[var(--tc-line)] px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-[var(--tc-dim)]">{KIND[type]}</p>
          <h2 className="text-[16px] font-medium leading-snug text-[var(--tc-ink)]">{title}</h2>
        </div>
        {back ? <button type="button" onClick={back} className="tc-btn">Back</button> : null}
        {view === "map" || view === "ownership" ? <span className="lg:hidden"><button type="button" onClick={() => setTall(!tall)} className="tc-btn">{tall ? "Less" : "More"}</button></span> : null}
        <button type="button" onClick={() => select(null)} className="tc-btn">Close</button>
      </header>
      <div key={type + id} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-3.5">
        {type === "party" ? <PartyRecord id={id} /> : type === "vessel" ? <VesselRecord id={id} /> : type === "deal" ? <DealRecord id={id} /> : type === "country" ? <CountryRecord name={id} /> : type === "port" ? <PortRecord id={id} /> : type === "stake" ? <StakeRecord id={id} /> : <CaseRecord id={id} />}
      </div>
    </div>
  );
}
