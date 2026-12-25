"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";
import { LinkButton } from "./Button";
import { CONTACT } from "../constants";

const steps = [
  {
    number: "01",
    title: "Choose Your Course",
    description: "Check its duration and requirements.",
    icon: <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9 2 2 4-4" />,
  },
  {
    number: "02",
    title: "Fill in the Online Form",
    description: "Add your details and upload your documents.",
    icon: <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />,
  },
  {
    number: "03",
    title: "Get Your Reference Number",
    description: "We show it on screen and email it to you.",
    icon: <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />,
  },
  {
    number: "04",
    title: "Hear From Admissions",
    description: "We contact you to confirm your place and next steps.",
    icon: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />,
  },
];

const reqIcons = {
  age: <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  education: <path d="M22 10v6M2 10l10-5 10 5-10 5-10-5ZM6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />,
  experience: <path d="M3 7h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />,
  id: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10.5" r="1.8" />
      <path d="M5 16.2c0-1.4 1.6-2.2 3.5-2.2s3.5.8 3.5 2.2M14 9h5M14 13h4" />
    </>
  ),
  safety: <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" />,
  proof: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M12 18v-6M9 15h6" />,
  documents: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
};

const documentsRow: ReqRow = {
  label: "Documents to Prepare",
  value: (
    <>
      <ul className="list-disc space-y-1 pl-4">
        <li>A copy of your ID</li>
        <li>Your certificates, if you have any</li>
        <li>A recent passport-size photo of yourself</li>
      </ul>
      <p className="mt-2">
        Clear phone photos are fine. We use your documents only to process your application.
      </p>
    </>
  ),
  icon: reqIcons.documents,
};

type ReqRow = { label: string; value: ReactNode; icon: ReactNode };

const vtcRequirements: ReqRow[] = [
  { label: "Age", value: "You must be at least 18 years old when training starts.", icon: reqIcons.age },
  { label: "Education", value: "No specific academic qualifications are required for most trades.", icon: reqIcons.education },
  { label: "Experience", value: "No previous experience is needed. We train you from the basics.", icon: reqIcons.experience },
  { label: "Identification", value: "A National ID, passport, refugee ID or other accepted ID.", icon: reqIcons.id },
  {
    label: "Safety",
    value: "You must wear the right protective equipment (PPE) during practical sessions. Basic PPE is provided by NS-VTC.",
    icon: reqIcons.safety,
  },
  documentsRow,
];

const recapRequirements: ReqRow[] = [
  { label: "Age", value: "You must be at least 18 years old when the course starts.", icon: reqIcons.age },
  {
    label: "Experience",
    value: "You already have practical experience in the trade, typically at least one year.",
    icon: reqIcons.experience,
  },
  { label: "Proof of Experience", value: "A letter from an employer, photos of past work or a reference can be used as proof.", icon: reqIcons.proof },
  { label: "Education", value: "No specific academic qualifications are required.", icon: reqIcons.education },
  { label: "Identification", value: "A National ID, passport, refugee ID or other accepted ID.", icon: reqIcons.id },
  {
    label: "Safety",
    value: "You must wear the right protective equipment (PPE) during practical sessions. Basic PPE is provided by NS-VTC.",
    icon: reqIcons.safety,
  },
  documentsRow,
];

const requirementTabs = [
  {
    key: "vtc" as const,
    label: "VTC Trades",
    intro: "For new trainees learning a trade or safety skill: Tailoring, Masonry, Welding, Carpentry, and Health & Safety (HSE).",
    rows: vtcRequirements,
  },
  {
    key: "recap" as const,
    label: "Recap Short Courses",
    intro: "For people who already do this work but have no certificate: Scaffolding, Steel Fixing and Painting.",
    rows: recapRequirements,
  },
];

type FeeRow = { course: string; duration: string; registerLabel: string };

