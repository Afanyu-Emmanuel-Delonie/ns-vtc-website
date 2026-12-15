import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";
import { LinkButton } from "./Button";

const steps = [
  {
    number: "01",
    label: "Train",
    description: "Hands-on technical and vocational training in our certified programmes.",
  },
  {
    number: "02",
    label: "Get Certified",
    description: "Graduate with a recognised certificate proving your skill level.",
  },
  {
    number: "03",
    label: "Register Your CV",
    description: "Add your CV to our employer-facing graduate database.",
  },
  {
    number: "04",
    label: "Meet Employers",
    description: "Connect directly with contractors and employers who are hiring.",
  },
];

const colStarts = ["sm:col-start-1", "sm:col-start-2", "sm:col-start-3", "sm:col-start-4"];

export default function TrainingToWork() {
  return (
    <section className="border-t border-border px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
            From Training to Work
          </h2>
          <p className="mt-3 font-body text-sm leading-relaxed text-muted sm:text-base">
            We connect graduates with contractors, employers and internship
            hosts, and help them apply with a strong CV.
          </p>
        </Reveal>

        <RevealGroup className="mx-auto mt-14 flex max-w-4xl flex-col sm:hidden">
          {steps.map((step, i) => (
            <RevealItem key={step.number} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="h-2.5 w-2.5 flex-none bg-orange" />
                {i < steps.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-navy/15" />}
              </div>
              <div className="flex flex-col gap-2 pb-8">
                <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <RevealGroup className="mx-auto mt-14 hidden max-w-4xl sm:grid sm:grid-cols-4 sm:grid-rows-[auto_2px_auto] sm:gap-y-0">
          {steps.map((step, i) => {
            const isTop = i % 2 === 0;
            return (
              <RevealItem
                key={step.number}
                className={`flex flex-col gap-2 ${colStarts[i]} ${
                  isTop ? "sm:row-start-1 sm:self-end sm:pb-8" : "sm:row-start-3 sm:self-start sm:pt-8"
                }`}
              >
                <h3 className="font-heading text-lg font-extrabold text-ink">{step.label}</h3>
                <p className="font-body text-sm leading-relaxed text-muted">{step.description}</p>
              </RevealItem>
            );
          })}

          <div className="col-span-4 row-start-2">
            <div className="relative h-0.5 w-full bg-navy/15">
              {steps.map((step, i) => (
                <span
                  key={step.number}
                  className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-orange"
                  style={{ left: `${(i + 0.5) * 25}%` }}
                />
              ))}
            </div>
          </div>
        </RevealGroup>

        <Reveal delay={0.1} className="mt-14 flex justify-center">
          <LinkButton href="/#contact" variant="accent">
            Register Your CV
          </LinkButton>
        </Reveal>
      </div>
    </section>
  );
}
