import { Globe } from "./Globe";
import { COMPANY, GROUP } from "@/lib/content";

const STRIP = ["Refined fuels", "Crude & fuel oils", "Gas products", "Base oils", "Sulphur", "Urea"];

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-paper">
      {/* The mark's globe: turning, with a satellite tracking its orbit ring — a live desk, not a drawing. */}
      {/* Contained (right:0, 78vw) up to lg: landscape phones and tablets cross the sm: breakpoint on
          width alone and would otherwise pick up the desktop bleed meant for genuinely wide screens,
          pushing the globe — and the satellite's orbit — outside the frame. Only lg: (1024px+, where a
          short, wide viewport is reliably a desktop rather than a phone on its side) gets the bleed. */}
      <div className="pointer-events-none absolute right-0 top-1/2 -z-10 -translate-y-1/2 text-navy/[0.08] lg:right-[-9%]">
        <Globe
          size={880}
          strokeWidth={1}
          spin
          satellite
          glow
          className="h-[min(78vw,900px)] w-[min(78vw,900px)] lg:h-[min(112vw,900px)] lg:w-[min(112vw,900px)]"
        />
      </div>

      <div className="shell flex min-h-[100svh] flex-col justify-end pb-9 pt-28 lg:pb-12 lg:pt-32">
        <div>
          <p className="label mb-6 text-ash/70 lg:mb-7">
            {COMPANY.hq.city}, {COMPANY.hq.country}
          </p>
          <h1 className="max-w-[11ch] text-[clamp(2.25rem,5.1vw,4.3rem)] font-light leading-[1.0] tracking-[-0.035em] text-navy sm:max-w-[14ch] lg:max-w-[15ch]">
            Refined fuels, oils, gas, sulphur and urea.
          </h1>
        </div>

        <p className="mt-7 max-w-[54ch] text-[clamp(0.98rem,1.15vw,1.18rem)] leading-[1.6] text-ash lg:mt-8">
          Envera Holding trades energy products, fertilisers and industrial materials out of Central Asian
          refineries into industrial and commercial markets worldwide.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 lg:mt-10">
          <a
            href="#portfolio"
            className="inline-flex items-center justify-center gap-3 border border-navy/25 px-7 py-4 sm:justify-start text-[0.82rem] font-medium tracking-[0.1em] text-navy uppercase transition-colors duration-300 hover:border-navy/60"
          >
            Portfolio
          </a>
          <a
            href="#contact"
            className="btn-sulphur group inline-flex items-center justify-center gap-3 px-7 py-4 sm:justify-start text-[0.82rem] font-medium tracking-[0.1em] text-navy uppercase transition-colors duration-300"
          >
            Trade inquiries
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true" className="transition-transform duration-400 group-hover:translate-x-1">
              <path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </a>
        </div>

        {/* Product strip, hairline-ruled, reading like a board. */}
        <ul className="row-rule mt-11 flex flex-wrap gap-x-7 gap-y-1 pt-5 lg:mt-14 lg:justify-between lg:gap-x-4">
          {STRIP.map((s) => (
            <li key={s} className={`label py-1.5 ${s === "Sulphur" ? "text-[#b9a53a]" : "text-ash/70"}`}>
              {s}
            </li>
          ))}
        </ul>

        <p className="label row-rule mt-5 pt-4 text-ash/70">
          Sister company of {GROUP.parent.name} · Manama, Bahrain · Group established {GROUP.parent.founded}
        </p>
      </div>
    </section>
  );
}
