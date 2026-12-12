import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";
import { LinkButton } from "./Button";

const services = [
  {
    label: "Customized HSE Training",
    description: "Tailored health, safety and environment training delivered at your site or our campus.",
    icon: <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" />,
  },
  {
    label: "Construction Skills Training",
    description: "Practical trade training in scaffolding, steel fixing, masonry, welding and more.",
    icon: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />,
  },
  {
    label: "Employee Skills Assessment",
    description: "Evaluate your workforce's current competencies and identify gaps for targeted development.",
    icon: <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0ZM12 9v4M12 17h.01" />,
  },
  {
    label: "On-Site & Institutional Training",
    description: "We come to you or host your team — flexible delivery to fit your schedule and location.",
    icon: <path d="M3 21h18M6 21V8a1 1 0 0 1 1-1h3v14M14 21V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v17M9 11h.01M9 15h.01" />,
  },
  {
    label: "Internship Coordination",
    description: "Connect your organisation with motivated trainees for structured workplace internships.",
    icon: <path d="M3 7h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />,
  },
  {
    label: "Recruitment & Referrals",
    description: "Source job-ready graduates from our TVET and HSE programmes for your open roles.",
    icon: <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  },
];

export default function ForCompanies() {
  return (
    <section className="border-t border-border bg-surface px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-orange">For Companies</span>
          <h2 className="mt-2 font-heading text-[clamp(24px,2.8vw,34px)] font-extrabold leading-[1.15] text-ink">
            Workforce Solutions
          </h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted">Practical training and recruitment support for construction companies, contractors and industry organisations.</p>
        </Reveal>

        <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <RevealItem key={service.label}>
              <div className="group flex h-full flex-col items-center gap-3 rounded-card bg-white p-5 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:bg-navy hover:shadow-md">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface text-navy transition-colors group-hover:bg-white/10 group-hover:text-white">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {service.icon}
                  </svg>
                </span>
                <p className="font-heading text-sm font-bold text-ink transition-colors group-hover:text-white">{service.label}</p>
                <p className="font-body text-xs leading-relaxed text-muted transition-colors group-hover:text-white/70">{service.description}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.1} className="mt-10 text-center">
          <LinkButton href="/corporate-training" variant="accent">
            Request a Corporate Training Quotation
          </LinkButton>
        </Reveal>
      </div>
    </section>
  );
}
