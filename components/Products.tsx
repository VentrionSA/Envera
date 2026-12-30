"use client";

import { useState } from "react";
import Image from "next/image";
import { Modal } from "./Modal";
import { enquiry, FEATURED_PRODUCTS, PAYMENT_TERMS, type FeaturedProduct } from "@/lib/content";
import { Reveal } from "./Reveal";

function ProductCard({ p, onOpen }: { p: FeaturedProduct; onOpen: () => void }) {
  return (
    <div className="card-dark flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={p.photo.src} alt={p.photo.alt} width={p.photo.w} height={p.photo.h} className="h-full w-full object-cover" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />
      </div>
      <div className="flex grow flex-col p-6">
        <p className="label text-steel">{p.tag}</p>
        <h3 className="mt-3 text-[1.2rem] font-normal tracking-[-0.02em] text-ice">{p.name}</h3>
        <p className="mt-3 text-[0.92rem] leading-[1.6] text-ice/60">{p.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {p.pills.map((tag) => (
            <span key={tag} className="pill pill-dark">
              {tag}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`View details: ${p.name}`}
          className="label mt-6 inline-flex w-fit items-center gap-2 border-b border-sulphur pb-1 text-sulphur transition-opacity duration-300 hover:opacity-70"
        >
          View details
          <svg width="14" height="9" viewBox="0 0 14 9" fill="none" aria-hidden="true">
            <path d="M0 4.5h12M8.5 1l3.5 3.5L8.5 8" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function ProductModal({ p, onClose }: { p: FeaturedProduct; onClose: () => void }) {
  return (
    <Modal onClose={onClose}>
      <div className="relative aspect-[16/9] overflow-hidden">
        <Image src={p.photo.src} alt={p.photo.alt} width={p.photo.w} height={p.photo.h} className="h-full w-full object-cover" sizes="640px" />
      </div>
      <div className="p-6 sm:p-8">
        <p className="label text-steel">{p.tag}</p>
        <h3 className="mt-3 text-[1.6rem] font-light tracking-[-0.025em] text-ice sm:text-[1.9rem]">{p.name}</h3>
        <p className="mt-4 max-w-[50ch] text-[0.98rem] leading-[1.68] text-ice/65">{p.summary}</p>

        <dl className="mt-7 grid gap-x-6 gap-y-3 border-t border-rule-dark pt-6 sm:grid-cols-2">
          {p.specs.map((s) => (
            <div key={s.k} className="flex items-baseline justify-between gap-4 border-b border-rule-dark/60 pb-2 sm:justify-start sm:gap-3 sm:border-none sm:pb-0">
              <dt className="label shrink-0 text-steel">{s.k}</dt>
              <dd className="text-right text-[0.92rem] text-ice/85 sm:text-left">{s.v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-7 border-t border-rule-dark pt-6">
          <p className="label text-steel">Recognised instruments of payment</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {p.terms.map((t) => (
              <span key={t} className="pill pill-dark" title={PAYMENT_TERMS[t]}>
                {t}
              </span>
            ))}
          </div>
          <p className="mt-3 max-w-[54ch] text-[0.82rem] leading-[1.6] text-ice/45">
            {p.terms.map((t) => `${t} — ${PAYMENT_TERMS[t]}`).join(" · ")}
          </p>
        </div>

        <a
          href={enquiry(`Quote request: ${p.name}`)}
          className="btn-sulphur mt-8 inline-flex items-center gap-3 px-6 py-3.5 text-[0.78rem] font-medium tracking-[0.1em] text-navy uppercase transition-colors duration-300"
        >
          Request a quote
        </a>
      </div>
    </Modal>
  );
}

export function Products() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = FEATURED_PRODUCTS.find((p) => p.id === openId) ?? null;

  return (
    <section id="products" className="grain relative isolate overflow-hidden bg-navy py-20 lg:py-28">
      <div className="shell">
        <Reveal className="row-rule-dark grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <p className="label text-steel">Featured grades</p>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-ice">
              Four grades, fully specified.
            </h2>
            <p className="mt-6 max-w-[58ch] text-[clamp(0.97rem,1.05vw,1.08rem)] leading-[1.7] text-ice/65">
              Open any grade for its full specification and the instruments of payment recognised against it.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {FEATURED_PRODUCTS.map((p) => (
            <ProductCard key={p.id} p={p} onOpen={() => setOpenId(p.id)} />
          ))}
        </Reveal>
      </div>

      {open ? <ProductModal p={open} onClose={() => setOpenId(null)} /> : null}
    </section>
  );
}
