"use client";

import Image from "next/image";
import Link from "next/link";
import PageHero from "../../components/PageHero";
import Reveal from "../../components/Reveal";
import RevealGroup from "../../components/RevealGroup";
import RevealItem from "../../components/RevealItem";
import { LinkButton } from "../../components/Button";
import GraduateStories from "../../components/GraduateStories";
import RequestForm from "../../components/RequestForm";

const REQUEST_HREF = "/corporate-training#request";
const SAFETY_TRAINING_HREF = "/corporate-training?need=training&service=safety#request";
const SKILLS_TRAINING_HREF = "/corporate-training?need=training&service=skills#request";
const WORKERS_INTERNS_HREF = "/hire-graduates/request?need=workers";
const ONSITE_TRAINING_HREF = "/corporate-training?need=training&location=site#request";
const CENTRE_TRAINING_HREF = "/corporate-training?need=training&location=centre#request";
const WORKERS_HREF = "/hire-graduates/request?need=workers";

const corporateAreas = [
  { id: "safety-training", title: "Safety Training", description: "Customized HSE training and safety awareness sessions.", icon: <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" />, requestLabel: "Request Safety Training", requestHref: SAFETY_TRAINING_HREF },
  { id: "skills-training", title: "Skills Training and Assessment", description: "Construction trades, employee skills assessment and workforce capacity development.", icon: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />, requestLabel: "Request Skills Training", requestHref: SKILLS_TRAINING_HREF },
  { id: undefined, title: "Workers and Interns", description: "Graduate referrals and internship coordination.", icon: <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />, requestLabel: "Request Workers or Interns", requestHref: WORKERS_INTERNS_HREF },
];

const whereWeTrain = [
  {
    title: "At Your Site",
    text: "Our trainers come to you and train your team around your own tasks, equipment and risks.",
    bestFor: ["Larger teams", "Crews that can't leave site", "Site-specific risks"],
    youProvide: "a safe practice area, a space for briefings and time for your workers to attend",
    buttonLabel: "Request On-Site Training",
    href: ONSITE_TRAINING_HREF,
    icon: (
      <>
        <path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
        <path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0" />
      </>
    ),
  },
  {
    title: "At Our Centre",
    text: "Your team trains in our workshops and practice areas in Rilima, Bugesera, away from daily site pressure.",
    bestFor: ["Smaller groups", "Hands-on trade practice", "No training space on-site"],
    youProvide: "a list of participants and transport to the centre",
    buttonLabel: "Request Training at Our Centre",
    href: CENTRE_TRAINING_HREF,
    icon: (
      <>
        <path d="M8 9l5 5v7h-5v-4m0 4h-5v-7l5 -5m1 1v-6a1 1 0 0 1 1 -1h10a1 1 0 0 1 1 1v17h-8" />
        <path d="M13 7l0 .01" />
        <path d="M17 7l0 .01" />
        <path d="M17 11l0 .01" />
        <path d="M17 15l0 .01" />
      </>
    ),
  },
];

const process = [
  { number: "01", label: "Send Your Request" },
  { number: "02", label: "We Discuss Your Needs" },
  { number: "03", label: "You Receive a Proposal and Quotation" },
  { number: "04", label: "We Deliver the Training" },
  { number: "05", label: "You Receive a Report and Certificates" },
];

const colStarts = ["sm:col-start-1", "sm:col-start-2", "sm:col-start-3", "sm:col-start-4", "sm:col-start-5"];

export default function CorporateTrainingClient() {
  return (
    <main>
      <PageHero
        title="Safety and skills training for your workforce"
        description="Practical training for construction companies, contractors, NGOs and institutions, at our centre in Bugesera or on your site."
        actions={[
          { href: REQUEST_HREF, label: "Request a Quote", variant: "accent" },
          { href: "#hire-graduates", label: "Hire Our Graduates", variant: "secondaryOnDark" },
        ]}
        rings
      />

      {/* Training Areas */}
      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink sm:text-3xl">What We Offer</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-muted">
              We recognise that a skilled workforce is essential for productivity, efficiency and safety. Our training is tailored to your organisation&rsquo;s needs.
            </p>
          </Reveal>
          <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {corporateAreas.map((area, i) => (
              <RevealItem key={area.title}>
                <div id={area.id} className="group relative flex h-full scroll-mt-28 flex-col gap-4 overflow-hidden rounded-card border border-border p-6 transition-all duration-200 hover:-translate-y-1 hover:border-navy/30 hover:shadow-md">
                  <span className="absolute right-5 top-5 font-heading text-3xl font-extrabold text-navy/5 transition-colors group-hover:text-navy/10" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy/10 text-navy">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {area.icon}
                    </svg>
                  </span>
                  <div className="relative flex h-full flex-col">
                    <p className="font-heading text-sm font-bold text-ink">{area.title}</p>
                    <p className="mt-2 font-body text-xs leading-relaxed text-muted">{area.description}</p>
                    <Link
                      href={area.requestHref}
                      className="mt-4 inline-flex w-fit items-center gap-1 font-body text-xs font-semibold text-navy transition-colors hover:text-navy-dark"
                    >
                      {area.requestLabel}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </Link>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Where We Train */}
      <section id="where-we-train" className="relative isolate scroll-mt-28 overflow-hidden bg-navy-dark px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="pointer-events-none absolute left-0 top-0 h-full w-full max-w-xl opacity-20" aria-hidden="true">
          <Image src="/assets/what-we-train-bg.png" alt="" fill className="object-contain object-top-left" />
        </div>
        <div className="pointer-events-none absolute bottom-0 right-0 h-full w-full max-w-xl opacity-20" aria-hidden="true">
          <Image src="/assets/what-we-train-1.png" alt="" fill className="object-contain object-bottom-right" />
        </div>

        <div className="relative mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-white sm:text-3xl">Where We Train</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-on-navy/70">
              Choose the option that suits your team. We can also combine both.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {whereWeTrain.map((option) => (
              <RevealItem key={option.title}>
                <div className="flex h-full flex-col gap-5 rounded-card border border-white/10 bg-white/5 p-6 sm:p-8">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {option.icon}
                    </svg>
                  </span>

                  <div>
                    <h3 className="font-heading text-xl font-bold text-white">{option.title}</h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-on-navy/70">{option.text}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {option.bestFor.map((tag) => (
                      <span key={tag} className="rounded-full bg-white/10 px-3 py-1 font-body text-xs font-medium text-white">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <p className="font-body text-xs leading-relaxed text-on-navy/60">
                    <span className="font-semibold text-on-navy/80">You provide:</span> {option.youProvide}.
                  </p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal delay={0.1} className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            {whereWeTrain.map((option, i) => (
              <LinkButton key={option.buttonLabel} href={option.href} variant={i === 0 ? "primary" : "secondaryOnDark"}>
                {option.buttonLabel}
              </LinkButton>
            ))}
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink sm:text-3xl">How It Works</h2>
          </Reveal>

          {/* Mobile vertical roadmap */}
          <RevealGroup className="mx-auto mt-14 flex max-w-4xl flex-col sm:hidden">
            {process.map((step, i) => (
              <RevealItem key={step.number} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="h-2.5 w-2.5 flex-none bg-orange" />
                  {i < process.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-navy/15" />}
                </div>
                <div className="flex flex-col gap-2 pb-8">
                  <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          {/* Desktop horizontal roadmap */}
          <RevealGroup className="mx-auto mt-14 hidden max-w-6xl sm:grid sm:grid-cols-5 sm:grid-rows-[auto_2px_auto] sm:gap-y-0">
            {process.map((step, i) => {
              const isTop = i % 2 === 0;
              return (
                <RevealItem
                  key={step.number}
                  className={`flex flex-col gap-2 pr-4 ${colStarts[i]} ${
                    isTop ? "sm:row-start-1 sm:self-end sm:pb-8" : "sm:row-start-3 sm:self-start sm:pt-8"
                  }`}
                >
                  <h3 className="font-heading text-base font-extrabold text-ink">{step.label}</h3>
                </RevealItem>
              );
            })}

            <div className="col-span-5 row-start-2">
              <div className="relative h-0.5 w-full bg-navy/15">
                {process.map((step, i) => (
                  <span
                    key={step.number}
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-orange"
                    style={{ left: `${(i + 0.5) * (100 / process.length)}%` }}
                  />
                ))}
              </div>
            </div>
          </RevealGroup>

          <Reveal delay={0.1} className="mt-14 flex justify-center">
            <LinkButton href={REQUEST_HREF} variant="accent">Request a Quote</LinkButton>
          </Reveal>
        </div>
      </section>

      {/* Hire Our Graduates */}
      <section id="hire-graduates" className="relative isolate flex min-h-[55vh] scroll-mt-28 items-center px-[clamp(16px,5vw,64px)] py-[clamp(64px,8vw,100px)]">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/hero.png')" }}
          role="img"
          aria-label="Trainees at NS-VTC"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black/90 via-black/80 to-black/70" />

        <Reveal className="mx-auto flex max-w-(--container-site) flex-col items-center gap-6 text-center">
          <h2 className="font-heading text-[clamp(24px,3vw,36px)] font-extrabold leading-tight text-white">
            Hire Our Graduates
          </h2>
          <p className="max-w-lg font-body text-sm leading-relaxed text-on-navy">
            Tell us the trade, number of workers, site and start date. We refer suitable candidates, and the final decision is yours.
          </p>
          <LinkButton href={WORKERS_HREF} variant="accent">Request Workers</LinkButton>
        </Reveal>
      </section>

      <GraduateStories title="What Our Clients Say" audience="client" />

      <RequestForm />
    </main>
  );
}
