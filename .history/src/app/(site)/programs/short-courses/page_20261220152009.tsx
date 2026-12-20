import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "../../../components/PageHero";
import Reveal from "../../../components/Reveal";
import RevealGroup from "../../../components/RevealGroup";
import RevealItem from "../../../components/RevealItem";
import AdmissionSections from "../../../components/AdmissionSections";
import { tvetCourses } from "../../../constants";

export const metadata: Metadata = {
  title: "Recap Short Courses | NS-VTC",
  description:
    "Short recap and certification courses in scaffolding, steel fixing and painting for experienced workers in Bugesera, Rwanda. Rolling enrolment, no fixed duration.",
  alternates: { canonical: "/programs/short-courses" },
  openGraph: { url: "/programs/short-courses" },
};

const recapCourses = tvetCourses.filter((c) => c.group === "recap");

const steps = [
  {
    number: "01",
    label: "Skills Assessment",
    description: "We review what you already know and do on site, and identify any gaps.",
  },
  {
    number: "02",
    label: "Recap Training",
    description: "Short, practical sessions to strengthen technique and close those gaps.",
  },
  {
    number: "03",
    label: "Certification",
    description: "Leave with a recognised certificate proving your skill level.",
  },
];

const patternCells = Array.from({ length: 25 }, (_, i) => {
  const row = Math.floor(i / 5);
  const col = i % 5;
  return Math.max(0, 1 - (row + (4 - col)) * 0.16);
});

export default function ShortCoursesPage() {
  return (
    <main>
      <PageHero
        eyebrow="Recap Short Courses"
        title="Already Skilled? Get Certified."
        description="Short recap and certification courses for workers who already have hands-on experience."
        actions={[
          { href: "/register", label: "Apply Now", variant: "accent" },
          { href: "/#contact", label: "Ask a Question", variant: "secondaryOnDark" },
        ]}
      />

      {/* Course cards */}
      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink sm:text-3xl">Choose Your Recap Course</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-body">
              Rolling enrolment — training length depends on your starting skill level.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 justify-items-center">
            {recapCourses.map((course) => (
              <RevealItem key={course.slug}>
                <Link
                  href={`/programs/${course.slug}`}
                  className="group relative flex h-full w-full flex-col overflow-hidden rounded-card transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="pointer-events-none absolute -right-2 -top-2 z-10 grid grid-cols-5 gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {patternCells.map((op, i) => (
                      <span key={i} className="h-2.5 w-2.5 rounded-xs bg-white" style={{ opacity: op }} />
                    ))}
                  </div>

                  <div className="relative h-48 w-full flex-none">
                    <Image src={course.image} alt={course.title} fill className="object-cover" />
                  </div>

                  <div className="relative flex flex-1 flex-col gap-3 bg-surface p-6 transition-colors duration-200 group-hover:bg-ink/5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-ink">{course.title}</h3>
                      <span className="rounded-full bg-navy/10 px-2 py-0.5 font-body text-xs font-semibold text-navy">
                        Rolling Enrolment
                      </span>
                    </div>

                    <p className="relative font-body text-xs leading-relaxed text-muted">{course.tagline}</p>

                    <span className="relative mt-auto font-body text-xs font-semibold text-navy transition-colors group-hover:underline">
                      Apply Now &rarr;
                    </span>
                  </div>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border bg-surface px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-orange">How It Works</span>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink sm:text-3xl">From Experience to Certificate</h2>
          </Reveal>

          <RevealGroup className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-8 sm:grid-cols-3">
            {steps.map((step) => (
              <RevealItem key={step.number} className="flex flex-col items-center gap-3 text-center">
                <span className="font-heading text-3xl font-extrabold text-orange/70">{step.number}</span>
                <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <AdmissionSections applyHref="/register" applyLabel="Apply Now" />
    </main>
  );
}
