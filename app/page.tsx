import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { About, Portfolio, Trade, Standpoints, Group, Contact } from "@/components/Sections";
import { Footer } from "@/components/Footer";

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Portfolio />
        <Trade />
        <Standpoints />
        <Group />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
