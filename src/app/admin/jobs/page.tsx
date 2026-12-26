"use client";

import { useEffect, useRef, useState } from "react";
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc,
  doc, serverTimestamp, query,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { exportCsv } from "../../../lib/exportCsv";
import { EmptyState, EmptyBriefcaseIcon, EmptyArchiveIcon } from "../components/EmptyState";

type Opening = {
  id: string;
  kind: "Job" | "Internship";
  title: string;
  employer: string;
  location: string;
  workType: string;
  length: string;
  startDate: string;
  pay: string;
  peopleNeeded: string;
  closingDate: string;
  aboutWork: string;
  whatYouWillDo: string[];
  whatYouNeed: string[];
  goodToHave: string[];
  whatsOffered: string[];
  archived: boolean;
};

const empty: Omit<Opening, "id"> = {
  kind: "Job", title: "", employer: "", location: "Bugesera, Rwanda", workType: "Full time", length: "", startDate: "",
  pay: "", peopleNeeded: "1", closingDate: "", aboutWork: "", whatYouWillDo: [], whatYouNeed: [], goodToHave: [],
  whatsOffered: [], archived: false,
};

const kinds: Opening["kind"][] = ["Job", "Internship"];
const workTypes = ["Full time", "Part time", "Contract"];

const LINE_HEIGHT = 20; // px — matches text-sm with default line-height
const MAX_LINES = 6;

function AutoTextarea({ value, onChange, placeholder, required, className }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, LINE_HEIGHT * MAX_LINES + 16) + "px";
  }, [value]);

  return (
    <textarea
      ref={ref}
      required={required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={1}
      style={{ resize: "none", overflowY: "hidden" }}
      className={className}
    />
  );
}

