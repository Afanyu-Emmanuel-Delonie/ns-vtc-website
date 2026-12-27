"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { toDriveEmbedUrl } from "../../lib/drive";
import Reveal from "./Reveal";
import RevealGroup from "./RevealGroup";
import RevealItem from "./RevealItem";
import type { BlogPostDoc } from "../../lib/blogContent";

type Post = BlogPostDoc & { id: string };

export default function BlogPreview() {
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    getDocs(query(collection(db, "blogPosts"), where("status", "==", "published")))
      .then((snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Post));
        list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        setPosts(list.slice(0, 3));
      })
      .catch(() => setPosts([]));
  }, []);

  if (posts !== null && posts.length === 0) return null;

  return (
    <section className="border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">Guides &amp; Resources</h2>
          <Link href="/blog" className="font-body text-sm font-semibold text-navy hover:underline">
            See All &rarr;
          </Link>
        </Reveal>

        {posts === null ? (
          <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse bg-white" />
            ))}
          </div>
        ) : (
          <RevealGroup className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-3">
            {posts.map((post) => (
              <RevealItem key={post.id}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col bg-white transition-colors duration-200 hover:bg-navy"
                >
                  {post.coverImage?.url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={toDriveEmbedUrl(post.coverImage.url)} alt={post.coverImage.alt} className="h-32 w-full object-cover" />
                  )}
                  <div className="flex flex-1 flex-col p-6">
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
                  </div>
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        )}
      </div>
    </section>
  );
}
