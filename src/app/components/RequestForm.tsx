"use client";

import { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { uploadToDrive } from "../../lib/drive";
import { RateLimitError, submitWithRateLimit } from "../../lib/rateLimit";
import { Button } from "./Button";
import CourseSelect from "./CourseSelect";
import Reveal from "./Reveal";
import { CONTACT } from "../constants";

const DRIVE_FOLDER = "Training Request Attachments";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const organisationTypes = [
  "Select organisation type",
  "Construction Company",
  "Contractor",
  "NGO",
  "Government Institution",
  "Other",
];

const serviceOptions = [
  "Safety Training",
  "Skills Training and Assessment",
  "HSE Training",
  "Other",
];

const steps = ["Organisation & Contact", "Request Details"];

const inputClass =
  "min-h-11 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2";

function generateReferenceNumber() {
  return `NSVTC-${Date.now().toString(36).toUpperCase()}`;
}

function parseLocation(raw: string | null): "Our Centre" | "Your Site" {
  return raw === "site" ? "Your Site" : "Our Centre";
}

function parseServices(raw: string | null): Set<string> {
  if (raw === "safety") return new Set(["Safety Training"]);
  if (raw === "skills") return new Set(["Skills Training and Assessment"]);
  return new Set();
}

function RequestFormInner() {
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [location, setLocation] = useState<"Our Centre" | "Your Site">(() => parseLocation(searchParams.get("location")));
  const [services, setServices] = useState<Set<string>>(() => parseServices(searchParams.get("service")));
  const [servicesError, setServicesError] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function toggleService(option: string) {
    setServices((prev) => {
      const next = new Set(prev);
      if (next.has(option)) next.delete(option);
      else next.add(option);
      return next;
    });
    setServicesError(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (f && !ACCEPTED_FILE_TYPES.includes(f.type)) {
      setFileError("Please attach a PDF or Word document.");
      setFile(null);
      e.target.value = "";
      return;
    }
    if (f && f.size > MAX_FILE_SIZE) {
      setFileError("That file is over 5MB. Please choose a smaller file.");
      setFile(null);
      e.target.value = "";
      return;
    }
    setFileError(null);
    setFile(f);
  }

  const lastStep = steps.length - 1;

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
    if (services.size === 0) {
      setServicesError(true);
      return;
    }
    setError(null);
    setLoading(true);
    const form = e.target as HTMLFormElement;
    const { file: _rawFileInput, ...data } = Object.fromEntries(new FormData(form)) as Record<string, string>;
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
        "corporateRequests",
        {
          ...data,
          need: "training",
          servicesNeeded: Array.from(services),
          location,
          fileUrl,
          fileName,
          referenceNumber: reference,
        },
        { email: data.email, phone: data.phone },
      );

      setReferenceNumber(reference);
      setSubmitted(true);
      form.reset();
      setStep(0);
      setLocation("Our Centre");
      setServices(new Set());
      setFile(null);
      setFileError(null);

      const contactName = data.contactName || "";
      const organisationName = data.organisationName || "your organisation";
      const msg = encodeURIComponent(
        `Hi, I'm ${contactName} from ${organisationName}. I just submitted a training request (ref: ${reference}).`
      );
      window.open(`https://wa.me/${CONTACT.whatsappNumber}?text=${msg}`, "_blank");
    } catch (err) {
      setError(err instanceof RateLimitError ? err.message : "Failed to send your request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="request" className="scroll-mt-28 border-t border-border px-[clamp(16px,5vw,64px)] py-[clamp(48px,6vw,80px)]">
      <div className="mx-auto max-w-(--container-site)">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-extrabold text-ink sm:text-3xl">
            Request a Training Quote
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
              <div className="mb-8 flex items-start justify-center">
                {steps.map((label, i) => (
                  <div key={label} className="flex items-center">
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
                      <span className={`mx-3 h-0.5 w-10 translate-y-[-14px] sm:w-16 ${i < step ? "bg-navy" : "bg-border"}`} />
                    )}
                  </div>
                ))}
              </div>

              <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate={false} className="flex flex-col gap-5">
                <div className={step === 0 ? "flex flex-col gap-4" : "hidden"}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="organisationName" className="mb-1.5 block font-body text-sm font-medium text-ink">Organisation Name *</label>
                      <input id="organisationName" name="organisationName" type="text" placeholder="Your organisation" required={step === 0} className={inputClass} />
                    </div>
                    <CourseSelect label="Organisation Type *" name="organisationType" options={organisationTypes} />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contactName" className="mb-1.5 block font-body text-sm font-medium text-ink">Contact Person *</label>
                      <input id="contactName" name="contactName" type="text" placeholder="Full name" required={step === 0} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="jobTitle" className="mb-1.5 block font-body text-sm font-medium text-ink">Job Title *</label>
                      <input id="jobTitle" name="jobTitle" type="text" placeholder="e.g. HSE Manager" required={step === 0} className={inputClass} />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="mb-1.5 block font-body text-sm font-medium text-ink">Phone Number *</label>
                      <input id="phone" name="phone" type="tel" placeholder="+250 7xx xxx xxx" required={step === 0} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="email" className="mb-1.5 block font-body text-sm font-medium text-ink">Email Address *</label>
                      <input id="email" name="email" type="email" placeholder="you@example.com" required={step === 0} className={inputClass} />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="siteDistrict" className="mb-1.5 block font-body text-sm font-medium text-ink">Site District *</label>
                      <input id="siteDistrict" name="siteDistrict" type="text" placeholder="e.g. Bugesera" required={step === 0} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="startDate" className="mb-1.5 block font-body text-sm font-medium text-ink">Start Date *</label>
                      <input id="startDate" name="startDate" type="date" required={step === 0} className={inputClass} />
                    </div>
                  </div>
                </div>

                <div className={step === 1 ? "flex flex-col gap-4" : "hidden"}>
                  <div className="flex flex-col gap-4 rounded-card bg-surface p-4 sm:p-5">
                    <p className="font-heading text-sm font-bold text-ink">Training Details</p>
                    <div>
                      <p className="mb-2 font-body text-sm font-medium text-ink">Services Needed * (select all that apply)</p>
                      <div className="flex flex-wrap gap-x-6 gap-y-2">
                        {serviceOptions.map((option) => (
                          <label key={option} className="flex cursor-pointer items-center gap-2 font-body text-sm text-ink">
                            <input
                              type="checkbox"
                              checked={services.has(option)}
                              onChange={() => toggleService(option)}
                              className="accent-navy"
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                      {servicesError && <p className="mt-2 font-body text-xs text-red-600">Please select at least one service.</p>}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="participants" className="mb-1.5 block font-body text-sm font-medium text-ink">Number of Participants *</label>
                        <input id="participants" name="participants" type="number" min={1} placeholder="e.g. 10" required={step === 1} className={inputClass} />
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

                  <div>
                    <label htmlFor="details" className="mb-1.5 block font-body text-sm font-medium text-ink">Details *</label>
                    <textarea
                      id="details"
                      name="details"
                      rows={4}
                      placeholder="Tell us more about your request"
                      required={step === 1}
                      className="w-full rounded-control border border-border bg-white px-3 py-2.5 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                    />
                  </div>

                  <div>
                    <label htmlFor="file" className="mb-1.5 block font-body text-sm font-medium text-ink">Attach a File (optional)</label>
                    <input
                      id="file"
                      name="file"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileChange}
                      className="w-full font-body text-sm text-muted file:mr-4 file:rounded-full file:border-0 file:bg-navy/10 file:px-4 file:py-2 file:font-body file:text-sm file:font-semibold file:text-navy"
                    />
                    {fileError ? (
                      <p className="mt-1.5 font-body text-xs text-red-600">{fileError}</p>
                    ) : (
                      <p className="mt-1.5 font-body text-xs text-muted">PDF or Word, up to 5MB — e.g. a scope of work, training request letter or list of participants.</p>
                    )}
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 font-body text-xs leading-relaxed text-muted">
                    <input type="checkbox" name="consent" required={step === 1} className="mt-0.5 accent-navy" />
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
