"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, setDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { exportCsv } from "../../../lib/exportCsv";
import { toDriveEmbedUrl, uploadToDrive } from "../../../lib/drive";
import { tvetCourses } from "../../constants";
import { EmptyState, EmptyDocumentsIcon, EmptySearchIcon } from "../components/EmptyState";

type Status = "draft" | "published";
type Category = "VTC Trade" | "Recap Short Course";
type CourseImage = { url: string; alt: string; driveFileId?: string };

type Course = {
  id: string; // Firestore doc id == slug
  slug: string;
  title: string;
  category: Category;
  image?: CourseImage;
  tagline: string;
  overview: string;
  duration: string;
  fee: string;
  entryRequirements: string[];
  modules: string[];
  practicalTraining: string;
  certificate: string;
  awardingBody: string;
  careers: string[];
  registerLabel: string;
  order: number;
  status: Status;
};

type FormState = Omit<Course, "id">;

const emptyImage: CourseImage = { url: "", alt: "" };

const empty: FormState = {
  slug: "", title: "", category: "VTC Trade", image: { ...emptyImage }, tagline: "", overview: "",
  duration: "", fee: "", entryRequirements: [], modules: [], practicalTraining: "", certificate: "",
  awardingBody: "", careers: [], registerLabel: "", order: 1, status: "draft",
};

const COURSE_IMAGES_DRIVE_FOLDER = "Course Photos";

// Dropped from auto-generated slugs (unless they're the only word) so the
// slug stays short and keyword-dense, which search engines favour.
const SLUG_STOPWORDS = new Set([
  "a", "an", "the", "of", "to", "in", "on", "for", "and", "or", "with", "training", "course",
]);
const MAX_SLUG_LENGTH = 70;

function slugify(s: string) {
  const words = s.toLowerCase().replace(/[^a-z0-9\s-]/g, "").split(/[\s-]+/).filter(Boolean);
  const meaningful = words.filter((w, i) => i === 0 || !SLUG_STOPWORDS.has(w));
  let slug = (meaningful.length > 0 ? meaningful : words).join("-");
  if (slug.length > MAX_SLUG_LENGTH) {
    slug = slug.slice(0, MAX_SLUG_LENGTH).replace(/-[a-z0-9]*$/, "");
  }
  return slug.replace(/^-+|-+$/g, "");
}

// Known fees, sourced from the fee table already on /admissions
// (src/app/components/AdmissionSections.tsx) — kept only for the one-time
// import below so nothing is invented.
const KNOWN_FEES: Record<string, string> = {
  tailoring: "180,000 RWF", welding: "220,000 RWF", masonry: "120,000 RWF",
  carpentry: "150,000 RWF", scaffolding: "90,000 RWF", "steel-fixing": "90,000 RWF", painting: "80,000 RWF",
};

const statusColors: Record<Status, string> = {
  published: "bg-green-100 text-green-700",
  draft: "bg-amber-100 text-amber-700",
};

function AutoTextarea({ value, onChange, placeholder, className }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={Math.max(3, value.split("\n").length)}
      className={className}
    />
  );
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z" /></svg>
  );
}

function EditIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5Z" /></svg>
  );
}

