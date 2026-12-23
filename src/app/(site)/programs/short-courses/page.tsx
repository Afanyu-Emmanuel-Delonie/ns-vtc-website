import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "../../../components/PageHero";
import Reveal from "../../../components/Reveal";
import RevealGroup from "../../../components/RevealGroup";
import RevealItem from "../../../components/RevealItem";
import AdmissionSections from "../../../components/AdmissionSections";
import FAQ from "../../../components/FAQ";
import { LinkButton } from "../../../components/Button";
import { tvetCourses, shortCoursesFaqs } from "../../../constants";

export const metadata: Metadata = {
  title: "Recap Short Courses | NS-VTC",
  description:
    "Short recap and certification courses in scaffolding, steel fixing and painting for experienced workers in Bugesera, Rwanda. Start anytime, no fixed duration.",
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

const colStarts = ["sm:col-start-1", "sm:col-start-2", "sm:col-start-3"];

export default function ShortCoursesPage() {
  return (
    <main>
      <PageHero
        title="Already Skilled? Get Certified."
        description="Prove the skills you already have with a recognised certificate."
        actions={[
          { href: "/register", label: "Apply Now", variant: "accent" },
          { href: "/#contact", label: "Ask a Question", variant: "secondaryOnDark" },
        ]}
        rings
      />

      {/* Course cards */}
      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink sm:text-3xl">Choose Your Recap Course</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-body">
              Prove the skills you already have with a recognised certificate.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 justify-items-center">
            {recapCourses.map((course) => (
              <RevealItem key={course.slug}>
                <Link
                  id={course.slug}
                  href={`/register?course=${encodeURIComponent(course.registerLabel)}`}
                  className="group relative flex h-full w-full scroll-mt-28 flex-col overflow-hidden rounded-card transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="pointer-events-none absolute -right-2 -top-2 z-10 grid grid-cols-5 gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {patternCells.map((op, i) => (
                      <span key={i} className="h-2.5 w-2.5 rounded-xs bg-white" style={{ opacity: op }} />
                    ))}
                  </div>

                  <div className="relative h-60 w-full flex-none">
                    <Image src={course.image} alt={course.title} fill className="object-cover" />
                  </div>

                  <div className="relative flex flex-1 flex-col gap-3 bg-surface p-6 transition-colors duration-200 group-hover:bg-ink/5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-ink">{course.title}</h3>
                      <span className="rounded-full bg-navy/10 px-2 py-0.5 font-body text-xs font-semibold text-navy">
                        Application Open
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
      <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink sm:text-3xl">From Experience to Certificate</h2>
          </Reveal>

          {/* Mobile vertical roadmap */}
          <RevealGroup className="mx-auto mt-14 flex max-w-4xl flex-col sm:hidden">
            {steps.map((step, i) => (
              <RevealItem key={step.number} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="h-2.5 w-2.5 flex-none bg-orange" />
                  {i < steps.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-navy/15" />}
                </div>
                <div className="flex flex-col gap-2 pb-8">
                  <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                  <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          {/* Desktop horizontal roadmap */}
          <RevealGroup className="mx-auto mt-14 hidden max-w-4xl sm:grid sm:grid-cols-3 sm:grid-rows-[auto_2px_auto] sm:gap-y-0">
            {steps.map((step, i) => {
              const isTop = i % 2 === 0;
              return (
                <RevealItem
                  key={step.number}
                  className={`flex flex-col gap-2 ${colStarts[i]} ${
                    isTop ? "sm:row-start-1 sm:self-end sm:pb-8" : "sm:row-start-3 sm:self-start sm:pt-8"
                  }`}
                >
                  <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                  <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
                </RevealItem>
              );
            })}

            <div className="col-span-3 row-start-2">
              <div className="relative h-0.5 w-full bg-navy/15">
                {steps.map((step, i) => (
                  <span
                    key={step.number}
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-orange"
                    style={{ left: `${(i + 0.5) * (100 / steps.length)}%` }}
                  />
                ))}
              </div>
            </div>
          </RevealGroup>

          <Reveal delay={0.1} className="mt-14 flex justify-center">
            <LinkButton href="/register" variant="accent">Apply Now</LinkButton>
          </Reveal>
        </div>
      </section>

      <AdmissionSections applyHref="/register" applyLabel="Apply Now" showEyebrows={false} />

      <FAQ items={shortCoursesFaqs} contactHref="/#contact" />
    </main>
  );
}
