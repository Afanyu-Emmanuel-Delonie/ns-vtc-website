"use client";

import Link from "next/link";
import Image from "next/image";
import PageHero from "../../components/PageHero";
import Reveal from "../../components/Reveal";
import RevealGroup from "../../components/RevealGroup";
import RevealItem from "../../components/RevealItem";
import { LinkButton } from "../../components/Button";
import FAQ from "../../components/FAQ";
import { CONTACT, hireGraduatesFaqs } from "../../constants";

const whatsappHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
  "Hello NS-VTC, I'd like to hire skilled graduates for my team.",
)}`;

const trades = [
  { trade: "Masonry", slug: "masonry", trainedTo: "Lay bricks and blocks, mix mortar and plaster walls", image: "/assets/courses/masonry.jpeg" },
  { trade: "Steel Fixing", slug: "steel-fixing", trainedTo: "Cut, bend, place and tie reinforcement steel", image: "/assets/courses/steel-fixing.jpeg" },
  { trade: "Scaffolding", slug: "scaffolding", trainedTo: "Erect, inspect and dismantle scaffolding safely", image: "/assets/courses/scaffolding.jpeg" },
  { trade: "Welding", slug: "welding", trainedTo: "Cut, join and fabricate metal", image: "/assets/courses/welding.png" },
  { trade: "Carpentry", slug: "carpentry", trainedTo: "Make furniture and fit doors and windows", image: "/assets/courses/capentry.png" },
  { trade: "Painting", slug: "painting", trainedTo: "Prepare surfaces, mix paint and apply finishes", image: "/assets/courses/painting.png" },
  { trade: "Tailoring", slug: "tailoring", trainedTo: "Take measurements, cut patterns and sew garments", image: "/assets/courses/tailoring.jpg" },
  { trade: "Health & Safety (HSE)", slug: "hse", trainedTo: "Identify hazards, check PPE use and support site safety", image: "/assets/courses/hse.jpeg" },
];

const patternCells = Array.from({ length: 25 }, (_, i) => {
  const row = Math.floor(i / 5);
  const col = i % 5;
  return Math.max(0, 1 - (row + (4 - col)) * 0.16);
});

const requestSteps = [
  { number: "01", label: "Send Your Request", description: "Tell us the trade, number of workers, location and start date." },
  { number: "02", label: "We Check Our Graduates", description: "We look for people whose skills and location match your needs." },
  { number: "03", label: "We Refer Candidates", description: "We share the profiles of graduates who have agreed to be referred." },
  { number: "04", label: "You Interview and Decide", description: "Meet the candidates, test their skills if you wish, and choose who to hire." },
];

const requestStepColStarts = ["sm:col-start-1", "sm:col-start-2", "sm:col-start-3", "sm:col-start-4"];

const youProvide = [
  "Real tasks linked to their trade",
  "Someone to supervise them",
  "A safe workplace and a safety briefing",
  "Short feedback at the end",
];

const nsvtcHelps = [
  "Suggests trainees who match your work",
  "Agrees the dates and goals with you",
  "Prepares the trainee before they start",
  "Follows up during the internship",
];

const partnerWays = [
  {
    title: "Share Your Openings",
    description: "Send us your jobs and internships, and we'll share them with our graduates.",
    icon: <><path d="m3 11 18-5v12L3 14v-3z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></>,
  },
  {
    title: "Help Shape Our Training",
    description: "Tell us which skills your sites need, so our courses stay practical.",
    icon: <><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /></>,
  },
  {
    title: "Support Practical Learning",
    description: "Offer site visits, guest sessions, tools or materials.",
    icon: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  },
];

const whyUs = [
  {
    title: "Practical Training",
    description: "Most training happens in the workshop and on the practice site, not in a classroom.",
    icon: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  },
  {
    title: "Safety in Every Trade",
    description: "Graduates learn safe working practice and how to use the right PPE.",
    icon: <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" />,
  },
  {
    title: "Certified Skills",
    description: "You can ask to see a graduate's certificate before you decide.",
    icon: <><circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" /></>,
  },
  {
    title: "Matched to Your Needs",
    description: "We check trade, experience and location before we refer anyone.",
    icon: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="m16 11 2 2 4-4" /></>,
  },
];

export default function HireGraduatesClient() {
  return (
    <main>
      {/* TEMP: placeholder hero. Routing and the rest of this page are still being worked out. */}
      <PageHero
        title="Hire Skilled, Safety-Trained Workers"
        description="Tell us the trade, how many workers you need and when they should start. We'll refer NS-VTC graduates who match."
        actions={[
          { href: "/hire-graduates/request?need=workers", label: "Request Workers", variant: "accent" },
          { href: whatsappHref, label: "Ask on WhatsApp", variant: "secondaryOnDark", target: "_blank", rel: "noopener noreferrer" },
        ]}
        rings
      />

      {/* Trades */}
      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink sm:text-3xl">Workers for Your Site or Workshop</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-body">
              Choose a trade to see what our graduates are trained to do.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 flex flex-wrap justify-center gap-4">
            {trades.map((t) => (
              <RevealItem key={t.slug} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]">
                <Link
                  href={`/hire-graduates/request?need=workers&trade=${t.slug}`}
                  className="group relative flex h-full w-full flex-col overflow-hidden rounded-card transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="pointer-events-none absolute -right-2 -top-2 z-10 grid grid-cols-5 gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {patternCells.map((op, i) => (
                      <span key={i} className="h-2.5 w-2.5 rounded-xs bg-white" style={{ opacity: op }} />
                    ))}
                  </div>

                  <div className="relative h-48 w-full flex-none">
                    <Image src={t.image} alt={t.trade} fill className="object-cover" />
                  </div>

                  <div className="relative flex flex-1 flex-col gap-3 bg-surface p-6 transition-colors duration-200 group-hover:bg-ink/5">
                    <h3 className="font-heading text-base font-bold text-ink">{t.trade}</h3>
                    <p className="relative font-body text-xs leading-relaxed text-muted">{t.trainedTo}</p>
                    <span className="relative mt-auto font-body text-xs font-semibold text-navy transition-colors group-hover:underline">
                      Request {t.slug === "hse" ? "HSE Assistants" : `${t.trade} Workers`} &rarr;
                    </span>
                  </div>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal delay={0.1} className="mt-12 flex flex-col items-center gap-4 text-center">
            <p className="font-body text-sm text-muted">
              Need more than one trade? You can request them all in one form.
            </p>
            <LinkButton href="/hire-graduates/request?need=workers" variant="accent">Request Workers</LinkButton>
          </Reveal>
        </div>
      </section>

      {/* Why Us */}
      <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Graduates Trained for Real Sites</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-muted">
              Our graduates learn by doing, with safety built into every trade.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {whyUs.map((item) => (
              <RevealItem key={item.title}>
                <div className="flex h-full flex-col items-center gap-3 rounded-card bg-surface p-6 text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-sm">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icon}</svg>
                  </span>
                  <h3 className="font-heading text-base font-bold text-ink">{item.title}</h3>
                  <p className="font-body text-xs leading-relaxed text-muted">{item.description}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">From Your Request to Your New Worker</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-muted">
              Tell us what you need once. We&rsquo;ll check our graduates and refer suitable people.
            </p>
          </Reveal>

          {/* Mobile vertical roadmap */}
          <RevealGroup className="mx-auto mt-14 flex max-w-4xl flex-col sm:hidden">
            {requestSteps.map((step, i) => (
              <RevealItem key={step.number} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="h-2.5 w-2.5 flex-none bg-orange" />
                  {i < requestSteps.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-navy/15" />}
                </div>
                <div className="flex flex-col gap-2 pb-8">
                  <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                  <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          {/* Desktop horizontal roadmap */}
          <RevealGroup className="mx-auto mt-14 hidden max-w-4xl sm:grid sm:grid-cols-4 sm:grid-rows-[auto_2px_auto] sm:gap-y-0">
            {requestSteps.map((step, i) => {
              const isTop = i % 2 === 0;
              return (
                <RevealItem
                  key={step.number}
                  className={`flex flex-col gap-2 ${requestStepColStarts[i]} ${
                    isTop ? "sm:row-start-1 sm:self-end sm:pb-8" : "sm:row-start-3 sm:self-start sm:pt-8"
                  }`}
                >
                  <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                  <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
                </RevealItem>
              );
            })}

            <div className="col-span-4 row-start-2">
              <div className="relative h-0.5 w-full bg-navy/15">
                {requestSteps.map((step, i) => (
                  <span
                    key={step.number}
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-orange"
                    style={{ left: `${(i + 0.5) * 25}%` }}
                  />
                ))}
              </div>
            </div>
          </RevealGroup>

          <Reveal delay={0.15} className="mt-14 flex justify-center">
            <LinkButton href="/hire-graduates/request?need=workers" variant="accent">Request Workers</LinkButton>
          </Reveal>
        </div>
      </section>

      {/* Host an Intern */}
      <section className="relative isolate overflow-hidden px-[clamp(16px,5vw,64px)] py-[clamp(64px,8vw,100px)]">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/hero3.png')" }}
          role="img"
          aria-label="NS-VTC trainee at work"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black/90 via-black/80 to-black/70" />

        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">Host an Intern</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-on-navy/70">
              Give a trainee real work experience, and see how they work before you hire.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RevealItem>
              <div className="flex h-full flex-col gap-5 rounded-card border border-white/10 bg-white/5 p-6 sm:p-8">
                <h3 className="font-heading text-lg font-bold text-white">What You Provide</h3>
                <ul className="flex flex-col gap-3">
                  {youProvide.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none text-orange" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                      <span className="font-body text-sm leading-relaxed text-on-navy/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealItem>

            <RevealItem>
              <div className="flex h-full flex-col gap-5 rounded-card border border-white/10 bg-white/5 p-6 sm:p-8">
                <h3 className="font-heading text-lg font-bold text-white">How NS-VTC Helps</h3>
                <ul className="flex flex-col gap-3">
                  {nsvtcHelps.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none text-orange" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                      <span className="font-body text-sm leading-relaxed text-on-navy/80">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealItem>
          </RevealGroup>

          <Reveal delay={0.1} className="mt-10 flex justify-center">
            <LinkButton href="/hire-graduates/request?need=interns" variant="accent">Request an Intern</LinkButton>
          </Reveal>
        </div>
      </section>

      {/* Partner with Us */}
      <section id="partner" className="scroll-mt-28 border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Partner With NS-VTC</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-muted">
              Work with us to train people in the skills your industry needs.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {partnerWays.map((item) => (
              <RevealItem key={item.title}>
                <div className="flex h-full flex-col items-center gap-3 rounded-card bg-surface p-6 text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-sm">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icon}</svg>
                  </span>
                  <h3 className="font-heading text-base font-bold text-ink">{item.title}</h3>
                  <p className="font-body text-xs leading-relaxed text-muted">{item.description}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal delay={0.1} className="mt-10 flex justify-center">
            <LinkButton href="/hire-graduates/request?need=partnership" variant="accent">Become a Partner</LinkButton>
          </Reveal>
        </div>
      </section>

      <FAQ items={hireGraduatesFaqs} contactHref="/contact" />
    </main>
  );
}
