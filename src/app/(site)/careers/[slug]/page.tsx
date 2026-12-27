import type { Metadata } from "next";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import JobDetailClient from "./JobDetailClient";
import { sampleOpenings } from "../sampleOpenings";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const snap = await getDocs(collection(db, "jobs"));
  // TEMP: also prebuild the static sample opening slugs so the design can
  // be reviewed on the exported site. Remove once real data flows in.
  // "_" is always built, even once real openings exist, as the shell
  // Firebase Hosting's rewrite (firebase.json) falls back to for a slug
  // added via the CMS after the last deploy — JobDetailClient fetches the
  // real slug from the live URL at runtime, so a brand-new opening is
  // viewable immediately instead of 404ing until the next redeploy.
  const slugs = new Set([...snap.docs.map((d) => d.id), ...sampleOpenings.map((o) => o.id), "_"]);
  return [...slugs].map((slug) => ({ slug }));
}

async function getOpening(slug: string) {
  const snap = await getDoc(doc(db, "jobs", slug));
  if (snap.exists()) return { id: snap.id, ...snap.data() } as Record<string, unknown>;
  return sampleOpenings.find((o) => o.id === slug) as unknown as Record<string, unknown> | undefined ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const opening = await getOpening(slug);
  if (!opening) return {};
  const title = `${opening.title as string} | Careers`;
  const employer = (opening.employer as string) || "a partner employer";
  const description = `${opening.kind ?? "Opening"}: ${opening.title} with ${employer} in ${opening.location ?? "Bugesera, Rwanda"}.`;
  return {
    title,
    description,
    alternates: { canonical: `/careers/${slug}` },
    openGraph: { url: `/careers/${slug}` },
  };
}

export default async function JobDetailPage({ params }: Props) {
  const { slug } = await params;
  const opening = await getOpening(slug);

  const jsonLd = opening
    ? {
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: opening.title,
        description: opening.aboutWork ?? opening.title,
        datePosted: new Date().toISOString(),
        validThrough: opening.closingDate
          ? new Date(`${opening.closingDate as string}T23:59:59`).toISOString()
          : undefined,
        employmentType: opening.kind === "Internship" ? "INTERN" : "OTHER",
        hiringOrganization: {
          "@type": "Organization",
          name: (opening.employer as string) || "NS-VTC",
        },
        jobLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: (opening.location as string) ?? "Bugesera District",
            addressRegion: "Eastern Province",
            addressCountry: "RW",
          },
        },
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <JobDetailClient />
    </>
  );
}
