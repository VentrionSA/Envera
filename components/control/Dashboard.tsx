"use client";

import { useEffect, useRef, useState } from "react";
import { DEALS, GEO_TIERS, PARTIES, PORTS, VESSELS } from "@/lib/control/data";
import { monthLabel, party, vessel, port } from "@/lib/control/engine";
import { CasesView } from "./CasesView";
import { Inspector } from "./Inspector";
import { MapView } from "./MapView";
import { Overview } from "./Overview";
import { OwnershipView } from "./OwnershipView";
import { ScreenView } from "./ScreenView";
import { DeskProvider, useDesk, type Pick, type View } from "./state";

const VIEWS: [View, string][] = [["overview", "Overview"], ["map", "Map"], ["ownership", "Ownership"], ["screen", "Screen"], ["cases", "Cases"]];

const INDEX: { pick: Pick; name: string; kind: string }[] = [
  ...DEALS.map((d) => ({ pick: { type: "deal" as const, id: d.id }, name: d.id, kind: `Deal, ${party.get(d.buyerId)!.name}` })),
  ...PARTIES.map((p) => ({ pick: { type: "party" as const, id: p.id }, name: p.name, kind: p.role })),
  ...VESSELS.map((v) => ({ pick: { type: "vessel" as const, id: v.id }, name: v.name, kind: `Ship, ${vessel.get(v.id)!.imo}` })),
  ...PORTS.map((p) => ({ pick: { type: "port" as const, id: p.id }, name: p.name, kind: `Port, ${port.get(p.id)!.country}` })),
  ...[...new Set([...GEO_TIERS.flatMap((t) => t.groups.flatMap((g) => g.names)), ...PORTS.map((p) => p.country)])].map((c) => ({ pick: { type: "country" as const, id: c }, name: c, kind: "Jurisdiction" })),
];

function Search() {
  const { select } = useDesk();
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const term = q.trim().toLowerCase();
  const hits = term ? INDEX.filter((i) => `${i.name} ${i.kind}`.toLowerCase().includes(term)).sort((a, b) => +b.name.toLowerCase().startsWith(term) - +a.name.toLowerCase().startsWith(term)).slice(0, 8) : [];
  const take = (p: Pick) => { select(p); setQ(""); input.current?.blur(); };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "/" || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <div className="relative w-full lg:w-[290px]">
      <input
        ref={input}
        value={q}
        onChange={(e) => { setQ(e.target.value); setAt(0); }}
        onBlur={() => setTimeout(() => setQ(""), 150)}
        onKeyDown={(e) => {
          if (e.key === "Escape") { setQ(""); e.currentTarget.blur(); }
          if (!hits.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setAt((at + 1) % hits.length); }
          if (e.key === "ArrowUp") { e.preventDefault(); setAt((at + hits.length - 1) % hits.length); }
          if (e.key === "Enter") take(hits[at].pick);
        }}
        role="combobox" aria-expanded={!!hits.length} aria-controls="tc-hits" aria-activedescendant={hits.length ? `tc-hit-${at}` : undefined}
        aria-label="Find a deal, party, ship, port or country" placeholder="Find a deal, party, ship or country" autoComplete="off" className="tc-input !mt-0 !py-1.5"
      />
      {term ? (
        <ul id="tc-hits" role="listbox" className="tc-float absolute inset-x-0 top-full z-50 mt-1 py-1">
          {hits.map((h, i) => (
            <li key={h.pick.type + h.pick.id} id={`tc-hit-${i}`} role="option" aria-selected={i === at} onPointerDown={(e) => { e.preventDefault(); take(h.pick); }} onPointerEnter={() => setAt(i)} className={`cursor-pointer px-3 py-1.5 text-[13px] ${i === at ? "bg-white/[0.09]" : ""}`}>
              {h.name}<span className="ml-2 text-[12px] text-[var(--tc-dim)]">{h.kind}</span>
            </li>
          ))}
          {!hits.length ? <li className="px-3 py-1.5 text-[13px] text-[var(--tc-soft)]">Nothing on the desk matches.</li> : null}
        </ul>
      ) : null}
    </div>
  );
}

function FilterBar() {
  const { filters, toggle, clearFilters, deals, changed, reset } = useDesk();
  const chips = [filters.status && ["status", filters.status], filters.month && ["month", monthLabel(filters.month)], filters.country && ["country", `To ${filters.country}`]].filter((c) => !!c) as ["status" | "month" | "country", string][];
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--tc-line)] px-3 py-1.5 text-[13px]">
      {(["sulphur", "urea"] as const).map((b) => <button key={b} type="button" aria-pressed={filters.book === b} onClick={() => toggle("book", b)} className="tc-btn capitalize">{b}</button>)}
      {chips.map(([k, label]) => <button key={k} type="button" aria-label={`Remove filter: ${label}`} onClick={() => toggle(k, null)} className="tc-btn" aria-pressed="true">{label} ×</button>)}
      {chips.length || filters.book ? <button type="button" onClick={clearFilters} className="tc-link px-1.5">Clear filters</button> : null}
      <span className="ml-auto text-[12px] text-[var(--tc-soft)]">{deals.length} of {DEALS.length} deals</span>
      {changed ? <button type="button" onClick={reset} className="tc-link pl-2 text-[12px]">Reset the demo</button> : null}
    </div>
  );
}

function Desk({ onLock }: { onLock: () => void }) {
  const { view, setView, result, pick } = useDesk();
  const main = useRef<HTMLElement>(null);
  // On a phone, lift the map or chart clear of the record that has just risen over the foot of the screen.
  useEffect(() => {
    if (pick && window.innerWidth < 1024 && (view === "map" || view === "ownership")) main.current?.scrollIntoView({ block: "start" });
  }, [pick, view]);
  return (
    <div className="tc flex min-h-svh flex-col lg:h-svh lg:overflow-hidden">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--tc-line)] px-3 py-2">
        <a href="/" className="flex items-center gap-2.5" aria-label="Envera home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mark.png" alt="" className="h-7 w-7" />
        </a>
        <h1 className="text-[14px] font-medium">Trade Control</h1>
        <p className="text-[12px] text-[#dcc763]">Demonstration data</p>
        <button type="button" onClick={onLock} className="tc-btn ml-auto lg:order-last lg:ml-0">Lock</button>
        <div className="w-full lg:ml-auto lg:w-auto"><Search /></div>
      </header>
      <nav aria-label="Views" className="flex overflow-x-auto border-b border-[var(--tc-line)] px-1">
        {VIEWS.map(([v, label]) => (
          <button key={v} type="button" aria-current={view === v ? "page" : undefined} onClick={() => setView(v)} className="tc-tab">
            {label}{v === "cases" ? <span className="ml-1.5 tabular-nums text-[var(--tc-dim)]">{result.open.length}</span> : null}
          </button>
        ))}
      </nav>
      <FilterBar />
      <div className="min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_350px]">
        <main ref={main} className={`min-w-0 lg:min-h-0 lg:overflow-y-auto ${pick ? "max-lg:pb-[40svh]" : ""}`}>
          {view === "overview" ? <Overview /> : view === "map" ? <MapView /> : view === "ownership" ? <OwnershipView /> : view === "screen" ? <ScreenView /> : <CasesView />}
        </main>
        <aside className="lg:min-h-0 lg:border-l lg:border-[var(--tc-line)]"><Inspector /></aside>
      </div>
    </div>
  );
}

export function Dashboard({ onLock }: { onLock: () => void }) {
  return <DeskProvider><Desk onLock={onLock} /></DeskProvider>;
}
