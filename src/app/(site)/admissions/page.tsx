import type { Metadata } from "next";
import PageHero from "../../components/PageHero";
import AdmissionSections from "../../components/AdmissionSections";
import FAQ from "../../components/FAQ";
import { CONTACT, admissionsFaqs } from "../../constants";

export const metadata: Metadata = {
  title: "Admissions",
  description:
    "How to apply to NS-VTC in Bugesera, Rwanda: application steps, entry requirements and accommodation for TVET, HSE and corporate training programs.",
  alternates: { canonical: "/admissions" },
  openGraph: { url: "/admissions" },
};

const whatsappMessage = encodeURIComponent(
  "Hello NS-VTC, I'd like to ask about applying for training.",
);

export default function AdmissionsPage() {
  return (
    <main>
      <PageHero
        title="Start your training at NS-VTC"
        description="See what you need, what it costs and when you can start, then apply online."
        actions={[
          { href: "/register", label: "Apply Online", variant: "accent" },
          {
            href: `https://wa.me/${CONTACT.whatsappNumber}?text=${whatsappMessage}`,
            label: "Ask on WhatsApp",
            variant: "secondaryOnDark",
            target: "_blank",
            rel: "noopener noreferrer",
          },
        ]}
        rings
      />
      <AdmissionSections applyHref="/register" applyLabel="Apply Now" />
      <FAQ items={admissionsFaqs} contactHref="/#contact" />
    </main>
  );
}
