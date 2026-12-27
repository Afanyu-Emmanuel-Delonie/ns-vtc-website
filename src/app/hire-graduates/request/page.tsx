"use client";

import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { uploadToDrive } from "../../../lib/drive";
import { generateReferenceNumber } from "../../../lib/referenceNumber";
import { RateLimitError, submitWithRateLimit } from "../../../lib/rateLimit";
import { Button } from "../../components/Button";
import CourseSelect from "../../components/CourseSelect";
import { TRADE_OPTIONS } from "../../constants";

const DRIVE_FOLDER = "Hire Requests";

const needOptions = [
  { value: "workers", label: "Workers" },
  { value: "interns", label: "Interns" },
  { value: "partnership", label: "Partnership" },
] as const;

type Need = (typeof needOptions)[number]["value"];

const organisationTypes = [
  "Select organisation type",
  "Company",
  "Contractor",
  "NGO",
  "Public Institution",
  "Other",
];

const partnerWaysOptions = [
  { value: "share-openings", label: "Share your openings" },
  { value: "shape-training", label: "Help shape our training" },
  { value: "support-learning", label: "Support practical learning" },
  { value: "host-interns", label: "Host interns" },
  { value: "other", label: "Other" },
];

const offerOptions = [
  { key: "allowance", label: "Allowance" },
  { key: "transport", label: "Transport" },
  { key: "meals", label: "Meals" },
  { key: "accommodation", label: "Accommodation" },
  { key: "ppe", label: "PPE" },
] as const;

const validFileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const inputClass =
  "min-h-11 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2";

function parseNeed(raw: string | null): Need {
  const match = needOptions.find((o) => o.value === raw);
  return match ? match.value : "workers";
}

function buttonLabel(need: Need) {
  if (need === "workers") return "Request Workers";
  if (need === "interns") return "Request an Intern";
  return "Become a Partner";
}

function HireRequestFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);

  const [need, setNeed] = useState<Need>(() => parseNeed(searchParams.get("need")));

  const [selectedTrades, setSelectedTrades] = useState<Set<string>>(() => {
    const slug = searchParams.get("trade");
    return TRADE_OPTIONS.some((t) => t.slug === slug) ? new Set([slug as string]) : new Set();
  });
  const [tradeCounts, setTradeCounts] = useState<Record<string, string>>({});
  const [tradesError, setTradesError] = useState<string | null>(null);

  const [offers, setOffers] = useState<Record<string, boolean>>({});
  const [partnerWays, setPartnerWays] = useState<Set<string>>(new Set());
  const [partnerWaysError, setPartnerWaysError] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function toggleTrade(slug: string) {
    setSelectedTrades((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  function togglePartnerWay(value: string) {
    setPartnerWays((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (f) {
      if (!validFileTypes.includes(f.type)) {
        setFileError("Please upload a PDF or Word document.");
        setFile(null);
        e.target.value = "";
        return;
      }
      if (f.size > 5 * 1024 * 1024) {
        setFileError("File must be 5 MB or smaller.");
        setFile(null);
        e.target.value = "";
        return;
      }
    }
    setFileError(null);
    setFile(f);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const form = e.target as HTMLFormElement;
    const { jobDescriptionFile: _rawFileInput, ...data } = Object.fromEntries(new FormData(form)) as Record<string, string>;

    // Honeypot: bots fill every field, real visitors never see this one.
    if (data.company) {
      setReferenceNumber(generateReferenceNumber());
      setSubmitted(true);
      form.reset();
      return;
    }

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    let hasError = false;
    if (need === "workers") {
      const tradesValid = selectedTrades.size > 0 && Array.from(selectedTrades).every((slug) => tradeCounts[slug]?.trim());
      if (!tradesValid) {
        setTradesError("Select at least one trade and enter the number of workers needed.");
        hasError = true;
      } else {
        setTradesError(null);
      }
    }
    if (need === "partnership") {
      if (partnerWays.size === 0) {
        setPartnerWaysError("Select at least one way to partner.");
        hasError = true;
      } else {
        setPartnerWaysError(null);
      }
    }
    if (hasError) return;

    setLoading(true);
    const reference = generateReferenceNumber();

    try {
      let fileUrl: string | null = null;
      let fileName: string | null = null;
      if (file) {
        const uploaded = await uploadToDrive(file, DRIVE_FOLDER, { private: true });
        fileUrl = uploaded.url;
        fileName = file.name;
      }

      await submitWithRateLimit(
        "hireRequests",
        {
          need,
          organisationName: data.organisationName,
          contactPerson: data.contactPerson,
          jobTitle: data.jobTitle || null,
          phone: data.phone,
          email: data.email,
          details: data.details || null,
          ...(need === "workers" && {
            trades: Array.from(selectedTrades).map((slug) => ({ trade: slug, count: tradeCounts[slug] })),
            districtSite: data.districtSite,
            startDate: data.startDate,
            workPeriod: data.workPeriod || null,
            fileName,
            fileUrl,
          }),
          ...(need === "interns" && {
            trade: data.internTrade,
            internCount: data.internCount,
            district: data.internDistrict,
            startDate: data.internStartDate,
            length: data.internLength || null,
            supervisorName: data.supervisorName || null,
            offers,
          }),
          ...(need === "partnership" && {
            organisationType: data.organisationType,
            partnerWays: Array.from(partnerWays),
            message: data.message,
          }),
          referenceNumber: reference,
        },
        { email: data.email, phone: data.phone },
      );

      setReferenceNumber(reference);
      setSubmitted(true);
      form.reset();
      setFile(null);
      setSelectedTrades(new Set());
      setTradeCounts({});
      setPartnerWays(new Set());
      setOffers({});
    } catch (err) {
      setError(err instanceof RateLimitError ? err.message : "Failed to send your request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface px-[clamp(16px,5vw,64px)] py-10">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => router.back()}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-navy transition-opacity hover:opacity-70"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Back
        </button>

        {submitted ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl bg-white py-20 text-center shadow-sm">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-navy">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            <h2 className="font-heading text-2xl font-extrabold text-ink">Request Received!</h2>
            <p className="max-w-sm font-body text-sm leading-relaxed text-muted">
              We&apos;ve received your request. Your reference number is
            </p>
            <p className="rounded-full bg-surface px-4 py-2 font-heading text-lg font-bold tracking-wide text-navy">
              {referenceNumber}
            </p>
            <button onClick={() => setSubmitted(false)} className="mt-2 text-sm font-semibold text-navy underline-offset-4 hover:underline">
              Submit another request
            </button>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-white p-8 shadow-sm sm:p-10">
            <div className="mb-8 border-b border-border pb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-orange">NS-VTC</span>
              <h1 className="mt-1 font-heading text-2xl font-extrabold text-ink">Tell Us What You Need</h1>
              <p className="mt-1 text-sm text-muted">Fill in this short form and our team will contact you.</p>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Honeypot: hidden from real visitors, visible to bots */}
              <div className="absolute left-[-9999px]" aria-hidden="true">
                <label htmlFor="company">Company</label>
                <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div>
                <p className="mb-2 font-body text-sm font-medium text-ink">What do you need? *</p>
                <div className="flex flex-wrap gap-2">
                  {needOptions.map((option) => (
                    <label
                      key={option.value}
                      className={`cursor-pointer rounded-full border px-5 py-2 font-body text-sm font-semibold transition-colors ${
                        need === option.value ? "border-navy bg-navy text-white" : "border-border text-ink hover:border-navy/40"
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="organisationName" className="mb-1.5 block font-body text-sm font-medium text-ink">Organisation Name *</label>
                  <input id="organisationName" name="organisationName" type="text" placeholder="Your organisation" required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="contactPerson" className="mb-1.5 block font-body text-sm font-medium text-ink">Contact Person *</label>
                  <input id="contactPerson" name="contactPerson" type="text" placeholder="Full name" required className={inputClass} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="jobTitle" className="mb-1.5 block font-body text-sm font-medium text-ink">Job Title</label>
                  <input id="jobTitle" name="jobTitle" type="text" placeholder="e.g. Site Manager" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="phone" className="mb-1.5 block font-body text-sm font-medium text-ink">Phone Number *</label>
                  <input id="phone" name="phone" type="tel" placeholder="+250 7xx xxx xxx" required className={inputClass} />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="mb-1.5 block font-body text-sm font-medium text-ink">Email Address *</label>
                <input id="email" name="email" type="email" placeholder="you@example.com" required className={inputClass} />
              </div>

              {need === "workers" && (
                <div className="flex flex-col gap-4 rounded-card bg-surface p-4 sm:p-5">
                  <p className="font-heading text-sm font-bold text-ink">Worker Details</p>

                  <div>
                    <p className="mb-2 font-body text-sm font-medium text-ink">Trades Needed *</p>
                    <div className="flex flex-col gap-2">
                      {TRADE_OPTIONS.map((trade) => (
                        <div key={trade.slug} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <label className="flex flex-1 cursor-pointer items-center gap-2 font-body text-sm text-ink">
                            <input
                              type="checkbox"
                              checked={selectedTrades.has(trade.slug)}
                              onChange={() => toggleTrade(trade.slug)}
                              className="accent-navy"
                            />
                            {trade.label}
                          </label>
                          {selectedTrades.has(trade.slug) && (
                            <input
                              type="number"
                              min={1}
                              placeholder="Number of workers"
                              value={tradeCounts[trade.slug] ?? ""}
                              onChange={(e) => setTradeCounts((prev) => ({ ...prev, [trade.slug]: e.target.value }))}
                              className={`${inputClass} sm:w-48`}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    {tradesError && <p className="mt-2 font-body text-xs text-red-600">{tradesError}</p>}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="districtSite" className="mb-1.5 block font-body text-sm font-medium text-ink">District and Site *</label>
                      <input id="districtSite" name="districtSite" type="text" placeholder="e.g. Bugesera, Rilima site" required={need === "workers"} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="startDate" className="mb-1.5 block font-body text-sm font-medium text-ink">Start Date *</label>
                      <input id="startDate" name="startDate" type="date" required={need === "workers"} className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="workPeriod" className="mb-1.5 block font-body text-sm font-medium text-ink">Work Period</label>
                    <input id="workPeriod" name="workPeriod" type="text" placeholder="e.g. 3 months, permanent" className={inputClass} />
                  </div>

                  <div>
                    <label htmlFor="jobDescriptionFile" className="mb-1.5 block font-body text-sm font-medium text-ink">Job Description (optional)</label>
                    <input
                      id="jobDescriptionFile"
                      name="jobDescriptionFile"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="w-full font-body text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-navy/10 file:px-4 file:py-2 file:font-body file:text-sm file:font-semibold file:text-navy"
                    />
                    <p className="mt-1 font-body text-xs text-muted">PDF or Word, max 5 MB.</p>
                    {fileError && <p className="mt-1 font-body text-xs text-red-600">{fileError}</p>}
                  </div>
                </div>
              )}

              {need === "interns" && (
                <div className="flex flex-col gap-4 rounded-card bg-surface p-4 sm:p-5">
                  <p className="font-heading text-sm font-bold text-ink">Internship Details</p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <CourseSelect label="Trade *" name="internTrade" options={["Select a trade", ...TRADE_OPTIONS.map((t) => t.label)]} />
                    <div>
                      <label htmlFor="internCount" className="mb-1.5 block font-body text-sm font-medium text-ink">Number of Interns *</label>
                      <input id="internCount" name="internCount" type="number" min={1} placeholder="e.g. 2" required={need === "interns"} className={inputClass} />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="internDistrict" className="mb-1.5 block font-body text-sm font-medium text-ink">District *</label>
                      <input id="internDistrict" name="internDistrict" type="text" placeholder="e.g. Bugesera" required={need === "interns"} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="internStartDate" className="mb-1.5 block font-body text-sm font-medium text-ink">Start Date *</label>
                      <input id="internStartDate" name="internStartDate" type="date" required={need === "interns"} className={inputClass} />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="internLength" className="mb-1.5 block font-body text-sm font-medium text-ink">Length</label>
                      <input id="internLength" name="internLength" type="text" placeholder="e.g. 3 months" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="supervisorName" className="mb-1.5 block font-body text-sm font-medium text-ink">Supervisor Name</label>
                      <input id="supervisorName" name="supervisorName" type="text" placeholder="Who will supervise them" className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 font-body text-sm font-medium text-ink">What You Can Offer</p>
                    <div className="flex flex-wrap gap-4">
                      {offerOptions.map((opt) => (
                        <label key={opt.key} className="flex cursor-pointer items-center gap-2 font-body text-sm text-ink">
                          <input
                            type="checkbox"
                            checked={!!offers[opt.key]}
                            onChange={() => setOffers((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))}
                            className="accent-navy"
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {need === "partnership" && (
                <div className="flex flex-col gap-4 rounded-card bg-surface p-4 sm:p-5">
                  <p className="font-heading text-sm font-bold text-ink">Partnership Details</p>

                  <CourseSelect label="Organisation Type *" name="organisationType" options={organisationTypes} />

                  <div>
                    <p className="mb-2 font-body text-sm font-medium text-ink">How Would You Like to Partner? *</p>
                    <div className="flex flex-col gap-2">
                      {partnerWaysOptions.map((opt) => (
                        <label key={opt.value} className="flex cursor-pointer items-center gap-2 font-body text-sm text-ink">
                          <input
                            type="checkbox"
                            checked={partnerWays.has(opt.value)}
                            onChange={() => togglePartnerWay(opt.value)}
                            className="accent-navy"
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                    {partnerWaysError && <p className="mt-2 font-body text-xs text-red-600">{partnerWaysError}</p>}
                  </div>

                  <div>
                    <label htmlFor="message" className="mb-1.5 block font-body text-sm font-medium text-ink">Message *</label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      placeholder="Tell us more about your organisation and how you'd like to partner"
                      required={need === "partnership"}
                      className="w-full rounded-control border border-border bg-white px-3 py-2.5 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="details" className="mb-1.5 block font-body text-sm font-medium text-ink">Details</label>
                <textarea
                  id="details"
                  name="details"
                  rows={3}
                  placeholder="Anything else we should know"
                  className="w-full rounded-control border border-border bg-white px-3 py-2.5 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-muted">
                <input type="checkbox" name="consent" required className="mt-0.5 accent-navy" />
                I agree to be contacted by NS-VTC regarding this request, in line with our{" "}
                <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline-offset-4 hover:underline">
                  Privacy Policy
                </a>
                . *
              </label>

              {error && <p className="rounded-card bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

              <Button type="submit" variant="accent" className="self-start" disabled={loading}>
                {loading ? "Sending..." : buttonLabel(need)}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HireRequestPage() {
  return (
    <Suspense>
      <HireRequestFormInner />
    </Suspense>
  );
}
