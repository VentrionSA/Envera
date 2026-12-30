import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Products } from "@/components/Products";
import { About, Portfolio, Trade, Industries, Workflow, WhatWeDo, Standpoints, Group, Contact } from "@/components/Sections";
import { Footer } from "@/components/Footer";

export default function Page() {
  return (
    <>
      <a href="#main" className="label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ice focus:px-4 focus:py-3 focus:text-navy">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Portfolio />
        <Products />
        <Industries />
        <Trade />
        <WhatWeDo />
        <Workflow />
        <Standpoints />
        <Group />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
