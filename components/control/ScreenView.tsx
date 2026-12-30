"use client";

import { useState } from "react";
import { GEO_AS_OF, GEO_TIERS, WATCHLIST } from "@/lib/control/data";
import { screen, strictest, tiersOf, type Match, type Status } from "@/lib/control/engine";
import { useDesk } from "./state";
import { CountryLink, Panel, StatusTag } from "./ui";

const LISTED = [...new Set(GEO_TIERS.flatMap((t) => t.groups.flatMap((g) => g.names)))];
const COUNTRIES = [...new Set([...LISTED, "Azerbaijan", "Bahrain", "Brazil", "Egypt", "Georgia", "India", "Kazakhstan", "Morocco", "Netherlands", "Oman", "Pakistan", "Qatar", "Romania", "Saudi Arabia", "Singapore", "Turkmenistan", "United Arab Emirates", "United Kingdom", "United States", "Uzbekistan"])].sort((a, b) => a.localeCompare(b));
const TRY = ["Sulphur Corporation LLC", "Veskari, O.", "Kestrel Granular", "Aurum Fertiliser Trading"];

export function Words({ match }: { match: Match }) {
  return (
    <div className="space-y-1">
      {match.pairs.map((p, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3rem] gap-2 text-[13px]">
          <span className="truncate">{p.a}{p.generic ? <span className="text-[var(--tc-dim)]"> (common word)</span> : null}</span>
          <span className={`truncate ${p.b ? "" : "text-[var(--tc-dim)]"}`}>{p.b ?? "no counterpart"}</span>
          <span className="text-right tabular-nums text-[var(--tc-soft)]">{Math.round(p.score * 100)}%</span>
        </div>
      ))}
    </div>
  );
}

/** Try a party and a route before it is ever a deal. */
export function ScreenView() {
  const { threshold, setThreshold } = useDesk();
  const [name, setName] = useState("Sulphur Corporation LLC");
  const [places, setPlaces] = useState({ home: "", load: "", discharge: "" });
  const [open, setOpen] = useState(0);

  const matches = name.trim().length > 1 ? screen(name).filter((m) => m.score >= 40).slice(0, 6) : [];
  const hit = matches[0]?.score >= threshold;
  const listed = [["Registered in", places.home], ["Loads in", places.load], ["Discharges in", places.discharge]].filter(([, c]) => c && strictest(c));
  const tier = Math.min(9, ...listed.map(([, c]) => strictest(c)));
  const verdict: Status = hit || tier === 1 ? "Locked" : tier === 2 ? "Review" : "Clear";

  return (
    <div className="grid content-start gap-2 p-2 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <Panel title="Screen a party before you deal" note="Nothing you type leaves this browser" bodyClass="space-y-4 px-4 pb-5 pt-2">
        <div>
          <label htmlFor="tc-name" className="tc-label">Company or person</label>
          <input id="tc-name" value={name} onChange={(e) => { setName(e.target.value); setOpen(0); }} autoComplete="off" spellCheck={false} className="tc-input" placeholder="Type a name" />
          <div className="mt-2 flex flex-wrap gap-1.5">{TRY.map((t) => <button key={t} type="button" onClick={() => { setName(t); setOpen(0); }} className="tc-btn">{t}</button>)}</div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {([["home", "Registered in"], ["load", "Loads in"], ["discharge", "Discharges in"]] as const).map(([k, label]) => (
            <div key={k}>
              <label htmlFor={`tc-${k}`} className="tc-label">{label}</label>
              <select id={`tc-${k}`} value={places[k]} onChange={(e) => setPlaces((p) => ({ ...p, [k]: e.target.value }))} className="tc-input">
                <option value="">Not set</option>
                {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          ))}
        </div>
        <label className="flex items-center gap-3 text-[13px] text-[var(--tc-soft)]">
          Alert line
          <input type="range" min={70} max={99} value={threshold} onChange={(e) => setThreshold(+e.target.value)} className="tc-range min-w-0 flex-1" />
          <span className="tabular-nums text-[var(--tc-ink)]">{threshold}%</span>
        </label>
      </Panel>

      <Panel title="Result" bodyClass="px-4 pb-5">
        {name.trim().length < 2 && !places.home && !places.load && !places.discharge ? (
          <p className="text-[13px] text-[var(--tc-soft)]">Enter a name or choose a country to see a result.</p>
        ) : (
          <>
            <p className="text-[20px] leading-tight text-[var(--tc-ink)]">
              <StatusTag status={verdict} />
            </p>
            <p className="mt-1.5 max-w-[60ch] text-[13px] leading-[1.55] text-[var(--tc-soft)]">
              {verdict === "Locked" ? "A deal with these details would lock until compliance released it." : verdict === "Review" ? "A deal with these details would be held for enhanced due diligence." : "Nothing here would hold a deal in this demonstration."}
            </p>
            <h3 className="tc-label mt-5">Closest watchlist entries</h3>
            {matches.length ? (
              <ul className="border-t border-[var(--tc-line)]">
                {matches.map((m, i) => (
                  <li key={m.entry.id} className="border-b border-[var(--tc-line)]">
                    <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="tc-row grid w-full grid-cols-[minmax(0,1fr)_minmax(0,7rem)_3rem] items-center gap-3 py-2 text-left text-[13px]">
                      <span className="truncate">{m.entry.name}</span>
                      <span className="relative h-[8px] bg-white/[0.07]">
                        <span className="absolute inset-y-0 left-0" style={{ width: `${m.score}%`, background: m.score >= threshold ? "#d8454f" : "#8fa3bd" }} />
                        <span className="absolute -inset-y-1 w-[2px] bg-[#e9d45e]" style={{ left: `${threshold}%` }} />
                      </span>
                      <span className="text-right tabular-nums">{m.score}%</span>
                    </button>
                    {open === i ? <div className="pb-3 pl-3"><p className="mb-1.5 text-[12px] text-[var(--tc-dim)]">Word by word. Legal forms such as Ltd are ignored, and “ph” is read as “f”.</p><Words match={m} /></div> : null}
                  </li>
                ))}
              </ul>
            ) : <p className="text-[13px] text-[var(--tc-soft)]">No entry scores 40% or more.</p>}
            <h3 className="tc-label mt-5">Jurisdictions</h3>
            {listed.length ? (
              <ul className="space-y-2 text-[13px]">
                {listed.map(([label, c]) => (
                  <li key={label}><span className="text-[var(--tc-dim)]">{label} </span><CountryLink name={c} /><p className="mt-0.5 text-[var(--tc-soft)]">{tiersOf(c).map((t) => `${t.group}: ${t.def.action.toLowerCase()}`).join(". ")}.</p></li>
                ))}
              </ul>
            ) : <p className="text-[13px] text-[var(--tc-soft)]">{places.home || places.load || places.discharge ? `None of the chosen countries is in a tier as of ${GEO_AS_OF}.` : "No country chosen."}</p>}
            <p className="mt-5 border-t border-[var(--tc-line)] pt-3 text-[12px] leading-[1.55] text-[var(--tc-soft)]">The watchlist holds {WATCHLIST.length} invented names, so a clear result says nothing about a real company or person. Screen real parties against the official lists.</p>
          </>
        )}
      </Panel>
    </div>
  );
}