function OpeningForm({ initial, onSave, onCancel, saving }: {
  initial: Omit<Opening, "id">;
  onSave: (data: Omit<Opening, "id">) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [doText, setDoText] = useState(initial.whatYouWillDo.join("\n"));
  const [needText, setNeedText] = useState(initial.whatYouNeed.join("\n"));
  const [goodText, setGoodText] = useState(initial.goodToHave.join("\n"));
  const [offeredText, setOfferedText] = useState(initial.whatsOffered.join("\n"));

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      ...form,
      whatYouWillDo: doText.split("\n").map((s) => s.trim()).filter(Boolean),
      whatYouNeed: needText.split("\n").map((s) => s.trim()).filter(Boolean),
      goodToHave: goodText.split("\n").map((s) => s.trim()).filter(Boolean),
      whatsOffered: offeredText.split("\n").map((s) => s.trim()).filter(Boolean),
    });
  }

  const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";
  const taClass = "w-full rounded-control border border-border bg-white px-3 py-2 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Title *</label>
          <input required className={inputClass} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Welder" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Type *</label>
          <select required className={inputClass} value={form.kind} onChange={(e) => set("kind", e.target.value as Opening["kind"])}>
            {kinds.map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Employer (leave blank for &ldquo;Private employer&rdquo;)</label>
          <input className={inputClass} value={form.employer} onChange={(e) => set("employer", e.target.value)} placeholder="e.g. ABC Construction Ltd" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Location (District) *</label>
          <input required className={inputClass} value={form.location} onChange={(e) => set("location", e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Work Type *</label>
          <select required className={inputClass} value={form.workType} onChange={(e) => set("workType", e.target.value)}>
            {workTypes.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Length *</label>
          <input required className={inputClass} value={form.length} onChange={(e) => set("length", e.target.value)} placeholder="e.g. Permanent, or 3 months" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Start Date</label>
          <input type="date" className={inputClass} value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">People Needed</label>
          <input className={inputClass} value={form.peopleNeeded} onChange={(e) => set("peopleNeeded", e.target.value)} placeholder="e.g. 1" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Pay (only if confirmed by employer)</label>
          <input className={inputClass} value={form.pay} onChange={(e) => set("pay", e.target.value)} placeholder="e.g. Paid, Unpaid, or an amount" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Closing Date *</label>
          <input required type="date" className={inputClass} value={form.closingDate} onChange={(e) => set("closingDate", e.target.value)} />
        </div>
      </div>
      <div>
        <label className="mb-1 block font-body text-xs font-semibold text-muted">About the Work *</label>
        <AutoTextarea required value={form.aboutWork} onChange={(v) => set("aboutWork", v)} placeholder="2-3 sentences: the project, the team and the main purpose of the job." className={taClass} />
      </div>
      <div>
        <label className="mb-1 block font-body text-xs font-semibold text-muted">What You Will Do (one per line, each starting with an action word)</label>
        <AutoTextarea value={doText} onChange={setDoText} placeholder={"Read engineering drawings...\nOperate welding equipment...\n..."} className={taClass} />
      </div>
      <div>
        <label className="mb-1 block font-body text-xs font-semibold text-muted">What You Need (one per line: trade, experience, certificate, safety knowledge)</label>
        <AutoTextarea value={needText} onChange={setNeedText} placeholder={"Trade certificate\n2+ years experience\n..."} className={taClass} />
      </div>
      <div>
        <label className="mb-1 block font-body text-xs font-semibold text-muted">Good to Have (optional, one per line — extra skills that help but aren&rsquo;t required)</label>
        <AutoTextarea value={goodText} onChange={setGoodText} placeholder={"Experience with stainless steel\n..."} className={taClass} />
      </div>
      <div>
        <label className="mb-1 block font-body text-xs font-semibold text-muted">What&rsquo;s Offered (one per line — only what the employer confirms: meals, transport, accommodation, PPE)</label>
        <AutoTextarea value={offeredText} onChange={setOfferedText} placeholder={"Transport allowance\nPPE provided\n..."} className={taClass} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50">
          {saving ? "Saving..." : "Save Opening"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
          Cancel
        </button>
      </div>
    </form>
  );
}

const kindColors: Record<string, string> = {
  Job: "bg-navy/10 text-navy",
  Internship: "bg-orange/10 text-orange",
};

export default function JobsPage() {
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"list" | "add" | "edit" | "view">("list");
  const [editing, setEditing] = useState<Opening | null>(null);
  const [viewing, setViewing] = useState<Opening | null>(null);
  const [saving, setSaving] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  async function load() {
    const snap = await getDocs(query(collection(db, "jobs")));
    setOpenings(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Opening)));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Omit<Opening, "id">) {
    setSaving(true);
    if (editing) {
      await updateDoc(doc(db, "jobs", editing.id), { ...data, updatedAt: serverTimestamp() });
    } else {
      await addDoc(collection(db, "jobs"), { ...data, archived: false, createdAt: serverTimestamp() });
    }
    setSaving(false);
    setMode("list");
    setEditing(null);
    load();
  }

  async function toggleArchive(o: Opening) {
    await updateDoc(doc(db, "jobs", o.id), { archived: !o.archived });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Permanently delete this opening? This cannot be undone.")) return;
    await deleteDoc(doc(db, "jobs", id));
    load();
  }

  if (mode === "view" && viewing) {
    const o = viewing;
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <button onClick={() => { setMode("list"); setViewing(null); }} className="inline-flex items-center gap-1.5 font-body text-sm text-muted hover:text-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
            Back
          </button>
        </div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${kindColors[o.kind] ?? "bg-surface text-muted"}`}>{o.kind}</span>
              <span className="rounded-full border border-border px-2.5 py-0.5 font-body text-[11px] font-medium text-muted">📍 {o.location}</span>
              <span className="rounded-full border border-border px-2.5 py-0.5 font-body text-[11px] font-medium text-muted">Closes {o.closingDate || "—"}</span>
              {o.archived && <span className="rounded-full bg-surface px-2.5 py-0.5 font-body text-[11px] font-semibold text-muted">Archived</span>}
            </div>
            <h1 className="mt-3 font-heading text-2xl font-extrabold text-ink">{o.title}</h1>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted">{o.employer || "Private employer"}</p>
          </div>
          <button onClick={() => { setEditing(o); setMode("edit"); }} className="flex-none rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">Edit</button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <div className="rounded-card border border-border bg-white p-6">
              <h2 className="font-heading text-base font-bold text-ink">About the Work</h2>
              <p className="mt-3 font-body text-sm leading-relaxed text-muted">{o.aboutWork}</p>
            </div>
            {o.whatYouWillDo?.length > 0 && (
              <div className="rounded-card border border-border bg-white p-6">
                <h2 className="font-heading text-base font-bold text-ink">What You Will Do</h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {o.whatYouWillDo.map((r) => (
                    <li key={r} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">{r}</span></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-6">
            {o.whatYouNeed?.length > 0 && (
              <div className="rounded-card border border-border bg-white p-6">
                <h2 className="font-heading text-base font-bold text-ink">What You Need</h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {o.whatYouNeed.map((r) => (
                    <li key={r} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">{r}</span></li>
                  ))}
                </ul>
              </div>
            )}
            {o.goodToHave?.length > 0 && (
              <div className="rounded-card border border-border bg-white p-6">
                <h2 className="font-heading text-base font-bold text-ink">Good to Have</h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {o.goodToHave.map((r) => (
                    <li key={r} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-muted" /><span className="font-body text-sm text-muted">{r}</span></li>
                  ))}
                </ul>
              </div>
            )}
            <div className="rounded-card border border-border bg-white p-6">
              <h2 className="font-heading text-base font-bold text-ink">What&rsquo;s Offered</h2>
              <ul className="mt-3 flex flex-col gap-2">
                <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">Work Type: {o.workType || "—"}</span></li>
                <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">Length: {o.length || "—"}</span></li>
                <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">Start Date: {o.startDate || "—"}</span></li>
                <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">Pay: {o.pay || "Discussed with the employer"}</span></li>
                <li className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">People Needed: {o.peopleNeeded || "—"}</span></li>
                {o.whatsOffered?.map((r) => (
                  <li key={r} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" /><span className="font-body text-sm text-muted">{r}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const visible = openings.filter((o) => showArchived ? o.archived : !o.archived);

  if (mode === "add" || mode === "edit") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">{mode === "add" ? "Add Opening" : "Edit Opening"}</h1>
          <p className="mt-1 font-body text-sm text-muted">Fill in the details below.</p>
        </div>
        <div className="rounded-card border border-border bg-white p-6">
          <OpeningForm
            initial={editing ? {
              kind: editing.kind, title: editing.title, employer: editing.employer, location: editing.location,
              workType: editing.workType, length: editing.length, startDate: editing.startDate, pay: editing.pay,
              peopleNeeded: editing.peopleNeeded, closingDate: editing.closingDate, aboutWork: editing.aboutWork,
              whatYouWillDo: editing.whatYouWillDo, whatYouNeed: editing.whatYouNeed, goodToHave: editing.goodToHave,
              whatsOffered: editing.whatsOffered, archived: editing.archived,
            } : empty}
            onSave={handleSave}
            onCancel={() => { setMode("list"); setEditing(null); }}
            saving={saving}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">Jobs &amp; Internships</h1>
          <p className="mt-1 font-body text-sm text-muted">Manage openings shown on the careers page.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setMode("add")} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            + Add Opening
          </button>
          <button
            onClick={() => exportCsv("openings.csv", openings.map(({ id, whatYouWillDo, whatYouNeed, goodToHave, whatsOffered, ...o }) => ({
              ...o,
              whatYouWillDo: whatYouWillDo.join("; "),
              whatYouNeed: whatYouNeed.join("; "),
              goodToHave: goodToHave.join("; "),
              whatsOffered: whatsOffered.join("; "),
            })))}
            className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => setShowArchived(false)} className={`rounded-control px-3 py-1.5 font-body text-sm font-semibold transition-colors ${!showArchived ? "bg-navy text-white" : "border border-border text-ink hover:bg-surface"}`}>
          Active ({openings.filter((o) => !o.archived).length})
        </button>
        <button onClick={() => setShowArchived(true)} className={`rounded-control px-3 py-1.5 font-body text-sm font-semibold transition-colors ${showArchived ? "bg-navy text-white" : "border border-border text-ink hover:bg-surface"}`}>
          Archived ({openings.filter((o) => o.archived).length})
        </button>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {loading ? (
          <p className="px-6 py-8 font-body text-sm text-muted">Loading...</p>
        ) : visible.length === 0 ? (
          showArchived ? (
            <EmptyState
              icon={<EmptyArchiveIcon />}
              title="No archived openings"
              description="Openings you archive will be kept here instead of being deleted."
            />
          ) : (
            <EmptyState
              icon={<EmptyBriefcaseIcon />}
              title="No active openings"
              description="Openings you add will appear here and on the public careers page."
              action={
                <button onClick={() => setMode("add")} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
                  + Add Opening
                </button>
              }
            />
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full font-body text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-left">
                  <th className="px-5 py-3 font-semibold text-muted">Title</th>
                  <th className="px-5 py-3 font-semibold text-muted">Type</th>
                  <th className="px-5 py-3 font-semibold text-muted">Employer</th>
                  <th className="px-5 py-3 font-semibold text-muted">Location</th>
                  <th className="px-5 py-3 font-semibold text-muted">Closes</th>
                  <th className="px-5 py-3 font-semibold text-muted"></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((o) => (
                  <tr key={o.id} className="border-b border-border last:border-0 hover:bg-surface/60">
                    <td className="px-5 py-3 font-medium text-ink">{o.title}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${kindColors[o.kind] ?? "bg-surface text-muted"}`}>{o.kind}</span>
                    </td>
                    <td className="px-5 py-3 text-muted">{o.employer || "Private employer"}</td>
                    <td className="px-5 py-3 text-muted">{o.location}</td>
                    <td className="px-5 py-3 text-muted">{o.closingDate || "—"}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-3">
                        <button onClick={() => { setViewing(o); setMode("view"); }} className="font-body text-xs font-semibold text-navy hover:underline">View</button>
                        <button onClick={() => { setEditing(o); setMode("edit"); }} className="font-body text-xs font-semibold text-muted hover:underline">Edit</button>
                        <button onClick={() => toggleArchive(o)} className="font-body text-xs font-semibold text-muted hover:underline">
                          {o.archived ? "Restore" : "Archive"}
                        </button>
                        <button onClick={() => handleDelete(o.id)} className="font-body text-xs font-semibold text-red-600 hover:underline">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
