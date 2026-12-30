"use client";

import { useState } from "react";
import {
  COMMODITY_BOOKS,
  DATA_SOURCES,
  ENTITY_INGEST,
  ESCALATION_STEPS,
  GEO_AS_OF,
  GEO_TIERS,
  FUZZY_PRESETS,
  type ScreeningStatus,
} from "@/lib/control-data";

function statusColor(status: ScreeningStatus | "Cleared" | "Under review" | "Locked" | "Active" | "Connected" | "Gap detected" | "Clear" | "Flagged") {
  switch (status) {
    case "Cleared":
    case "Clear":
    case "Active":
    case "Connected":
      return "#4ade80";
    case "Under Review":
    case "Under review":
      return "#facc15";
    case "Flagged":
    case "Locked":
    case "Gap detected":
      return "#f87171";
    default:
      return "#7d92b2";
  }
}

function StatusPill({ status }: { status: string }) {
  const color = statusColor(status as never);
  return (
    <span className="control-badge" style={{ color, borderColor: color }}>
      {status}
    </span>
  );
}

function SectionHeading({ no, title, body }: { no: string; title: string; body: string }) {
  return (
    <div className="row-rule-dark grid gap-2 pt-7 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-6">
      <span className="control-mono text-[0.7rem] text-ice/35">{no}</span>
      <div>
        <h3 className="text-[1.15rem] font-normal tracking-[-0.01em] text-ice">{title}</h3>
        <p className="mt-2 max-w-[62ch] text-[0.92rem] leading-[1.6] text-ice/55">{body}</p>
      </div>
    </div>
  );
}

