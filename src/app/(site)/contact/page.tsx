import type { Metadata } from "next";
import PageHero from "../../components/PageHero";
import Contact from "../../components/Contact";
import Reveal from "../../components/Reveal";
import { CONTACT } from "../../constants";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with NS-VTC in Bugesera, Rwanda. Call, message us on WhatsApp, email, or visit our campus.",
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact" },
};

const whatsappHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
  "Hello NS-VTC, I'd like to get in touch.",
)}`;

export default function ContactPage() {
  return (
    <main>
      <PageHero
        title="Get in Touch"
        description="Questions about training, admissions or hiring our graduates? Call, message us on WhatsApp, or visit our campus in Bugesera."
        actions={[
          { href: CONTACT.primaryPhoneHref, label: "Call Us", variant: "accent" },
          { href: whatsappHref, label: "Ask on WhatsApp", variant: "secondaryOnDark", target: "_blank", rel: "noopener noreferrer" },
        ]}
        rings
      />

      <Contact />

      {/* Map */}
      <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="overflow-hidden rounded-card border border-border">
            <iframe
              title="NS-VTC campus location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT.address.full)}&output=embed`}
              width="100%"
              height="420"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>
        </div>
      </section>
    </main>
  );
}
