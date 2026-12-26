"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { LinkButton } from "./Button";
import { CONTACT } from "../constants";

type NavLink = { href: string; label: string; highlight?: boolean };
type NavGroup = { label: string; href: string; items: NavLink[] };
type NavImage = { src: string; alt: string; caption: string };

type NavItem = {
  href: string;
  label: string;
  groups?: NavGroup[];
  image?: NavImage;
};

const programmeGroups: NavGroup[] = [
  {
    label: "Recap Short Courses",
    href: "/programs/short-courses",
    items: [
      { href: "/programs/short-courses#scaffolding", label: "Scaffolding" },
      { href: "/programs/short-courses#steel-fixing", label: "Steel Fixing" },
      { href: "/programs/short-courses#painting", label: "Painting" },
    ],
  },
  {
    label: "VTC Trades",
    href: "/programs/tvet",
    items: [
      { href: "/programs/tvet#tailoring", label: "Tailoring" },
      { href: "/programs/tvet#masonry", label: "Masonry" },
      { href: "/programs/tvet#welding", label: "Welding" },
      { href: "/programs/tvet#carpentry", label: "Carpentry" },
      { href: "/programs/tvet#hse", label: "HSE" },
    ],
  },
  {
    label: "Corporate Training",
    href: "/corporate-training",
    items: [
      { href: "/corporate-training#safety-training", label: "Safety Training" },
      { href: "/corporate-training#skills-training", label: "Skills Training & Assessment" },
      { href: "/corporate-training#where-we-train", label: "On-Site Training" },
      { href: "/corporate-training#hire-graduates", label: "Hire Our Graduates" },
      { href: "/corporate-training#request", label: "Request a Quote", highlight: true },
    ],
  },
  {
    label: "Admissions",
    href: "/admissions",
    items: [
      { href: "/admissions#requirements", label: "Requirements" },
      { href: "/admissions#intakes", label: "Upcoming Intakes" },
      { href: "/admissions#accommodation", label: "Accommodation" },
      { href: "/admissions#faq", label: "FAQ" },
      { href: "/register", label: "Apply Online" },
    ],
  },
];

const careersEmployerGroups: NavGroup[] = [
  {
    label: "For Trainees",
    href: "/careers",
    items: [
      { href: "/careers#placement", label: "Job Placement Support" },
      { href: "/careers#register-cv", label: "Register Your CV" },
      { href: "/careers#openings", label: "Job & Internship Openings" },
      { href: "/careers#stories", label: "Graduate Stories" },
    ],
  },
  {
    label: "For Employers",
    href: "/hire-graduates",
    items: [
      { href: "/hire-graduates", label: "Hire Our Graduates" },
      { href: "/corporate-training#training", label: "Corporate Training" },
      { href: "/corporate-training#partner", label: "Partner With Us" },
      { href: "/corporate-training#request", label: "Request a Quote" },
    ],
  },
];

const links: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  {
    href: "/programs",
    label: "Programmes",
    groups: programmeGroups,
  },
  {
    href: "/careers",
    label: "Careers",
    groups: careersEmployerGroups,
    image: {
      src: "/assets/about1.png",
      alt: "NS-VTC trainees and trainer in full PPE on a construction site",
      caption: "Skilled, safety-trained graduates ready for site",
    },
  },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

const darkHeroRoutes = ["/", "/about", "/admissions"];
const darkHeroPrefixes = ["/programs", "/corporate-training", "/careers", "/hire-graduates", "/blog"];

