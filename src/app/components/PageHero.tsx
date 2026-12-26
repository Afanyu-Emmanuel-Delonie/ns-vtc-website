import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { LinkButton } from "./Button";

const patternCells = Array.from({ length: 6 }, (_, row) =>
  Array.from({ length: 6 }, (_, col) => {
    const distance = row + (5 - col);
    return Math.max(0, 1 - distance * 0.12);
  }),
).flat();

type Action = {
  href: string;
  label: string;
  variant: "primary" | "secondary" | "secondaryOnDark" | "accent";
  target?: string;
  rel?: string;
};

type Props = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  image?: string;
  actions?: Action[];
  rings?: boolean;
  backHref?: string;
  backLabel?: string;
};

const ringSizes = [
  { min: 220, max: 220 },
  { min: 360, max: 380 },
  { min: 500, max: 540 },
  { min: 640, max: 700 },
  { min: 780, max: 860 },
];

const ringSize = (min: number, max: number) =>
  `clamp(${min}px, ${((max / 1280) * 100).toFixed(1)}vw, ${max}px)`;

export default function PageHero({
  id,
  eyebrow,
  title,
  description,
  image,
  actions,
  rings = false,
  backHref,
  backLabel,
}: Props) {
  return (
    <section id={id} className="relative flex min-h-[80vh] w-full scroll-mt-28 items-center overflow-hidden bg-navy-dark sm:min-h-[80vh]">
      {image && (
        <Image
          src={image}
          alt=""
          fill
          className="object-cover object-center"
          priority
        />
      )}
      <div
        className={`absolute inset-0 ${image ? "bg-navy-dark/80" : "bg-navy-dark"}`}
      />
      {rings ? (
        <div
          className="pointer-events-none absolute right-0 bottom-0 h-0 w-0 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2"
          aria-hidden="true"
        >
          {ringSizes.map(({ min, max }) => (
            <span
              key={max}
              className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
              style={{ width: ringSize(min, max), height: ringSize(min, max) }}
            />
          ))}
          <span
            className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border border-orange/30"
            style={{
              width: ringSize(140, 160),
              height: ringSize(140, 160),
              animationDuration: "3s",
            }}
          />
          <span
            className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border border-orange/20"
            style={{
              width: ringSize(250, 288),
              height: ringSize(250, 288),
              animationDuration: "3s",
              animationDelay: "1s",
            }}
          />
        </div>
      ) : (
        <div
          className="pointer-events-none absolute -right-4 -top-4 grid grid-cols-6 gap-1.5"
          aria-hidden="true"
        >
          {patternCells.map((opacity, i) => (
            <span
              key={i}
              className="h-3 w-3 rounded-xs bg-white"
              style={{ opacity: opacity * 0.4 }}
            />
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto flex w-full max-w-(--container-site) flex-col items-center gap-3 px-4 pb-16 pt-28 text-center sm:px-8">
        {backHref && (
          <Link
            href={backHref}
            className="mb-2 inline-flex items-center gap-1.5 self-start font-body text-xs font-semibold uppercase tracking-widest text-white/50 transition-colors hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            {backLabel ?? "Back"}
          </Link>
        )}
        {eyebrow && (
          <span className="text-xs font-bold uppercase tracking-widest text-orange">
            {eyebrow}
          </span>
        )}
        <h1 className="max-w-5xl font-heading text-[clamp(32px,5vw,52px)] font-extrabold leading-[1.1] text-white">
          {title}
        </h1>
        {description && (
          <p className="max-w-xl font-body text-sm leading-relaxed text-white/70 sm:text-base">
            {description}
          </p>
        )}
        {actions && actions.length > 0 && (
          <div className="mt-2 flex w-full flex-col gap-3 px-6 sm:w-auto sm:flex-row sm:items-center sm:px-0">
            {actions.map((a) => (
              <LinkButton key={a.href} href={a.href} variant={a.variant} target={a.target} rel={a.rel}>
                {a.label}
              </LinkButton>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
