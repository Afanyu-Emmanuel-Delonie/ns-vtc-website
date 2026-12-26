"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LinkButton } from "./Button";
import { useState, useEffect } from "react";
import { CONTACT, SITE_FULL_NAME, SOCIAL_LINKS } from "../constants";

const ctaContent = {
  default: {
    heading: "Ready to Build Your Skills?",
    text: "Fill in the registration form and our team will get back to you with your intake details and start date.",
    primaryHref: "/register",
    primaryLabel: "Apply for Training",
    whatsappMessage: "Hello NS-VTC, I'd like to know more about your training programmes.",
  },
  corporateTraining: {
    heading: "Ready to train your team?",
    text: "Tell us what your team needs, how many people and where. We'll discuss it with you and send a proposal and quotation.",
    primaryHref: "#request",
    primaryLabel: "Request a Quote",
    whatsappMessage: "Hello NS-VTC, I'd like to request training or workers for my team.",
  },
  hireGraduates: {
    heading: "Need Skilled Workers?",
    text: "Tell us the trade, how many workers you need and when they should start. We'll refer NS-VTC graduates who match.",
    primaryHref: "/hire-graduates/request?need=workers",
    primaryLabel: "Request Workers",
    whatsappMessage: "Hello NS-VTC, I'd like to hire skilled graduates for my team.",
  },
};

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/programs", label: "Programs" },
  { href: "/careers", label: "Careers" },
  { href: "#contact", label: "Contact Us" },
];

const programLinks = [
  { href: "/programs/tvet", label: "TVET Training" },
  { href: "/programs/hse", label: "HSE Training" },
  { href: "/corporate-training", label: "Corporate Training" },
  { href: "/programs", label: "All Programs" },
];

const contactInfo = [
  ...CONTACT.phones.map((phone, i) => ({ label: phone, href: CONTACT.phoneHrefs[i] })),
  { label: CONTACT.email, href: CONTACT.emailHref },
  { label: CONTACT.address.full, href: "/#contact" },
  {
    label: "Get Directions",
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address.full)}`,
  },
];

const socials = [
  {
    label: "Facebook",
    href: SOCIAL_LINKS.facebook,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: SOCIAL_LINKS.instagram,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" />
      </svg>
    ),
  },
  {
    label: "X",
    href: SOCIAL_LINKS.x,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: SOCIAL_LINKS.linkedin,
    icon: (
      <svg width="16" height="16" viewBox="0 0 448 512" fill="currentColor" aria-hidden="true">
        <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z" />
      </svg>
    ),
  },
];

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="font-heading text-sm font-bold text-white">{title}</p>
      <ul className="mt-4 flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="font-body text-sm text-white/60 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);
  const pathname = usePathname();
  const cta = pathname?.startsWith("/corporate-training")
    ? ctaContent.corporateTraining
    : pathname?.startsWith("/hire-graduates")
      ? ctaContent.hireGraduates
      : ctaContent.default;

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);
  return (
    <footer className="bg-navy px-[clamp(16px,5vw,64px)] pt-[clamp(40px,5vw,64px)]">
      <div className="mx-auto max-w-(--container-site)">

        {/* CTA band */}
        <div className="mb-12 flex flex-col items-center gap-6 rounded-[28px] bg-navy-dark px-8 py-10 text-center sm:px-12 sm:py-12">
          <div className="max-w-xl">
            <h2 className="font-heading text-[clamp(24px,3vw,36px)] font-extrabold leading-tight text-white">
              {cta.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              {cta.text}
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <LinkButton href={cta.primaryHref} variant="primary">{cta.primaryLabel}</LinkButton>
            <LinkButton
              href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(cta.whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondaryOnDark"
            >
              Chat on WhatsApp
            </LinkButton>
          </div>
        </div>

        <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-block">
              <Image
                src="/assets/logos/logo-2.svg"
                alt="NS-VTC"
                width={180}
                height={60}
                className="h-12 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-xs font-body text-sm leading-[1.6] text-white/60">
              {SITE_FULL_NAME} (NS-VTC) is committed to empowering
              individuals through practical vocational education, technical
              skills development and workplace safety training.
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Quick Links" links={quickLinks} />
          <FooterColumn title="Programs" links={programLinks} />
          <div>
            <p className="font-heading text-sm font-bold text-white">Contact Us</p>
            <ul className="mt-4 flex flex-col gap-3">
              {contactInfo.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="font-body text-sm leading-snug text-white/60 transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 py-6 text-center sm:flex-row sm:text-left">
          <p className="font-body text-xs text-white/40">
            &copy; {year} {SITE_FULL_NAME}. All rights reserved.
          </p>
          <p className="font-body text-xs text-white/40">
            Registered with the Rwanda TVET Board &middot; Reg. No. 0558/RTB/2026
          </p>
        </div>
      </div>
    </footer>
  );
}
