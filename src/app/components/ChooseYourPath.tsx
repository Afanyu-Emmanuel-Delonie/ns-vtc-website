import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";

const patternCells = Array.from({ length: 5 }, (_, row) =>
  Array.from({ length: 5 }, (_, col) => {
    const distance = row + (4 - col);
    return Math.max(0, 1 - distance * 0.16);
  })
).flat();

const paths = [
  {
    title: "I want to train",
    description: "Learn a trade or safety skill with practical workshop training, led by experienced trainers.",
    cta: "Explore Programmes",
    href: "/programs",
    icon: <path d="M22 10v6M2 10l10-5 10 5-10 5-10-5ZM6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />,
  },
  {
    title: "I already work but have no certificate",
    description: "Short Recap courses for experienced workers who need their skills assessed, strengthened and certified.",
    cta: "See Short Courses",
    href: "/programs",
    icon: <path d="M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z M8.5 14 7 22l5-3 5 3-1.5-8" />,
  },
  {
    title: "I need skilled workers",
    description: "Tell us the skills, numbers, site and start date. We support you with graduates trained in construction trades and safety.",
    cta: "Hire Graduates",
    href: "/#contact",
    icon: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  },
  {
    title: "I run a company or organisation",
    description: "HSE training, skills assessment and workforce development, on your site or at ours.",
    cta: "Request a Quote",
    href: "/corporate-training",
    icon: <path d="M3 7h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />,
  },
];

export default function ChooseYourPath() {
  return (
    <section className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
            Choose Your Path
          </h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted sm:text-base">
            Whether you&rsquo;re ready to learn a trade or you need skilled, safety-trained
            workers, there&rsquo;s a place to start below.
          </p>
        </Reveal>

        <RevealGroup className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {paths.map((path) => (
            <RevealItem key={path.title}>
              <div className="group relative flex h-full flex-col items-center gap-3 overflow-hidden rounded-card bg-surface p-6 text-center transition-all duration-200 hover:-translate-y-1 hover:bg-navy hover:shadow-md">
                <div className="pointer-events-none absolute -right-2 -top-2 grid grid-cols-5 gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  {patternCells.map((opacity, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 rounded-xs bg-white"
                      style={{ opacity }}
                    />
                  ))}
                </div>

                <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-sm">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {path.icon}
                  </svg>
                </span>
                <h3 className="relative font-heading text-[15px] font-bold text-ink transition-colors group-hover:text-white">
                  {path.title}
                </h3>
                <p className="relative font-body text-xs leading-relaxed text-muted transition-colors group-hover:text-on-navy">
                  {path.description}
                </p>
                <span className="relative mt-auto pt-2">
                  <a
                    href={path.href}
                    className="inline-flex items-center gap-1.5 font-body text-xs font-semibold text-navy transition-colors group-hover:text-white"
                  >
                    {path.cta}
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </a>
                </span>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
