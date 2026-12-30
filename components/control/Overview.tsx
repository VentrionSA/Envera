"use client";

import { useMemo, useState, type PointerEvent } from "react";
import { DEALS, PARTIES, type Deal } from "@/lib/control/data";
import { BEST, dealRoute, download, monthLabel, party, port, vessel, type Status } from "@/lib/control/engine";
import { DEFAULT_THRESHOLD, mt, sum, useDesk } from "./state";
import { Panel, STATUS_COLOR, STATUSES, StatusMark, StatusTag } from "./ui";

function Kpis() {
  const { deals, result, filters, toggle, setView, clearFilters } = useDesk();
  const total = sum(deals);
  const by = (s: Status) => deals.filter((d) => result.status.get(d.id) === s);
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-5">
      <button type="button" onClick={clearFilters} className="tc-panel tc-tile">
        <span className="tc-tile-label">{total === sum(DEALS) ? "On the book" : "In this selection"}</span>
        <span className="tc-figure">{mt(total)}</span>
        <span className="tc-tile-note">{deals.length} of {DEALS.length} deals</span>
      </button>
      {STATUSES.map((s) => (
        <button key={s} type="button" aria-pressed={filters.status === s} onClick={() => toggle("status", s)} className="tc-panel tc-tile">
          <span className="tc-tile-label"><StatusMark status={s} />{s === "Clear" ? "Clear to execute" : s === "Review" ? "Under review" : "Locked"}</span>
          <span className="tc-figure">{mt(sum(by(s)))}</span>
          <span className="tc-tile-note">{by(s).length} {by(s).length === 1 ? "deal" : "deals"}, {total ? Math.round((sum(by(s)) / total) * 100) : 0}% of tonnage</span>
        </button>
      ))}
      <button type="button" onClick={() => setView("cases")} className="tc-panel tc-tile col-span-2 xl:col-span-1">
        <span className="tc-tile-label">Waiting for a decision</span>
        <span className="tc-figure">{result.open.length}</span>
        <span className="tc-tile-note">Open the case queue →</span>
      </button>
    </div>
  );
}

/** Tonnage by month, stacked by status. The outline is the whole book; the fill is what the filters leave. */
function ByMonth() {
  const { deals, result, filters, toggle } = useDesk();
  const months = [...new Set(DEALS.map((d) => d.month))].sort();
  const max = Math.max(...months.map((m) => sum(DEALS.filter((d) => d.month === m))));
  return (
    <Panel title="Tonnage by loading month" note="Select a segment to filter everything else" bodyClass="px-4 pb-3">
      <div className="flex h-[190px] items-end gap-3">
        {months.map((m) => {
          const all = sum(DEALS.filter((d) => d.month === m));
          const here = deals.filter((d) => d.month === m);
          return (
            <div key={m} className="flex h-full min-w-0 flex-1 flex-col justify-end">
              <p className="mb-1 text-center text-[12px] tabular-nums text-[var(--tc-soft)]">{Math.round(sum(here) / 1000)}k</p>
              <div className="relative mx-auto flex w-full max-w-[52px] flex-col-reverse gap-[2px] bg-white/[0.05]" style={{ height: `${(all / max) * 78}%` }}>
                {STATUSES.map((s) => {
                  const t = sum(here.filter((d) => result.status.get(d.id) === s));
                  return t ? (
                    <button
                      key={s}
                      type="button"
                      title={`${monthLabel(m)}, ${s.toLowerCase()}: ${mt(t)}`}
                      aria-label={`${monthLabel(m)}, ${s}: ${mt(t)}. Filter`}
                      onClick={() => { toggle("month", m); if (filters.status !== s) toggle("status", s); }}
                      className="tc-mark w-full"
                      style={{ height: `${(t / all) * 100}%`, background: STATUS_COLOR[s] }}
                    />
                  ) : null;
                })}
              </div>
              <button type="button" aria-pressed={filters.month === m} onClick={() => toggle("month", m)} className="tc-axis mt-1.5 text-center">{monthLabel(m)}</button>
            </div>
          );
        })}
      </div>
      <p className="mt-2 flex flex-wrap gap-4 text-[12px] text-[var(--tc-soft)]">{STATUSES.map((s) => <StatusTag key={s} status={s} />)}</p>
    </Panel>
  );
}

