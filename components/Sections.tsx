import Image from "next/image";
import { Reveal } from "./Reveal";
import { CorridorMap } from "./CorridorMap";
import { Globe } from "./Globe";
import {
  ABOUT_VERBATIM,
  ABOUT_PHOTOS,
  COMPANY,
  GROUP,
  HANDLING,
  INDUSTRIES,
  PRODUCTS,
  STANDPOINTS,
  TRADE_PHOTOS,
  WHAT_WE_DO,
  WORKFLOW,
} from "@/lib/content";

function Photo({
  src,
  w,
  h,
  alt,
  caption,
  note,
  className = "",
}: {
  src: string;
  w: number;
  h: number;
  alt: string;
  caption?: string;
  note?: string;
  className?: string;
}) {
  // The label is burned onto the photograph itself, not appended below it: there is no
  // scroll position, cache state or screen size at which the image can be seen without it.
  return (
    <figure className={`${caption ? "photo-caption " : ""}relative isolate overflow-hidden ${className}`}>
      <Image src={src} alt={alt} width={w} height={h} className="h-full w-full object-cover" sizes="(min-width: 1024px) 33vw, 100vw" />
      {caption ? (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 pb-5 pt-14">
          <span className="label text-ice/75">{caption}</span>
          {note ? <p className="mt-1.5 max-w-[32ch] text-[0.92rem] leading-[1.35] text-ice">{note}</p> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Label({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "light" }) {
  return <p className={`label ${tone === "dark" ? "text-ash" : "text-steel"}`}>{children}</p>;
}

/* ---- About -------------------------------------------------------------- */

export function About() {
  return (
    <section id="about" className="bg-paper py-20 lg:py-28">
      <div className="shell">
        <Reveal className="row-rule grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label>Who we are</Label>
          <div>
            <p className="max-w-[46ch] text-[clamp(1.35rem,2.35vw,2.05rem)] font-light leading-[1.22] tracking-[-0.025em] text-navy">
              The commodities trading arm of a Bahraini group that has been in business since {GROUP.parent.founded}.
            </p>
            <p className="mt-7 max-w-[64ch] text-[clamp(0.97rem,1.05vw,1.08rem)] leading-[1.72] text-ash">
              {ABOUT_VERBATIM}
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {ABOUT_PHOTOS.map((ph) => (
            <Photo key={ph.src} {...ph} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Portfolio ---------------------------------------------------------- */

export function Portfolio() {
  return (
    <section id="portfolio" className="bg-paper pb-20 lg:pb-28">
      <div className="shell">
        <Reveal className="row-rule grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label>Portfolio</Label>
          <h2 className="max-w-[20ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-navy">
            Six product lines, one desk.
          </h2>
        </Reveal>

        <ul className="mt-10 lg:mt-14">
          {PRODUCTS.map((p, i) => {
            const isSulphur = p.name === "Sulphur";
            return (
              <Reveal as="li" key={p.no} delay={i * 50} className="prow row-rule">
                <div
                  className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-5 gap-y-2.5 border-l-2 py-6 pl-4 -ml-4 lg:grid-cols-[3.5rem_minmax(0,15rem)_minmax(0,1fr)_minmax(0,21rem)] lg:gap-x-10 lg:py-7"
                  style={{ borderColor: isSulphur ? "var(--color-sulphur)" : "transparent" }}
                >
                  <span className={`label ${isSulphur ? "text-[#7d6c0e]" : "text-ash"}`}>{p.no}</span>
                  <h3 className="text-[clamp(1.12rem,1.6vw,1.5rem)] font-normal tracking-[-0.02em] text-navy">{p.name}</h3>
                  <p className="col-start-2 max-w-[48ch] text-[0.95rem] leading-[1.6] text-ash lg:col-start-3 lg:text-[1rem]">
                    {p.line}
                  </p>
                  <p className="label col-start-2 text-ash lg:col-start-4 lg:text-right">{p.detail.join(" · ")}</p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---- Trade: the map, then handling ------------------------------------- */

export function Trade() {
  return (
    <section id="trade" className="grain relative isolate overflow-hidden bg-navy py-20 lg:py-28">
      <div className="shell">
        <Reveal className="row-rule-dark grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label tone="light">How it moves</Label>
          <div>
            <h2 className="max-w-[18ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-ice">
              Refinery to market, through Baku.
            </h2>
            <p className="mt-6 max-w-[58ch] text-[clamp(0.97rem,1.05vw,1.08rem)] leading-[1.7] text-ice/65">
              Product is lifted at the refinery belt across the Caspian and Central Asia and traded out of Baku.
              Bahrain gives the group a second seat on the Gulf.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-10 lg:mt-14">
          <CorridorMap />
        </Reveal>

        <Reveal className="mt-10 grid sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {HANDLING.map((h) => (
            <div key={h.k} className="row-rule-dark py-7 sm:px-7 sm:first:pl-0 lg:px-8 lg:first:pl-0">
              <p className="text-[1.1rem] font-medium tracking-[-0.01em] text-ice">{h.k}</p>
              <p className="mt-3 text-[0.92rem] leading-[1.62] text-ice/55">{h.v}</p>
            </div>
          ))}
        </Reveal>

        <Reveal className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {TRADE_PHOTOS.map((ph) => (
            <Photo key={ph.src} {...ph} className="aspect-[4/5]" />
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Standpoints -------------------------------------------------------- */

export function Standpoints() {
  return (
    <section className="bg-paper py-20 lg:py-28">
      <div className="shell">
        <Reveal className="row-rule grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label>How we trade</Label>
          <h2 className="max-w-[22ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-navy">
            Fewer hands between the plant and the buyer.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-2 lg:gap-y-14">
          {STANDPOINTS.map((s, i) => (
            <Reveal key={s.no} delay={i * 60} className="row-rule pt-7">
              <p className="label text-ash">{s.no}</p>
              <h3 className="mt-4 max-w-[24ch] text-[clamp(1.1rem,1.5vw,1.38rem)] font-normal leading-[1.22] tracking-[-0.02em] text-navy">
                {s.title}
              </h3>
              <p className="mt-4 max-w-[52ch] text-[0.98rem] leading-[1.72] text-ash">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- Group -------------------------------------------------------------- */

export function Group() {
  return (
    <section id="group" className="bg-paper pb-20 lg:pb-28">
      <div className="shell">
        <Reveal className="row-rule grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label>The group</Label>
          <div>
            <h2 className="max-w-[20ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-navy">
              {GROUP.parent.name}
            </h2>
            <p className="mt-6 max-w-[58ch] text-[clamp(0.97rem,1.05vw,1.08rem)] leading-[1.7] text-ash">
              Established in {GROUP.parent.founded} and seated in {GROUP.parent.location}. Envera is its commodities
              trading company.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid lg:mt-14 lg:grid-cols-2 lg:gap-x-[4.5rem]">
          {GROUP.members.map((m, i) => (
            <Reveal key={m.name} delay={i * 70} className="row-rule flex flex-col py-8">
              <Photo src={m.photo.src} w={m.photo.w} h={m.photo.h} alt={m.photo.alt} className="aspect-[16/10]" />
              <p className="label mt-6 text-ash">{m.role}</p>
              <h3 className="mt-5 text-[clamp(1.2rem,1.75vw,1.6rem)] font-normal leading-[1.18] tracking-[-0.025em] text-navy">
                {m.name}
              </h3>
              <p className="label mt-3 text-ash">{m.place}</p>
              <p className="mt-5 max-w-[46ch] grow text-[0.98rem] leading-[1.7] text-ash">{m.blurb}</p>
              {m.href ? (
                <a
                  href={m.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="label ul-link mt-7 w-fit text-navy"
                >
                  {m.href.replace("https://", "")} ↗
                </a>
              ) : null}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- Contact ------------------------------------------------------------ */

export function Contact() {
  const lines: { k: string; v: string; href?: string }[] = [
    { k: "Head office", v: `${COMPANY.hq.city}, ${COMPANY.hq.country}` },
    { k: "Group", v: GROUP.parent.location },
  ];
  if (COMPANY.email) lines.push({ k: "Trade desk", v: COMPANY.email, href: `mailto:${COMPANY.email}` });
  if (COMPANY.phone) {
    const dialable = !COMPANY.phone.includes("*");
    lines.push({
      k: "Telephone",
      v: COMPANY.phone,
      href: dialable ? `tel:${COMPANY.phone.replace(/\s/g, "")}` : undefined,
    });
  }
  lines.push({ k: "Instagram", v: COMPANY.instagramHandle, href: COMPANY.instagram });

  return (
    <section id="contact" className="grain relative isolate overflow-hidden bg-navy-deep py-20 lg:py-28">
      <div className="pointer-events-none absolute -left-[22%] top-1/2 -z-10 -translate-y-1/2 text-ice/[0.045]">
        <Globe size={760} strokeWidth={1} className="h-[min(100vw,780px)] w-[min(100vw,780px)]" />
      </div>

      <div className="shell">
        <Reveal className="row-rule-dark grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label tone="light">Contact</Label>
          <div>
            <h2 className="max-w-[16ch] text-[clamp(1.9rem,3.9vw,3.3rem)] font-light leading-[1.02] tracking-[-0.035em] text-ice">
              Trade inquiries.
            </h2>
            <p className="mt-6 max-w-[50ch] text-[clamp(0.97rem,1.05vw,1.08rem)] leading-[1.7] text-ice/65">
              Tell us the product, the quantity and the destination. You will be answered by someone who can price it.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <dl className="mt-12 grid gap-x-8 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 xl:grid-cols-5">
            {lines.map((l) => (
              <div key={l.k} className="row-rule-dark py-7">
                <dt className="label text-steel">{l.k}</dt>
                <dd className="mt-3 text-[1.05rem] text-ice lg:text-[1.15rem]">
                  {l.href ? (
                    <a
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer noopener"
                      className="ul-link"
                    >
                      {l.v}
                    </a>
                  ) : (
                    l.v
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Industries & Markets ------------------------------------------------ */

export function Industries() {
  return (
    <section id="industries" className="bg-paper py-20 lg:py-28">
      <div className="shell">
        <Reveal className="row-rule grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label>Industries &amp; markets</Label>
          <h2 className="max-w-[26ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-navy">
            Built around <span className="whitespace-nowrap">trade-intensive</span> supply chains.
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {INDUSTRIES.map((ind, i) => (
            <Reveal key={ind.name} delay={i * 50} className="card-light flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={ind.photo.src}
                  alt={ind.photo.alt}
                  width={ind.photo.w}
                  height={ind.photo.h}
                  className="h-full w-full object-cover"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
              </div>
              <div className="flex grow flex-col p-6">
                <p className="label text-ash">0{i + 1}</p>
                <p className="mt-3 max-w-[24ch] text-[1.05rem] leading-[1.35] tracking-[-0.01em] text-navy">{ind.name}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---- How we work: the trade workflow -------------------------------------- */

export function Workflow() {
  return (
    <section id="workflow" className="bg-paper py-20 lg:py-28">
      <div className="shell">
        <Reveal className="row-rule grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label>How we work</Label>
          <h2 className="max-w-[26ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-navy">
            From a documented inquiry to shipment follow-up.
          </h2>
        </Reveal>

        <Reveal className="mt-10 lg:mt-14">
          <ol className="flex flex-col sm:grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
            {WORKFLOW.map((w, i) => (
              <li key={w.no} className="row-rule flex items-center gap-4 py-5 lg:flex-col lg:items-start lg:gap-0 lg:py-0 lg:pt-6">
                <span className="pill pill-light shrink-0 lg:mb-3">{w.no}</span>
                <p className="text-[0.98rem] leading-[1.4] tracking-[-0.01em] text-navy">{w.title}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- What we do ------------------------------------------------------------ */

export function WhatWeDo() {
  return (
    <section id="what-we-do" className="grain relative isolate overflow-hidden bg-navy-deep py-20 lg:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <Image
          src="/photos/refinery-night.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-[0.3]"
        />
        <div className="absolute inset-0 bg-navy-deep/60" />
      </div>

      <div className="shell">
        <Reveal className="row-rule-dark grid gap-8 pt-8 lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] lg:gap-14">
          <Label tone="light">What we do</Label>
          <div>
            <h2 className="max-w-[22ch] text-[clamp(1.7rem,3.1vw,2.8rem)] font-light leading-[1.06] tracking-[-0.03em] text-ice">
              Specialist support across the trade workflow.
            </h2>
            <p className="mt-6 max-w-[58ch] text-[clamp(0.97rem,1.05vw,1.08rem)] leading-[1.7] text-ice/65">
              Product sourcing, commercial discussions, documentation and shipment planning in one coordinated
              process.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-x-16 gap-y-10 lg:mt-16 lg:grid-cols-2 lg:gap-y-14">
          {WHAT_WE_DO.map((w, i) => (
            <Reveal key={w.no} delay={i * 60} className="row-rule-dark pt-7">
              <span className="pill pill-dark">{w.no}</span>
              <h3 className="mt-4 max-w-[30ch] text-[clamp(1.1rem,1.5vw,1.38rem)] font-normal leading-[1.22] tracking-[-0.02em] text-ice">
                {w.title}
              </h3>
              <p className="mt-4 max-w-[52ch] text-[0.98rem] leading-[1.72] text-ice/65">{w.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
