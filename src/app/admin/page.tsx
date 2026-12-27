"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, getDocs, orderBy, query, limit, where } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { TRADE_OPTIONS } from "../constants";
import { EmptyState, EmptyInboxIcon } from "./components/EmptyState";

type Stat = { label: string; value: number | null; href: string };

type ActivityItem = {
  id: string;
  type: string;
  typeColor: string;
  title: string;
  subtitle: string;
  date: { seconds: number } | null;
  href: string;
};

type Attention = { label: string; count: number; href: string };

const tradeLabel = (slug: string) => TRADE_OPTIONS.find((t) => t.slug === slug)?.label ?? slug;

function timeAgo(seconds: number | undefined) {
  if (!seconds) return "—";
  const diffMs = Date.now() - seconds * 1000;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(seconds * 1000).toLocaleDateString();
}

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stat[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [attention, setAttention] = useState<Attention[]>([]);
  const [topCourses, setTopCourses] = useState<{ name: string; count: number }[]>([]);
  const [topTrades, setTopTrades] = useState<{ name: string; count: number }[]>([]);

  useEffect(() => {
    async function load() {
      const [
        appSnap, jobsSnap, contactsSnap,
        corpSnap, hireSnap, cvSnap,
        talentSnap, courseDraftSnap, postDraftSnap,
        recentApps, recentContacts, recentCorp, recentHire, recentCv,
      ] = await Promise.all([
        getDocs(collection(db, "applications")),
        getDocs(query(collection(db, "jobs"), where("archived", "==", false))),
        getDocs(collection(db, "contacts")),
        getDocs(collection(db, "corporateRequests")),
        getDocs(collection(db, "hireRequests")),
        getDocs(collection(db, "cvRegistrations")),
        getDocs(query(collection(db, "talentPool"), where("status", "==", "available"))),
        getDocs(query(collection(db, "courses"), where("status", "==", "draft"))),
        getDocs(query(collection(db, "blogPosts"), where("status", "==", "draft"))),
        getDocs(query(collection(db, "applications"), orderBy("createdAt", "desc"), limit(5))),
        getDocs(query(collection(db, "contacts"), orderBy("createdAt", "desc"), limit(5))),
        getDocs(query(collection(db, "corporateRequests"), orderBy("createdAt", "desc"), limit(5))),
        getDocs(query(collection(db, "hireRequests"), orderBy("createdAt", "desc"), limit(5))),
        getDocs(query(collection(db, "cvRegistrations"), orderBy("createdAt", "desc"), limit(5))),
      ]);

      const pendingRequests = corpSnap.size + hireSnap.size + cvSnap.size;

      setStats([
        { label: "Applications", value: appSnap.size, href: "/admin/applications" },
        { label: "Open Positions", value: jobsSnap.size, href: "/admin/jobs" },
        { label: "Pending Requests", value: pendingRequests, href: "/admin/requests" },
      ]);

      // Needs Attention: actionable backlog, not just raw totals.
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const weekOut = new Date(today); weekOut.setDate(weekOut.getDate() + 7);
      const closingSoonCount = jobsSnap.docs.filter((d) => {
        const cd = d.data().closingDate as string;
        return cd && new Date(cd) >= today && new Date(cd) <= weekOut;
      }).length;
      const unapprovedCvCount = cvSnap.docs.filter((d) => !d.data().talentPoolId).length;
      const draftCount = courseDraftSnap.size + postDraftSnap.size;

      const attentionItems: Attention[] = [];
      if (closingSoonCount > 0) attentionItems.push({ label: `${closingSoonCount} opening${closingSoonCount > 1 ? "s" : ""} closing within 7 days`, count: closingSoonCount, href: "/admin/jobs" });
      if (unapprovedCvCount > 0) attentionItems.push({ label: `${unapprovedCvCount} CV registration${unapprovedCvCount > 1 ? "s" : ""} awaiting approval`, count: unapprovedCvCount, href: "/admin/requests" });
      if (draftCount > 0) attentionItems.push({ label: `${draftCount} draft item${draftCount > 1 ? "s" : ""} ready to review`, count: draftCount, href: "/admin/courses" });
      setAttention(attentionItems);

      // Applications by course: which courses are in demand right now.
      const courseCounts = new Map<string, number>();
      appSnap.docs.forEach((d) => {
        const course = (d.data().course as string) || "Unspecified";
        courseCounts.set(course, (courseCounts.get(course) ?? 0) + 1);
      });
      setTopCourses(
        Array.from(courseCounts, ([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
      );

      // Talent pool by trade: who's available right now, by trade.
      const tradeCounts = new Map<string, number>();
      talentSnap.docs.forEach((d) => {
        const trade = (d.data().trade as string) || "unknown";
        tradeCounts.set(trade, (tradeCounts.get(trade) ?? 0) + 1);
      });
      setTopTrades(
        Array.from(tradeCounts, ([trade, count]) => ({ name: tradeLabel(trade), count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5)
      );

      const items: ActivityItem[] = [
        ...recentApps.docs.map((d) => {
          const v = d.data();
          return { id: d.id, type: "Application", typeColor: "bg-navy/10 text-navy", title: `${v.firstName} ${v.lastName}`, subtitle: v.course, date: v.createdAt, href: "/admin/applications" };
        }),
        ...recentContacts.docs.map((d) => {
          const v = d.data();
          return { id: d.id, type: "Message", typeColor: "bg-surface text-muted", title: v.fullName, subtitle: v.message?.slice(0, 60) || "—", date: v.createdAt, href: "/admin/jobs" };
        }),
        ...recentCorp.docs.map((d) => {
          const v = d.data();
          return { id: d.id, type: "Training Quote", typeColor: "bg-orange/10 text-orange", title: v.organisationName, subtitle: v.contactName, date: v.createdAt, href: `/admin/requests/detail?id=${d.id}` };
        }),
        ...recentHire.docs.map((d) => {
          const v = d.data();
          return { id: d.id, type: "Hire Request", typeColor: "bg-emerald-600/10 text-emerald-700", title: v.organisationName, subtitle: v.contactPerson, date: v.createdAt, href: `/admin/hire-requests/detail?id=${d.id}` };
        }),
        ...recentCv.docs.map((d) => {
          const v = d.data();
          return { id: d.id, type: "CV Registration", typeColor: "bg-purple-600/10 text-purple-700", title: v.fullName, subtitle: v.trade, date: v.createdAt, href: `/admin/cv-registrations/detail?id=${d.id}` };
        }),
      ];
      items.sort((a, b) => (b.date?.seconds ?? 0) - (a.date?.seconds ?? 0));
      setActivity(items.slice(0, 8));
      setLoading(false);
    }
    load();
  }, []);

  const quickActions = [
    { label: "+ Add Opening", href: "/admin/jobs" },
    { label: "+ New Article", href: "/admin/blog" },
  ];

  const maxCourseCount = Math.max(1, ...topCourses.map((c) => c.count));
  const maxTradeCount = Math.max(1, ...topTrades.map((t) => t.count));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">Overview</h1>
          <p className="mt-1 font-body text-sm text-muted">Welcome back. Here&rsquo;s a summary of NS-VTC activity.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((a, i) => (
            <Link
              key={a.label}
              href={a.href}
              className={
                i === 0
                  ? "rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white hover:opacity-90"
                  : "rounded-control px-4 py-2 font-body text-sm font-semibold text-navy hover:bg-navy/5"
              }
            >
              {a.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(loading ? Array.from({ length: 3 }) : stats).map((s, i) => (
          <Link
            key={loading ? i : (s as Stat).label}
            href={loading ? "#" : (s as Stat).href}
            className="rounded-card border border-border bg-white p-6 transition-shadow hover:shadow-md"
          >
            <p className="font-body text-xs font-semibold uppercase tracking-widest text-muted">{loading ? "—" : (s as Stat).label}</p>
            <p className="mt-2 font-heading text-4xl font-extrabold text-ink">{loading ? "—" : (s as Stat).value}</p>
          </Link>
        ))}
      </div>

      <div className="rounded-card border border-border bg-white p-6">
        <h2 className="font-heading text-base font-bold text-ink">Needs Attention</h2>
        {loading ? (
          <p className="mt-3 font-body text-sm text-muted">Loading...</p>
        ) : attention.length === 0 ? (
          <p className="mt-3 font-body text-sm text-muted">All caught up — nothing needs action right now.</p>
        ) : (
          <div className="mt-3 flex flex-col divide-y divide-border">
            {attention.map((a) => (
              <Link key={a.label} href={a.href} className="flex items-center justify-between gap-3 py-2.5 font-body text-sm hover:underline">
                <span className="font-medium text-ink">{a.label}</span>
                <span className="flex-none rounded-full bg-orange/10 px-2.5 py-0.5 text-xs font-bold text-orange">{a.count}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-border bg-white p-6">
          <h2 className="font-heading text-base font-bold text-ink">Applications By Course</h2>
          <p className="mt-1 font-body text-xs text-muted">Which courses are in demand right now.</p>
          {loading ? (
            <p className="mt-4 font-body text-sm text-muted">Loading...</p>
          ) : topCourses.length === 0 ? (
            <p className="mt-4 font-body text-sm text-muted">No applications yet.</p>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {topCourses.map((c) => (
                <div key={c.name}>
                  <div className="flex items-center justify-between font-body text-sm">
                    <span className="truncate pr-2 text-ink">{c.name}</span>
                    <span className="flex-none font-semibold text-muted">{c.count}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-surface">
                    <div className="h-1.5 rounded-full bg-navy" style={{ width: `${(c.count / maxCourseCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-card border border-border bg-white p-6">
          <h2 className="font-heading text-base font-bold text-ink">Talent Pool By Trade</h2>
          <p className="mt-1 font-body text-xs text-muted">Available graduates you can match to hire requests.</p>
          {loading ? (
            <p className="mt-4 font-body text-sm text-muted">Loading...</p>
          ) : topTrades.length === 0 ? (
            <p className="mt-4 font-body text-sm text-muted">No one available in the talent pool yet.</p>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {topTrades.map((t) => (
                <div key={t.name}>
                  <div className="flex items-center justify-between font-body text-sm">
                    <span className="truncate pr-2 text-ink">{t.name}</span>
                    <span className="flex-none font-semibold text-muted">{t.count}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-surface">
                    <div className="h-1.5 rounded-full bg-orange" style={{ width: `${(t.count / maxTradeCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-card border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-heading text-base font-bold text-ink">Recent Activity</h2>
        </div>
        {loading ? (
          <p className="px-6 py-8 font-body text-sm text-muted">Loading...</p>
        ) : activity.length === 0 ? (
          <EmptyState
            icon={<EmptyInboxIcon />}
            title="No activity yet"
            description="Applications, messages and requests submitted through the website will show up here."
          />
        ) : (
          <div className="divide-y divide-border">
            {activity.map((item) => (
              <Link key={`${item.type}-${item.id}`} href={item.href} className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-surface/60">
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`flex-none rounded-full px-2 py-0.5 font-body text-[11px] font-semibold ${item.typeColor}`}>{item.type}</span>
                  <div className="min-w-0">
                    <p className="truncate font-body text-sm font-medium text-ink">{item.title || "—"}</p>
                    <p className="truncate font-body text-xs text-muted">{item.subtitle || "—"}</p>
                  </div>
                </div>
                <span className="flex-none font-body text-xs text-muted">{timeAgo(item.date?.seconds)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
