"use client";

import { useEffect, useRef, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { toDriveEmbedUrl } from "../../lib/drive";
import Reveal from "./Reveal";

type Photo = { id: string; url: string; alt: string; date: string };

export default function TrainingGallery() {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    getDocs(query(collection(db, "gallery"), where("status", "==", "published")))
      .then((snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Photo));
        list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setPhotos(list);
      })
      .catch(() => setPhotos([]));
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !photos || photos.length === 0) return;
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
  }, [photos]);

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

  if (photos !== null && photos.length === 0) return null;

  const images = photos ? [...photos, ...photos] : [];

  return (
    <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">See Our Training in Photos</h2>
          <p className="mt-4 font-body text-sm leading-relaxed text-muted">
            Take a look inside our workshops, practice areas and safety sessions.
          </p>
        </Reveal>

        {photos === null ? (
          <div className="mt-10 flex gap-4 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-48 w-64 flex-none animate-pulse rounded-card bg-surface sm:h-56 sm:w-72" />
            ))}
          </div>
        ) : (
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
            {images.map((photo, i) => (
              <div key={`${photo.id}-${i}`} className="relative h-48 w-64 flex-none overflow-hidden rounded-card sm:h-56 sm:w-72">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={toDriveEmbedUrl(photo.url)} alt={photo.alt} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
