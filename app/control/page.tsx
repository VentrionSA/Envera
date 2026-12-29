import type { Metadata } from "next";
import { ControlApp } from "@/components/control/ControlApp";

export const metadata: Metadata = {
  title: "Trade Control",
  robots: { index: false, follow: false },
};

export default function ControlPage() {
  return <ControlApp />;
}
