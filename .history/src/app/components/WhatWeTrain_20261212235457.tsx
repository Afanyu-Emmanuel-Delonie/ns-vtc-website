import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";

const groups = [
  {
    label: "Recap Short Courses",
    description: "Fast-track courses for experienced workers who need their skills assessed, strengthened and certified.",
    duration: "Varies",
    image: "/assets/courses/scaffolding.jpeg",
    href: "/programs/tvet",
  },
  {
    label: "VTC Trades",
    description: "Hands-on vocational training in construction trades — welding, tailoring, carpentry, painting and more.",
    duration: "3 – 6 Months",
    image: "/assets/courses/welding.png",
    href: "/programs/tvet",
  },
  {
    label: "Corporate & Professional Training",
    description: "HSE training, skills assessment and workforce development for companies and organisations.",
    duration: "Flexible",
    image: "/assets/courses/hse.jpeg",
    href: "/programs/hse",
  },
];

export default function WhatWeTrain() {
  return (
    <section className=" px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mb-10 text-center">
          <h2 className="font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
            What We Train
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-body text-sm leading-relaxed text-muted">From short recap courses for experienced workers to full trade programmes and corporate HSE training we have a path for every learner and every organisation.</p>
        </Reveal>

        <RevealGroup className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {groups.map((group) => (
            <RevealItem key={group.label}>
              <Link href={group.href} className="group relative flex h-82 overflow-hidden rounded-card sm:h-80">
                <div className="absolute inset-0">
                  <Image
                    src={group.image}
                    alt={group.label}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="relative mt-auto flex flex-col gap-2 p-5">
                  <div className="flex items-end justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-white">{group.label}</h3>
                    <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 font-body text-[10px] font-semibold text-white">
                      {group.duration}
                    </span>
                  </div>
                  <p className="font-body text-xs leading-relaxed text-white/70">{group.description}</p>
                  <span className="mt-1 inline-flex items-center gap-1 font-body text-xs font-semibold text-white group-hover:underline">
                    View Programmes
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
