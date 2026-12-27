import { Globe } from "./Globe";
import { COMPANY, GROUP } from "@/lib/content";

const STRIP = ["Refined fuels", "Crude & fuel oils", "Gas products", "Base oils", "Sulphur", "Urea"];

export function Hero() {
  return (
    <section id="top" className="grain relative isolate overflow-hidden bg-navy">
      {/* The mark's globe: turning, with a satellite tracking its orbit ring — a live desk, not a drawing. */}
      <div className="pointer-events-none absolute right-0 top-1/2 -z-10 -translate-y-1/2 text-ice/[0.09] sm:-right-[16%] lg:right-[-9%]">
        <Globe
          size={880}
          strokeWidth={1}
          spin
          satellite
          glow
          className="h-[min(78vw,900px)] w-[min(78vw,900px)] sm:h-[min(112vw,900px)] sm:w-[min(112vw,900px)]"
        />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-navy-deep to-transparent" />

      <div className="shell flex min-h-[100svh] flex-col justify-end pb-9 pt-28 lg:pb-12 lg:pt-32">
        <div>
          <p className="mb-5 flex items-center gap-2.5 lg:mb-6">
            <span className="status-dot" />
            <span className="label text-ice/80">Open to new counterparties</span>
          </p>
          <p className="label mb-6 text-steel lg:mb-7">
            {COMPANY.hq.city}, {COMPANY.hq.country}
          </p>
          <h1 className="max-w-[11ch] text-[clamp(2.25rem,5.1vw,4.3rem)] font-light leading-[1.0] tracking-[-0.035em] text-ice sm:max-w-[14ch] lg:max-w-[15ch]">
            Refined fuels, oils, gas, sulphur and urea.
          </h1>
        </div>

        <p className="mt-7 max-w-[54ch] text-[clamp(0.98rem,1.15vw,1.18rem)] leading-[1.6] text-ice/70 lg:mt-8">
          Envera Holding trades energy products, fertilisers and industrial materials out of Central Asian
          refineries into industrial and commercial markets worldwide.
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 lg:mt-10">
          <a
            href="#portfolio"
            className="inline-flex items-center justify-center gap-3 border border-ice/30 px-7 py-4 sm:justify-start text-[0.82rem] font-medium tracking-[0.1em] text-ice uppercase transition-colors duration-300 hover:border-ice/70"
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
        <ul className="row-rule-dark mt-11 flex flex-wrap gap-x-7 gap-y-1 pt-5 lg:mt-14 lg:justify-between lg:gap-x-4">
          {STRIP.map((s) => (
            <li key={s} className={`label py-1.5 ${s === "Sulphur" ? "text-[#e9d45e]/90" : "text-ice/55"}`}>
              {s}
            </li>
          ))}
        </ul>

        <p className="label row-rule-dark mt-5 pt-4 text-steel">
          Sister company of {GROUP.parent.name} · Manama, Bahrain · Group established {GROUP.parent.founded}
        </p>
      </div>
    </section>
  );
}
