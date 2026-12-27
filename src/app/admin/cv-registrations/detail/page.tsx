"use client";

import { useEffect, useState, Suspense } from "react";
import { doc, getDoc, updateDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../../../lib/firebase";
import { useSearchParams, useRouter } from "next/navigation";
import { CONTACT } from "../../../constants";

type CvRegistration = {
  fullName: string;
  phone: string;
  email: string | null;
  district: string;
  trade: string;
  trainedAtNsvtc: boolean;
  yearCompleted: string | null;
  certificate: string | null;
  experience: string;
  lookingFor: string;
  fileName: string | null;
  fileUrl: string | null;
  jobSlug?: string;
  shareWithEmployer?: boolean;
  shareWithEmployers?: boolean;
  referenceNumber: string;
  createdAt: { seconds: number } | null;
  talentPoolId?: string;
};

const lookingForLabels: Record<string, string> = {
  job: "Job",
  internship: "Internship",
  both: "Job and Internship",
};

function RegistrationDetail() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();
  const [reg, setReg] = useState<CvRegistration | null>(null);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    getDoc(doc(db, "cvRegistrations", id)).then((snap) => {
      if (snap.exists()) setReg(snap.data() as CvRegistration);
      setLoading(false);
    });
  }, [id]);

  async function handleApprove() {
    if (!reg || !id) return;
    setApproving(true);
    const profile = await addDoc(collection(db, "talentPool"), {
      fullName: reg.fullName,
      phone: reg.phone,
      email: reg.email ?? null,
      district: reg.district,
      trade: reg.trade,
      trainedAtNsvtc: reg.trainedAtNsvtc,
      yearCompleted: reg.yearCompleted ?? null,
      certificate: reg.certificate ?? null,
      experience: reg.experience,
      lookingFor: reg.lookingFor,
      status: "available",
      notes: "",
      fileUrl: reg.fileUrl ?? null,
      fileName: reg.fileName ?? null,
      source: "cv-registration",
      cvRegistrationId: id,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, "cvRegistrations", id), { talentPoolId: profile.id });
    setReg({ ...reg, talentPoolId: profile.id });
    setApproving(false);
  }

  if (loading) return <p className="font-body text-sm text-muted">Loading...</p>;
  if (!reg) return <p className="font-body text-sm text-muted">Registration not found.</p>;

  // Mirrors the field groups on the Register Your CV form, so a submission
  // reads the same way here as it was filled out.
  const groups: { title: string; fields: [string, string | undefined][] }[] = [
    { title: "Personal Details", fields: [["Full Name", reg.fullName], ["District", reg.district]] },
    { title: "Contact Information", fields: [["Phone / WhatsApp", reg.phone], ["Email", reg.email ?? undefined]] },
    {
      title: "Trade & Experience",
      fields: [
        ["Trade", reg.trade],
        ["Trained at NS-VTC?", reg.trainedAtNsvtc ? "Yes" : "No"],
        ...(reg.trainedAtNsvtc ? [["Year Completed", reg.yearCompleted ?? undefined] as [string, string | undefined]] : []),
        ["Certificate", reg.certificate ?? undefined],
        ["Experience", reg.experience],
        ["Looking For", lookingForLabels[reg.lookingFor] ?? reg.lookingFor],
      ],
    },
    {
      title: "Sharing",
      fields: reg.jobSlug
        ? [["Applying For", reg.jobSlug], ["Share With This Employer", reg.shareWithEmployer ? "Yes" : "No"]]
        : [["Share With Employers", reg.shareWithEmployers ? "Yes" : "No"]],
    },
  ];

  const waMessage = encodeURIComponent(`Hi ${reg.fullName}, this is NS-VTC Careers following up on your CV registration (ref: ${reg.referenceNumber}).`);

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
          <h1 className="font-heading text-2xl font-extrabold text-ink">{reg.fullName}</h1>
          <p className="mt-1 font-body text-sm text-muted">
            {reg.createdAt ? new Date(reg.createdAt.seconds * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "—"}
            {" · "}Ref: {reg.referenceNumber}
          </p>
        </div>
        <div className="flex flex-none items-center gap-2">
          <a
            href={`https://wa.me/${CONTACT.whatsappNumber}?text=${waMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
          >
            Message on WhatsApp
          </a>
          {reg.talentPoolId ? (
            <span className="inline-flex items-center gap-2 rounded-control bg-emerald-600/10 px-4 py-2 font-body text-sm font-semibold text-emerald-700">
              Approved to Talent Pool
            </span>
          ) : (
            <button
              onClick={handleApprove}
              disabled={approving}
              className="inline-flex items-center gap-2 rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {approving ? "Approving..." : "Approve to Talent Pool"}
            </button>
          )}
        </div>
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
        {reg.fileUrl && (
          <div className="p-6">
            <p className="mb-2 font-body text-xs font-semibold uppercase tracking-widest text-muted">CV</p>
            <a href={reg.fileUrl} target="_blank" rel="noopener noreferrer" className="font-body text-sm font-semibold text-navy hover:underline">
              {reg.fileName || "View CV"}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RegistrationDetailPage() {
  return (
    <Suspense fallback={<p className="font-body text-sm text-muted">Loading...</p>}>
      <RegistrationDetail />
    </Suspense>
  );
}
