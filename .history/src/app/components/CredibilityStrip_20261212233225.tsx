import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";

const stats = [
  { value: "3", label: "Course Categories" },
  { value: "8", label: "Training Programmes" },
  { value: "500+", label: "Trainees Trained" },
  { value: "RTB Approved", label: "Reg. No. 0558/RTB/2026" },
];

export default function CredibilityStrip() {
  return (
    <section className="bg-white px-4 py-15 sm:px-8">
      <div className="mx-auto max-w-(--container-site)">
        <RevealGroup className="grid grid-cols-1 gap-8 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border">
          {stats.map((stat) => (
            <RevealItem
              key={stat.label}
              className="flex flex-col items-center gap-1 text-center sm:px-8 first:sm:pl-0 last:sm:pr-0"
            >
              <span className="font-heading text-2xl font-extrabold text-navy sm:text-3xl">
                {stat.value}
              </span>
              <span className="max-w-[16rem] font-body text-xs leading-snug text-muted">
                {stat.label}
              </span>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
