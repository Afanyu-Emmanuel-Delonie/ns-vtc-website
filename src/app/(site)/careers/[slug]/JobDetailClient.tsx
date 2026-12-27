"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import PageHero from "../../../components/PageHero";
import Reveal from "../../../components/Reveal";
import RevealGroup from "../../../components/RevealGroup";
import RevealItem from "../../../components/RevealItem";
import { openingKindColors, CONTACT } from "../../../constants";
import { sampleOpenings, type Opening } from "../sampleOpenings";
import { slugFromPathname } from "../../../../lib/urlSlug";

function formatDate(iso: string) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const afterApplySteps = [
  "We check your details against the requirements.",
  "If you match, we share your profile with the employer.",
  "The employer contacts the people they want to interview.",
];

export default function JobDetailClient() {
  const params = useParams<{ slug: string }>();
  const slug = slugFromPathname(params.slug);
  const [opening, setOpening] = useState<Opening | null | undefined>(undefined);
  const [others, setOthers] = useState<Opening[]>([]);

  useEffect(() => {
    // TEMP: fall back to static sample openings while the real backend has
    // none to show, so the design can be reviewed. Remove once real data flows in.
    async function load() {
      const snap = await getDoc(doc(db, "jobs", slug));
      if (!snap.exists()) {
        const sample = sampleOpenings.find((o) => o.id === slug);
        if (sample) {
          setOpening(sample);
          setOthers(sampleOpenings.filter((o) => o.id !== slug));
          return;
        }
        setOpening(null);
        return;
      }
      const o = { id: snap.id, ...snap.data() } as Opening;
      setOpening(o);
      // An opening added after the last deploy is served through the "_"
      // fallback shell (see firebase.json), whose static <title> can't
      // know its real title — set it once the live data loads.
      document.title = `${o.title} | NS-VTC`;
      const othersSnap = await getDocs(query(collection(db, "jobs"), where("archived", "==", false)));
      const realOthers = othersSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Opening)).filter((x) => x.id !== o.id);
      setOthers(realOthers.length > 0 ? realOthers : sampleOpenings.filter((s) => s.id !== o.id));
    }
    load();
  }, [slug]);

  if (opening === undefined) {
    return <div className="flex min-h-screen items-center justify-center"><p className="font-body text-sm text-muted">Loading...</p></div>;
  }
  if (opening === null) {
    return <div className="flex min-h-screen items-center justify-center"><p className="font-body text-sm text-muted">Opening not found.</p></div>;
  }

  const employer = opening.employer || "Private employer";
  const applyHref = `/careers/register?job=${opening.id}`;
  const whatsappHref = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    `Hello NS-VTC, I have a question about the ${opening.title} opening.`,
  )}`;

  const summaryItems = [
    { label: "Location", value: opening.location || "—" },
    { label: "Work Type", value: opening.workType || "—" },
    { label: "Length", value: opening.length || "—" },
    { label: "Start Date", value: formatDate(opening.startDate) || "—" },
    { label: "Pay", value: opening.pay || "Discussed with the employer" },
    { label: "People Needed", value: opening.peopleNeeded || "—" },
    { label: "Apply Before", value: formatDate(opening.closingDate) || "—" },
  ];

  const offeredItems = [
    opening.pay && `Pay: ${opening.pay}`,
    ...(opening.whatsOffered ?? []),
  ].filter(Boolean) as string[];

  return (
    <main>
      <PageHero
        backHref="/careers#openings"
        backLabel="All Openings"
        eyebrow={opening.kind}
        title={opening.title}
        description={`${employer} \u00b7 ${opening.location}`}
        actions={[
          { href: applyHref, label: "Apply Now", variant: "accent" },
          { href: whatsappHref, label: "Ask on WhatsApp", variant: "secondaryOnDark", target: "_blank", rel: "noopener noreferrer" },
        ]}
        rings
      />

      {/* Summary box */}
      <section className="px-[clamp(16px,5vw,64px)] pt-[clamp(32px,5vw,56px)]">
        <div className="mx-auto max-w-(--container-site)">
          <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-4 lg:grid-cols-7">
            {summaryItems.map((item) => (
              <div key={item.label} className="bg-white px-4 py-4">
                <p className="font-body text-[10px] font-semibold uppercase tracking-widest text-muted">{item.label}</p>
                <p className="mt-1 font-heading text-sm font-bold text-ink">{item.value}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Main content */}
      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto max-w-(--container-site)">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
            <div className="flex flex-col gap-10">
              <Reveal>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy/10 text-navy">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></svg>
                  </span>
                  <h2 className="font-heading text-xl font-bold text-ink">About the Work</h2>
                </div>
                <p className="mt-4 font-body text-sm leading-relaxed text-muted">{opening.aboutWork}</p>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy/10 text-navy">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
                  </span>
                  <h2 className="font-heading text-xl font-bold text-ink">What You Will Do</h2>
                </div>
                <ul className="mt-5 flex flex-col gap-3">
                  {(opening.whatYouWillDo ?? []).map((task, i) => (
                    <li key={task} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full bg-navy font-body text-[10px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="font-body text-sm text-ink">{task}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy/10 text-navy">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></svg>
                  </span>
                  <h2 className="font-heading text-xl font-bold text-ink">What You Need</h2>
                </div>
                <ul className="mt-5 flex flex-col gap-2">
                  {(opening.whatYouNeed ?? []).map((r) => (
                    <li key={r} className="flex items-start gap-3 rounded-control border border-border/60 px-4 py-3">
                      <svg className="mt-0.5 flex-none text-orange" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                      <span className="font-body text-sm text-ink">{r}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              {(opening.goodToHave ?? []).length > 0 && (
                <Reveal delay={0.2}>
                  <h2 className="font-heading text-xl font-bold text-ink">Good to Have</h2>
                  <p className="mt-1 font-body text-xs text-muted">Not required, but helpful.</p>
                  <ul className="mt-4 flex flex-col gap-2">
                    {opening.goodToHave.map((r) => (
                      <li key={r} className="flex items-start gap-3">
                        <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-muted" />
                        <span className="font-body text-sm text-muted">{r}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>

            <div className="lg:sticky lg:top-28 lg:self-start">
              {offeredItems.length > 0 && (
                <Reveal className="rounded-card border border-border/60 p-6">
                  <h2 className="font-heading text-base font-bold text-ink">What&rsquo;s Offered</h2>
                  <ul className="mt-5 flex flex-col gap-4">
                    {offeredItems.map((r) => (
                      <li key={r} className="flex items-center gap-3">
                        <span className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-full bg-orange/10 text-orange">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                        </span>
                        <span className="font-body text-sm text-ink">{r}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* What happens after you apply */}
      <section className="relative isolate overflow-hidden bg-navy-dark px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="pointer-events-none absolute left-0 top-0 h-full w-full max-w-xl opacity-20" aria-hidden="true">
          <Image src="/assets/what-we-train-bg.png" alt="" fill className="object-contain object-top-left" />
        </div>
        <div className="pointer-events-none absolute bottom-0 right-0 h-full w-full max-w-xl opacity-20" aria-hidden="true">
          <Image src="/assets/what-we-train-1.png" alt="" fill className="object-contain object-bottom-right" />
        </div>

        <div className="relative mx-auto max-w-(--container-site)">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-2xl font-extrabold text-white sm:text-3xl">What Happens After You Apply</h2>
          </Reveal>

          <RevealGroup className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-3">
            {afterApplySteps.map((step, i) => (
              <RevealItem key={step} className="flex flex-col items-center gap-3 text-center">
                <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-white text-sm font-bold text-navy">
                  {i + 1}
                </span>
                <p className="font-body text-sm leading-relaxed text-on-navy/80">{step}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Safety note */}
      <section className="px-[clamp(16px,5vw,64px)] pt-[clamp(32px,5vw,56px)]">
        <Reveal className="mx-auto flex max-w-(--container-site) items-start gap-3 rounded-card border border-dashed border-border bg-surface p-4">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 flex-none text-navy" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
          <div className="flex flex-col gap-1">
            <p className="font-body text-xs leading-relaxed text-ink">
              NS-VTC never asks you to pay for a job or a referral. If someone does, contact us.
            </p>
            <p className="font-body text-xs leading-relaxed text-ink">
              Applying does not guarantee an interview or a job. The employer makes the final decision.
            </p>
          </div>
        </Reveal>
      </section>

      {others.length > 0 && (
        <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
          <div className="mx-auto max-w-(--container-site)">
            <Reveal className="text-center">
              <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Other Openings</h2>
            </Reveal>
            <RevealGroup className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {others.slice(0, 4).map((p) => (
                <RevealItem key={p.id}>
                  <div className="group flex h-full flex-col rounded-card border border-border/60 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-navy/20 hover:shadow-md">
                    <span className={`w-fit rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${openingKindColors[p.kind] ?? "bg-surface text-muted"}`}>{p.kind}</span>
                    <h3 className="mt-4 font-heading text-base font-bold text-ink">{p.title}</h3>
                    <p className="mt-1 font-body text-xs font-semibold text-navy">{p.employer || "Private employer"}</p>
                    <p className="mt-3 font-body text-xs text-muted">📍 {p.location}</p>
                    <Link href={`/careers/${p.id}`} className="mt-6 font-body text-xs font-semibold text-navy hover:underline">
                      View Details &rarr;
                    </Link>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}
    </main>
  );
}
