"use client";

import { motion, type Variants } from "motion/react";
import Image from "next/image";
import { LinkButton } from "./Button";
import { SITE_TAGLINE } from "../constants";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Hero() {
  return (
    <section className="relative isolate flex min-h-[70vh] w-full items-center justify-center overflow-hidden md:min-h-screen 2xl:min-h-[80vh]">
      <Image
        src="/assets/hero.png"
        alt=""
        fill
        className="object-cover object-center"
        priority
      />

      {/* overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* content */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={container}
        className="relative z-10 mx-auto mt-16 flex w-full max-w-(--container-site) flex-col items-center justify-center gap-6 px-4 text-center sm:px-8"
      >
        <motion.h1
          variants={item}
          className="max-w-5xl font-heading text-[clamp(30px,4.6vw,54px)] font-extrabold leading-[1.1] text-white"
        >
          {SITE_TAGLINE}
        </motion.h1>
        <motion.p
          variants={item}
          className="max-w-3xl font-body text-sm leading-relaxed text-white/70 sm:text-base md:text-lg"
        >
          Connecting employers with job-ready graduates, and equipping trainees with hands-on technical and safety training that meets industry standards.
        </motion.p>

        <motion.div
          variants={item}
          className="mt-2 flex w-full flex-col gap-3 px-6 sm:w-auto sm:flex-row sm:items-center sm:px-0"
        >
          <LinkButton href="/programs" variant="accent">Explore Our Programs</LinkButton>
          <LinkButton href="/register" variant="secondaryOnDark">Apply for Training</LinkButton>
        </motion.div>
      </motion.div>
    </section>
  );
}
