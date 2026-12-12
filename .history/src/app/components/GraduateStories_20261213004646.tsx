import Image from "next/image";
import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";

type Story = {
  name: string;
  role: string;
  quote: string;
  image: string;
};

type Partner = {
  name: string;
  logo?: string;
};

const stories: Story[] = [
  {
    name: "Jean Mugisha",
    role: "Welding Graduate, Class of 2025",
    quote: "The hands-on workshops gave me the confidence to walk onto a job site and work safely from day one.",
    image: "/assets/about.png",
  },
  {
    name: "Alice Uwase",
    role: "Masonry Graduate, Class of 2025",
    quote: "NS-VTC didn't just teach me a trade — they helped me register my CV and connect with my first employer.",
    image: "/assets/about1.png",
  },
  {
    name: "Eric Habimana",
    role: "HSE Graduate, Class of 2024",
    quote: "The safety training here is taken seriously. It's the reason contractors trust NS-VTC graduates on site.",
    image: "/assets/about2.png",
  },
];

const partners: Partner[] = [
  { name: "Sample Construction Co." },
  { name: "Sample Engineering Ltd." },
  { name: "Sample Builders Group" },
];

export default function GraduateStories() {
  if (stories.length === 0 && partners.length === 0) return null;

  return (
    <section className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-(--container-site)">
        {stories.length > 0 && (
          <>
            <Reveal className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-orange">Hear From Our Community</span>
              <h2 className="mt-2 font-heading text-[clamp(28px,3.4vw,40px)] font-extrabold leading-[1.15] text-ink">
                Graduate Stories
              </h2>
              <p className="mx-auto mt-3 max-w-xl font-body text-sm leading-relaxed text-muted">
                Real experiences from graduates and partners who have trained, hired and worked with NS-VTC.
              </p>
            </Reveal>

            <RevealGroup className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stories.flatMap((story, i) => [
                <RevealItem
                  key={`${story.name}-image`}
                  className="relative h-72 overflow-hidden rounded-card sm:h-80"
                >
                  <Image
                    src={story.image}
                    alt={story.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover"
                  />
                </RevealItem>,
                <RevealItem
                  key={`${story.name}-card`}
                  className={`relative flex h-72 flex-col justify-end overflow-hidden rounded-card p-6 sm:h-80 ${
                    i % 2 === 0 ? "bg-navy" : "bg-navy-deeper"
                  }`}
                >
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="text-white/15"
                    aria-hidden="true"
                  >
                    <path d="M7 7h4v6a4 4 0 0 1-4 4H6v-2h1a2 2 0 0 0 2-2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm10 0h4v6a4 4 0 0 1-4 4h-1v-2h1a2 2 0 0 0 2-2h-2a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
                  </svg>
                  <p className="mt-2 font-body text-sm italic leading-relaxed text-white/90">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                  <div className="mt-4 border-t border-white/15 pt-3">
                    <p className="font-heading text-base font-bold text-white">{story.name}</p>
                    <p className="mt-0.5 font-body text-xs font-semibold uppercase tracking-wide text-orange">
                      {story.role}
                    </p>
                  </div>
                </RevealItem>,
              ])}
            </RevealGroup>
          </>
        )}

        {partners.length > 0 && (
          <div className={stories.length > 0 ? "mt-16" : ""}>
            <p className="text-center font-body text-xs font-bold uppercase tracking-widest text-muted">Our Partners</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-10">
              {partners.map((partner) =>
                partner.logo ? (
                  <Image
                    key={partner.name}
                    src={partner.logo}
                    alt={partner.name}
                    width={120}
                    height={48}
                    className="h-10 w-auto object-contain opacity-70 grayscale"
                  />
                ) : (
                  <div
                    key={partner.name}
                    className="flex h-10 items-center rounded border border-dashed border-border px-4 font-body text-[14px] font-semibold text-muted"
                  >
                    {partner.name}
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