const feeGroups: { label: string; rows: FeeRow[] }[] = [
  {
    label: "VTC Trades",
    rows: [
      { course: "Tailoring", duration: "6 Months", registerLabel: "Tailoring (6 Months)" },
      { course: "Welding", duration: "6 Months", registerLabel: "Welding (6 Months)" },
      { course: "Masonry", duration: "3 Months", registerLabel: "Masonry (3 Months)" },
      { course: "Health & Safety (HSE)", duration: "3 Months", registerLabel: "HSE Training (3 Months)" },
      { course: "Carpentry", duration: "Depends on the intake", registerLabel: "Carpentry" },
    ],
  },
  {
    label: "Recap Short Courses",
    rows: [
      { course: "Scaffolding", duration: "Depends on the intake", registerLabel: "Scaffolding" },
      { course: "Steel Fixing", duration: "Depends on the intake", registerLabel: "Steel Fixing" },
      { course: "Painting", duration: "Depends on the intake", registerLabel: "Painting" },
    ],
  },
];

type Props = { applyHref?: string; applyLabel?: string; showEyebrows?: boolean };

export default function AdmissionSections({ applyHref = "/register", applyLabel = "Apply Now", showEyebrows = true }: Props) {
  const [activeTab, setActiveTab] = useState<(typeof requirementTabs)[number]["key"]>("vtc");
  const currentTab = requirementTabs.find((t) => t.key === activeTab) ?? requirementTabs[0];

  return (
    <>
      {/* Application Process */}
      <section className="relative isolate bg-white px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto grid max-w-(--container-site) gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              {showEyebrows && <span className="text-xs font-bold uppercase tracking-widest text-orange">How It Works</span>}
              <h2 className="mt-2 font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
                How to Apply
              </h2>
              <p className="mt-4 font-body text-[15px] leading-[1.6] text-muted">
                Follow these four simple steps to secure your place at NS-VTC and begin your journey toward practical skills and professional development.
              </p>
              <div className="mt-6">
                <LinkButton href={applyHref} variant="accent">{applyLabel}</LinkButton>
              </div>
            </Reveal>
          </div>

          <RevealGroup className="divide-y divide-border">
            {steps.map((step) => (
              <RevealItem key={step.number} className="flex items-start gap-4 py-4 first:pt-0">
                <span className="mt-0.5 inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy/10 text-navy shadow-sm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {step.icon}
                  </svg>
                </span>
                <div className="pt-1">
                  <p className="font-body text-[10px] font-semibold uppercase tracking-widest text-orange">Step {step.number}</p>
                  <h3 className="mt-0.5 font-heading text-[15px] font-bold text-ink">{step.title}</h3>
                  <p className="mt-1 font-body text-xs leading-relaxed text-muted">{step.description}</p>
                </div>
                <span className="ml-auto hidden flex-none pt-1 font-heading text-2xl font-extrabold text-navy/10 sm:block" aria-hidden="true">
                  {step.number}
                </span>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* What You Need to Apply */}
      <section className="bg-white py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site) px-[clamp(16px,5vw,64px)]">
          <Reveal className="mx-auto max-w-2xl text-center">
            {showEyebrows && <span className="text-xs font-bold uppercase tracking-widest text-orange">Before You Apply</span>}
            <h2 className="mt-2 font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
              What You Need to Apply
            </h2>
            <p className="mt-4 font-body text-[15px] leading-[1.6] text-muted">
              Requirements depend on the type of course. Choose yours below.
            </p>
          </Reveal>

          <div className="mx-auto mt-10 max-w-3xl">
            <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Course types">
              {requirementTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-full px-5 py-2.5 font-body text-sm font-semibold transition-colors ${
                    activeTab === tab.key ? "bg-navy text-white" : "bg-surface text-muted hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <p className="mt-6 text-center font-body text-sm leading-relaxed text-muted">{currentTab.intro}</p>

            <RevealGroup key={currentTab.key} className="mt-6 divide-y divide-border">
              {currentTab.rows.map((req) => (
                <RevealItem key={req.label} className="flex items-start gap-4 py-4 first:pt-0">
                  <span className="mt-0.5 inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy/10 text-navy">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {req.icon}
                    </svg>
                  </span>
                  <div className="pt-1">
                    <p className="font-heading text-[15px] font-bold text-ink">{req.label}</p>
                    <p className="mt-1 font-body text-xs leading-relaxed text-muted">{req.value}</p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </section>

      {/* Help box */}
      <section className="relative isolate overflow-hidden px-[clamp(16px,5vw,64px)] py-16 text-center sm:py-24">
        <Image
          src="/assets/hero.png"
          alt=""
          fill
          className="-z-20 object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-black/80" />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center justify-center">
          <h3 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">Not Sure If You Qualify?</h3>
          <p className="mx-auto mt-3 max-w-md font-body text-sm leading-relaxed text-on-navy sm:text-base">
            Send us a message and Admissions will help you choose the right course.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LinkButton
              href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hello NS-VTC, I'm not sure which course I qualify for. Can you help?")}`}
              variant="secondaryOnDark"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ask on WhatsApp
            </LinkButton>
            <LinkButton href={applyHref} variant="accent">Apply Online</LinkButton>
          </div>
        </div>
      </section>

      {/* Training Fees */}
      <section className="bg-white px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            {showEyebrows && <span className="text-xs font-bold uppercase tracking-widest text-orange">Costs</span>}
            <h2 className="mt-2 font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
              Training Fees
            </h2>
            <p className="mt-4 font-body text-[15px] leading-[1.6] text-muted">
              See the fee for your course and what it covers. Accommodation is separate.
            </p>
          </Reveal>

          <div className="mx-auto mt-10 max-w-3xl rounded-3xl border border-border bg-surface p-6 sm:p-8">
            {feeGroups.map((group, groupIndex) => (
              <div key={group.label} className={groupIndex > 0 ? "mt-8" : ""}>
                <p className="font-body text-xs font-bold uppercase tracking-widest text-navy">{group.label}</p>
                <div className="mt-3 divide-y divide-border">
                  {group.rows.map((row) => (
                    <div key={row.course} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-heading text-[15px] font-bold text-ink">{row.course}</p>
                        <p className="mt-0.5 font-body text-xs text-muted">{row.duration}</p>
                      </div>
                      <div className="flex items-center justify-between gap-6 sm:justify-end">
                        <span className="font-heading text-sm font-bold text-todo">TBC</span>
                        <Link
                          href={`/register?course=${encodeURIComponent(row.registerLabel)}`}
                          className="font-body text-xs font-semibold text-navy transition-colors hover:text-orange"
                        >
                          Apply →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Accommodation & Location */}
      <section className="bg-white px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <div className="grid gap-6 sm:grid-cols-2">
            <Reveal>
              <div className="relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl bg-navy p-8">
                <svg viewBox="0 0 256 256" aria-hidden="true" className="pointer-events-none absolute -bottom-6 -right-6 w-40 fill-white opacity-[0.06]">
                  <path d="M 180 0 C 221.974 0 256 34.026 256 76 L 256 256 L 180 256 C 138.026 256 104 221.974 104 180 C 104 138.026 138.026 104 180 104 L 208 104 L 208 76 C 208 60.536 195.464 48 180 48 L 76 48 C 60.536 48 48 60.536 48 76 L 48 180 C 48 195.464 60.536 208 76 208 L 96 208 L 96 256 L 76 256 C 34.026 256 0 221.974 0 180 L 0 76 C 0 34.026 34.026 0 76 0 Z" />
                </svg>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-orange">Accommodation</p>
                  <h3 className="mt-1 font-heading text-xl font-extrabold text-white">Stay On Campus</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">Accommodation is available for both male and female trainees. Contact us to confirm availability and any associated costs before your intake date.</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl border border-border bg-white p-8">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-8 w-32 fill-navy opacity-[0.05]">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" fill="white" />
                </svg>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/10 text-navy">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-orange">Location</p>
                  <h3 className="mt-1 font-heading text-xl font-extrabold text-ink">Find Us</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{CONTACT.address.full}.</p>
                  <div className="mt-4 flex flex-col gap-1 text-sm">
                    {CONTACT.phones.slice(0, 2).map((phone, i) => (
                      <a key={phone} href={CONTACT.phoneHrefs[i]} className="text-muted transition-colors hover:text-navy">{phone}</a>
                    ))}
                    <a href={CONTACT.emailHref} className="text-muted transition-colors hover:text-navy">{CONTACT.email}</a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
