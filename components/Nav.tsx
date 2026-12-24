"use client";

import { useEffect, useState } from "react";
import { Lockup } from "./Globe";
import { NAV } from "@/lib/content";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
          scrolled || open ? "nav-glass" : "border-b border-transparent"
        }`}
      >
        <div className="shell flex h-16 items-center justify-between lg:h-20">
          <a href="#top" aria-label="Envera Holding, back to top">
            <Lockup />
          </a>

          <nav className="hidden items-center gap-10 lg:flex" aria-label="Sections">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="label text-ice/70 transition-colors duration-300 hover:text-ice">
                {n.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="relative z-50 flex h-10 w-10 items-center justify-center lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            <span className="relative block h-[11px] w-6">
              <span
                className={`absolute left-0 block h-px w-full bg-ice transition-transform duration-400 ${
                  open ? "top-[5px] rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 block h-px w-full bg-ice transition-transform duration-400 ${
                  open ? "top-[5px] -rotate-45" : "top-[10px]"
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      <div
        className={`fixed inset-0 z-40 bg-navy transition-opacity duration-500 lg:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="shell flex h-full flex-col justify-center gap-2 pb-16">
          {NAV.map((n, i) => (
            <a
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className="row-rule-dark py-5 text-[2rem] font-light tracking-tight text-ice"
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              <span className="label mr-4 align-middle text-steel">0{i + 1}</span>
              {n.label}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
