import type { Metadata } from "next";
import HireGraduatesClient from "./HireGraduatesClient";

export const metadata: Metadata = {
  title: "Hire Our Graduates",
  description:
    "Hire skilled, safety-trained NS-VTC graduates for your site or team in Rwanda. Tell us the trade, how many workers you need and when they should start.",
  alternates: { canonical: "/hire-graduates" },
  openGraph: { url: "/hire-graduates" },
};

export default function HireGraduatesPage() {
  return <HireGraduatesClient />;
}
