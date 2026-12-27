import type { Metadata } from "next";
import { CONTACT, SITE_FULL_NAME } from "../../constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_FULL_NAME} collects, uses and protects information submitted through our forms.`,
  alternates: { canonical: "/privacy-policy" },
  openGraph: { url: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="px-[clamp(16px,5vw,64px)] py-[clamp(96px,10vw,140px)]">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">Privacy Policy</h1>
        <p className="mt-4 font-body text-sm leading-relaxed text-muted">
          This policy explains how {SITE_FULL_NAME} ({CONTACT.address.full}) collects and uses the
          information you submit through our forms, including registration, contact, hiring and
          partnership requests.
        </p>

        <div className="mt-10 flex flex-col gap-8">
          <div>
            <h2 className="font-heading text-lg font-bold text-ink">What We Collect</h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-body">
              We collect the details you provide in our forms, such as your name, contact details,
              trade, experience and any files you choose to upload (for example a CV or job
              description).
            </p>
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-ink">How We Use It</h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-body">
              We use your information to respond to your request, process applications and
              registrations, and, where you&apos;ve agreed, match graduates with employers or
              share opportunities with you.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-ink">Sharing</h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-body">
              We do not sell your information. We only share your details with an employer when
              you&apos;ve given consent to do so, such as when applying for a specific opening or
              agreeing to be referred to employers looking for your trade.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-ink">Storage &amp; Access</h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-body">
              Information and files you submit are stored securely and are only accessible to
              authorised NS-VTC staff.
            </p>
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-ink">Contact Us</h2>
            <p className="mt-2 font-body text-sm leading-relaxed text-body">
              To ask about the information we hold about you, or to request it be removed, contact
              us at{" "}
              <a href={CONTACT.emailHref} className="font-semibold text-navy underline-offset-4 hover:underline">
                {CONTACT.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
