"use client";

import { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../lib/firebase";
import { Button } from "./Button";
import CourseSelect from "./CourseSelect";
import Reveal from "./Reveal";

const needOptions = [
  { value: "training", label: "Training" },
  { value: "workers", label: "Workers" },
  { value: "both", label: "Both" },
] as const;

type Need = (typeof needOptions)[number]["value"];

const organisationTypes = [
  "Select organisation type",
  "Construction Company",
  "Contractor",
  "NGO",
  "Government Institution",
  "Other",
];

const serviceOptions = [
  "Select a service",
  "Safety Training",
  "Skills Training and Assessment",
  "HSE Training",
  "Other",
];

const tradeOptions = [
  "Select a trade",
  "Scaffolding",
  "Steel Fixing",
  "Tailoring",
  "Welding",
  "Carpentry",
  "Painting",
  "Masonry",
  "HSE / Safety Officer",
  "Other",
];

type TradeRow = { trade: string; count: string };

const steps = ["What You Need", "Organisation & Contact", "Request Details"];

const inputClass =
  "min-h-11 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2";

function generateReferenceNumber() {
  return `NSVTC-${Date.now().toString(36).toUpperCase()}`;
}

function parseNeed(raw: string | null): Need {
  const parts = (raw ?? "").toLowerCase().split(",").map((s) => s.trim());
  const hasTraining = parts.includes("training");
  const hasWorkers = parts.includes("workers") || parts.includes("interns");
  if (hasTraining && hasWorkers) return "both";
  if (hasWorkers) return "workers";
  return "training";
}

function parseLocation(raw: string | null): "Our Centre" | "Your Site" {
  return raw === "site" ? "Your Site" : "Our Centre";
}

function parseService(raw: string | null): string {
  if (raw === "safety") return "Safety Training";
  if (raw === "skills") return "Skills Training and Assessment";
  return serviceOptions[0];
}

function RequestFormInner() {
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(() => (searchParams.get("need") ? 1 : 0));
  const [need, setNeed] = useState<Need>(() => parseNeed(searchParams.get("need")));
  const [location, setLocation] = useState<"Our Centre" | "Your Site">(() => parseLocation(searchParams.get("location")));
  const [tradeRows, setTradeRows] = useState<TradeRow[]>([{ trade: tradeOptions[0], count: "" }]);
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const showTraining = need === "training" || need === "both";
  const showWorkers = need === "workers" || need === "both";
  const lastStep = steps.length - 1;

  function updateTradeRow(index: number, field: keyof TradeRow, value: string) {
    setTradeRows((rows) => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  function addTradeRow() {
    setTradeRows((rows) => [...rows, { trade: tradeOptions[0], count: "" }]);
  }

  function removeTradeRow(index: number) {
    setTradeRows((rows) => rows.filter((_, i) => i !== index));
  }

  function goNext() {
    const form = formRef.current;
    if (form && !form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setStep((s) => Math.min(s + 1, lastStep));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    const target = e.target as HTMLElement;
    if (e.key === "Enter" && step < lastStep && target.tagName !== "TEXTAREA") {
      e.preventDefault();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = e.target as HTMLFormElement;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const reference = generateReferenceNumber();

    try {
      let fileUrl: string | null = null;
      let fileName: string | null = null;
      if (file) {
        const storageRef = ref(storage, `corporate-requests/${reference}/${file.name}`);
        await uploadBytes(storageRef, file);
        fileUrl = await getDownloadURL(storageRef);
        fileName = file.name;
      }

      await addDoc(collection(db, "corporateRequests"), {
        ...data,
        need,
        ...(showTraining ? { location } : {}),
        ...(showWorkers ? { trades: tradeRows.filter((row) => row.trade !== tradeOptions[0]) } : {}),
        fileUrl,
        fileName,
        referenceNumber: reference,
        createdAt: serverTimestamp(),
      });

      setReferenceNumber(reference);
      setSubmitted(true);
      form.reset();
      setStep(0);
      setNeed("training");
      setLocation("Our Centre");
      setTradeRows([{ trade: tradeOptions[0], count: "" }]);
      setFile(null);
    } catch {
      setError("Failed to send your request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="request" className="scroll-mt-28 border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">
            Request Training or Workers
          </h2>
          <p className="mt-4 font-body text-sm leading-relaxed text-muted">
            Tell us what your organisation needs and our team will get back to you with a proposal.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-10 max-w-3xl rounded-card border border-border bg-white p-6 sm:p-8">
          {submitted ? (
            <div className="flex flex-col items-center gap-4 py-10 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-navy">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <h3 className="font-heading text-xl font-bold text-ink">Request Received!</h3>
              <p className="max-w-sm font-body text-sm leading-relaxed text-muted">
                Your reference number is
              </p>
              <p className="rounded-full bg-surface px-4 py-2 font-heading text-lg font-bold tracking-wide text-navy">
                {referenceNumber}
              </p>
              <p className="max-w-sm font-body text-sm leading-relaxed text-muted">
                Keep it for your records. Our team will review your request and contact you within 1–2 business days.
              </p>
              <button onClick={() => setSubmitted(false)} className="text-sm font-semibold text-navy underline-offset-4 hover:underline">
                Submit another request
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8 flex items-start justify-between">
                {steps.map((label, i) => (
                  <div key={label} className="flex flex-1 items-center last:flex-none">
                    <div className="flex flex-col items-center gap-1.5">
                      <span
                        className={`flex h-8 w-8 flex-none items-center justify-center rounded-full font-body text-xs font-bold transition-colors ${
                          i <= step ? "bg-navy text-white" : "bg-surface text-muted"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span
                        className={`hidden max-w-20 text-center font-body text-[11px] font-medium leading-tight sm:block ${
                          i <= step ? "text-navy" : "text-muted"
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                    {i < steps.length - 1 && (
                      <span className={`mx-2 h-0.5 flex-1 translate-y-[-14px] ${i < step ? "bg-navy" : "bg-border"}`} />
                    )}
                  </div>
                ))}
              </div>

              <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate={false} className="flex flex-col gap-5">
                <div className={step === 0 ? "flex flex-col gap-5" : "hidden"}>
                  <div>
                    <p className="mb-2 font-body text-sm font-medium text-ink">What do you need? *</p>
                    <div className="flex flex-wrap gap-2">
                      {needOptions.map((option) => (
                        <label
                          key={option.value}
                          className={`cursor-pointer rounded-full border px-5 py-2 font-body text-sm font-semibold transition-colors ${
                            need === option.value
                              ? "border-navy bg-navy text-white"
                              : "border-border text-ink hover:border-navy/40"
                          }`}
                        >
                          <input
                            type="radio"
                            name="need"
                            value={option.value}
                            checked={need === option.value}
                            onChange={() => setNeed(option.value)}
                            className="sr-only"
                          />
                          {option.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="organisationName" className="mb-1.5 block font-body text-sm font-medium text-ink">Organisation Name *</label>
                      <input id="organisationName" name="organisationName" type="text" placeholder="Your organisation" required={step === 1} className={inputClass} />
                    </div>
                    <CourseSelect label="Organisation Type *" name="organisationType" options={organisationTypes} />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contactName" className="mb-1.5 block font-body text-sm font-medium text-ink">Contact Person *</label>
                      <input id="contactName" name="contactName" type="text" placeholder="Full name" required={step === 1} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="jobTitle" className="mb-1.5 block font-body text-sm font-medium text-ink">Job Title *</label>
                      <input id="jobTitle" name="jobTitle" type="text" placeholder="e.g. HSE Manager" required={step === 1} className={inputClass} />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="mb-1.5 block font-body text-sm font-medium text-ink">Phone Number *</label>
                      <input id="phone" name="phone" type="tel" placeholder="+250 7xx xxx xxx" required={step === 1} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="email" className="mb-1.5 block font-body text-sm font-medium text-ink">Email Address *</label>
                      <input id="email" name="email" type="email" placeholder="you@example.com" required={step === 1} className={inputClass} />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="siteDistrict" className="mb-1.5 block font-body text-sm font-medium text-ink">Site District *</label>
                      <input id="siteDistrict" name="siteDistrict" type="text" placeholder="e.g. Bugesera" required={step === 1} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="startDate" className="mb-1.5 block font-body text-sm font-medium text-ink">Start Date *</label>
                      <input id="startDate" name="startDate" type="date" required={step === 1} className={inputClass} />
                    </div>
                  </div>
                </div>

                <div className={step === 2 ? "flex flex-col gap-4" : "hidden"}>
                  {showTraining && (
                    <div className="flex flex-col gap-4 rounded-card bg-surface p-4 sm:p-5">
                      <p className="font-heading text-sm font-bold text-ink">Training Details</p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <CourseSelect label="Service Needed *" name="serviceNeeded" options={serviceOptions} defaultValue={parseService(searchParams.get("service"))} />
                        <div>
                          <label htmlFor="participants" className="mb-1.5 block font-body text-sm font-medium text-ink">Number of Participants *</label>
                          <input id="participants" name="participants" type="number" min={1} placeholder="e.g. 10" required={step === 2} className={inputClass} />
                        </div>
                      </div>
                      <div>
                        <p className="mb-2 font-body text-sm font-medium text-ink">Training Location *</p>
                        <div className="flex gap-6">
                          {(["Our Centre", "Your Site"] as const).map((opt) => (
                            <label key={opt} className="flex cursor-pointer items-center gap-2 font-body text-sm text-ink">
                              <input
                                type="radio"
                                name="location"
                                value={opt}
                                checked={location === opt}
                                onChange={() => setLocation(opt)}
                                className="accent-navy"
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {showWorkers && (
                    <div className="flex flex-col gap-4 rounded-card bg-surface p-4 sm:p-5">
                      <p className="font-heading text-sm font-bold text-ink">Worker Details</p>

                      <div className="flex flex-col gap-3">
                        {tradeRows.map((row, i) => (
                          <div key={i} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                            <div className="flex-1">
                              <label className="mb-1.5 block font-body text-sm font-medium text-ink">Trade Needed *</label>
                              <select
                                value={row.trade}
                                onChange={(e) => updateTradeRow(i, "trade", e.target.value)}
                                required={step === 2}
                                className={inputClass}
                              >
                                {tradeOptions.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>
                            <div className="sm:w-40">
                              <label className="mb-1.5 block font-body text-sm font-medium text-ink">Number *</label>
                              <input
                                type="number"
                                min={1}
                                placeholder="e.g. 5"
                                value={row.count}
                                onChange={(e) => updateTradeRow(i, "count", e.target.value)}
                                required={step === 2}
                                className={inputClass}
                              />
                            </div>
                            {tradeRows.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeTradeRow(i)}
                                aria-label="Remove trade"
                                className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-control border border-border text-muted transition-colors hover:border-red-300 hover:text-red-600"
                              >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={addTradeRow}
                          className="self-start text-sm font-semibold text-navy underline-offset-4 hover:underline"
                        >
                          + Add another trade
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="workPeriodStart" className="mb-1.5 block font-body text-sm font-medium text-ink">Work Period Start *</label>
                          <input id="workPeriodStart" name="workPeriodStart" type="date" required={step === 2} className={inputClass} />
                        </div>
                        <div>
                          <label htmlFor="workPeriodEnd" className="mb-1.5 block font-body text-sm font-medium text-ink">Work Period End *</label>
                          <input id="workPeriodEnd" name="workPeriodEnd" type="date" required={step === 2} className={inputClass} />
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="details" className="mb-1.5 block font-body text-sm font-medium text-ink">Details *</label>
                    <textarea
                      id="details"
                      name="details"
                      rows={4}
                      placeholder="Tell us more about your request"
                      required={step === 2}
                      className="w-full rounded-control border border-border bg-white px-3 py-2.5 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                    />
                  </div>

                  <div>
                    <label htmlFor="file" className="mb-1.5 block font-body text-sm font-medium text-ink">Attach a File (optional)</label>
                    <input
                      id="file"
                      name="file"
                      type="file"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                      className="w-full font-body text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-navy/10 file:px-4 file:py-2 file:font-body file:text-sm file:font-semibold file:text-navy"
                    />
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-muted">
                    <input type="checkbox" name="consent" required={step === 2} className="mt-0.5 accent-navy" />
                    I agree to be contacted by NS-VTC regarding this request. Our information will not be shared with third parties.
                  </label>
                </div>

                {error && <p className="rounded-card bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

                <div className="flex items-center justify-between border-t border-border pt-5">
                  {step > 0 ? (
                    <Button type="button" variant="secondary" onClick={goBack}>
                      Back
                    </Button>
                  ) : (
                    <span />
                  )}

                  {step < lastStep ? (
                    <Button type="button" variant="accent" onClick={goNext}>
                      Next
                    </Button>
                  ) : (
                    <Button type="submit" variant="accent" disabled={loading}>
                      {loading ? "Sending..." : "Submit Request"}
                    </Button>
                  )}
                </div>
              </form>
            </>
          )}
        </Reveal>
      </div>
    </section>
  );
}

export default function RequestForm() {
  return (
    <Suspense>
      <RequestFormInner />
    </Suspense>
  );
}
