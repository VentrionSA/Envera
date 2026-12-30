"use client";

import type { ReactNode } from "react";
import { party, strictest, vessel, type Status } from "@/lib/control/engine";
import { useDesk, type Pick } from "./state";

// Validated together on the #121821 surface for colour-blind and normal vision; always paired with a shape or word.
export const STATUS_COLOR: Record<Status, string> = { Clear: "#4a86cf", Review: "#b89c22", Locked: "#d8454f" };
export const STATUSES: Status[] = ["Clear", "Review", "Locked"];
export const TIER_NOTE = ["No tier", "Tier 1: blocked", "Tier 2: enhanced checks", "Tier 3: FATF listed"];

export function StatusMark({ status }: { status: Status }) {
  const c = STATUS_COLOR[status];
  return (
    <svg viewBox="0 0 10 10" className="h-[10px] w-[10px] shrink-0" aria-hidden>
      {status === "Clear" ? <circle cx="5" cy="5" r="3.6" fill="none" stroke={c} strokeWidth="2" /> : status === "Review" ? <path d="M5 0.6 9.6 9.4H0.4Z" fill={c} /> : <rect x="0.8" y="0.8" width="8.4" height="8.4" fill={c} />}
    </svg>
  );
}

export function StatusTag({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <StatusMark status={status} />
      {status}
    </span>
  );
}

/** Anything named on the desk is a way in to its record. */
export function Go({ to, children, className = "" }: { to: Pick; children: ReactNode; className?: string }) {
  const { select } = useDesk();
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); select(to); }} className={`tc-link text-left ${className}`}>
      {children}
    </button>
  );
}

export function PartyLink({ id }: { id: string }) {
  return <Go to={{ type: "party", id }}>{party.get(id)!.name}</Go>;
}
export function VesselLink({ id }: { id: string }) {
  return <Go to={{ type: "vessel", id }}>{vessel.get(id)!.name}</Go>;
}
export function CountryLink({ name }: { name: string }) {
  const t = strictest(name);
  if (name === "Not recorded") return <span className="text-[var(--tc-dim)]">{name}</span>;
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <Go to={{ type: "country", id: name }}>{name}</Go>
      {t ? <span className="tc-chip">Tier {t}</span> : null}
    </span>
  );
}

export function Panel({ title, note, action, children, className = "", bodyClass = "" }: { title: string; note?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={`tc-panel flex min-w-0 flex-col ${className}`}>
      <header className="flex items-start justify-between gap-3 px-4 pb-2 pt-3">
        <div className="min-w-0">
          <h2 className="text-[13px] font-medium text-[var(--tc-ink)]">{title}</h2>
          {note ? <p className="mt-0.5 text-[12px] leading-[1.45] text-[var(--tc-dim)]">{note}</p> : null}
        </div>
        {action}
      </header>
      <div className={`min-h-0 flex-1 ${bodyClass}`}>{children}</div>
    </section>
  );
}
