import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Products } from "@/components/Products";
import { About, Portfolio, Trade, Industries, Workflow, WhatWeDo, Standpoints, Group, Contact } from "@/components/Sections";
import { Footer } from "@/components/Footer";

export default function Page() {
  return (
    <>
      <Nav />
      <main>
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
