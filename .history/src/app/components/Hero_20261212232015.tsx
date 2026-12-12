"use client";

import { useState, useEffect } from "react";
import { motion, type Variants } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { LinkButton } from "./Button";
import { SITE_TAGLINE } from "../constants";

const backgrounds = ["/assets/hero.png", "/assets/hero4.png", "/assets/hero3.png"];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Hero() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrent((prev) => (prev + 1) % backgrounds.length);
    }, 7000);
    return () => clearTimeout(timer);
  }, [current]);

  return (
    <section className="relative isolate flex min-h-[80vh] w-full items-center overflow-hidden md:min-h-screen 2xl:min-h-[80vh]">
      {backgrounds.map((src, i) => (
        <motion.div
          key={src}
          initial={false}
          animate={{ opacity: i === current ? 1 : 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <Image
            src={src}
            alt=""
            fill
            className="object-cover object-center"
            priority={i === 0}
            loading={i === 0 ? "eager" : "lazy"}
          />
        </motion.div>
      ))}

      {/* overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* content */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={container}
        className="relative z-10 mx-auto flex w-full max-w-(--container-site) flex-col items-center gap-6 px-4 py-16 text-center sm:px-8 md:py-20 2xl:py-24"
      >
        <motion.h1
          variants={item}
          className="max-w-4xl font-heading text-[clamp(30px,4.6vw,54px)] font-extrabold leading-[1.1] text-white"
        >
          {SITE_TAGLINE}
        </motion.h1>
        <motion.p
          variants={item}
          className="max-w-xl font-body text-sm leading-relaxed text-white/70 sm:text-base md:text-lg"
        >
          Newton Safety and Vocational Training Center is committed to developing
          practical technical skills, promoting workplace safety, and connecting
          skilled individuals with employment and professional opportunities through
          quality vocational education and industry partnerships.
        </motion.p>

        <motion.div
          variants={item}
          className="mt-2 flex w-full flex-col gap-3 px-6 sm:w-auto sm:flex-row sm:px-0"
        >
          <LinkButton href="/programs" variant="accent">Explore Our Programmes</LinkButton>
          <LinkButton href="/register" variant="secondaryOnDark">Apply for Training</LinkButton>
        </motion.div>

        <motion.div
          variants={item}
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-body text-sm text-white/70"
        >
          <Link href="/corporate-training" className="underline-offset-4 transition-colors hover:text-white hover:underline">
            Corporate Training Services
          </Link>
          <span aria-hidden="true" className="text-white/30">&middot;</span>
          <Link href="/#contact" className="underline-offset-4 transition-colors hover:text-white hover:underline">
            Hire Our Graduates
          </Link>
          <span aria-hidden="true" className="text-white/30">&middot;</span>
          <Link href="/#contact" className="underline-offset-4 transition-colors hover:text-white hover:underline">
            Partner With Us
          </Link>
        </motion.div>

        <motion.p variants={item} className="font-body text-xs text-white/50">
          Registered with the Rwanda TVET Board &middot; Reg. No. 0558/RTB/2026 &middot; Rilima, Bugesera
        </motion.p>
      </motion.div>
    </section>
  );
}
