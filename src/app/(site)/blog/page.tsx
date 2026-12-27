import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "../../components/PageHero";
import RevealGroup from "../../components/RevealGroup";
import RevealItem from "../../components/RevealItem";
import TrainingGallery from "../../components/TrainingGallery";
import { blogPosts } from "./posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Updates from NS-VTC, and practical tips on trades, workplace safety and finding work in Rwanda.",
  alternates: { canonical: "/blog" },
  openGraph: { url: "/blog" },
};

export default function BlogPage() {
  const posts = [...blogPosts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

  return (
    <main>
      <PageHero
        title="News and Advice From NS-VTC"
        description="Updates from our centre, and practical tips on trades, safety and finding work."
        rings
      />

      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(32px,5vw,56px)]">
        <div className="mx-auto max-w-(--container-site)">
          <RevealGroup className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-3">
            {posts.map((post) => (
              <RevealItem key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col bg-white p-6 transition-colors duration-200 hover:bg-navy"
                >
                  <time
                    dateTime={post.publishedAt}
                    className="font-body text-[10px] font-semibold uppercase tracking-widest text-muted transition-colors group-hover:text-white/50"
                  >
                    {new Date(post.publishedAt).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" })}
                  </time>
                  <h3 className="mt-3 font-heading text-base font-bold leading-snug text-ink transition-colors group-hover:text-white">
                    {post.title}
                  </h3>
                  <p className="mt-2 flex-1 font-body text-xs leading-relaxed text-muted transition-colors group-hover:text-white/70">
                    {post.excerpt}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 font-body text-xs font-semibold text-navy transition-colors group-hover:text-white group-hover:underline">
                    Read article
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <TrainingGallery />
    </main>
  );
}
