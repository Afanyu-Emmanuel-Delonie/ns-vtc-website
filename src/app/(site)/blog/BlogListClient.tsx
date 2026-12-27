"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { toDriveEmbedUrl } from "../../../lib/drive";
import RevealGroup from "../../components/RevealGroup";
import RevealItem from "../../components/RevealItem";
import type { BlogPostDoc } from "../../../lib/blogContent";

type Post = BlogPostDoc & { id: string };

export default function BlogListClient() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getDocs(query(collection(db, "blogPosts"), where("status", "==", "published")))
      .then((snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Post));
        list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        setPosts(list);
      })
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return <p className="mx-auto max-w-(--container-site) font-body text-sm text-muted">We couldn&rsquo;t load articles right now. Please check back soon.</p>;
  }

  if (!posts) {
    return (
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-48 animate-pulse bg-white" />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return <p className="font-body text-sm text-muted">No articles published yet — check back soon.</p>;
  }

  return (
    <RevealGroup className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-3">
      {posts.map((post) => (
        <RevealItem key={post.id}>
          <Link
            href={`/blog/${post.slug}`}
            className="group flex h-full flex-col bg-white transition-colors duration-200 hover:bg-navy"
          >
            {post.coverImage?.url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={toDriveEmbedUrl(post.coverImage.url)} alt={post.coverImage.alt} className="h-36 w-full object-cover" />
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
  );
}
