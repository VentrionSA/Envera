"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { HERO_SLIDES } from "@/lib/content";

const INTERVAL_MS = 6000;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const reducedMotion = useRef(false);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion.current) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-navy">
      {HERO_SLIDES.map((slide, i) => (
        <div
          key={slide.src}
          className="absolute inset-0 transition-opacity duration-[1400ms] ease-in-out"
          style={{ opacity: i === index ? 1 : 0 }}
          aria-hidden={i !== index}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            width={slide.w}
            height={slide.h}
            priority={i === 0}
            sizes="100vw"
            className="h-full w-full object-cover"
            style={{ objectPosition: slide.position }}
          />
        </div>
      ))}

      {/* A constant scrim, not one tuned per photo: readability has to hold for every slide, including
          ones added later, so it never depends on how bright or dark a given photograph happens to be. */}
      <div className="absolute inset-0 bg-navy/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy-deep/35 to-navy/25" />
      <div className="absolute inset-0 bg-gradient-to-b from-navy-deep/55 via-transparent to-transparent" />

      {/* Slide indicators, decorative only. */}
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2 lg:bottom-8">
        {HERO_SLIDES.map((slide, i) => (
          <span
            key={slide.src}
            className="h-1 rounded-full transition-all duration-500"
            style={{ width: i === index ? "22px" : "8px", backgroundColor: i === index ? "#e9f0fa" : "rgba(233,240,250,0.35)" }}
          />
        ))}
      </div>
    </div>
  );
}
