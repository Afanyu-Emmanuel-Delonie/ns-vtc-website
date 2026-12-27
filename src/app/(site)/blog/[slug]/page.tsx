import type { Metadata } from "next";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { bodyOf, type BlogPostDoc } from "../../../../lib/blogContent";
import { SITE_FULL_NAME } from "../../../constants";
import BlogPostClient from "./BlogPostClient";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const snap = await getDocs(collection(db, "blogPosts"));
  const slugs = new Set([...snap.docs.map((d) => d.id), "_"]);
  // "_" is always built, even once real posts exist, as the shell Firebase
  // Hosting's rewrite (firebase.json) falls back to for a slug added via
  // the CMS after the last deploy — BlogPostClient fetches the real slug
  // from the live URL at runtime, so a brand-new post is viewable
  // immediately instead of 404ing until the next redeploy.
  return [...slugs].map((slug) => ({ slug }));
}

async function getPost(slug: string) {
  const snap = await getDoc(doc(db, "blogPosts", slug));
  if (!snap.exists() || snap.data().status !== "published") return null;
  return { id: snap.id, ...snap.data() } as Record<string, unknown>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title as string,
    description: post.excerpt as string,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { url: `/blog/${slug}`, type: "article", publishedTime: post.publishedAt as string },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);

  const jsonLd = post
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: post.title,
        description: post.excerpt,
        datePublished: post.publishedAt,
        articleBody: bodyOf(post as Pick<BlogPostDoc, "bodyHtml" | "sections">).replace(/<[^>]+>/g, " ").trim(),
        author: { "@type": "Organization", name: SITE_FULL_NAME },
        publisher: { "@type": "Organization", name: "NS-VTC" },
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
      <BlogPostClient />
    </>
  );
}