function CourseForm({ initial, initialSlug, onSave, onCancel, saving }: {
  initial: FormState;
  initialSlug: string | null;
  onSave: (data: FormState, slugChanged: boolean) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [tab, setTab] = useState<"details" | "content" | "image">("details");
  const [slugTouched, setSlugTouched] = useState(!!initialSlug);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryImages, setLibraryImages] = useState<{ id: string; url: string; fileName: string; driveFileId?: string }[] | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleTitleChange(title: string) {
    set("title", title);
    if (!slugTouched) set("slug", slugify(title));
  }

  async function openLibrary() {
    setLibraryOpen(true);
    if (libraryImages) return;
    try {
      const snap = await getDocs(collection(db, "blogImages"));
      setLibraryImages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as { id: string; url: string; fileName: string; driveFileId?: string })).reverse());
    } catch {
      setLibraryError("Couldn't load previously uploaded images.");
    }
  }

  async function handleImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setUploadError("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("That image is over 5MB. Please choose a smaller file.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const uploaded = await uploadToDrive(file, COURSE_IMAGES_DRIVE_FOLDER);
      setForm((f) => ({ ...f, image: { driveFileId: uploaded.id, url: uploaded.url, alt: f.image?.alt ?? "" } }));
    } catch {
      setUploadError("Couldn't upload to Drive. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const slugChanged = initialSlug != null && initialSlug !== form.slug;
  const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";
  const taClass = "w-full rounded-control border border-border bg-white px-3 py-2 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";
  const labelClass = "mb-1.5 block font-body text-sm font-medium text-ink";

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form, slugChanged); }} className="flex flex-col gap-4">
      <div className="flex gap-1 border-b border-border">
        {([
          { id: "details" as const, label: "Details" },
          { id: "content" as const, label: "Content" },
          { id: "image" as const, label: "Photo" },
        ]).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 font-body text-sm font-semibold transition-colors ${tab === t.id ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={tab === "details" ? "flex flex-col gap-4" : "hidden"}>
        <div>
          <label className={labelClass}>Course Title *</label>
          <input value={form.title} onChange={(e) => handleTitleChange(e.target.value)} required className={inputClass} placeholder="e.g. Welding" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Slug *</label>
            <input
              value={form.slug}
              onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }}
              required
              className={inputClass}
              placeholder="e.g. welding"
            />
            {slugChanged && (
              <p className="mt-1 font-body text-xs text-amber-600">Changing the slug breaks the current course URL.</p>
            )}
          </div>
          <div>
            <label className={labelClass}>Category *</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value as Category)} className={inputClass}>
              <option value="VTC Trade">VTC Trade</option>
              <option value="Recap Short Course">Recap Short Course</option>
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Duration</label>
            <input value={form.duration} onChange={(e) => set("duration", e.target.value)} className={inputClass} placeholder="e.g. 6 Months, or leave blank" />
          </div>
          <div>
            <label className={labelClass}>Fee</label>
            <input value={form.fee} onChange={(e) => set("fee", e.target.value)} className={inputClass} placeholder="e.g. 180,000 RWF" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Certificate</label>
            <input value={form.certificate} onChange={(e) => set("certificate", e.target.value)} className={inputClass} placeholder="e.g. Certificate of Completion" />
          </div>
          <div>
            <label className={labelClass}>Awarding Body</label>
            <input value={form.awardingBody} onChange={(e) => set("awardingBody", e.target.value)} className={inputClass} placeholder="e.g. RTB" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Display Order</label>
            <input type="number" value={form.order} onChange={(e) => set("order", Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select value={form.status} onChange={(e) => set("status", e.target.value as Status)} className={inputClass}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass}>Apply-Link Course Label</label>
          <input value={form.registerLabel} onChange={(e) => set("registerLabel", e.target.value)} className={inputClass} placeholder="e.g. Welding (6 Months) — used on the Apply button link" />
        </div>
      </div>

      <div className={tab === "content" ? "flex flex-col gap-4" : "hidden"}>
        <div>
          <label className={labelClass}>One-Line Summary *</label>
          <input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} required className={inputClass} placeholder="Shown on course cards and in search results" />
        </div>
        <div>
          <label className={labelClass}>Overview</label>
          <AutoTextarea value={form.overview} onChange={(v) => set("overview", v)} className={taClass} placeholder="A longer description of the course" />
        </div>
        <div>
          <label className={labelClass}>What You&rsquo;ll Learn (one per line)</label>
          <AutoTextarea value={form.modules.join("\n")} onChange={(v) => set("modules", v.split("\n").map((s) => s.trim()).filter(Boolean))} className={taClass} placeholder={"Introduction to...\nSafety procedures..."} />
        </div>
        <div>
          <label className={labelClass}>Entry Requirements (one per line)</label>
          <AutoTextarea value={form.entryRequirements.join("\n")} onChange={(v) => set("entryRequirements", v.split("\n").map((s) => s.trim()).filter(Boolean))} className={taClass} placeholder="Leave blank to use the general admissions requirements" />
        </div>
        <div>
          <label className={labelClass}>Practical Training</label>
          <AutoTextarea value={form.practicalTraining} onChange={(v) => set("practicalTraining", v)} className={taClass} placeholder="How hands-on practice is delivered" />
        </div>
        <div>
          <label className={labelClass}>Career Paths (one per line)</label>
          <AutoTextarea value={form.careers.join("\n")} onChange={(v) => set("careers", v.split("\n").map((s) => s.trim()).filter(Boolean))} className={taClass} placeholder={"Welder\nMetal Fabrication Assistant"} />
        </div>
      </div>

      <div className={tab === "image" ? "flex flex-col gap-4" : "hidden"}>
        {form.image?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={toDriveEmbedUrl(form.image.url)} alt={form.image.alt} className="h-96 w-full rounded-card border border-border object-cover" />
        ) : (
          <div className="flex h-64 items-center justify-center rounded-card border border-dashed border-border font-body text-sm text-muted">No photo yet</div>
        )}
        <div>
          <label className={labelClass}>Alt Text</label>
          <input value={form.image?.alt ?? ""} onChange={(e) => set("image", { ...(form.image ?? emptyImage), alt: e.target.value })} className={inputClass} placeholder="Describes the photo for accessibility" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white hover:opacity-90">
            {uploading ? "Uploading..." : "Upload to Drive"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFile} disabled={uploading} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => (libraryOpen ? setLibraryOpen(false) : openLibrary())}
            className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
          >
            {libraryOpen ? "Hide Library" : "Choose from Library"}
          </button>
          {form.image?.url && (
            <button type="button" onClick={() => set("image", { ...emptyImage })} className="font-body text-sm font-semibold text-red-600 hover:underline">
              Remove Photo
            </button>
          )}
        </div>
        {uploadError && <p className="font-body text-xs text-red-600">{uploadError}</p>}
        {libraryOpen && (
          libraryError ? (
            <p className="font-body text-xs text-red-600">{libraryError}</p>
          ) : !libraryImages ? (
            <p className="font-body text-sm text-muted">Loading...</p>
          ) : libraryImages.length === 0 ? (
            <p className="font-body text-sm text-muted">No images uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {libraryImages.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => { set("image", { url: img.url, driveFileId: img.driveFileId, alt: form.image?.alt ?? "" }); setLibraryOpen(false); }}
                  className="overflow-hidden rounded-control border border-border hover:border-navy"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={toDriveEmbedUrl(img.url)} alt={img.fileName} className="h-20 w-full object-cover" />
                </button>
              ))}
            </div>
          )
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-border pt-4">
        <button type="button" onClick={onCancel} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">Cancel</button>
        <button type="submit" disabled={saving} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50">
          {saving ? "Saving..." : "Save Course"}
        </button>
      </div>
    </form>
  );
}

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
  );
}

