"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const MIN_VISIBLE_MS = 600;
const FALLBACK_MS = 4000;

export default function PageLoader() {
  const [phase, setPhase] = useState<"loading" | "done" | "hidden">("loading");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const start = performance.now();

    const finish = () => {
      const remaining = Math.max(MIN_VISIBLE_MS - (performance.now() - start), 0);
      setTimeout(() => setPhase("done"), remaining);
    };

    if (document.readyState === "complete") {
      finish();
      return;
    }

    window.addEventListener("load", finish);
    const fallback = setTimeout(finish, FALLBACK_MS);
    return () => {
      window.removeEventListener("load", finish);
      clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (phase !== "done") return;
    document.body.style.overflow = "";
    const timer = setTimeout(() => setPhase("hidden"), 400);
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === "hidden") return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white transition-opacity duration-[400ms] ${
        phase === "done" ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-4 border-border border-t-orange animate-spin" />
        <Image
          src="/assets/logo.png"
          alt="NS-VTC"
          width={140}
          height={73}
          priority
          className="h-10 w-auto"
        />
      </div>
    </div>
  );
}
