import { Lockup } from "./Globe";
import { COMPANY, GROUP, NAV } from "@/lib/content";

export function Footer() {
  return (
    <footer className="bg-navy-deep pb-12 pt-14 lg:pb-16">
      <div className="shell">
        <div className="row-rule-dark flex flex-col gap-10 pt-10 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Lockup />
            <p className="mt-6 max-w-[34ch] text-[0.92rem] leading-[1.65] text-ice/50">
              Commodities trading. {COMPANY.hq.city}, {COMPANY.hq.country}. A company of {GROUP.parent.name},
              Manama, Bahrain.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-8 gap-y-3" aria-label="Footer">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="label text-ice/55 transition-colors duration-300 hover:text-ice">
                {n.label}
              </a>
            ))}
            <a
              href={GROUP.members[1].href ?? "#"}
              target="_blank"
              rel="noreferrer noopener"
              className="label text-ice/55 transition-colors duration-300 hover:text-ice"
            >
              Open Sea ↗
            </a>
          </nav>
        </div>

        <div className="row-rule-dark mt-10 flex flex-wrap items-center justify-between gap-3 pt-6">
          <p className="label text-ice/50">
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>
          <a href="/control" className="label text-ice/45 transition-colors duration-300 hover:text-ice/55">
            Trade Control ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
