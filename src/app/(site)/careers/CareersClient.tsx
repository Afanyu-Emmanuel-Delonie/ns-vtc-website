"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { toDriveEmbedUrl } from "../../../lib/drive";
import PageHero from "../../components/PageHero";
import Reveal from "../../components/Reveal";
import RevealGroup from "../../components/RevealGroup";
import RevealItem from "../../components/RevealItem";
import { LinkButton } from "../../components/Button";
import FAQ from "../../components/FAQ";
import { openingKindColors, careersFaqs } from "../../constants";

type Opening = {
  id: string;
  kind: "Job" | "Internship";
  title: string;
  employer: string;
  location: string;
  length: string;
  pay: string;
  closingDate: string;
  whatYouNeed: string[];
  archived: boolean;
};

function formatClosingDate(iso: string) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const openingFilters = [
  { key: "all", label: "All" },
  { key: "Job", label: "Jobs" },
  { key: "Internship", label: "Internships" },
] as const;

const careerSupport = [
  {
    title: "CV Preparation",
    description: "Get help presenting your skills, training and experience clearly.",
    link: { href: "/careers/register", label: "Register Your CV" },
    icon: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8" />,
  },
  {
    title: "Employer Connections",
    description: "We build links with contractors and companies that need skilled workers.",
    link: null,
    icon: <path d="m11 17 2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4M21 3l1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8" />,
  },
  {
    title: "Internships",
    description: "We help you find a host company and follow up during your placement.",
    link: { href: "#openings", label: "See Openings" },
    icon: <path d="M4 18v-2a8 8 0 0 1 16 0v2M2 18h20a1 1 0 0 1 0 2H2a1 1 0 0 1 0-2ZM10 10V6a2 2 0 0 1 4 0v4" />,
  },
  {
    title: "Job Referrals",
    description: "When your skills match an employer's request, we can refer you.",
    link: { href: "#how-it-works", label: "How It Works" },
    icon: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8m7.5 0 2 2 4-4" />,
  },
];

const howItWorksSteps = [
  { number: "01", label: "Register", description: "Fill in the form with your trade, experience and CV." },
  { number: "02", label: "Match", description: "We compare your skills with requests from employers." },
  { number: "03", label: "Refer", description: "When there's a good match, we contact you and share your profile with the employer." },
  { number: "04", label: "Follow Up", description: "We check how it went with you and the employer." },
];

const howItWorksColStarts = ["sm:col-start-1", "sm:col-start-2", "sm:col-start-3", "sm:col-start-4"];

type GraduateStory = {
  id: string;
  name: string;
  course: string;
  currentWork: string;
  message: string;
  photo: { url: string; alt: string };
  order: number;
};

