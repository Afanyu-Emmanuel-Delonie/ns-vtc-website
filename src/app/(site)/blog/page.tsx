import type { Metadata } from "next";
import PageHero from "../../components/PageHero";
import TrainingGallery from "../../components/TrainingGallery";
import BlogListClient from "./BlogListClient";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Updates from NS-VTC, and practical tips on trades, workplace safety and finding work in Rwanda.",
  alternates: { canonical: "/blog" },
  openGraph: { url: "/blog" },
};

export default function BlogPage() {
  return (
    <main>
      <PageHero
        title="News and Advice From NS-VTC"
        description="Updates from our centre, and practical tips on trades, safety and finding work."
        rings
      />

      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(32px,5vw,56px)]">
        <div className="mx-auto max-w-(--container-site)">
          <BlogListClient />
        </div>
      </section>

      <TrainingGallery />
    </main>
  );
}
