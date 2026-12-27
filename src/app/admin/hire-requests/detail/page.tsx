"use client";

import { useEffect, useState, Suspense } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { useSearchParams, useRouter } from "next/navigation";
import { CONTACT, TRADE_OPTIONS } from "../../../constants";

type HireRequest = {
  need: "workers" | "interns" | "partnership";
  organisationName: string;
  contactPerson: string;
  jobTitle: string | null;
  phone: string;
  email: string;
  details: string | null;
  trades?: { trade: string; count: string }[];
  districtSite?: string;
  startDate?: string;
  workPeriod?: string | null;
  fileName?: string | null;
  fileUrl?: string | null;
  trade?: string;
  internCount?: string;
  district?: string;
  length?: string | null;
  supervisorName?: string | null;
  offers?: Record<string, boolean>;
  organisationType?: string;
  partnerWays?: string[];
  message?: string;
  referenceNumber: string;
  createdAt: { seconds: number } | null;
};

const needLabels: Record<string, string> = { workers: "Workers", interns: "Interns", partnership: "Partnership" };
const tradeLabel = (slug: string) => TRADE_OPTIONS.find((t) => t.slug === slug)?.label ?? slug;

function HireRequestDetail() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();
  const [req, setReq] = useState<HireRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    getDoc(doc(db, "hireRequests", id)).then((snap) => {
      if (snap.exists()) setReq(snap.data() as HireRequest);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <p className="font-body text-sm text-muted">Loading...</p>;
  if (!req) return <p className="font-body text-sm text-muted">Request not found.</p>;

  const groups: { title: string; fields: [string, string | undefined][] }[] = [
    { title: "Organisation & Contact", fields: [["Organisation Name", req.organisationName], ["Contact Person", req.contactPerson], ["Job Title", req.jobTitle ?? undefined]] },
    { title: "Contact Information", fields: [["Phone Number", req.phone], ["Email Address", req.email]] },
  ];

  if (req.need === "workers") {
    groups.push({
      title: "Workers Needed",
      fields: [
        ["Trades", (req.trades ?? []).map((t) => `${tradeLabel(t.trade)} x${t.count}`).join(", ")],
        ["District & Site", req.districtSite],
        ["Start Date", req.startDate],
        ["Work Period", req.workPeriod ?? undefined],
      ],
    });
  } else if (req.need === "interns") {
    groups.push({
      title: "Internship Details",
      fields: [
        ["Trade", req.trade ? tradeLabel(req.trade) : undefined],
        ["Number of Interns", req.internCount],
        ["District", req.district],
        ["Start Date", req.startDate],
        ["Length", req.length ?? undefined],
        ["Supervisor", req.supervisorName ?? undefined],
        ["What's Offered", Object.entries(req.offers ?? {}).filter(([, v]) => v).map(([k]) => k).join(", ") || "—"],
      ],
    });
  } else {
    groups.push({
      title: "Partnership",
      fields: [
        ["Organisation Type", req.organisationType],
        ["How They'd Like to Partner", (req.partnerWays ?? []).join(", ")],
      ],
    });
  }

  const waMessage = encodeURIComponent(`Hi ${req.contactPerson}, this is NS-VTC following up on your request (ref: ${req.referenceNumber}).`);

  return (
    <div className="flex flex-col gap-6">
      <button
        onClick={() => router.back()}
        className="inline-flex w-fit items-center gap-1.5 font-body text-sm text-muted hover:text-ink"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Back
      </button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-extrabold text-ink">{req.organisationName}</h1>
            <span className="rounded-full bg-navy/10 px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide text-navy">{needLabels[req.need] ?? req.need}</span>
          </div>
          <p className="mt-1 font-body text-sm text-muted">
            {req.createdAt ? new Date(req.createdAt.seconds * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—"}
            {" · "}Ref: {req.referenceNumber}
          </p>
        </div>
        <a
          href={`https://wa.me/${CONTACT.whatsappNumber}?text=${waMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white hover:opacity-90"
        >
          Message on WhatsApp
        </a>
      </div>

      <div className="flex flex-col divide-y divide-border rounded-card border border-border bg-white">
        {groups.map((group) => (
          <div key={group.title} className="p-6">
            <p className="mb-3 font-body text-xs font-semibold uppercase tracking-widest text-muted">{group.title}</p>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-4 font-body text-sm">
              {group.fields.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-0.5 text-ink">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        {(req.details || req.message) && (
          <div className="p-6">
            <p className="mb-2 font-body text-xs font-semibold uppercase tracking-widest text-muted">{req.need === "partnership" ? "Message" : "Details"}</p>
            <p className="font-body text-sm leading-relaxed text-ink">{req.message || req.details}</p>
          </div>
        )}
        {req.fileUrl && (
          <div className="p-6">
            <p className="mb-2 font-body text-xs font-semibold uppercase tracking-widest text-muted">Job Description</p>
            <a href={req.fileUrl} target="_blank" rel="noopener noreferrer" className="font-body text-sm font-semibold text-navy hover:underline">
              {req.fileName || "View attachment"}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HireRequestDetailPage() {
  return (
    <Suspense fallback={<p className="font-body text-sm text-muted">Loading...</p>}>
      <HireRequestDetail />
    </Suspense>
  );
}