function CourseDetailView({ course, onEdit, onDelete, onToggleStatus, onBack }: {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
  onBack: () => void;
}) {
  const labelClass = "mb-1 block font-body text-xs font-semibold uppercase tracking-wide text-muted";

  function Stat({ label, value }: { label: string; value: string }) {
    return (
      <div className="rounded-control border border-border bg-surface px-4 py-3">
        <p className={labelClass}>{label}</p>
        <p className="mt-1 font-body text-sm font-semibold text-ink">{value || "—"}</p>
      </div>
    );
  }

  function ListBlock({ title, items }: { title: string; items: string[] }) {
    return (
      <div>
        <h3 className="font-heading text-sm font-bold text-ink">{title}</h3>
        {items.length > 0 ? (
          <ul className="mt-2 flex flex-col gap-1.5">
            {items.map((item) => (
              <li key={item} className="flex items-start gap-2 font-body text-sm text-ink">
                <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-orange" />
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 font-body text-sm text-muted">Not added yet.</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <button onClick={onBack} className="inline-flex w-fit items-center gap-1.5 font-body text-sm text-muted hover:text-ink">
        <BackIcon />
        Back to Courses
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${statusColors[course.status]}`}>{course.status}</span>
            <span className="rounded-full border border-border px-2.5 py-0.5 font-body text-[11px] font-medium text-muted">{course.category}</span>
            <span className="rounded-full border border-border px-2.5 py-0.5 font-body text-[11px] font-medium text-muted">Order {course.order}</span>
          </div>
          <h1 className="mt-3 font-heading text-2xl font-extrabold text-ink">{course.title}</h1>
          <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-muted">{course.tagline}</p>
        </div>
        <div className="flex flex-none items-center gap-2">
          <button onClick={onToggleStatus} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
            {course.status === "published" ? "Unpublish" : "Publish"}
          </button>
          <button onClick={onEdit} className="inline-flex items-center gap-1.5 rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            <EditIcon />
            Edit
          </button>
          <button onClick={onDelete} className="inline-flex items-center gap-1.5 rounded-control border border-border px-3 py-2 font-body text-sm font-semibold text-red-600 hover:bg-red-50">
            <TrashIcon />
          </button>
        </div>
      </div>

      <div className="rounded-card border border-border bg-white p-6">
        <div className="flex flex-col gap-6">
          {course.image?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={toDriveEmbedUrl(course.image.url)} alt={course.image.alt} className="h-96 w-full rounded-card border border-border object-cover" />
          ) : (
            <div className="flex h-64 items-center justify-center rounded-card border border-dashed border-border font-body text-sm text-muted">No photo yet</div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Duration" value={course.duration} />
            <Stat label="Fee" value={course.fee} />
            <Stat label="Certificate" value={course.certificate} />
            <Stat label="Awarding Body" value={course.awardingBody} />
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold text-ink">Overview</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-ink">{course.overview || "Not added yet."}</p>
          </div>

          <ListBlock title="What You'll Learn" items={course.modules ?? []} />
          <ListBlock title="Entry Requirements" items={course.entryRequirements ?? []} />

          <div>
            <h3 className="font-heading text-sm font-bold text-ink">Practical Training</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-ink">{course.practicalTraining || "Not added yet."}</p>
          </div>

          <ListBlock title="Career Paths" items={course.careers ?? []} />

          <div className="grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
            <div>
              <label className={labelClass}>Slug</label>
              <p className="mt-1 font-body text-sm text-ink">{course.slug}</p>
            </div>
            <div>
              <label className={labelClass}>Display Order</label>
              <p className="mt-1 font-body text-sm text-ink">{course.order}</p>
            </div>
            <div>
              <label className={labelClass}>Apply-Link Course Label</label>
              <p className="mt-1 font-body text-sm text-ink">{course.registerLabel || "—"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CoursesAdminPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"list" | "add" | "edit" | "view">("list");
  const [editing, setEditing] = useState<Course | null>(null);
  const [viewing, setViewing] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setLoadError(null);
    try {
      const snap = await getDocs(collection(db, "courses"));
      setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Course)).sort((a, b) => a.order - b.order));
    } catch (err) {
      setLoadError(
        err instanceof Error && err.message.includes("permission")
          ? "Couldn't load courses: Firestore rules for \"courses\" haven't been deployed yet."
          : "Couldn't load courses. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSave(data: FormState, slugChanged: boolean) {
    setSaving(true);
    setError(null);
    try {
      const payload = { ...data, updatedAt: serverTimestamp() };
      const cameFromEdit = mode === "edit" && editing;
      if (cameFromEdit) {
        if (slugChanged) {
          await setDoc(doc(db, "courses", data.slug), { ...payload, createdAt: serverTimestamp() });
          await deleteDoc(doc(db, "courses", editing.id));
        } else {
          await setDoc(doc(db, "courses", editing.id), payload, { merge: true });
        }
        const updated: Course = { id: data.slug, ...data };
        setViewing(updated);
        setMode("view");
        setEditing(null);
      } else {
        await setDoc(doc(db, "courses", data.slug), { ...payload, createdAt: serverTimestamp() });
        setMode("list");
        setEditing(null);
      }
      load();
    } catch {
      setError("Failed to save. The slug may already be in use.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Permanently delete this course? This cannot be undone.")) return;
    await deleteDoc(doc(db, "courses", id));
    if (mode === "view" || mode === "edit") { setMode("list"); setEditing(null); setViewing(null); }
    load();
  }

  async function toggleStatus(c: Course) {
    const newStatus = c.status === "published" ? "draft" : "published";
    await setDoc(doc(db, "courses", c.id), { status: newStatus }, { merge: true });
    if (viewing?.id === c.id) setViewing({ ...viewing, status: newStatus });
    load();
  }

  async function handleImport() {
    setImporting(true);
    setImportError(null);
    try {
      const existingSlugs = new Set(courses.map((c) => c.id));
      const toImport = tvetCourses.filter((c) => !existingSlugs.has(c.slug));
      for (const [i, c] of toImport.entries()) {
        await setDoc(doc(db, "courses", c.slug), {
          slug: c.slug,
          title: c.title,
          category: c.group === "trades" ? "VTC Trade" : "Recap Short Course",
          image: { url: c.image, alt: c.title },
          tagline: c.tagline,
          overview: "",
          duration: c.duration ?? "Depends on the intake",
          fee: KNOWN_FEES[c.slug] ?? "",
          entryRequirements: [],
          modules: c.areas,
          practicalTraining: "",
          certificate: "",
          awardingBody: "",
          careers: c.careers,
          registerLabel: c.registerLabel,
          order: i + 1,
          status: "published",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await load();
    } catch (err) {
      setImportError(
        err instanceof Error && err.message.includes("permission")
          ? "Import failed: Firestore rules for \"courses\" haven't been deployed yet."
          : "Import failed. Please try again."
      );
    } finally {
      setImporting(false);
    }
  }

  const filtered = courses.filter((c) => {
    const matchSearch = c.title?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const notYetImported = tvetCourses.filter((c) => !courses.some((existing) => existing.id === c.slug));

  function openView(c: Course) {
    setViewing(c);
    setMode("view");
    setError(null);
  }

  function openEdit(c: Course) {
    setEditing(c);
    setMode("edit");
    setError(null);
  }

  if (mode === "add" || mode === "edit") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">{mode === "add" ? "Add Course" : "Edit Course"}</h1>
          <p className="mt-1 font-body text-sm text-muted">Fill in the details below.</p>
        </div>
        {error && <p className="rounded-card bg-red-50 px-4 py-3 font-body text-sm text-red-700">{error}</p>}
        <div className="rounded-card border border-border bg-white p-6">
          <CourseForm
            initial={editing ? {
              slug: editing.slug, title: editing.title, category: editing.category,
              image: editing.image ?? { ...emptyImage }, tagline: editing.tagline, overview: editing.overview,
              duration: editing.duration, fee: editing.fee, entryRequirements: editing.entryRequirements ?? [],
              modules: editing.modules ?? [], practicalTraining: editing.practicalTraining, certificate: editing.certificate,
              awardingBody: editing.awardingBody, careers: editing.careers ?? [], registerLabel: editing.registerLabel,
              order: editing.order, status: editing.status,
            } : empty}
            initialSlug={editing ? editing.slug : null}
            onSave={handleSave}
            onCancel={() => {
              if (editing) { setMode("view"); setViewing(editing); } else { setMode("list"); }
              setEditing(null);
              setError(null);
            }}
            saving={saving}
          />
        </div>
      </div>
    );
  }

  if (mode === "view" && viewing) {
    return (
      <div className="flex flex-col gap-4">
        {error && <p className="rounded-card bg-red-50 px-4 py-3 font-body text-sm text-red-700">{error}</p>}
        <CourseDetailView
          course={viewing}
          onEdit={() => openEdit(viewing)}
          onDelete={() => handleDelete(viewing.id)}
          onToggleStatus={() => toggleStatus(viewing)}
          onBack={() => { setMode("list"); setViewing(null); setError(null); }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">Courses</h1>
          <p className="mt-1 font-body text-sm text-muted">Manage the VTC trades and short courses shown on the public site.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setMode("add")} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            + Add Course
          </button>
          <button
            onClick={() => exportCsv("courses.csv", courses.map(({ modules, careers, entryRequirements, image, ...c }) => ({
              ...c, modules: modules?.join("; "), careers: careers?.join("; "), entryRequirements: entryRequirements?.join("; "),
            })))}
            className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      {loadError && <p className="rounded-card bg-red-50 px-4 py-3 font-body text-sm text-red-700">{loadError}</p>}
      {importError && <p className="rounded-card bg-red-50 px-4 py-3 font-body text-sm text-red-700">{importError}</p>}

      {!loadError && notYetImported.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-dashed border-navy/30 bg-navy/5 px-5 py-4">
          <p className="font-body text-sm text-ink">
            {notYetImported.length} course{notYetImported.length !== 1 ? "s" : ""} from the live site {notYetImported.length !== 1 ? "aren't" : "isn't"} in this list yet.
          </p>
          <button
            onClick={handleImport}
            disabled={importing}
            className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50"
          >
            {importing ? "Importing..." : "Import From Site"}
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-h-9 w-full max-w-xs rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        />
        <div className="flex gap-2">
          {(["all", "published", "draft"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-control px-3 py-1.5 font-body text-sm font-semibold capitalize transition-colors ${statusFilter === s ? "bg-navy text-white" : "border border-border text-ink hover:bg-surface"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {loading ? (
          <p className="px-6 py-8 font-body text-sm text-muted">Loading...</p>
        ) : loadError ? null : filtered.length === 0 ? (
          courses.length === 0 ? (
            <EmptyState icon={<EmptyDocumentsIcon />} title="No courses yet" description="Add a course, or import the ones already on the live site above." />
          ) : (
            <EmptyState icon={<EmptySearchIcon />} title="No matching courses" description="Try a different search or filter." />
          )
        ) : (
          <>
            <div className="divide-y divide-border sm:hidden">
              {filtered.map((c) => (
                <div key={c.id} onClick={() => openView(c)} className="flex cursor-pointer flex-col gap-2 p-4 hover:bg-surface/60">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-body text-sm font-medium text-ink">{c.title}</p>
                      <p className="font-body text-xs text-muted">{c.category}</p>
                    </div>
                    <span className={`flex-none rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${statusColors[c.status]}`}>{c.status}</span>
                  </div>
                  <div className="flex items-center gap-4 pt-1">
                    <button onClick={(e) => { e.stopPropagation(); openEdit(c); }} className="inline-flex items-center gap-1 font-body text-xs font-semibold text-navy hover:underline"><EditIcon />Edit</button>
                    <button onClick={(e) => { e.stopPropagation(); toggleStatus(c); }} className="font-body text-xs font-semibold text-ink hover:underline">
                      {c.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }} className="inline-flex items-center gap-1 font-body text-xs font-semibold text-red-500 hover:underline"><TrashIcon /></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full font-body text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface text-left">
                    <th className="px-5 py-3 font-semibold text-muted">Course</th>
                    <th className="px-5 py-3 font-semibold text-muted">Category</th>
                    <th className="px-5 py-3 font-semibold text-muted">Duration</th>
                    <th className="px-5 py-3 font-semibold text-muted">Fee</th>
                    <th className="px-5 py-3 font-semibold text-muted">Status</th>
                    <th className="px-5 py-3 font-semibold text-muted"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} onClick={() => openView(c)} className="cursor-pointer border-b border-border last:border-0 hover:bg-surface/60">
                      <td className="px-5 py-3 font-medium text-ink">{c.title}</td>
                      <td className="px-5 py-3 text-muted">{c.category}</td>
                      <td className="px-5 py-3 text-muted">{c.duration || "—"}</td>
                      <td className="px-5 py-3 text-muted">{c.fee || "—"}</td>
                      <td className="px-5 py-3">
                        <button onClick={(e) => { e.stopPropagation(); toggleStatus(c); }} className={`rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${statusColors[c.status]}`}>
                          {c.status}
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <button onClick={(e) => { e.stopPropagation(); openEdit(c); }} className="inline-flex items-center gap-1 font-body text-xs font-semibold text-navy hover:underline"><EditIcon /></button>
                          <button onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }} className="inline-flex items-center gap-1 font-body text-xs font-semibold text-red-500 hover:underline"><TrashIcon /></button>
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
