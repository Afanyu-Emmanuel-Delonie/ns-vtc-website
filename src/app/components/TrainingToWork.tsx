import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";
import { LinkButton } from "./Button";

const steps = [
  { number: "01", label: "Train" },
  { number: "02", label: "Get Certified" },
  { number: "03", label: "Register Your CV" },
  { number: "04", label: "Meet Employers" },
];

export default function TrainingToWork() {
  return (
    <section className="border-t border-border px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
            Training That Connects to Real Work
          </h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted sm:text-base">
            NS-VTC links graduates with contractors, employers and internship
            hosts, and helps them prepare CVs and apply for opportunities.
          </p>
        </Reveal>

        <RevealGroup className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {steps.map((step) => (
            <RevealItem
              key={step.number}
              className="flex flex-col items-center gap-2 rounded-card bg-surface px-4 py-6 text-center"
            >
              <span className="font-heading text-2xl font-extrabold text-navy/20">
                {step.number}
              </span>
              <span className="font-body text-sm font-semibold text-ink">
                {step.label}
              </span>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.1} className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <LinkButton href="/#contact" variant="accent">
            Career Development &amp; Job Placement
          </LinkButton>
          <LinkButton href="/#contact" variant="secondary">
            Hire Our Graduates
          </LinkButton>
        </Reveal>
      </div>
    </section>
  );
}
