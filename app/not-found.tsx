import type { Metadata } from "next";
import { Lockup } from "@/components/Globe";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="grain relative isolate flex min-h-svh flex-col bg-navy">
      <div className="shell flex grow flex-col justify-between py-8">
        <a href="/" aria-label="Envera Holding, home" className="w-fit">
          <Lockup />
        </a>
        <div>
          <h1 className="text-[clamp(2rem,4vw,3.3rem)] font-light leading-[1.05] tracking-[-0.035em] text-ice">Page not found.</h1>
          <p className="mt-5 max-w-[46ch] leading-[1.7] text-ice/70">The address may have changed, or the link was mistyped.</p>
          <a href="/" className="btn-sulphur mt-8 inline-flex px-7 py-4 text-[0.82rem] font-medium uppercase tracking-[0.1em] text-navy">
            Back to the home page
          </a>
        </div>
        <p className="label text-ice/50">Baku, Azerbaijan</p>
      </div>
    </main>
  );
}