export function Dashboard({ onLock }: { onLock: () => void }) {
  const [bookKey, setBookKey] = useState<"sulphur" | "urea">("sulphur");
  const [preset, setPreset] = useState<(typeof FUZZY_PRESETS)[number]["key"]>("balanced");
  const [ubo, setUbo] = useState<"idle" | "explained" | "sent">("idle");
  const [expandedDeal, setExpandedDeal] = useState<string | null>(null);

  const book = COMMODITY_BOOKS.find((b) => b.key === bookKey)!;
  const activePreset = FUZZY_PRESETS.find((p) => p.key === preset)!;

  return (
    <div className="control-grid relative isolate min-h-svh overflow-hidden bg-[#020814] pb-24">
      <div className="pointer-events-none absolute inset-0 control-scanlines opacity-40" />

      {/* Top bar */}
      <div className="relative border-b border-ice/10 bg-navy-deep/70 backdrop-blur-sm">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="control-mono flex items-center gap-2 text-[0.65rem] tracking-[0.14em] text-[#4ade80]">
              <span className="relative inline-block h-[6px] w-[6px] rounded-full bg-[#4ade80] control-pulse" />
              SYSTEM ACTIVE · DEMO SESSION
            </div>
            <h1 className="mt-2 text-[1.5rem] font-light tracking-[-0.02em] text-ice sm:text-[1.8rem]">Trade Control</h1>
            <p className="mt-1 text-[0.85rem] text-ice/50">Automated Sanctions Screening — Risk Solutions Intelligence</p>
          </div>
          <button
            type="button"
            onClick={onLock}
            className="control-mono inline-flex items-center gap-2 border border-ice/20 px-4 py-2.5 text-[0.68rem] tracking-[0.1em] text-ice/70 uppercase transition-colors duration-300 hover:border-ice/50 hover:text-ice"
          >
            Lock session
          </button>
        </div>
      </div>

      <div className="shell relative">
        {/* Commodity switch */}
        <div className="mt-8 flex gap-3">
          {COMMODITY_BOOKS.map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => setBookKey(b.key)}
              className={`label px-5 py-3 transition-colors duration-300 ${
                bookKey === b.key ? "bg-ice text-navy" : "border border-ice/20 text-ice/60 hover:border-ice/40 hover:text-ice"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <p className="mt-5 max-w-[70ch] text-[0.95rem] leading-[1.65] text-ice/60">
          Automated sanctions screening for the {book.tradeLabel.toLowerCase()}, shown here against placeholder
          counterparties, vessels and deals. Only the jurisdiction lists are real; every other figure is illustrative, and
          nothing is drawn from a live ERP, logistics system or screening provider.
        </p>

        {/* Step 1 — data sources */}
        <SectionHeading
          no="01"
          title="Connected to source data"
          body="The screening engine ingests counterparty and movement data directly from Envera's own systems, rather than from a separate manual process."
        />
        <div className="mt-5 grid gap-px bg-rule-dark sm:grid-cols-2">
          {DATA_SOURCES.map((s) => (
            <div key={s.system} className="bg-[#020814] py-5 sm:px-6 sm:first:pl-0">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.98rem] text-ice">{s.system}</p>
                <StatusPill status={s.status} />
              </div>
              <p className="mt-2 text-[0.85rem] text-ice/50">{s.detail}</p>
              <p className="control-mono mt-2 text-[0.65rem] text-ice/30">LAST SYNC: {s.lastSync.toUpperCase()}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-px bg-rule-dark lg:grid-cols-4">
          {ENTITY_INGEST.map((e) => (
            <div key={e.label} className="bg-[#020814] px-4 py-5 text-center">
              <p className="control-mono text-[0.95rem] text-ice/70">{e.count}</p>
              <p className="label mt-1 text-ice/40">{e.label}</p>
            </div>
          ))}
        </div>

        {/* Step 2 — fuzzy logic */}
        <SectionHeading
          no="02"
          title="Fuzzy matching configuration"
          body={`Company and individual names are spelled differently across documents ("Sulphur Corp" vs. "Sulfur Corporation"). Fuzzy matching catches near-identical names; the threshold balances missed risk against false positives. Recommended range: 85–90%.`}
        />
        <div className="mt-5 flex flex-wrap gap-3">
          {FUZZY_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPreset(p.key)}
              className={`border px-4 py-3 text-left transition-colors duration-300 ${
                preset === p.key ? "border-[#e9d45e] bg-[#e9d45e]/10" : "border-ice/15 hover:border-ice/35"
              }`}
            >
              <p className="text-[0.9rem] text-ice">
                {p.label} <span className="control-mono text-ice/50">· {p.threshold}%</span>
              </p>
              <p className="mt-1 text-[0.78rem] text-ice/45">{p.blurb}</p>
            </button>
          ))}
        </div>
        <div className="mt-5 border border-ice/10 bg-navy-deep/60 p-5">
          <p className="label text-ice/40">Illustrative match — from the {book.label.toLowerCase()} book below</p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.92rem] text-ice/80">
            <span className="control-mono rounded bg-black/30 px-2.5 py-1">“{book.watchlistExample.watchlistEntry}”</span>
            <span className="text-ice/30">vs.</span>
            <span className="control-mono rounded bg-black/30 px-2.5 py-1">“{book.watchlistExample.candidate}”</span>
            <span className="control-mono text-[#f87171]">→ {book.watchlistExample.score}% match</span>
            <StatusPill status={book.watchlistExample.score >= activePreset.threshold ? "Flagged" : "Cleared"} />
          </div>
          <p className="mt-2 text-[0.8rem] text-ice/40">
            At the current {activePreset.label.toLowerCase()} threshold ({activePreset.threshold}%), this pair would
            be {book.watchlistExample.score >= activePreset.threshold ? "flagged for review." : "left clear."}
          </p>
        </div>

        {/* Counterparty screening table */}
        <SectionHeading
          no=""
          title={`${book.label} counterparty screening`}
          body="Buyers, sellers, ship brokers and freight forwarders currently on file for this book, with their fuzzy-match result against the sanctions and watchlist data the engine is configured against."
        />
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="label text-ice/35">
                <th className="row-rule-dark pb-3 pr-4 font-normal">Entity</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">Role</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">Match score</th>
                <th className="row-rule-dark pb-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {book.counterparties.map((c) => (
                <tr key={c.name} className="align-top">
                  <td className="row-rule-dark py-3 pr-4 text-ice">
                    {c.name}
                    {c.note ? <p className="mt-1 text-[0.78rem] text-ice/40">{c.note}</p> : null}
                  </td>
                  <td className="row-rule-dark py-3 pr-4 text-ice/60">{c.role}</td>
                  <td className="control-mono row-rule-dark py-3 pr-4 text-ice/60">{c.matchScore === null ? "—" : `${c.matchScore}%`}</td>
                  <td className="row-rule-dark py-3">
                    <StatusPill status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Step 3 — escalation */}
        <SectionHeading
          no="03"
          title="Escalation protocol"
          body="A match doesn't stop the system — it routes the decision to a person, with the full reasoning attached, so the trade can't execute by default and the record stands up to an auditor or a bank."
        />
        <ol className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {ESCALATION_STEPS.map((s) => (
            <li key={s.no}>
              <span className="control-mono text-[0.95rem] text-[#4ade80]">{s.no}</span>
              <p className="mt-2 text-[0.95rem] text-ice">{s.title}</p>
              <p className="mt-1.5 text-[0.82rem] leading-[1.5] text-ice/50">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 overflow-x-auto">
          <p className="label text-ice/40">Audit trail (demo)</p>
          <table className="mt-3 w-full min-w-[720px] border-collapse text-left text-[0.85rem]">
            <thead>
              <tr className="label text-ice/35">
                <th className="row-rule-dark pb-3 pr-4 font-normal">Entity</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">Score</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">Triggered by</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">Reviewer</th>
                <th className="row-rule-dark pb-3 font-normal">Action</th>
              </tr>
            </thead>
            <tbody>
              {book.auditTrail.map((a, i) => (
                <tr key={i}>
                  <td className="row-rule-dark py-3 pr-4 text-ice/80">{a.entity}</td>
                  <td className="control-mono row-rule-dark py-3 pr-4 text-ice/60">{a.matchScore}%</td>
                  <td className="row-rule-dark py-3 pr-4 text-ice/50">{a.triggeredBy}</td>
                  <td className="row-rule-dark py-3 pr-4 text-ice/50">{a.reviewer}</td>
                  <td className="row-rule-dark py-3 text-ice/50">{a.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Geo-fencing */}
        <SectionHeading
          no=""
          title="Geo-fencing & enhanced due diligence"
          body="Regions carry different exposure to sanctions evasion and political instability. The engine applies a different due-diligence bar by tier, rather than one rule for every jurisdiction."
        />
        <div className="mt-5 grid gap-px bg-rule-dark lg:grid-cols-3">
          {GEO_TIERS.map((t) => (
            <div key={t.tier} className="bg-[#020814] py-5 lg:px-6 lg:first:pl-0">
              <p className="label text-ice/40">{t.tier}</p>
              <p className="mt-2 text-[0.95rem] text-ice">{t.label}</p>
              <p className="mt-2 text-[0.82rem] text-ice/50">{t.action}</p>
              {t.groups.map((g) => (
                <div key={g.label} className="mt-5">
                  <p className="control-mono text-[0.68rem] text-ice/55">
                    {g.label} · {g.names.length}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {g.names.map((n) => (
                      <li key={n} className="border border-ice/15 px-2 py-1 text-[0.76rem] text-ice/75">
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[0.76rem]">
                {t.sources.map((src) => (
                  <a key={src.label} href={src.href} target="_blank" rel="noreferrer noopener" className="text-[#e9d45e]/80 underline underline-offset-4 hover:text-[#e9d45e]">
                    {src.label} ↗
                  </a>
                ))}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 mb-8 max-w-[90ch] text-[0.78rem] leading-[1.6] text-ice/50">
          Jurisdictions as of {GEO_AS_OF}: a dated snapshot, not a live feed. Where a jurisdiction appears in more than
          one tier, the strictest applies. Confirm against the linked official source before relying on it.
        </p>

        {/* Corporate veil / UBO */}
        <SectionHeading
          no=""
          title="Seeing through corporate veils"
          body='Shell companies and layered ownership can hide who actually benefits from a trade. The "50% Rule" treats an entity as sanctioned if a sanctioned person owns 50% or more of it, directly or indirectly — so ownership has to be traced, not just the counterparty’s own name checked.'
        />
        <div className="mt-5 border border-ice/10 bg-navy-deep/60 p-6">
          <p className="text-[0.95rem] text-ice">Beneficial-ownership investigation</p>
          <p className="mt-2 max-w-[62ch] text-[0.85rem] leading-[1.6] text-ice/55">
            Taps into global corporate registries and proprietary ownership-intelligence databases to identify the
            individuals who actually control a counterparty — the only reliable way to catch a sanctioned person or
            official hiding behind a shell structure before they profit from a trade.
          </p>
          <button
            type="button"
            onClick={() => setUbo(ubo === "idle" ? "explained" : ubo)}
            className="control-mono mt-5 inline-flex items-center gap-2 border border-ice/25 px-5 py-3 text-[0.72rem] tracking-[0.08em] text-ice uppercase transition-colors duration-300 hover:border-ice/50"
          >
            Request beneficial-ownership investigation
          </button>

          {ubo !== "idle" ? (
            <div className="mt-5 border-t border-ice/10 pt-5">
              <p className="text-[0.85rem] leading-[1.65] text-ice/60">
                This button does not call any external registry yet. When wired up, it will send a request to
                Envera's corporate-intelligence investigator, who runs the deeper ownership trace — public filings,
                proprietary ownership databases and sanctions-adjacency checks — and returns a finding before the
                counterparty is cleared or escalated further.
              </p>
              {ubo === "explained" ? (
                <button
                  type="button"
                  onClick={() => setUbo("sent")}
                  className="control-mono mt-4 text-[0.7rem] tracking-[0.08em] text-[#e9d45e] underline underline-offset-4"
                >
                  Simulate sending this request (demo)
                </button>
              ) : (
                <p className="control-mono mt-4 text-[0.7rem] tracking-[0.08em] text-[#4ade80]">
                  REQUEST LOGGED (DEMO) · REF ENV-UBO-00128 · ROUTED TO CORPORATE INTELLIGENCE
                </p>
              )}
            </div>
          ) : null}
        </div>

        {/* Maritime */}
        <SectionHeading
          no=""
          title="Maritime compliance & vessel screening"
          body='In bulk cargo, the vessel is its own risk. Sanctioned or complicit ships often switch off AIS tracking — "going dark" — around ship-to-ship transfers, and a clean counterparty means little if the vessel carrying the cargo has a flagged history or owner.'
        />
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="label text-ice/35">
                <th className="row-rule-dark pb-3 pr-4 font-normal">Vessel</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">AIS status</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">Last gap</th>
                <th className="row-rule-dark pb-3 pr-4 font-normal">Last port call</th>
                <th className="row-rule-dark pb-3 font-normal">Ownership</th>
              </tr>
            </thead>
            <tbody>
              {book.vessels.map((v) => (
                <tr key={v.imo} className="align-top">
                  <td className="row-rule-dark py-3 pr-4 text-ice">
                    {v.name}
                    <p className="control-mono mt-1 text-[0.72rem] text-ice/35">{v.imo} · {v.flag}</p>
                  </td>
                  <td className="row-rule-dark py-3 pr-4">
                    <StatusPill status={v.aisStatus} />
                  </td>
                  <td className="control-mono row-rule-dark py-3 pr-4 text-ice/60">{v.lastGapHours ? `${v.lastGapHours}h dark` : "—"}</td>
                  <td className="row-rule-dark py-3 pr-4 text-ice/60">{v.lastPort}</td>
                  <td className="row-rule-dark py-3">
                    <StatusPill status={v.ownershipStatus} />
                    {v.ownershipNote ? <p className="mt-1 max-w-[26ch] text-[0.76rem] text-ice/40">{v.ownershipNote}</p> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[0.78rem] text-ice/35">
          AIS-gap monitoring and port-call history are standard inputs in modern maritime sanctions screening (cf.
          Lloyd's List Intelligence reporting on AIS "dark activity"). Figures shown here are illustrative, not live
          tracking data.
        </p>

        {/* Deal lock */}
        <SectionHeading
          no=""
          title="Deal status"
          body="Screening runs in the background on every deal. The moment a risk is detected, the deal locks — it cannot be executed until compliance clears it, so a flagged trade can't go through by accident."
        />
        <div className="mt-5 divide-y divide-ice/10 border border-ice/10">
          {book.deals.map((d) => {
            const isOpen = expandedDeal === d.ref;
            return (
              <div key={d.ref}>
                <button
                  type="button"
                  onClick={() => setExpandedDeal(isOpen ? null : d.status === "Locked" ? d.ref : null)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition-colors duration-300 hover:bg-ice/[0.03]"
                >
                  <span className="control-mono text-[0.85rem] text-ice/70">{d.ref}</span>
                  <span className="text-[0.9rem] text-ice/80">{d.counterparty}</span>
                  <span className="control-mono text-[0.82rem] text-ice/50">{d.volume}</span>
                  <StatusPill status={d.status} />
                </button>
                {isOpen && d.lockReason ? (
                  <div className="border-t border-ice/10 bg-black/20 px-5 py-4">
                    <p className="label text-[#f87171]">Locked — pending compliance clearance</p>
                    <p className="mt-2 text-[0.85rem] leading-[1.6] text-ice/60">{d.lockReason}</p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
