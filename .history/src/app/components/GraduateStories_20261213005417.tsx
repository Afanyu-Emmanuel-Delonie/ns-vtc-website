"use client";

import { useRef } from "react";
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

const stories: Story[] = [
  {
    name: "Jean Mugisha",
    role: "Welding Graduate, Class of 2025",
    quote:
      "The hands-on workshops gave me the confidence to walk onto a job site and work safely from day one.",
    image: "/assets/about.png",
  },
  {
    name: "Alice Uwase",
    role: "Masonry Graduate, Class of 2025",
    quote:
      "NS-VTC didn't just teach me a trade — they helped me register my CV and connect with my first employer.",
    image: "/assets/about1.png",
  },
  {
    name: "Patrick Nshimiyimana",
    role: "Site Manager, Sample Construction Co.",
    quote:
      "NS-VTC graduates arrive job-ready — they understand site safety and work independently from day one.",
    image: "/assets/about2.png",
  },
];

const partners: Partner[] = [
  { name: "Sample Construction Co." },
  { name: "Sample Engineering Ltd." },
  { name: "Sample Builders Group" },
];

export default function GraduateStories() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (stories.length === 0 && partners.length === 0) return null;

  const scrollByTile = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const tile = el.querySelector<HTMLElement>("[data-tile]");
    const amount = tile ? tile.offsetWidth + 16 : el.clientWidth / 4;
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        {stories.length > 0 && (
          <>
            <Reveal className="flex flex-col items-center gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="mx-auto max-w-2xl text-center sm:mx-0 sm:text-left">
                <span className="text-xs font-bold uppercase tracking-widest text-orange">
                  Hear From Our Community
                </span>
                <h2 className="mt-2 font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
                  In Their Own Words
                </h2>
                <p className="mt-3 max-w-xl font-body text-sm leading-relaxed text-muted">
                  Real experiences from graduates and the employers who train,
                  hire and work with them.
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => scrollByTile(-1)}
                  aria-label="Previous stories"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted hover:text-ink"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => scrollByTile(1)}
                  aria-label="Next stories"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted hover:text-ink"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
            </Reveal>

            <div
              ref={scrollerRef}
              className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: "none" }}
            >
              {stories.flatMap((story, i) => [
                <div
                  key={`${story.name}-image`}
                  data-tile
                  className="relative h-80 w-[75%] shrink-0 snap-start overflow-hidden rounded-card sm:h-96 sm:w-[calc((100%-48px)/4)]"
                >
                  <Image
                    src={story.image}
                    alt={story.name}
                    fill
                    sizes="(max-width: 640px) 75vw, 23vw"
                    className="object-cover"
                  />
                </div>,
                <div
                  key={`${story.name}-card`}
                  data-tile
                  className={`relative flex h-80 w-[75%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-card p-4 sm:h-96 sm:w-[calc((100%-48px)/4)] ${
                    i % 2 === 0 ? "bg-navy" : "bg-navy-deeper"
                  }`}
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="text-white/15"
                    aria-hidden="true"
                  >
                    <path d="M7 7h4v6a4 4 0 0 1-4 4H6v-2h1a2 2 0 0 0 2-2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm10 0h4v6a4 4 0 0 1-4 4h-1v-2h1a2 2 0 0 0 2-2h-2a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
                  </svg>
                  <p className="mt-2 font-body text-xs italic leading-relaxed text-white/90">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                  <div className="mt-3 border-t border-white/15 pt-2">
                    <p className="font-heading text-sm font-bold text-white">
                      {story.name}
                    </p>
                    <p className="mt-0.5 font-body text-[8px] font-semibold uppercase tracking-wide text-orange">
                      {story.role}
                    </p>
                  </div>
                </div>,
              ])}
            </div>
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
                ),
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