function ByCountry() {
  const { deals, filters, toggle } = useDesk();
  const country = (d: Deal) => port.get(d.discharge)!.country;
  const rows = [...new Set(DEALS.map(country))].map((c) => ({ c, all: sum(DEALS.filter((d) => country(d) === c)), here: sum(deals.filter((d) => country(d) === c)) })).sort((a, b) => b.all - a.all);
  return (
    <Panel title="Tonnage by discharge country" note="Pale bar: whole book. Solid bar: this selection" bodyClass="px-2 pb-3">
      {rows.map((r) => (
        <button key={r.c} type="button" aria-pressed={filters.country === r.c} onClick={() => toggle("country", r.c)} className="tc-row grid w-full grid-cols-[6.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 px-2 py-[7px] text-left text-[13px]">
          <span className="truncate">{r.c}</span>
          <span className="relative h-[12px]">
            <span className="absolute inset-y-0 left-0 rounded-r-[3px] bg-white/[0.09]" style={{ width: `${(r.all / rows[0].all) * 100}%` }} />
            <span className="absolute inset-y-0 left-0 rounded-r-[3px] bg-[#8fa3bd] transition-[width] duration-300" style={{ width: `${(r.here / rows[0].all) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums text-[var(--tc-soft)]">{mt(r.here)}</span>
        </button>
      ))}
    </Panel>
  );
}

/** Every party at its best watchlist score, with the alert line to drag. The trade-off is counted, not described. */
export function ScoreStrip() {
  const { threshold, setThreshold, select, pick, decisions } = useDesk();
  const FROM = 40;
  const x = (n: number) => ((n - FROM) / (100 - FROM)) * 100;
  const dots = useMemo(() => {
    const placed: { score: number; row: number }[] = [];
    return PARTIES.map((p) => ({ p, m: BEST.get(p.id)! })).filter((d) => d.m.score >= FROM).sort((a, b) => a.m.score - b.m.score).map((d) => {
      let row = 0;
      while (placed.some((o) => o.row === row && Math.abs(o.score - d.m.score) < 4)) row++;
      placed.push({ score: d.m.score, row });
      return { ...d, row };
    });
  }, []);
  const count = (t: number) => dots.filter((d) => d.m.score >= t).length;
  const low = PARTIES.length - dots.length;
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointermove" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.parentElement!.getBoundingClientRect();
    setThreshold(Math.max(70, Math.min(99, Math.round(FROM + ((e.clientX - r.left) / r.width) * (100 - FROM)))));
  };
  return (
    <Panel
      title="Watchlist match by party"
      note={<>At {threshold}%, {count(threshold)} of {PARTIES.length} names alert. At 75% it would be {count(75)}; at 95%, {count(95)}.</>}
      action={threshold !== DEFAULT_THRESHOLD ? <button type="button" onClick={() => setThreshold(DEFAULT_THRESHOLD)} className="tc-btn">Back to {DEFAULT_THRESHOLD}%</button> : null}
      bodyClass="px-6 pb-3"
    >
      <div className="relative h-[124px] border-b border-[var(--tc-line)]">
        <div className="absolute inset-y-0 right-0 bg-[#d8454f]/[0.09]" style={{ left: `${x(threshold)}%` }} />
        {dots.map(({ p, m, row }) => {
          const over = m.score >= threshold;
          const free = decisions[`name:${p.id}`]?.outcome === "released";
          return (
            <button
              key={p.id}
              type="button"
              title={`${p.name}: ${m.score}% to “${m.entry.name}”${over && free ? ", released" : ""}`}
              aria-label={`${p.name}, ${m.score}% match`}
              onClick={() => select({ type: "party", id: p.id })}
              className="absolute z-30 grid h-6 w-6 -translate-x-1/2 place-items-center"
              style={{ left: `${x(m.score)}%`, bottom: 4 + row * 20 }}
            >
              <span className={`block h-[11px] w-[11px] ${over ? "" : "rounded-full"} ${pick?.type === "party" && pick.id === p.id ? "outline outline-2 outline-offset-2 outline-[var(--color-sulphur)]" : ""}`} style={over && !free ? { background: STATUS_COLOR.Locked } : { background: "#8fa3bd" }} />
            </button>
          );
        })}
        <div
          role="slider" tabIndex={0} aria-label="Alert line" aria-valuemin={70} aria-valuemax={99} aria-valuenow={threshold}
          onKeyDown={(e) => { const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (by) { e.preventDefault(); setThreshold(Math.max(70, Math.min(99, threshold + by))); } }}
          onPointerDown={drag} onPointerMove={drag} className="absolute inset-y-0 z-20 w-6 -translate-x-1/2 cursor-ew-resize touch-none" style={{ left: `${x(threshold)}%` }}>
          <span className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[var(--color-sulphur)]" />
          <span className="absolute left-1/2 top-0 -translate-x-1/2 rounded-[2px] bg-[var(--color-sulphur)] px-1.5 py-0.5 text-[12px] font-medium leading-none tabular-nums text-[#14181f]">{threshold}%</span>
        </div>
      </div>
      <div className="relative mt-1 h-4 text-[12px] tabular-nums text-[var(--tc-dim)]">
        {[40, 60, 80, 100].map((n) => <span key={n} className="absolute -translate-x-1/2" style={{ left: `${x(n)}%` }}>{n}%</span>)}
      </div>
      <p className="mt-1 text-[12px] text-[var(--tc-dim)]">{low} more names score under {FROM}%. Drag the yellow line; 85 to 90% is usual.</p>
    </Panel>
  );
}

const COLUMNS: { key: string; label: string; value: (d: Deal, s: Status) => string | number; right?: boolean }[] = [
  { key: "ref", label: "Deal", value: (d) => d.id },
  { key: "status", label: "Status", value: (_, s) => STATUSES.indexOf(s) },
  { key: "seller", label: "Seller", value: (d) => party.get(d.sellerId)!.name },
  { key: "buyer", label: "Buyer", value: (d) => party.get(d.buyerId)!.name },
  { key: "route", label: "Route", value: dealRoute },
  { key: "vessel", label: "Vessel", value: (d) => vessel.get(d.vesselId)!.name },
  { key: "month", label: "Loads", value: (d) => d.month },
  { key: "tonnes", label: "Tonnes", value: (d) => d.tonnes, right: true },
];

function DealTable() {
  const { deals, result, select, pick } = useDesk();
  const [sort, setSort] = useState({ key: "status", dir: -1 });
  const st = (d: Deal) => result.status.get(d.id)!;
  const col = COLUMNS.find((c) => c.key === sort.key)!;
  const rows = [...deals].sort((a, b) => {
    const [x, y] = [col.value(a, st(a)), col.value(b, st(b))];
    return (x < y ? -1 : x > y ? 1 : 0) * sort.dir || a.id.localeCompare(b.id);
  });
  const save = () => download("trade-control-deals-demo.csv", [["DEMONSTRATION DATA"], COLUMNS.map((c) => c.label), ...rows.map((d) => COLUMNS.map((c) => (c.key === "status" ? st(d) : c.value(d, st(d)))))]);
  return (
    <Panel title="Deals" note="Select a row for its record, or a heading to sort" action={<button type="button" onClick={save} className="tc-btn">Export CSV</button>} bodyClass="overflow-x-auto pb-2">
      <table className="tc-table min-w-[860px]">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th key={c.key} aria-sort={sort.key === c.key ? (sort.dir > 0 ? "ascending" : "descending") : undefined} className={c.right ? "text-right" : ""}>
                <button type="button" onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? -s.dir : 1 }))}>
                  {c.label}{sort.key === c.key ? (sort.dir > 0 ? " ↑" : " ↓") : ""}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.id} data-on={pick?.type === "deal" && pick.id === d.id} onClick={() => select({ type: "deal", id: d.id })}>
              <td><button type="button" className="tc-link tabular-nums">{d.id}</button></td>
              <td><StatusTag status={st(d)} /></td>
              <td>{party.get(d.sellerId)!.name}</td>
              <td>{party.get(d.buyerId)!.name}</td>
              <td>{dealRoute(d)}</td>
              <td>{vessel.get(d.vesselId)!.name}</td>
              <td className="whitespace-nowrap">{monthLabel(d.month)}</td>
              <td className="text-right tabular-nums">{d.tonnes.toLocaleString("en-GB")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length ? <p className="px-4 py-6 text-[13px] text-[var(--tc-soft)]">No deals fit these filters. Clear one above to widen the selection.</p> : null}
    </Panel>
  );
}

export function Overview() {
  return (
    <div className="space-y-2 p-2">
      <Kpis />
      <div className="grid gap-2 lg:grid-cols-2 2xl:grid-cols-3">
        <ByMonth />
        <ByCountry />
        <div className="grid lg:col-span-2 2xl:col-span-1"><ScoreStrip /></div>
      </div>
      <DealTable />
    </div>
  );
}
