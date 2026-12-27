"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { uploadToDrive } from "../../../lib/drive";
import { generateReferenceNumber } from "../../../lib/referenceNumber";
import { RateLimitError, submitWithRateLimit } from "../../../lib/rateLimit";
import { Button, LinkButton } from "../../components/Button";
import CourseSelect from "../../components/CourseSelect";
import { TRADE_OPTIONS } from "../../constants";
import { sampleOpenings, type Opening } from "../../(site)/careers/sampleOpenings";

const DRIVE_FOLDER = "CV Registrations";

const experienceOptions = [
  { value: "none", label: "None" },
  { value: "under-1-year", label: "Under 1 year" },
  { value: "1-3-years", label: "1–3 years" },
  { value: "over-3-years", label: "Over 3 years" },
];

const lookingForOptions = [
  { value: "job", label: "Job" },
  { value: "internship", label: "Internship" },
  { value: "both", label: "Both" },
];

const validFileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const inputClass =
  "min-h-11 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2";

function isClosed(opening: Opening) {
  if (opening.archived) return true;
  const closing = new Date(`${opening.closingDate}T23:59:59`);
  return !Number.isNaN(closing.getTime()) && closing.getTime() < Date.now();
}

function CvRegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const jobSlug = searchParams.get("job");

  const [job, setJob] = useState<Opening | null | undefined>(jobSlug ? undefined : null);
  const [trainedAtNsvtc, setTrainedAtNsvtc] = useState(false);
  const [experience, setExperience] = useState<string | null>(null);
  const [experienceError, setExperienceError] = useState<string | null>(null);
  const [lookingFor, setLookingFor] = useState<string | null>(null);
  const [lookingForError, setLookingForError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!jobSlug) return;
    async function load() {
      const snap = await getDoc(doc(db, "jobs", jobSlug as string));
      if (snap.exists()) {
        setJob({ id: snap.id, ...snap.data() } as Opening);
        return;
      }
      const sample = sampleOpenings.find((o) => o.id === jobSlug);
      setJob(sample ?? null);
    }
    load();
  }, [jobSlug]);

  const applyingForClosedOrMissingJob = jobSlug != null && (job === null || (job && isClosed(job)));
  const applyingForOpenJob = jobSlug != null && job != null && !isClosed(job);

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
    const { cvFile: _rawFileInput, ...data } = Object.fromEntries(new FormData(form)) as Record<string, string>;

    // Honeypot: bots fill every field, real visitors never see this one.
    if (data.website) {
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
    if (!experience) {
      setExperienceError("Select your experience level.");
      hasError = true;
    } else {
      setExperienceError(null);
    }
    if (!lookingFor) {
      setLookingForError("Select what you're looking for.");
      hasError = true;
    } else {
      setLookingForError(null);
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
        "cvRegistrations",
        {
          fullName: data.fullName,
          phone: data.phone,
          email: data.email || null,
          district: data.district,
          trade: data.trade,
          trainedAtNsvtc,
          yearCompleted: trainedAtNsvtc ? data.yearCompleted : null,
          certificate: data.certificate || null,
          experience,
          lookingFor,
          fileName,
          fileUrl,
          ...(applyingForOpenJob
            ? { jobSlug, shareWithEmployer: true }
            : { shareWithEmployers: data.shareWithEmployers === "on" }),
          referenceNumber: reference,
        },
        { email: data.email, phone: data.phone },
      );

      setReferenceNumber(reference);
      setSubmitted(true);
      form.reset();
      setFile(null);
      setTrainedAtNsvtc(false);
      setExperience(null);
      setLookingFor(null);
    } catch (err) {
      setError(err instanceof RateLimitError ? err.message : "Failed to send your registration. Please try again.");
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
            <h2 className="font-heading text-2xl font-extrabold text-ink">You&apos;re Registered!</h2>
            <p className="max-w-sm font-body text-sm leading-relaxed text-muted">
              Your reference number is
            </p>
            <p className="rounded-full bg-surface px-4 py-2 font-heading text-lg font-bold tracking-wide text-navy">
              {referenceNumber}
            </p>
            <LinkButton href="/careers#openings" variant="accent" className="mt-2">
              See Openings
            </LinkButton>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-white p-8 shadow-sm sm:p-10">
            <div className="mb-8 border-b border-border pb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-orange">NS-VTC</span>
              <h1 className="mt-1 font-heading text-2xl font-extrabold text-ink">Register Your CV</h1>
              <p className="mt-1 text-sm text-muted">Fill in your details and we&apos;ll contact you when your skills match a request.</p>

              {jobSlug && job === undefined && (
                <p className="mt-4 font-body text-sm text-muted">Checking the opening…</p>
              )}
              {applyingForOpenJob && job && (
                <p className="mt-4 rounded-card bg-surface px-4 py-3 font-body text-sm font-semibold text-navy">
                  Applying for: {job.title}
                </p>
              )}
              {applyingForClosedOrMissingJob && (
                <p className="mt-4 rounded-card bg-surface px-4 py-3 font-body text-sm text-muted">
                  {job ? "This opening has closed." : "We couldn't find that opening."} You can still register your CV below.
                </p>
              )}
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Honeypot: hidden from real visitors, visible to bots */}
              <div className="absolute left-[-9999px]" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="mb-1.5 block font-body text-sm font-medium text-ink">Full Name *</label>
                  <input id="fullName" name="fullName" type="text" placeholder="Your full name" required className={inputClass} />
                </div>
                <div>
                  <label htmlFor="phone" className="mb-1.5 block font-body text-sm font-medium text-ink">Phone / WhatsApp *</label>
                  <input id="phone" name="phone" type="tel" placeholder="+250 7xx xxx xxx" required className={inputClass} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="mb-1.5 block font-body text-sm font-medium text-ink">Email Address</label>
                  <input id="email" name="email" type="email" placeholder="you@example.com" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="district" className="mb-1.5 block font-body text-sm font-medium text-ink">District *</label>
                  <input id="district" name="district" type="text" placeholder="e.g. Bugesera" required className={inputClass} />
                </div>
              </div>

              <CourseSelect label="Trade *" name="trade" options={["Select a trade", ...TRADE_OPTIONS.map((t) => t.label), "Other"]} />

              <div>
                <p className="mb-2 font-body text-sm font-medium text-ink">Trained at NS-VTC? *</p>
                <div className="flex gap-6">
                  {(["Yes", "No"] as const).map((opt) => (
                    <label key={opt} className="flex cursor-pointer items-center gap-2 font-body text-sm text-ink">
                      <input
                        type="radio"
                        name="trainedAtNsvtc"
                        value={opt}
                        checked={trainedAtNsvtc === (opt === "Yes")}
                        onChange={() => setTrainedAtNsvtc(opt === "Yes")}
                        required
                        className="accent-navy"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>

              {trainedAtNsvtc && (
                <div>
                  <label htmlFor="yearCompleted" className="mb-1.5 block font-body text-sm font-medium text-ink">Year Completed *</label>
                  <input id="yearCompleted" name="yearCompleted" type="number" min={2015} max={2026} placeholder="e.g. 2024" required={trainedAtNsvtc} className={inputClass} />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="certificate" className="mb-1.5 block font-body text-sm font-medium text-ink">Certificate</label>
                  <input id="certificate" name="certificate" type="text" placeholder="e.g. NSDA Level 2 Welding" className={inputClass} />
                </div>
                <div>
                  <p className="mb-2 font-body text-sm font-medium text-ink">Experience *</p>
                  <div className="flex flex-wrap gap-2">
                    {experienceOptions.map((opt) => (
                      <label
                        key={opt.value}
                        className={`cursor-pointer rounded-full border px-4 py-1.5 font-body text-xs font-semibold transition-colors ${
                          experience === opt.value ? "border-navy bg-navy text-white" : "border-border text-ink hover:border-navy/40"
                        }`}
                      >
                        <input type="radio" name="experience" value={opt.value} checked={experience === opt.value} onChange={() => setExperience(opt.value)} className="sr-only" />
                        {opt.label}
                      </label>
                    ))}
                  </div>
                  {experienceError && <p className="mt-2 font-body text-xs text-red-600">{experienceError}</p>}
                </div>
              </div>

              <div>
                <p className="mb-2 font-body text-sm font-medium text-ink">Looking For *</p>
                <div className="flex gap-6">
                  {lookingForOptions.map((opt) => (
                    <label key={opt.value} className="flex cursor-pointer items-center gap-2 font-body text-sm text-ink">
                      <input type="radio" name="lookingFor" value={opt.value} checked={lookingFor === opt.value} onChange={() => setLookingFor(opt.value)} className="accent-navy" />
                      {opt.label}
                    </label>
                  ))}
                </div>
                {lookingForError && <p className="mt-2 font-body text-xs text-red-600">{lookingForError}</p>}
              </div>

              <div>
                <label htmlFor="cvFile" className="mb-1.5 block font-body text-sm font-medium text-ink">CV Upload (optional)</label>
                <input
                  id="cvFile"
                  name="cvFile"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="w-full font-body text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-navy/10 file:px-4 file:py-2 file:font-body file:text-sm file:font-semibold file:text-navy"
                />
                <p className="mt-1 font-body text-xs text-muted">PDF or Word, max 5 MB.</p>
                {fileError && <p className="mt-1 font-body text-xs text-red-600">{fileError}</p>}
              </div>

              <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-muted">
                <input type="checkbox" name="consentStore" required className="mt-0.5 accent-navy" />
                I agree that NS-VTC may store my details to match me with employers, in line with our{" "}
                <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-navy underline-offset-4 hover:underline">
                  Privacy Policy
                </a>
                . *
              </label>

              {applyingForOpenJob && job ? (
                <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-muted">
                  <input type="checkbox" name="shareWithEmployer" required className="mt-0.5 accent-navy" />
                  I agree that NS-VTC may share my details with {job.employer || "this employer"} for this opening. *
                </label>
              ) : (
                <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-muted">
                  <input type="checkbox" name="shareWithEmployers" className="mt-0.5 accent-navy" />
                  I agree that NS-VTC may share my profile with employers looking for my trade (optional).
                </label>
              )}

              {error && <p className="rounded-card bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

              <Button type="submit" variant="accent" className="self-start" disabled={loading}>
                {loading ? "Sending..." : "Register Your CV"}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CvRegisterPage() {
  return (
    <Suspense>
      <CvRegisterFormInner />
    </Suspense>
  );
}
