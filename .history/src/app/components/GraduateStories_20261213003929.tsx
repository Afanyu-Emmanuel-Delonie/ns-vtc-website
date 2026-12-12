"use client";

import { useState } from "react";
import Image from "next/image";
import Reveal from "./Reveal";

type Story = {
  name: string;
  role: string;
  quote: string;
  image: string;
};

type Partner = {
  name: string;
  logo?: string;
};

// PREVIEW DATA ONLY — for layout review before real content exists.
// Real stories and partner logos must be shown only with the person's or
// company's permission. Replace every entry below with confirmed content
// (or clear the arrays) before this section goes live.
const stories: Story[] = [
  {
    name: "Jean Mugisha",
    role: "Welding Graduate, Class of 2025",
    quote: "The hands-on workshops gave me the confidence to walk onto a job site and work safely from day one.",
    image: "/assets/about.png",
  },
  {
    name: "Alice Uwase",
    role: "Masonry Graduate, Class of 2025",
    quote: "NS-VTC didn't just teach me a trade — they helped me register my CV and connect with my first employer.",
    image: "/assets/about1.png",
  },
  {
    name: "Eric Habimana",
    role: "HSE Graduate, Class of 2024",
    quote: "The safety training here is taken seriously. It's the reason contractors trust NS-VTC graduates on site.",
    image: "/assets/about2.png",
  },
];

const partners: Partner[] = [
  { name: "Sample Construction Co." },
  { name: "Sample Engineering Ltd." },
  { name: "Sample Builders Group" },
];

export default function GraduateStories() {
  const [index, setIndex] = useState(0);

  if (stories.length === 0 && partners.length === 0) return null;

  const story = stories[index];
  const imageOnLeft = index % 2 === 0;

  return (
    <section className=" px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        {stories.length > 0 && (
          <>
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-orange">Hear From Our Community</span>
              <h2 className="mt-2 font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
               Hear From Our Community
              </h2>
              <p className="mx-auto mt-3 max-w-xl font-body text-sm leading-relaxed text-muted">
                Real experiences from graduates and partners who have trained, hired and worked with NS-VTC.
              </p>
            </Reveal>

            <Reveal className="mt-10 grid grid-cols-1 items-center gap-8 sm:grid-cols-2">
              <div className={`relative h-72 w-full overflow-hidden rounded-card ${imageOnLeft ? "" : "sm:order-2"}`}>
                <Image
                  src={story.image}
                  alt={story.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <div>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="text-navy/20" aria-hidden="true">
                  <path d="M7 7h4v6a4 4 0 0 1-4 4H6v-2h1a2 2 0 0 0 2-2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm10 0h4v6a4 4 0 0 1-4 4h-1v-2h1a2 2 0 0 0 2-2h-2a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
                </svg>
                <p className="mt-3 font-body text-lg italic leading-relaxed text-ink">
                  &ldquo;{story.quote}&rdquo;
                </p>
                <p className="mt-5 font-heading text-base font-bold text-ink">{story.name}</p>
                <p className="font-body text-sm text-muted">{story.role}</p>
              </div>
            </Reveal>

            {stories.length > 1 && (
              <div className="mt-8 flex items-center justify-center gap-5">
                <button
                  type="button"
                  aria-label="Previous story"
                  onClick={() => setIndex((i) => (i - 1 + stories.length) % stories.length)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-navy transition-colors hover:bg-navy hover:text-white"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
                </button>

                <div className="flex items-center gap-2">
                  {stories.map((s, i) => (
                    <button
                      key={s.name}
                      type="button"
                      aria-label={`Show story ${i + 1}`}
                      onClick={() => setIndex(i)}
                      className={`h-2 w-2 rounded-full transition-colors ${i === index ? "bg-navy" : "bg-navy/20"}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Next story"
                  onClick={() => setIndex((i) => (i + 1) % stories.length)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-navy transition-colors hover:bg-navy hover:text-white"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
                </button>
              </div>
            )}
          </>
        )}

        {partners.length > 0 && (
          <div className={stories.length > 0 ? "mt-16" : ""}>
            <p className="text-center font-body text-xs font-bold uppercase tracking-widest text-muted">
              Our Partners
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-10">
              {partners.map((partner) =>
                partner.logo ? (
                  <Image
                    key={partner.name}
                    src={partner.logo}
                    alt={partner.name}
                    width={120}
                    height={48}
                    className="h-10 w-auto object-contain opacity-70 grayscale"
                  />
                ) : (
                  <div
                    key={partner.name}
                    className="flex h-10 items-center rounded border border-dashed border-border px-4 font-body text-xs font-semibold text-muted"
                  >
                    {partner.name}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
