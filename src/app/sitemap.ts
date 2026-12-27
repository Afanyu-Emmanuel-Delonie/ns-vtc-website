import type { MetadataRoute } from "next";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { tvetCourses } from "./constants";

export const dynamic = "force-static";

const siteUrl = "https://newtonsafetyvtc.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/admissions`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/programs`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/programs/tvet`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/programs/hse`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/corporate-training`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/careers`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 },
  ];

  const courseRoutes: MetadataRoute.Sitemap = tvetCourses.map((course) => ({
    url: `${siteUrl}/programs/${course.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const snap = await getDocs(query(collection(db, "blogPosts"), where("status", "==", "published")));
    blogRoutes = snap.docs.map((d) => ({
      url: `${siteUrl}/blog/${d.id}`,
      lastModified: new Date(d.data().publishedAt as string),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch {
    // Firestore unreachable at build time — ship the sitemap without blog posts rather than failing the build.
  }

  let jobRoutes: MetadataRoute.Sitemap = [];
  try {
    const snap = await getDocs(query(collection(db, "jobs"), where("archived", "==", false)));
    jobRoutes = snap.docs.map((d) => ({
      url: `${siteUrl}/careers/${d.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    }));
  } catch {
    // Firestore unreachable at build time — ship the sitemap without job postings rather than failing the build.
  }

  return [...staticRoutes, ...courseRoutes, ...blogRoutes, ...jobRoutes];
}
