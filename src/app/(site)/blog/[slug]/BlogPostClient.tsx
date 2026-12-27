"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { toDriveEmbedUrl } from "../../../../lib/drive";
import { bodyOf, type BlogPostDoc } from "../../../../lib/blogContent";
import { slugFromPathname } from "../../../../lib/urlSlug";
import { LinkButton } from "../../../components/Button";
import PageHero from "../../../components/PageHero";
import Reveal from "../../../components/Reveal";
import RevealGroup from "../../../components/RevealGroup";
import RevealItem from "../../../components/RevealItem";

type Post = BlogPostDoc & { id: string };

export default function BlogPostClient() {
  const params = useParams<{ slug: string }>();
  const slug = slugFromPathname(params.slug);
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  const [related, setRelated] = useState<Post[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!slug) return;
    getDoc(doc(db, "blogPosts", slug))
      .then(async (snap) => {
        if (!snap.exists() || snap.data().status !== "published") {
          setPost(null);
          return;
        }
        const found = { id: snap.id, ...snap.data() } as Post;
        setPost(found);
        // A post added after the last deploy is served through the "_"
        // fallback shell (see firebase.json), whose static <title> can't
        // know this post's real title — set it once the live data loads.
        document.title = `${found.title} | NS-VTC`;
        const allSnap = await getDocs(query(collection(db, "blogPosts"), where("status", "==", "published")));
        const others = allSnap.docs
          .map((d) => ({ id: d.id, ...d.data() } as Post))
          .filter((p) => p.id !== found.id)
          .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
          .slice(0, 3);
        setRelated(others);
      })
      .catch(() => setFailed(true));
  }, [slug]);

  if (failed) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center px-6 text-center">
        <p className="font-body text-sm text-muted">We couldn&rsquo;t load this article right now. Please check back soon.</p>
      </main>
    );
  }

  if (post === undefined) {
    return (
      <main className="flex min-h-[50vh] items-center justify-center">
        <p className="font-body text-sm text-muted">Loading...</p>
      </main>
    );
  }

  if (post === null) {
    return (
      <main className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-heading text-2xl font-extrabold text-ink">Article Not Found</h1>
        <p className="font-body text-sm text-muted">This article may have been removed or unpublished.</p>
        <Link href="/blog" className="font-body text-sm font-semibold text-navy hover:underline">&larr; All Articles</Link>
      </main>
    );
  }

  return (
    <main>
      <PageHero
        backHref="/blog"
        backLabel="All Articles"
        eyebrow={new Date(post.publishedAt).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })}
        title={post.title}
        description={post.excerpt}
        rings
      />

      <section className="px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
        <div className="mx-auto flex max-w-2xl flex-col gap-8">
          {post.coverImage?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={toDriveEmbedUrl(post.coverImage.url)} alt={post.coverImage.alt} className="w-full rounded-card border border-border object-cover" />
          )}

          <Reveal>
            <div className="rich-content" dangerouslySetInnerHTML={{ __html: bodyOf(post) }} />
          </Reveal>

          {post.relatedHref && (
            <Reveal className="mt-4">
              <LinkButton href={post.relatedHref} variant="accent">{post.relatedLabel || "Learn More"}</LinkButton>
            </Reveal>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
          <div className="mx-auto max-w-(--container-site)">
            <Reveal className="text-center">
              <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Related Articles</h2>
            </Reveal>

            <RevealGroup className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-3">
              {related.map((item) => (
                <RevealItem key={item.id}>
                  <Link
                    href={`/blog/${item.slug}`}
                    className="group flex h-full flex-col bg-white p-6 transition-colors duration-200 hover:bg-navy"
                  >
                    <time
                      dateTime={item.publishedAt}
                      className="font-body text-[10px] font-semibold uppercase tracking-widest text-muted transition-colors group-hover:text-white/50"
                    >
                      {new Date(item.publishedAt).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" })}
                    </time>
                    <h3 className="mt-3 font-heading text-base font-bold leading-snug text-ink transition-colors group-hover:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 flex-1 font-body text-xs leading-relaxed text-muted transition-colors group-hover:text-white/70">
                      {item.excerpt}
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
      )}
    </main>
  );
}
