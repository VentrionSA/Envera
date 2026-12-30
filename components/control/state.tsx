"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEALS, STAKES, type BookKey, type Deal } from "@/lib/control/data";
import { evaluate, port, tonnes, type Decision, type LogEntry, type Result, type Status } from "@/lib/control/engine";

export type View = "overview" | "map" | "ownership" | "screen" | "cases";
export type Pick = { type: "party" | "vessel" | "deal" | "country" | "port" | "stake" | "finding"; id: string };
export type Filters = { book: BookKey | null; status: Status | null; month: string | null; country: string | null };
const NO_FILTERS: Filters = { book: null, status: null, month: null, country: null };
export const DEFAULT_THRESHOLD = 87;

type Saved = { threshold: number; stakes: Record<string, number>; decisions: Record<string, Decision>; log: LogEntry[] };
const EMPTY: Saved = { threshold: DEFAULT_THRESHOLD, stakes: {}, decisions: {}, log: [] };
const KEY = "envera-trade-control-demo-1";

type Desk = Saved & {
  result: Result;
  view: View;
  setView: (v: View) => void;
  pick: Pick | null;
  select: (p: Pick | null) => void;
  back: (() => void) | null;
  filters: Filters;
  toggle: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  clearFilters: () => void;
  deals: Deal[];
  setThreshold: (n: number) => void;
  setStake: (id: string, pct: number | null) => void;
  decide: (id: string, subject: string, d: Omit<Decision, "at"> | null) => void;
  reset: () => void;
  changed: boolean;
};

const Ctx = createContext<Desk | null>(null);
export const useDesk = () => useContext(Ctx)!;

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return s && typeof s.threshold === "number" ? { ...EMPTY, ...s } : EMPTY;
  } catch {
    return EMPTY;
  }
}

/** One selection and one set of filters for the whole desk, so every view answers to every other. */
export function DeskProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(load); // only ever mounted in the browser, after the gate
  const [view, setView] = useState<View>("overview");
  const [trail, setTrail] = useState<Pick[]>([]);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      // Private windows may refuse storage; the desk works without it.
    }
  }, [saved]);

  const { threshold, stakes, decisions } = saved;
  const result = useMemo(() => evaluate({ threshold, stakes, decisions }), [threshold, stakes, decisions]);
  const deals = useMemo(
    () =>
      DEALS.filter(
        (d) =>
          (!filters.book || d.book === filters.book) &&
          (!filters.status || result.status.get(d.id) === filters.status) &&
          (!filters.month || d.month === filters.month) &&
          (!filters.country || port.get(d.discharge)!.country === filters.country),
      ),
    [filters, result],
  );

  const desk: Desk = {
    ...saved,
    result,
    view,
    setView,
    pick: trail[trail.length - 1] ?? null,
    select: (p) => setTrail((t) => (!p ? [] : t[t.length - 1]?.type === p.type && t[t.length - 1]?.id === p.id ? t : [...t.slice(-12), p])),
    back: trail.length > 1 ? () => setTrail((t) => t.slice(0, -1)) : null,
    filters,
    toggle: (key, value) => setFilters((f) => ({ ...f, [key]: f[key] === value ? null : value })),
    clearFilters: () => setFilters(NO_FILTERS),
    deals,
    setThreshold: (n) => setSaved((s) => ({ ...s, threshold: n })),
    setStake: (id, pct) =>
      setSaved((s) => {
        const next = { ...s.stakes };
        if (pct === null || pct === STAKES.find((k) => k.id === id)!.pct) delete next[id];
        else next[id] = pct;
        return { ...s, stakes: next };
      }),
    decide: (id, subject, d) => {
      const at = new Date().toISOString();
      setSaved((s) => {
        const next = { ...s.decisions };
        if (d) next[id] = { ...d, at };
        else delete next[id];
        const entry: LogEntry = {
          at,
          action: d ? (d.outcome === "released" ? "Released" : "Upheld") : "Reopened",
          subject,
          detail: `${d ? [d.reason, d.note].filter(Boolean).join(". ") + ". " : ""}Threshold ${s.threshold}%`,
        };
        return { ...s, decisions: next, log: [entry, ...s.log] };
      });
    },
    reset: () => {
      setSaved(EMPTY);
      setFilters(NO_FILTERS);
      setTrail([]);
    },
    changed: threshold !== DEFAULT_THRESHOLD || !!Object.keys(stakes).length || !!saved.log.length,
  };
  return <Ctx.Provider value={desk}>{children}</Ctx.Provider>;
}

export const sum = (deals: Deal[]) => deals.reduce((n, d) => n + d.tonnes, 0);
export const mt = (n: number) => `${tonnes(n)} t`;
