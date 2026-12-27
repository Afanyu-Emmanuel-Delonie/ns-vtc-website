"use client";

import { useEffect, useRef, useState } from "react";
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc,
  doc, serverTimestamp, query, orderBy,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { exportCsv } from "../../../lib/exportCsv";
import { TRADE_OPTIONS } from "../../constants";
import { EmptyState, EmptySearchIcon } from "../components/EmptyState";

type Status = "available" | "placed" | "unavailable";

type Profile = {
  id: string;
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
  status: Status;
  notes: string;
  fileUrl: string | null;
  fileName: string | null;
  source: "cv-registration" | "manual";
  cvRegistrationId: string | null;
  createdAt: { seconds: number } | null;
};

const empty: Omit<Profile, "id" | "createdAt"> = {
  fullName: "", phone: "", email: "", district: "", trade: TRADE_OPTIONS[0].slug,
  trainedAtNsvtc: true, yearCompleted: "", certificate: "", experience: "none",
  lookingFor: "both", status: "available", notes: "", fileUrl: "", fileName: "",
  source: "manual", cvRegistrationId: null,
};

const experienceOptions = [
  { value: "none", label: "None" },
  { value: "under-1-year", label: "Under 1 year" },
  { value: "1-3-years", label: "1–3 years" },
  { value: "over-3-years", label: "Over 3 years" },
];
const experienceLabels: Record<string, string> = Object.fromEntries(experienceOptions.map((o) => [o.value, o.label]));

const lookingForOptions = [
  { value: "job", label: "Job" },
  { value: "internship", label: "Internship" },
  { value: "both", label: "Job and Internship" },
];
const lookingForLabels: Record<string, string> = Object.fromEntries(lookingForOptions.map((o) => [o.value, o.label]));

const statusOptions: { value: Status; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "placed", label: "Placed" },
  { value: "unavailable", label: "Unavailable" },
];
const statusColors: Record<Status, string> = {
  available: "bg-emerald-600/10 text-emerald-700",
  placed: "bg-navy/10 text-navy",
  unavailable: "bg-surface text-muted",
};

const tradeLabel = (slug: string) => TRADE_OPTIONS.find((t) => t.slug === slug)?.label ?? slug;

const LINE_HEIGHT = 20;
const MAX_LINES = 6;

function AutoTextarea({ value, onChange, placeholder, className }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string;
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
      ref={ref} value={value} onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder} rows={1} style={{ resize: "none", overflowY: "hidden" }} className={className}
    />
  );
}

