"use client";

import { useEffect, useState, Suspense } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { useSearchParams, useRouter } from "next/navigation";
import { CONTACT } from "../../../constants";

type CorporateRequest = {
  organisationName: string;
  organisationType: string;
  contactName: string;
  jobTitle: string;
  phone: string;
  email: string;
  siteDistrict: string;
  startDate: string;
  servicesNeeded?: string[];
  participants: string;
  location: string;
  details: string;
  fileUrl: string | null;
  fileName: string | null;
  referenceNumber: string;
  createdAt: { seconds: number } | null;
};

function RequestDetail() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();
  const [req, setReq] = useState<CorporateRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    getDoc(doc(db, "corporateRequests", id)).then((snap) => {
      if (snap.exists()) setReq(snap.data() as CorporateRequest);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <p className="font-body text-sm text-muted">Loading...</p>;
  if (!req) return <p className="font-body text-sm text-muted">Request not found.</p>;

  // Mirrors the field groups on the Request a Training Quote form, so a
  // submission reads the same way here as it was filled out.
  const groups: { title: string; fields: [string, string | undefined][] }[] = [
    { title: "Organisation & Contact", fields: [["Organisation Name", req.organisationName], ["Organisation Type", req.organisationType], ["Contact Person", req.contactName], ["Job Title", req.jobTitle]] },
    { title: "Contact Information", fields: [["Phone Number", req.phone], ["Email Address", req.email]] },
    { title: "Location & Timing", fields: [["Site District", req.siteDistrict], ["Start Date", req.startDate]] },
    { title: "Training Details", fields: [["Services Needed", (req.servicesNeeded ?? []).join(", ")], ["Number of Participants", req.participants], ["Training Location", req.location]] },
  ];

  const waMessage = encodeURIComponent(`Hi ${req.contactName}, this is NS-VTC following up on your training request (ref: ${req.referenceNumber}).`);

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
          <h1 className="font-heading text-2xl font-extrabold text-ink">{req.organisationName}</h1>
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
        {req.details && (
          <div className="p-6">
            <p className="mb-2 font-body text-xs font-semibold uppercase tracking-widest text-muted">Details</p>
            <p className="font-body text-sm leading-relaxed text-ink">{req.details}</p>
          </div>
        )}
        {req.fileUrl && (
          <div className="p-6">
            <p className="mb-2 font-body text-xs font-semibold uppercase tracking-widest text-muted">Attachment</p>
            <a href={req.fileUrl} target="_blank" rel="noopener noreferrer" className="font-body text-sm font-semibold text-navy hover:underline">
              {req.fileName || "View attachment"}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RequestDetailPage() {
  return (
    <Suspense fallback={<p className="font-body text-sm text-muted">Loading...</p>}>
      <RequestDetail />
    </Suspense>
  );
}