export default function CareersClient() {
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [loadingOpenings, setLoadingOpenings] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<"all" | "Job" | "Internship">("all");
  const [showAllOpenings, setShowAllOpenings] = useState(false);
  const [stories, setStories] = useState<GraduateStory[] | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const snap = await getDocs(query(collection(db, "jobs"), where("archived", "==", false)));
        setOpenings(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Opening)));
      } catch {
        setLoadError(true);
      } finally {
        setLoadingOpenings(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    getDocs(query(collection(db, "graduateStories"), where("status", "==", "published")))
      .then((snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as GraduateStory));
        list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setStories(list);
      })
      .catch(() => setStories([]));
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const activeOpenings = openings
    .filter((o) => !o.closingDate || new Date(`${o.closingDate}T00:00:00`) >= today)
    .sort((a, b) => a.closingDate.localeCompare(b.closingDate));
  const filteredOpenings = filter === "all" ? activeOpenings : activeOpenings.filter((o) => o.kind === filter);
  const visibleOpenings = showAllOpenings ? filteredOpenings : filteredOpenings.slice(0, 6);
  const showOpeningFilters = activeOpenings.length > 4;

  return (
    <main>
      <PageHero
        title="Turn Your Training Into Work"
        description="We help NS-VTC graduates prepare their CVs, meet employers and find jobs and internships."
        actions={[
          { href: "/careers/register", label: "Register Your CV", variant: "accent" },
          { href: "#openings", label: "See Openings", variant: "secondaryOnDark" },
        ]}
        rings
      />

      {/* Career Office support */}
      <section id="placement" className="scroll-mt-24 px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Support for Your Next Step</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-muted">
              Finding work takes more than a certificate. Our Career Office helps you prepare, connect and apply.
            </p>
          </Reveal>

          <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {careerSupport.map((item) => (
              <RevealItem key={item.title}>
                <div className="flex h-full flex-col items-center gap-3 rounded-card bg-surface p-6 text-center">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-sm">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icon}</svg>
                  </span>
                  <h3 className="font-heading text-base font-bold text-ink">{item.title}</h3>
                  <p className="font-body text-xs leading-relaxed text-muted">{item.description}</p>
                  {item.link && (
                    <a href={item.link.href} className="mt-auto font-body text-xs font-semibold text-navy hover:underline">
                      {item.link.label} →
                    </a>
                  )}
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="scroll-mt-24 border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">From Your CV to an Employer</h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-muted">
              Four simple steps. You stay informed, and employers only see what you agree to share.
            </p>
          </Reveal>

          <RevealGroup className="mx-auto mt-14 flex max-w-4xl flex-col sm:hidden">
            {howItWorksSteps.map((step, i) => (
              <RevealItem key={step.number} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="h-2.5 w-2.5 flex-none bg-orange" />
                  {i < howItWorksSteps.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-navy/15" />}
                </div>
                <div className="flex flex-col gap-2 pb-8">
                  <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                  <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          <RevealGroup className="mx-auto mt-14 hidden max-w-4xl sm:grid sm:grid-cols-4 sm:grid-rows-[auto_2px_auto] sm:gap-y-0">
            {howItWorksSteps.map((step, i) => {
              const isTop = i % 2 === 0;
              return (
                <RevealItem
                  key={step.number}
                  className={`flex flex-col gap-2 ${howItWorksColStarts[i]} ${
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
                {howItWorksSteps.map((step, i) => (
                  <span
                    key={step.number}
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-orange"
                    style={{ left: `${(i + 0.5) * 25}%` }}
                  />
                ))}
              </div>
            </div>
          </RevealGroup>

          <Reveal delay={0.1} className="mx-auto mt-14 flex max-w-2xl items-start gap-3 rounded-card bg-surface p-4">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none text-navy" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <p className="font-body text-sm leading-relaxed text-ink">
              <span className="font-semibold">Good to know:</span> We provide support and referrals, but employment is not guaranteed. The employer makes the final hiring decision.
            </p>
          </Reveal>

          <Reveal delay={0.15} className="mt-10 flex justify-center">
            <LinkButton href="/careers/register" variant="accent">Register Your CV</LinkButton>
          </Reveal>
        </div>
      </section>

      {/* Current Openings — hidden entirely (title included) once loading
          settles with zero openings, so visitors aren't drawn to an empty
          section and stay focused on the rest of the page. */}
      {(loadingOpenings || (!loadError && activeOpenings.length > 0)) && (
        <section id="openings" className="scroll-mt-24 px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
          <div className="mx-auto max-w-(--container-site)">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Current Openings</h2>
              <p className="mt-4 font-body text-sm leading-relaxed text-muted">
                Jobs and internships shared by employers. Check the closing date before you apply.
              </p>
            </Reveal>

            {showOpeningFilters && (
              <Reveal className="mt-6 flex justify-center gap-2">
                {openingFilters.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => { setFilter(f.key); setShowAllOpenings(false); }}
                    className={`rounded-control px-3 py-1.5 font-body text-sm font-semibold transition-colors ${
                      filter === f.key ? "bg-navy text-white" : "border border-border text-ink hover:bg-surface"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </Reveal>
            )}

            <RevealGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {loadingOpenings ? (
                <div className="col-span-full flex justify-center py-12">
                  <p className="font-body text-sm text-muted">Loading openings...</p>
                </div>
              ) : filteredOpenings.length === 0 ? (
                <div className="col-span-full flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-surface py-16 text-center">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted" aria-hidden="true">
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                  </svg>
                  <p className="font-heading text-sm font-bold text-ink">No openings in this category</p>
                  <p className="max-w-xs font-body text-sm text-muted">Register your CV and we&rsquo;ll contact you when a suitable opportunity comes up.</p>
                  <LinkButton href="/careers/register" variant="accent" className="mt-2">Register Your CV</LinkButton>
                </div>
              ) : visibleOpenings.map((o) => (
                <RevealItem key={o.id}>
                  <div className="group flex h-full flex-col rounded-card border border-border/60 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-navy/20 hover:shadow-md">
                    <span className={`w-fit rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${openingKindColors[o.kind] ?? "bg-surface text-muted"}`}>
                      {o.kind}
                    </span>
                    <h3 className="mt-4 font-heading text-base font-bold text-ink">{o.title}</h3>
                    <p className="mt-1 font-body text-xs font-semibold text-navy">{o.employer || "Private employer"}</p>
                    <div className="mt-3 flex flex-col gap-1">
                      <p className="font-body text-xs text-muted">📍 {o.location}</p>
                      <p className="font-body text-xs text-muted">{o.length}</p>
                      {o.pay && <p className="font-body text-xs text-muted">{o.pay}</p>}
                    </div>
                    <p className="mt-3 font-body text-xs font-semibold text-orange">Apply before {formatClosingDate(o.closingDate)}</p>
                    <a href={`/careers/${o.id}`} className="mt-6 font-body text-xs font-semibold text-navy hover:underline">
                      View Details →
                    </a>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>

            {!showAllOpenings && filteredOpenings.length > 6 && (
              <Reveal delay={0.1} className="mt-10 flex justify-center">
                <button
                  onClick={() => setShowAllOpenings(true)}
                  className="rounded-control border border-border px-5 py-2.5 font-body text-sm font-semibold text-ink hover:bg-surface"
                >
                  View All Openings
                </button>
              </Reveal>
            )}

          </div>
        </section>
      )}

      {/* Employers */}
      <section className="relative isolate flex min-h-[45vh] items-center px-[clamp(16px,5vw,64px)] py-[clamp(64px,8vw,100px)]">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/hero.png')" }}
          role="img"
          aria-label="Trainees at NS-VTC"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-black/90 via-black/80 to-black/70" />

        <Reveal className="mx-auto flex max-w-(--container-site) flex-col items-center gap-6 text-center">
          <h2 className="font-heading text-[clamp(24px,3vw,36px)] font-extrabold leading-tight text-white">Need Skilled Workers or Want to Train Your Team?</h2>
          <p className="max-w-lg font-body text-sm leading-relaxed text-on-navy">
            Hire job-ready graduates for your next project, or let us train your current team in the skills they need.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/hire-graduates/request?need=workers" variant="accent">Hire Our Graduates</LinkButton>
            <LinkButton href="/corporate-training#request" variant="secondaryOnDark">Request a Quote</LinkButton>
          </div>
        </Reveal>
      </section>

      {/* Graduate Stories — hidden entirely while loading settles with none
          published, so visitors aren't shown an empty titled section. */}
      {(stories === null || stories.length > 0) && (
        <section id="stories" className="scroll-mt-24 border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
          <div className="mx-auto max-w-(--container-site)">
            <Reveal className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Graduate Stories</h2>
              <p className="mt-4 font-body text-sm leading-relaxed text-muted">Real graduates, real jobs.</p>
            </Reveal>

            {stories === null ? (
              <div className="mt-10 flex justify-center py-12">
                <p className="font-body text-sm text-muted">Loading...</p>
              </div>
            ) : (
              <RevealGroup className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {stories.map((g) => (
                  <RevealItem key={g.id}>
                    <div className="group relative h-96 overflow-hidden rounded-card">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={toDriveEmbedUrl(g.photo.url)}
                        alt={g.photo.alt || g.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent transition-opacity duration-300 group-hover:opacity-0" />
                      <div className="absolute inset-0 bg-black/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                      <div className="absolute inset-x-0 bottom-0 p-5 transition-opacity duration-300 group-hover:opacity-0">
                        <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 font-body text-[11px] font-semibold text-white backdrop-blur-sm">
                          {g.course}
                        </span>
                        <h3 className="mt-2 font-heading text-lg font-bold text-white">{g.name}</h3>
                        <p className="mt-1 font-body text-xs text-white/70">{g.currentWork}</p>
                      </div>

                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <p className="font-body text-sm italic leading-relaxed text-white">&ldquo;{g.message}&rdquo;</p>
                        <p className="font-heading text-sm font-bold text-white">{g.name}</p>
                      </div>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            )}
          </div>
        </section>
      )}

      <FAQ items={careersFaqs} contactHref="/contact" />
    </main>
  );
}