function ProfileForm({ initial, onSave, onCancel, saving }: {
  initial: Omit<Profile, "id" | "createdAt">;
  onSave: (data: Omit<Profile, "id" | "createdAt">) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(initial);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(form);
  }

  const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";
  const taClass = "w-full rounded-control border border-border bg-white px-3 py-2 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Full Name *</label>
          <input required className={inputClass} value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Phone / WhatsApp *</label>
          <input required className={inputClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+250 7xx xxx xxx" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Email</label>
          <input type="email" className={inputClass} value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">District *</label>
          <input required className={inputClass} value={form.district} onChange={(e) => set("district", e.target.value)} placeholder="e.g. Bugesera" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Trade *</label>
          <select required className={inputClass} value={form.trade} onChange={(e) => set("trade", e.target.value)}>
            {TRADE_OPTIONS.map((t) => <option key={t.slug} value={t.slug}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Experience *</label>
          <select required className={inputClass} value={form.experience} onChange={(e) => set("experience", e.target.value)}>
            {experienceOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="flex items-end gap-2 pb-1.5">
          <label className="inline-flex items-center gap-2 font-body text-sm text-ink">
            <input type="checkbox" checked={form.trainedAtNsvtc} onChange={(e) => set("trainedAtNsvtc", e.target.checked)} className="accent-navy" />
            Trained at NS-VTC
          </label>
        </div>
        {form.trainedAtNsvtc && (
          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Year Completed</label>
            <input className={inputClass} value={form.yearCompleted ?? ""} onChange={(e) => set("yearCompleted", e.target.value)} placeholder="e.g. 2024" />
          </div>
        )}
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Certificate</label>
          <input className={inputClass} value={form.certificate ?? ""} onChange={(e) => set("certificate", e.target.value)} placeholder="e.g. NSDA Level 2 Welding" />
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Looking For *</label>
          <select required className={inputClass} value={form.lookingFor} onChange={(e) => set("lookingFor", e.target.value)}>
            {lookingForOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Status *</label>
          <select required className={inputClass} value={form.status} onChange={(e) => set("status", e.target.value as Status)}>
            {statusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block font-body text-xs font-semibold text-muted">CV Link (optional)</label>
          <input className={inputClass} value={form.fileUrl ?? ""} onChange={(e) => set("fileUrl", e.target.value)} placeholder="Drive share link" />
        </div>
      </div>
      <div>
        <label className="mb-1 block font-body text-xs font-semibold text-muted">Notes (internal, not shared with employers)</label>
        <AutoTextarea value={form.notes} onChange={(v) => set("notes", v)} placeholder="How they performed, any employer feedback, follow-ups..." className={taClass} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50">
          {saving ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function TalentPoolPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"list" | "add" | "edit" | "view">("list");
  const [editing, setEditing] = useState<Profile | null>(null);
  const [viewing, setViewing] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [tradeFilter, setTradeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");

  async function load() {
    const snap = await getDocs(query(collection(db, "talentPool"), orderBy("createdAt", "desc")));
    setProfiles(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Profile)));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: Omit<Profile, "id" | "createdAt">) {
    setSaving(true);
    if (editing) {
      await updateDoc(doc(db, "talentPool", editing.id), { ...data, updatedAt: serverTimestamp() });
      setViewing({ ...editing, ...data });
      setMode("view");
    } else {
      await addDoc(collection(db, "talentPool"), { ...data, createdAt: serverTimestamp() });
      setMode("list");
    }
    setSaving(false);
    setEditing(null);
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this profile from the talent pool? This cannot be undone.")) return;
    await deleteDoc(doc(db, "talentPool", id));
    setMode("list");
    setViewing(null);
    load();
  }

  function openView(p: Profile) { setViewing(p); setMode("view"); }
  function openEdit(p: Profile) { setEditing(p); setMode("edit"); }

  const filtered = profiles.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || p.fullName?.toLowerCase().includes(q) || p.phone?.includes(search) || tradeLabel(p.trade).toLowerCase().includes(q);
    const matchesTrade = tradeFilter === "all" || p.trade === tradeFilter;
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    return matchesSearch && matchesTrade && matchesStatus;
  });

  if (mode === "view" && viewing) {
    const p = viewing;
    return (
      <div className="flex flex-col gap-6">
        <button onClick={() => { setMode("list"); setViewing(null); }} className="inline-flex w-fit items-center gap-1.5 font-body text-sm text-muted hover:text-ink">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          Back
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${statusColors[p.status]}`}>{statusOptions.find((o) => o.value === p.status)?.label}</span>
              {p.source === "cv-registration" && <span className="rounded-full border border-border px-2.5 py-0.5 font-body text-[11px] font-medium text-muted">From CV Registration</span>}
            </div>
            <h1 className="mt-3 font-heading text-2xl font-extrabold text-ink">{p.fullName}</h1>
            <p className="mt-2 font-body text-sm leading-relaxed text-muted">{tradeLabel(p.trade)} · {p.district}</p>
          </div>
          <div className="flex flex-none gap-2">
            <a
              href={`https://wa.me/${p.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hi ${p.fullName}, this is NS-VTC Careers.`)}`}
              target="_blank" rel="noopener noreferrer"
              className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
            >
              WhatsApp
            </a>
            <button onClick={() => openEdit(p)} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white hover:opacity-90">Edit</button>
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-card border border-border bg-white p-6">
            <h2 className="font-heading text-base font-bold text-ink">Contact & Background</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 font-body text-sm">
              <div><dt className="text-xs text-muted">Phone</dt><dd className="mt-0.5 text-ink">{p.phone}</dd></div>
              <div><dt className="text-xs text-muted">Email</dt><dd className="mt-0.5 text-ink">{p.email || "—"}</dd></div>
              <div><dt className="text-xs text-muted">Trained at NS-VTC?</dt><dd className="mt-0.5 text-ink">{p.trainedAtNsvtc ? "Yes" : "No"}</dd></div>
              {p.trainedAtNsvtc && <div><dt className="text-xs text-muted">Year Completed</dt><dd className="mt-0.5 text-ink">{p.yearCompleted || "—"}</dd></div>}
              <div><dt className="text-xs text-muted">Certificate</dt><dd className="mt-0.5 text-ink">{p.certificate || "—"}</dd></div>
              <div><dt className="text-xs text-muted">Experience</dt><dd className="mt-0.5 text-ink">{experienceLabels[p.experience] ?? p.experience}</dd></div>
              <div><dt className="text-xs text-muted">Looking For</dt><dd className="mt-0.5 text-ink">{lookingForLabels[p.lookingFor] ?? p.lookingFor}</dd></div>
            </dl>
            {p.fileUrl && (
              <div className="mt-4 border-t border-border pt-4">
                <a href={p.fileUrl} target="_blank" rel="noopener noreferrer" className="font-body text-sm font-semibold text-navy hover:underline">{p.fileName || "View CV"}</a>
              </div>
            )}
          </div>
          <div className="rounded-card border border-border bg-white p-6">
            <h2 className="font-heading text-base font-bold text-ink">Notes</h2>
            <p className="mt-3 whitespace-pre-line font-body text-sm leading-relaxed text-muted">{p.notes || "No notes yet."}</p>
          </div>
        </div>
        <button onClick={() => handleDelete(p.id)} className="w-fit font-body text-xs font-semibold text-red-500 hover:underline">Remove from talent pool</button>
      </div>
    );
  }

  if (mode === "add" || mode === "edit") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">{mode === "add" ? "Add to Talent Pool" : "Edit Profile"}</h1>
          <p className="mt-1 font-body text-sm text-muted">Record a graduate or trained student so you can match them to jobs.</p>
        </div>
        <div className="rounded-card border border-border bg-white p-6">
          <ProfileForm
            initial={editing ? {
              fullName: editing.fullName, phone: editing.phone, email: editing.email, district: editing.district,
              trade: editing.trade, trainedAtNsvtc: editing.trainedAtNsvtc, yearCompleted: editing.yearCompleted,
              certificate: editing.certificate, experience: editing.experience, lookingFor: editing.lookingFor,
              status: editing.status, notes: editing.notes, fileUrl: editing.fileUrl, fileName: editing.fileName,
              source: editing.source, cvRegistrationId: editing.cvRegistrationId,
            } : empty}
            onSave={handleSave}
            onCancel={() => { if (editing) { setViewing(editing); setMode("view"); } else setMode("list"); setEditing(null); }}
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
          <h1 className="font-heading text-2xl font-extrabold text-ink">Talent Pool</h1>
          <p className="mt-1 font-body text-sm text-muted">Approved CVs and graduates we can match to job and hire requests.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setMode("add")} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            + Add Graduate
          </button>
          <button
            onClick={() => exportCsv("talent-pool.csv", profiles.map(({ id, createdAt, ...p }) => ({ ...p, createdAt: createdAt ? new Date(createdAt.seconds * 1000).toLocaleDateString() : "" })))}
            className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search" placeholder="Search by name, phone or trade..." value={search} onChange={(e) => setSearch(e.target.value)}
          className="min-h-9 w-full max-w-xs rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        />
        <select value={tradeFilter} onChange={(e) => setTradeFilter(e.target.value)} className="min-h-9 rounded-control border border-border bg-white px-3 font-body text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy">
          <option value="all">All Trades</option>
          {TRADE_OPTIONS.map((t) => <option key={t.slug} value={t.slug}>{t.label}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | Status)} className="min-h-9 rounded-control border border-border bg-white px-3 font-body text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy">
          <option value="all">All Statuses</option>
          {statusOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span className="self-center font-body text-sm text-muted">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {loading ? (
          <p className="px-6 py-8 font-body text-sm text-muted">Loading...</p>
        ) : filtered.length === 0 ? (
          profiles.length === 0 ? (
            <EmptyState
              icon={<EmptySearchIcon />}
              title="No one in the talent pool yet"
              description="Approve a CV registration, or add a trained student manually, to start matching people to jobs."
              action={
                <button onClick={() => setMode("add")} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
                  + Add Graduate
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={<EmptySearchIcon />}
              title="No matching profiles"
              description="Try a different search or filter."
              action={
                <button onClick={() => { setSearch(""); setTradeFilter("all"); setStatusFilter("all"); }} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
                  Clear filters
                </button>
              }
            />
          )
        ) : (
          <>
            {/* Mobile: cards */}
            <div className="divide-y divide-border sm:hidden">
              {filtered.map((p) => (
                <button key={p.id} onClick={() => openView(p)} className="flex w-full flex-col gap-2 p-4 text-left hover:bg-surface/60">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-body text-sm font-medium text-ink">{p.fullName}</p>
                    <span className={`flex-none rounded-full px-2 py-0.5 text-xs font-semibold ${statusColors[p.status]}`}>{statusOptions.find((o) => o.value === p.status)?.label}</span>
                  </div>
                  <p className="font-body text-xs text-muted">{tradeLabel(p.trade)} · {p.district}</p>
                  <p className="font-body text-xs text-muted">{p.phone} · {lookingForLabels[p.lookingFor] ?? p.lookingFor}</p>
                  {p.fileUrl && (
                    <a
                      href={p.fileUrl} target="_blank" rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex w-fit items-center gap-1 font-body text-xs font-semibold text-navy hover:underline"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /></svg>
                      CV
                    </a>
                  )}
                </button>
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full font-body text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface text-left">
                    <th className="px-5 py-3 font-semibold text-muted">Name</th>
                    <th className="px-5 py-3 font-semibold text-muted">Trade</th>
                    <th className="px-5 py-3 font-semibold text-muted">Looking For</th>
                    <th className="px-5 py-3 font-semibold text-muted">District</th>
                    <th className="px-5 py-3 font-semibold text-muted">Status</th>
                    <th className="px-5 py-3 font-semibold text-muted">CV</th>
                    <th className="px-5 py-3 font-semibold text-muted"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="cursor-pointer border-b border-border last:border-0 hover:bg-surface/60" onClick={() => openView(p)}>
                      <td className="px-5 py-3">
                        <p className="font-medium text-ink">{p.fullName}</p>
                        <p className="text-xs text-muted">{p.phone}</p>
                      </td>
                      <td className="px-5 py-3 text-muted">{tradeLabel(p.trade)}</td>
                      <td className="px-5 py-3 text-muted">{lookingForLabels[p.lookingFor] ?? p.lookingFor}</td>
                      <td className="px-5 py-3 text-muted">{p.district}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusColors[p.status]}`}>{statusOptions.find((o) => o.value === p.status)?.label}</span>
                      </td>
                      <td className="px-5 py-3">
                        {p.fileUrl ? (
                          <a href={p.fileUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="font-body text-xs font-semibold text-navy hover:underline">
                            View
                          </a>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-3">
                          <button onClick={(e) => { e.stopPropagation(); openEdit(p); }} className="font-body text-xs font-semibold text-muted hover:underline">Edit</button>
                          <button onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }} className="font-body text-xs font-semibold text-red-500 hover:underline">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
