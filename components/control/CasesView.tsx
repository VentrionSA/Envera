"use client";

import { useMemo } from "react";
import { DEALS } from "@/lib/control/data";
import { KIND_LABEL, download, freedBy, type Finding } from "@/lib/control/engine";
import { mt, sum, useDesk } from "./state";
import { Panel, StatusTag } from "./ui";

const held = (f: Finding) => sum(DEALS.filter((d) => f.dealIds.includes(d.id)));
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

function Queue({ list, empty }: { list: Finding[]; empty: string }) {
  const { select, pick, decisions, threshold, stakes } = useDesk();
  const freed = useMemo(() => new Map(list.map((f) => [f.id, sum(freedBy(f.id, { threshold, stakes, decisions }))])), [list, threshold, stakes, decisions]);
  if (!list.length) return <p className="px-4 pb-4 text-[13px] text-[var(--tc-soft)]">{empty}</p>;
  return (
    <div className="overflow-x-auto pb-2">
      <table className="tc-table min-w-[780px]">
        <thead><tr><th>Subject</th><th>Found by</th><th>What was found</th><th>Effect</th><th className="text-right">Touches</th><th className="text-right">Release frees</th></tr></thead>
        <tbody>
          {[...list].sort((a, b) => freed.get(b.id)! - freed.get(a.id)! || held(b) - held(a)).map((f) => (
            <tr key={f.id} data-on={pick?.type === "finding" && pick.id === f.id} onClick={() => select({ type: "finding", id: f.id })}>
              <td><button type="button" className="tc-link text-left">{f.title}</button></td>
              <td className="whitespace-nowrap">{KIND_LABEL[f.kind]}</td>
              <td className="text-[var(--tc-soft)]">{f.why}</td>
              <td>{decisions[f.id] ? (decisions[f.id].outcome === "released" ? "Released" : <StatusTag status="Locked" />) : <StatusTag status={f.effect} />}</td>
              <td className="whitespace-nowrap text-right tabular-nums">{mt(held(f))}</td>
              <td className="whitespace-nowrap text-right tabular-nums">{decisions[f.id] ? "Decided" : freed.get(f.id) ? mt(freed.get(f.id)!) : "Nothing alone"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CasesView() {
  const { result, decisions, log } = useDesk();
  const decided = result.findings.filter((f) => decisions[f.id]);
  return (
    <div className="space-y-2 p-2">
      <Panel title={`Waiting for a decision: ${result.open.length}`} note="Ordered by the tonnage a release would free. Select a case for its evidence and decision"><Queue list={result.open} empty="Every finding has been decided." /></Panel>
      <Panel title={`Decided: ${decided.length}`}><Queue list={decided} empty="Decisions you make appear here and can be reopened." /></Panel>
      <Panel
        title="Audit log"
        note="Every decision with its reason and the alert line at the time. Kept in this browser only"
        action={log.length ? <button type="button" onClick={() => download("trade-control-audit-demo.csv", [["DEMONSTRATION DATA"], ["Time (UTC)", "Action", "Subject", "Detail"], ...log.map((l) => [l.at, l.action, l.subject, l.detail])])} className="tc-btn">Export CSV</button> : null}
        bodyClass="overflow-x-auto pb-2"
      >
        {log.length ? (
          <table className="tc-table min-w-[620px]">
            <thead><tr><th>Time</th><th>Action</th><th>Subject</th><th>Detail</th></tr></thead>
            <tbody>{log.map((l, i) => <tr key={i} className="tc-still"><td className="whitespace-nowrap tabular-nums">{when(l.at)}</td><td>{l.action}</td><td>{l.subject}</td><td className="text-[var(--tc-soft)]">{l.detail}</td></tr>)}</tbody>
          </table>
        ) : <p className="px-4 pb-4 text-[13px] text-[var(--tc-soft)]">Nothing logged yet.</p>}
      </Panel>
    </div>
  );
}