export default function Nav() {
  const rawPathname = usePathname();
  const pathname =
    rawPathname.length > 1 && rawPathname.endsWith("/")
      ? rawPathname.slice(0, -1)
      : rawPathname;
  const hasDarkHero =
    darkHeroRoutes.includes(pathname) ||
    darkHeroPrefixes.some((prefix) => pathname.startsWith(prefix));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasDarkHero) return;
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [hasDarkHero]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const transparent = hasDarkHero && !scrolled && !mobileOpen;

  const linkClass = (href: string) => {
    const active = pathname === href && !href.includes("#");
    return `relative font-body text-[15px] font-medium transition-colors after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:rounded-full after:transition-transform after:duration-200 ${
      transparent
        ? `text-white/90 hover:text-white after:bg-white ${active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"}`
        : `hover:text-navy after:bg-navy ${active ? "text-navy after:scale-x-100" : "text-ink after:scale-x-0 hover:after:scale-x-100"}`
    }`;
  };

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        transparent ? "bg-transparent" : "border-b border-border bg-white shadow-sm"
      }`}
    >
      <div className="hidden h-8 w-full bg-navy-dark sm:block">
        <div className="mx-auto flex h-full w-full max-w-(--container-site) items-center justify-between px-4 text-[11px] text-white/70 sm:px-8">
          <span className="font-body">Reg. No. 0558/RTB/2026</span>
          <div className="flex items-center gap-4">
            <a href={CONTACT.primaryPhoneHref} className="flex items-center gap-1.5 font-body transition-colors hover:text-white">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
              </svg>
              {CONTACT.primaryPhone}
            </a>
            <a
              href={`https://wa.me/${CONTACT.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 font-body transition-colors hover:text-white"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
              </svg>
              WhatsApp
            </a>
            <a href={CONTACT.emailHref} className="flex items-center gap-1.5 font-body transition-colors hover:text-white">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              {CONTACT.email}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-20 w-full max-w-(--container-site) items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center">
          <Image
            src={transparent ? "/assets/logos/logo-2.svg" : "/assets/logos/logo-1.svg"}
            alt="NS-VTC"
            width={180}
            height={60}
            priority
            className="h-12 w-auto"
          />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {links.map((link) =>
            link.groups ? (
              <div key={link.href} ref={openDropdown === link.label ? dropdownRef : undefined}>
                <button
                  onClick={() => setOpenDropdown((v) => (v === link.label ? null : link.label))}
                  className={`flex items-center gap-1 ${linkClass(link.href)}`}
                >
                  {link.label}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform duration-200 ${openDropdown === link.label ? "rotate-180" : ""}`}>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {openDropdown === link.label && (
                  <div className="fixed left-1/2 top-24 z-40 flex w-[80vw] max-w-6xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-white shadow-2xl">
                    <div className="min-w-0 flex-initial px-10 py-10">
                      <div className="flex flex-wrap gap-x-12 gap-y-6">
                        {link.groups.map((group) => (
                          <div key={group.label} className="w-48">
                            <Link
                              href={group.href}
                              onClick={() => setOpenDropdown(null)}
                              className="mb-3 block font-body text-[11px] font-bold uppercase tracking-widest text-muted transition-colors hover:text-navy"
                            >
                              {group.label}
                            </Link>
                            <div className="flex flex-col gap-1">
                              {group.items.map((item) => (
                                <Link
                                  key={item.label}
                                  href={item.href}
                                  onClick={() => setOpenDropdown(null)}
                                  className={
                                    item.highlight
                                      ? "rounded-control px-2 py-2 text-sm font-semibold text-orange transition-colors hover:bg-surface"
                                      : "rounded-control px-2 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface hover:text-navy"
                                  }
                                >
                                  {item.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {link.image && (
                      <div className="relative hidden min-w-[12rem] flex-1 overflow-hidden lg:block">
                        <Image src={link.image.src} alt={link.image.alt} fill sizes="22rem" className="object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/85 via-navy-dark/10 to-transparent" />
                        <p className="absolute inset-x-6 bottom-6 font-heading text-base font-bold leading-snug text-white">
                          {link.image.caption}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <Link key={link.href} href={link.href} className={linkClass(link.href)}>
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <LinkButton href="/register" variant={transparent ? "secondaryOnDark" : "accent"}>
            Apply Now
          </LinkButton>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label="Toggle menu"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-control transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 md:hidden ${
            transparent ? "text-white" : "text-ink"
          }`}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {mobileOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div id="mobile-nav" className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-border bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col" aria-label="Primary">
            {links.map((link) =>
              link.groups ? (
                <div key={link.href}>
                  <button
                    type="button"
                    onClick={() => setOpenMobileDropdown((v) => (v === link.label ? null : link.label))}
                    className="flex w-full items-center justify-between rounded-control px-2 py-3 font-body text-base font-medium text-ink transition-colors hover:bg-surface"
                  >
                    {link.label}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform duration-200 ${openMobileDropdown === link.label ? "rotate-180" : ""}`}>
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {openMobileDropdown === link.label && (
                    <div className="ml-4 flex flex-col border-l border-border pl-3">
                      {link.groups.map((group) => (
                        <Link
                          key={group.label}
                          href={group.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-2 text-sm font-medium text-muted transition-colors hover:text-navy"
                        >
                          {group.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-control px-2 py-3 font-body text-base font-medium transition-colors hover:bg-surface ${
                    pathname === link.href ? "font-semibold text-navy" : "text-ink"
                  }`}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
          <div className="mt-4">
            <LinkButton href="/register" variant="accent" className="w-full">
              Apply Now
            </LinkButton>
          </div>
        </div>
      )}
    </header>
  );
}
