"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import Reveal from "./Reveal";

const galleryImages = [
  "/assets/courses/welding.png",
  "/assets/courses/masonry.jpeg",
  "/assets/courses/scaffolding.jpeg",
  "/assets/courses/steel-fixing.jpeg",
  "/assets/courses/capentry.png",
  "/assets/courses/painting.png",
  "/assets/courses/tailoring.jpg",
  "/assets/courses/hse.jpeg",
  "/assets/about.png",
  "/assets/about1.png",
  "/assets/about2.png",
];

export default function TrainingGallery() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let frame: number;
    const speed = 0.6;
    const step = () => {
      if (!pausedRef.current) {
        el.scrollLeft += speed;
        if (el.scrollLeft >= el.scrollWidth / 2) {
          el.scrollLeft -= el.scrollWidth / 2;
        }
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  const pause = () => {
    pausedRef.current = true;
    if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
  };

  const resumeSoon = () => {
    if (resumeTimeout.current) clearTimeout(resumeTimeout.current);
    resumeTimeout.current = setTimeout(() => {
      pausedRef.current = false;
    }, 1500);
  };

  const images = [...galleryImages, ...galleryImages];

  return (
    <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">See Our Training in Photos</h2>
          <p className="mt-4 font-body text-sm leading-relaxed text-muted">
            Take a look inside our workshops, practice areas and safety sessions.
          </p>
        </Reveal>

        <div
          ref={scrollerRef}
          onPointerEnter={pause}
          onPointerDown={pause}
          onPointerLeave={resumeSoon}
          onPointerUp={resumeSoon}
          onTouchStart={pause}
          onTouchEnd={resumeSoon}
          onWheel={() => {
            pause();
            resumeSoon();
          }}
          className="mt-10 flex gap-4 overflow-x-auto scroll-smooth pb-2 [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: "none" }}
        >
          {images.map((src, i) => (
            <div key={`${src}-${i}`} className="relative h-48 w-64 flex-none overflow-hidden rounded-card sm:h-56 sm:w-72">
              <Image src={src} alt="" fill sizes="288px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
