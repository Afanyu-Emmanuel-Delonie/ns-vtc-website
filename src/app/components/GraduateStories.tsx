"use client";

import { useEffect, useRef, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { toDriveEmbedUrl } from "../../lib/drive";
import Reveal from "./Reveal";

type Audience = "graduate" | "client";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  photo: { url: string; alt: string };
  audience: Audience;
  status: "draft" | "published";
  consentConfirmed: boolean;
  order: number;
};

const cardColors = ["bg-[#F3EDFB]", "bg-[#FDEAEA]", "bg-[#EAF7F1]"];

const ghostPaths = [
  "M 78 0 C 105.614 0 128 22.386 128 50 C 128 22.386 150.386 0 178 0 L 256 0 L 256 78 C 256 105.614 233.614 128 206 128 C 233.614 128 256 150.386 256 178 L 256 256 L 178 256 C 150.386 256 128 233.614 128 206 C 128 233.614 105.614 256 78 256 L 0 256 L 0 178 C 0 150.386 22.386 128 50 128 C 22.386 128 0 105.614 0 78 L 0 0 Z",
  "M 60 136 C 93.137 136 120 162.863 120 196 C 120 229.137 93.137 256 60 256 C 26.863 256 0 229.137 0 196 C 0 162.863 26.863 136 60 136 Z M 196 136 C 229.137 136 256 162.863 256 196 C 256 229.137 229.137 256 196 256 C 162.863 256 136 229.137 136 196 C 136 162.863 162.863 136 196 136 Z M 128 104 C 141.255 104 152 114.745 152 128 C 152 141.255 141.255 152 128 152 C 114.745 152 104 141.255 104 128 C 104 114.745 114.745 104 128 104 Z M 60 0 C 93.137 0 120 26.863 120 60 C 120 93.137 93.137 120 60 120 C 26.863 120 0 93.137 0 60 C 0 26.863 26.863 0 60 0 Z M 196 0 C 229.137 0 256 26.863 256 60 C 256 93.137 229.137 120 196 120 C 162.863 120 136 93.137 136 60 C 136 26.863 162.863 0 196 0 Z",
  "M 192 0 C 227.346 0 256 28.654 256 64 C 256 99.346 227.346 128 192 128 C 227.346 128 256 156.654 256 192 C 256 227.346 227.346 256 192 256 C 156.654 256 128 227.346 128 192 C 128 227.346 99.346 256 64 256 C 28.654 256 0 227.346 0 192 C 0 156.654 28.654 128 64 128 C 28.654 128 0 99.346 0 64 C 0 28.654 28.654 0 64 0 C 99.346 0 128 28.654 128 64 C 128 28.654 156.654 0 192 0 Z M 64 160 C 46.327 160 32 174.327 32 192 C 32 209.673 46.327 224 64 224 C 81.673 224 96 209.673 96 192 C 96 174.327 81.673 160 64 160 Z M 192 160 C 174.327 160 160 174.327 160 192 C 160 209.673 174.327 224 192 224 C 209.673 224 224 209.673 224 192 C 224 174.327 209.673 160 192 160 Z M 64 32 C 46.327 32 32 46.327 32 64 C 32 81.673 46.327 96 64 96 C 81.673 96 96 81.673 96 64 C 96 46.327 81.673 32 64 32 Z M 192 32 C 174.327 32 160 46.327 160 64 C 160 81.673 174.327 96 192 96 C 209.673 96 224 81.673 224 64 C 224 46.327 209.673 32 192 32 Z",
];

type Props = {
  title?: string;
  description?: string;
  audience?: Audience;
};

export default function GraduateStories({
  title = "In Their Own Words",
  description = "Real experiences from graduates and the employers who train, hire and work with them.",
  audience = "graduate",
}: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [stories, setStories] = useState<Testimonial[] | null>(null);

  useEffect(() => {
    getDocs(query(collection(db, "testimonials"), where("status", "==", "published"), where("audience", "==", audience)))
      .then((snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Testimonial));
        list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setStories(list);
      })
      .catch(() => setStories([]));
  }, [audience]);

  if (stories !== null && stories.length === 0) return null;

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
        <Reveal className="flex flex-col items-center gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="mx-auto max-w-2xl text-center sm:mx-0 sm:text-left">
            <h2 className="font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
              {title}
            </h2>
            <p className="mt-3 max-w-xl font-body text-sm leading-relaxed text-muted">
              {description}
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => scrollByTile(-1)}
              aria-label="Previous stories"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted hover:text-ink"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <button
              type="button"
              onClick={() => scrollByTile(1)}
              aria-label="Next stories"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-muted hover:text-ink"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
            </button>
          </div>
        </Reveal>

        <div
          ref={scrollerRef}
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: "none" }}
        >
          {stories === null ? (
            <div className="flex w-full justify-center py-12">
              <p className="font-body text-sm text-muted">Loading...</p>
            </div>
          ) : stories.flatMap((story, i) => [
            <div
              key={`${story.id}-image`}
              data-tile
              className="relative h-80 w-[75%] shrink-0 snap-start overflow-hidden rounded-card sm:h-96 sm:w-[calc((100%-48px)/4)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={toDriveEmbedUrl(story.photo.url)}
                alt={story.photo.alt || story.name}
                className="h-full w-full object-cover"
              />
            </div>,
            <div
              key={`${story.id}-card`}
              data-tile
              className={`relative flex h-80 w-[75%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-card p-4 sm:h-96 sm:w-[calc((100%-48px)/4)] ${cardColors[i % cardColors.length]}`}
            >
              <svg
                viewBox="0 0 256 256"
                fill="currentColor"
                className="absolute -right-8 -top-8 h-48 w-48 text-ink/15"
                aria-hidden="true"
              >
                <path d={ghostPaths[i % ghostPaths.length]} />
              </svg>
              <p className="relative font-body text-xs italic leading-relaxed text-ink">
                &ldquo;{story.quote}&rdquo;
              </p>
              <div className="relative mt-3 border-t border-ink/10 pt-2">
                <p className="font-heading text-sm font-bold text-ink">{story.name}</p>
                <p className="mt-0.5 font-body text-[8px] font-semibold uppercase tracking-wide text-ink/60">{story.role}</p>
              </div>
            </div>,
          ])}
        </div>
      </div>
    </section>
  );
}
