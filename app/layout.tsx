import type { Metadata, Viewport } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-face", display: "swap" });

const description =
  "Envera Holding is the commodities trading arm of Vision Holding Company W.L.L. of Bahrain. Refined fuels, crude and fuel oils, gas products, base oils, sulphur and urea, out of Central Asian refineries into industrial and commercial markets worldwide.";

export const metadata: Metadata = {
  metadataBase: new URL("https://envera.vercel.app"),
  title: {
    default: "Envera Holding — Commodities trading, Baku",
    template: "%s — Envera Holding",
  },
  description,
  openGraph: {
    title: "Envera Holding — Commodities trading, Baku",
    description,
    type: "website",
    locale: "en",
    siteName: "Envera Holding",
    url: "/",
    // public/og.jpg is a snapshot of the home page itself at the Open Graph frame.
    // Kept a small JPEG: WhatsApp skips preview images that are too heavy.
    images: [{ url: "/og.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "Envera Holding — refined fuels, oils, gas, sulphur and urea" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Envera Holding — Commodities trading, Baku",
    description,
    images: ["/og.jpg"],
  },
  alternates: { canonical: "/" },
  icons: { icon: "/mark.png", apple: "/mark.png" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#03173c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
