"use client";

import { useEffect, useRef, useState } from "react";
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { toDriveEmbedUrl, uploadToDrive } from "../../../lib/drive";
import { TRADE_OPTIONS } from "../../constants";
import { EmptyState, EmptyDocumentsIcon, EmptySearchIcon } from "../components/EmptyState";

type Status = "draft" | "published";
type LibraryImage = { id: string; url: string; fileName: string; driveFileId?: string };

type Photo = { url: string; alt: string; driveFileId?: string };

// ---------- Testimonials (home "In Their Own Words" / corporate-training "What Our Clients Say") ----------

type Audience = "graduate" | "client";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  photo: Photo;
  audience: Audience;
  consentConfirmed: boolean;
  status: Status;
  order: number;
};

type TestimonialForm = Omit<Testimonial, "id">;

const TESTIMONIALS_DRIVE_FOLDER = "Testimonials";

const emptyTestimonial: TestimonialForm = {
  name: "", role: "", quote: "", photo: { url: "", alt: "" }, audience: "graduate",
  consentConfirmed: false, status: "draft", order: 0,
};

// The quotes this carousel originally showed (src/app/components/GraduateStories.tsx),
// offered as a one-time import. Imported as drafts with consent unconfirmed, since
// real written consent hasn't been collected for this placeholder copy.
const SITE_TESTIMONIALS: { id: string; name: string; role: string; quote: string; photo: Photo; audience: Audience }[] = [
  { id: "jean-mugisha", name: "Jean Mugisha", role: "Welding Graduate, Class of 2025", quote: "The hands-on workshops gave me the confidence to walk onto a job site and work safely from day one.", photo: { url: "/assets/about.png", alt: "Jean Mugisha" }, audience: "graduate" },
  { id: "alice-uwase", name: "Alice Uwase", role: "Masonry Graduate, Class of 2025", quote: "NS-VTC didn't just teach me a trade, they helped me register my CV and connect with my first employer.", photo: { url: "/assets/about1.png", alt: "Alice Uwase" }, audience: "graduate" },
  { id: "patrick-nshimiyimana", name: "Patrick Nshimiyimana", role: "Site Manager, Sample Construction Co.", quote: "NS-VTC graduates arrive job-ready, they understand site safety and work independently from day one.", photo: { url: "/assets/about2.png", alt: "Patrick Nshimiyimana" }, audience: "client" },
];

function TestimonialsSection() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [audienceFilter, setAudienceFilter] = useState<"all" | Audience>("all");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState<TestimonialForm>(emptyTestimonial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryImages, setLibraryImages] = useState<LibraryImage[] | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setLoadError(null);
    try {
      const snap = await getDocs(collection(db, "testimonials"));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Testimonial));
      list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setItems(list);
    } catch {
      setLoadError("Couldn't load testimonials. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function set<K extends keyof TestimonialForm>(key: K, value: TestimonialForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function openLibrary() {
    setLibraryOpen(true);
    if (libraryImages) return;
    try {
      const snap = await getDocs(collection(db, "blogImages"));
      setLibraryImages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as LibraryImage)).reverse());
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
      const uploaded = await uploadToDrive(file, TESTIMONIALS_DRIVE_FOLDER);
      setForm((f) => ({ ...f, photo: { ...f.photo, url: uploaded.url, driveFileId: uploaded.id } }));
      addDoc(collection(db, "blogImages"), {
        fileName: file.name, url: uploaded.url, driveFileId: uploaded.id, uploadedAt: serverTimestamp(),
      }).catch(() => {});
    } catch {
      setUploadError("Couldn't upload to Drive. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function openAdd() {
    setEditing(null);
    setForm(emptyTestimonial);
    setUploadError(null);
    setLibraryOpen(false);
    setError(null);
    setMode("form");
  }

  function openEdit(t: Testimonial) {
    setEditing(t);
    setForm({ name: t.name, role: t.role, quote: t.quote, photo: t.photo, audience: t.audience, consentConfirmed: t.consentConfirmed, status: t.status, order: t.order ?? 0 });
    setUploadError(null);
    setLibraryOpen(false);
    setError(null);
    setMode("form");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (form.status === "published" && !form.consentConfirmed) {
      setError("Confirm the graduate or client's consent before publishing.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: form.name, role: form.role, quote: form.quote, photo: form.photo,
        audience: form.audience, consentConfirmed: form.consentConfirmed, status: form.status,
        order: form.order, updatedAt: serverTimestamp(),
      };
      if (editing) {
        await setDoc(doc(db, "testimonials", editing.id), payload, { merge: true });
      } else {
        await addDoc(collection(db, "testimonials"), { ...payload, createdAt: serverTimestamp() });
      }
      setMode("list");
      setEditing(null);
      load();
    } catch {
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Permanently delete this testimonial? This cannot be undone.")) return;
    await deleteDoc(doc(db, "testimonials", id));
    load();
  }

  async function toggleStatus(t: Testimonial) {
    if (t.status === "draft" && !t.consentConfirmed) {
      alert("Confirm consent on this testimonial before publishing it.");
      return;
    }
    await setDoc(doc(db, "testimonials", t.id), { status: t.status === "published" ? "draft" : "published" }, { merge: true });
    load();
  }

  async function handleImport() {
    setImporting(true);
    setImportError(null);
    try {
      const existingIds = new Set(items.map((t) => t.id));
      const toImport = SITE_TESTIMONIALS.filter((t) => !existingIds.has(t.id));
      for (let i = 0; i < toImport.length; i++) {
        const t = toImport[i];
        await setDoc(doc(db, "testimonials", t.id), {
          name: t.name, role: t.role, quote: t.quote, photo: t.photo, audience: t.audience,
          consentConfirmed: false, status: "draft", order: i,
          createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      }
      load();
    } catch {
      setImportError("Couldn't import the site's existing testimonials. Please try again.");
    } finally {
      setImporting(false);
    }
  }

  const filtered = items.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (audienceFilter !== "all" && t.audience !== audienceFilter) return false;
    if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.quote.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";

  if (mode === "form") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">{editing ? "Edit Testimonial" : "Add Testimonial"}</h1>
          <p className="mt-1 font-body text-sm text-muted">Shown in the &ldquo;In Their Own Words&rdquo; / &ldquo;What Our Clients Say&rdquo; quote carousel once published.</p>
        </div>

        <form onSubmit={handleSave} className="flex max-w-2xl flex-col gap-4 rounded-card border border-border bg-white p-6">
          {error && <p className="font-body text-sm text-red-600">{error}</p>}

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Who Is This From? *</label>
            <select required className={inputClass} value={form.audience} onChange={(e) => set("audience", e.target.value as Audience)}>
              <option value="graduate">A Graduate (shown on the home page)</option>
              <option value="client">An Employer / Client (shown on Corporate Training)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Name *</label>
            <input required className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Jean Mugisha" />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Role / Title *</label>
            <input required className={inputClass} value={form.role} onChange={(e) => set("role", e.target.value)} placeholder="e.g. Welding Graduate, Class of 2025" />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Quote *</label>
            <textarea required rows={3} className={inputClass} style={{ minHeight: 76 }} value={form.quote} onChange={(e) => set("quote", e.target.value)} placeholder="What they said, in their own words." />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploading}
                className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload Photo to Drive"}
              </button>
              <button
                type="button"
                onClick={() => (libraryOpen ? setLibraryOpen(false) : openLibrary())}
                className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
              >
                {libraryOpen ? "Hide Library" : "Choose from Library"}
              </button>
              <span className="font-body text-xs text-muted">JPG, PNG or WebP, up to 5MB.</span>
            </div>
            <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFile} className="hidden" />
            {uploadError && <p className="mt-1.5 font-body text-xs text-red-600">{uploadError}</p>}

            {libraryOpen && (
              <div className="mt-3 rounded-card border border-border bg-surface p-3">
                {libraryError ? (
                  <p className="font-body text-sm text-red-600">{libraryError}</p>
                ) : libraryImages === null ? (
                  <p className="font-body text-sm text-muted">Loading...</p>
                ) : libraryImages.length === 0 ? (
                  <p className="font-body text-sm text-muted">No images uploaded yet. Upload one above to start the library.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {libraryImages.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => { setForm((f) => ({ ...f, photo: { ...f.photo, url: img.url, driveFileId: img.driveFileId } })); setLibraryOpen(false); }}
                        className="group overflow-hidden rounded-control border border-border bg-white transition-colors hover:border-navy"
                        title={img.fileName}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={toDriveEmbedUrl(img.url)} alt={img.fileName} className="h-20 w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Or Paste a Drive Share Link</label>
            <input className={inputClass} value={form.photo.url} onChange={(e) => set("photo", { ...form.photo, url: e.target.value })} placeholder="https://drive.google.com/file/d/..." />
          </div>

          {form.photo.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={toDriveEmbedUrl(form.photo.url)} alt={form.photo.alt} className="h-56 w-full rounded-card border border-border object-cover" />
          )}

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Photo Alt Text *</label>
            <input required className={inputClass} value={form.photo.alt} onChange={(e) => set("photo", { ...form.photo, alt: e.target.value })} placeholder="e.g. Jean Mugisha" />
          </div>

          <label className="flex items-start gap-2 rounded-card border border-dashed border-navy/30 bg-navy/5 px-4 py-3">
            <input type="checkbox" className="mt-0.5" checked={form.consentConfirmed} onChange={(e) => set("consentConfirmed", e.target.checked)} />
            <span className="font-body text-sm text-ink">I confirm this person agreed to have their name, photo and quote shown on the website. Required before this can be published.</span>
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Order (lower shows first)</label>
              <input type="number" className={inputClass} value={form.order} onChange={(e) => set("order", Number(e.target.value) || 0)} />
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Status *</label>
              <select required className={inputClass} value={form.status} onChange={(e) => set("status", e.target.value as Status)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving || !form.photo.url} className="rounded-control bg-navy px-5 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50">
              {saving ? "Saving..." : "Save Testimonial"}
            </button>
            <button type="button" onClick={() => { setMode("list"); setEditing(null); }} className="rounded-control border border-border px-5 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">Testimonials</h1>
          <p className="mt-1 font-body text-sm text-muted">The quote carousel on the home page and Corporate Training page.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleImport} disabled={importing} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface disabled:opacity-50">
            {importing ? "Importing..." : "Import From Site"}
          </button>
          <button onClick={openAdd} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            + Add Testimonial
          </button>
        </div>
      </div>
      {importError && <p className="font-body text-sm text-red-600">{importError}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or quote..."
          className="min-h-9 w-full max-w-sm rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        />
        {(["all", "published", "draft"] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-control px-3 py-1.5 font-body text-xs font-semibold capitalize transition-colors ${statusFilter === s ? "bg-navy text-white" : "border border-border text-muted hover:bg-surface"}`}>
            {s}
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-border" />
        {(["all", "graduate", "client"] as const).map((a) => (
          <button key={a} onClick={() => setAudienceFilter(a)} className={`rounded-control px-3 py-1.5 font-body text-xs font-semibold capitalize transition-colors ${audienceFilter === a ? "bg-navy text-white" : "border border-border text-muted hover:bg-surface"}`}>
            {a === "all" ? "All" : a === "graduate" ? "Graduates" : "Clients"}
          </button>
        ))}
        <span className="font-body text-xs text-muted">{filtered.length} results</span>
      </div>

      {loading ? (
        <p className="py-14 text-center font-body text-sm text-muted">Loading...</p>
      ) : loadError ? (
        <EmptyState icon={<EmptyDocumentsIcon />} title="Couldn't load testimonials" description={loadError} />
      ) : filtered.length === 0 ? (
        items.length === 0 ? (
          <EmptyState icon={<EmptyDocumentsIcon />} title="No testimonials yet" description="Add your first testimonial, or use Import From Site above to bring in the quotes already on the public site." />
        ) : (
          <EmptyState icon={<EmptySearchIcon />} title="No matches" description="Try a different search or filter." />
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <div key={t.id} className="overflow-hidden rounded-card border border-border bg-white">
              <button onClick={() => openEdit(t)} className="block w-full text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={toDriveEmbedUrl(t.photo.url)} alt={t.photo.alt} className="h-32 w-full object-cover" />
              </button>
              <div className="flex flex-col gap-1.5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-border px-2 py-0.5 font-body text-[10px] font-medium capitalize text-muted">{t.audience}</span>
                  <span className={`rounded-full px-2 py-0.5 font-body text-[10px] font-semibold ${t.status === "published" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                    {t.status}
                  </span>
                </div>
                <p className="truncate font-body text-sm font-semibold text-ink" title={t.name}>{t.name}</p>
                <p className="truncate font-body text-xs text-muted" title={t.role}>{t.role}</p>
                {!t.consentConfirmed && <p className="font-body text-[11px] font-semibold text-red-600">Consent not confirmed</p>}
                <div className="flex items-center gap-3 pt-1">
                  <button onClick={() => toggleStatus(t)} className="font-body text-xs font-semibold text-navy hover:underline">
                    {t.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button onClick={() => openEdit(t)} className="font-body text-xs font-semibold text-navy hover:underline">Edit</button>
                  <button onClick={() => handleDelete(t.id)} className="font-body text-xs font-semibold text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Graduate Stories (careers page hover cards) ----------

type GraduateStory = {
  id: string;
  name: string;
  course: string;
  currentWork: string;
  message: string;
  photo: Photo;
  consentConfirmed: boolean;
  status: Status;
  order: number;
};

type GraduateStoryForm = Omit<GraduateStory, "id">;

const STORIES_DRIVE_FOLDER = "Graduate Stories";

const emptyStory: GraduateStoryForm = {
  name: "", course: TRADE_OPTIONS[0].label, currentWork: "", message: "", photo: { url: "", alt: "" },
  consentConfirmed: false, status: "draft", order: 0,
};

// The stories this section originally showed (src/app/(site)/careers/CareersClient.tsx),
// offered as a one-time import. Imported as drafts with consent unconfirmed, since
// real written consent hasn't been collected for this placeholder copy.
const SITE_STORIES: { id: string; name: string; course: string; currentWork: string; message: string; photo: Photo }[] = [
  { id: "jean-mugisha", name: "Jean Mugisha", course: "Welding", currentWork: "Welder at ABC Construction Ltd", message: "The hands-on workshops gave me the confidence to walk onto a job site and work safely from day one.", photo: { url: "/assets/about.png", alt: "Jean Mugisha" } },
  { id: "alice-uwase", name: "Alice Uwase", course: "Masonry", currentWork: "Site Mason at Greenhill Builders", message: "NS-VTC didn't just teach me a trade, they helped me register my CV and connect with my first employer.", photo: { url: "/assets/about1.png", alt: "Alice Uwase" } },
  { id: "patrick-nshimiyimana", name: "Patrick Nshimiyimana", course: "Carpentry", currentWork: "Self-Employed Carpenter", message: "I left NS-VTC with real skills and the confidence to start my own carpentry work.", photo: { url: "/assets/about2.png", alt: "Patrick Nshimiyimana" } },
];

function GraduateStoriesSection() {
  const [items, setItems] = useState<GraduateStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<GraduateStory | null>(null);
  const [form, setForm] = useState<GraduateStoryForm>(emptyStory);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryImages, setLibraryImages] = useState<LibraryImage[] | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setLoadError(null);
    try {
      const snap = await getDocs(collection(db, "graduateStories"));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as GraduateStory));
      list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      setItems(list);
    } catch {
      setLoadError("Couldn't load graduate stories. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function set<K extends keyof GraduateStoryForm>(key: K, value: GraduateStoryForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function openLibrary() {
    setLibraryOpen(true);
    if (libraryImages) return;
    try {
      const snap = await getDocs(collection(db, "blogImages"));
      setLibraryImages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as LibraryImage)).reverse());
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
      const uploaded = await uploadToDrive(file, STORIES_DRIVE_FOLDER);
      setForm((f) => ({ ...f, photo: { ...f.photo, url: uploaded.url, driveFileId: uploaded.id } }));
      addDoc(collection(db, "blogImages"), {
        fileName: file.name, url: uploaded.url, driveFileId: uploaded.id, uploadedAt: serverTimestamp(),
      }).catch(() => {});
    } catch {
      setUploadError("Couldn't upload to Drive. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function openAdd() {
    setEditing(null);
    setForm(emptyStory);
    setUploadError(null);
    setLibraryOpen(false);
    setError(null);
    setMode("form");
  }

  function openEdit(s: GraduateStory) {
    setEditing(s);
    setForm({ name: s.name, course: s.course, currentWork: s.currentWork, message: s.message, photo: s.photo, consentConfirmed: s.consentConfirmed, status: s.status, order: s.order ?? 0 });
    setUploadError(null);
    setLibraryOpen(false);
    setError(null);
    setMode("form");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (form.status === "published" && !form.consentConfirmed) {
      setError("Confirm the graduate's consent before publishing.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: form.name, course: form.course, currentWork: form.currentWork, message: form.message,
        photo: form.photo, consentConfirmed: form.consentConfirmed, status: form.status,
        order: form.order, updatedAt: serverTimestamp(),
      };
      if (editing) {
        await setDoc(doc(db, "graduateStories", editing.id), payload, { merge: true });
      } else {
        await addDoc(collection(db, "graduateStories"), { ...payload, createdAt: serverTimestamp() });
      }
      setMode("list");
      setEditing(null);
      load();
    } catch {
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Permanently delete this graduate story? This cannot be undone.")) return;
    await deleteDoc(doc(db, "graduateStories", id));
    load();
  }

  async function toggleStatus(s: GraduateStory) {
    if (s.status === "draft" && !s.consentConfirmed) {
      alert("Confirm consent on this story before publishing it.");
      return;
    }
    await setDoc(doc(db, "graduateStories", s.id), { status: s.status === "published" ? "draft" : "published" }, { merge: true });
    load();
  }

  async function handleImport() {
    setImporting(true);
    setImportError(null);
    try {
      const existingIds = new Set(items.map((s) => s.id));
      const toImport = SITE_STORIES.filter((s) => !existingIds.has(s.id));
      for (let i = 0; i < toImport.length; i++) {
        const s = toImport[i];
        await setDoc(doc(db, "graduateStories", s.id), {
          name: s.name, course: s.course, currentWork: s.currentWork, message: s.message, photo: s.photo,
          consentConfirmed: false, status: "draft", order: i,
          createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      }
      load();
    } catch {
      setImportError("Couldn't import the site's existing stories. Please try again.");
    } finally {
      setImporting(false);
    }
  }

  const filtered = items.filter((s) => {
    if (statusFilter !== "all" && s.status !== statusFilter) return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.course.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";

  if (mode === "form") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">{editing ? "Edit Graduate Story" : "Add Graduate Story"}</h1>
          <p className="mt-1 font-body text-sm text-muted">Shown in the Careers page&rsquo;s &ldquo;Graduate Stories&rdquo; section once published.</p>
        </div>

        <form onSubmit={handleSave} className="flex max-w-2xl flex-col gap-4 rounded-card border border-border bg-white p-6">
          {error && <p className="font-body text-sm text-red-600">{error}</p>}

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Name *</label>
            <input required className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Jean Mugisha" />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Course *</label>
            <select required className={inputClass} value={form.course} onChange={(e) => set("course", e.target.value)}>
              {TRADE_OPTIONS.map((t) => <option key={t.slug} value={t.label}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Current Work *</label>
            <input required className={inputClass} value={form.currentWork} onChange={(e) => set("currentWork", e.target.value)} placeholder="e.g. Welder at ABC Construction Ltd" />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Their Message *</label>
            <textarea required rows={3} className={inputClass} style={{ minHeight: 76 }} value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="What they said, in their own words." />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploading}
                className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload Photo to Drive"}
              </button>
              <button
                type="button"
                onClick={() => (libraryOpen ? setLibraryOpen(false) : openLibrary())}
                className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
              >
                {libraryOpen ? "Hide Library" : "Choose from Library"}
              </button>
              <span className="font-body text-xs text-muted">JPG, PNG or WebP, up to 5MB.</span>
            </div>
            <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageFile} className="hidden" />
            {uploadError && <p className="mt-1.5 font-body text-xs text-red-600">{uploadError}</p>}

            {libraryOpen && (
              <div className="mt-3 rounded-card border border-border bg-surface p-3">
                {libraryError ? (
                  <p className="font-body text-sm text-red-600">{libraryError}</p>
                ) : libraryImages === null ? (
                  <p className="font-body text-sm text-muted">Loading...</p>
                ) : libraryImages.length === 0 ? (
                  <p className="font-body text-sm text-muted">No images uploaded yet. Upload one above to start the library.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {libraryImages.map((img) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => { setForm((f) => ({ ...f, photo: { ...f.photo, url: img.url, driveFileId: img.driveFileId } })); setLibraryOpen(false); }}
                        className="group overflow-hidden rounded-control border border-border bg-white transition-colors hover:border-navy"
                        title={img.fileName}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={toDriveEmbedUrl(img.url)} alt={img.fileName} className="h-20 w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Or Paste a Drive Share Link</label>
            <input className={inputClass} value={form.photo.url} onChange={(e) => set("photo", { ...form.photo, url: e.target.value })} placeholder="https://drive.google.com/file/d/..." />
          </div>

          {form.photo.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={toDriveEmbedUrl(form.photo.url)} alt={form.photo.alt} className="h-56 w-full rounded-card border border-border object-cover" />
          )}

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Photo Alt Text *</label>
            <input required className={inputClass} value={form.photo.alt} onChange={(e) => set("photo", { ...form.photo, alt: e.target.value })} placeholder="e.g. Jean Mugisha" />
          </div>

          <label className="flex items-start gap-2 rounded-card border border-dashed border-navy/30 bg-navy/5 px-4 py-3">
            <input type="checkbox" className="mt-0.5" checked={form.consentConfirmed} onChange={(e) => set("consentConfirmed", e.target.checked)} />
            <span className="font-body text-sm text-ink">I confirm this graduate agreed to have their name, photo and story shown on the website. Required before this can be published.</span>
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Order (lower shows first)</label>
              <input type="number" className={inputClass} value={form.order} onChange={(e) => set("order", Number(e.target.value) || 0)} />
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Status *</label>
              <select required className={inputClass} value={form.status} onChange={(e) => set("status", e.target.value as Status)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving || !form.photo.url} className="rounded-control bg-navy px-5 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50">
              {saving ? "Saving..." : "Save Story"}
            </button>
            <button type="button" onClick={() => { setMode("list"); setEditing(null); }} className="rounded-control border border-border px-5 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">Graduate Stories</h1>
          <p className="mt-1 font-body text-sm text-muted">The hover-card stories on the Careers page.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleImport} disabled={importing} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface disabled:opacity-50">
            {importing ? "Importing..." : "Import From Site"}
          </button>
          <button onClick={openAdd} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            + Add Story
          </button>
        </div>
      </div>
      {importError && <p className="font-body text-sm text-red-600">{importError}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or course..."
          className="min-h-9 w-full max-w-sm rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        />
        {(["all", "published", "draft"] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-control px-3 py-1.5 font-body text-xs font-semibold capitalize transition-colors ${statusFilter === s ? "bg-navy text-white" : "border border-border text-muted hover:bg-surface"}`}>
            {s}
          </button>
        ))}
        <span className="font-body text-xs text-muted">{filtered.length} results</span>
      </div>

      {loading ? (
        <p className="py-14 text-center font-body text-sm text-muted">Loading...</p>
      ) : loadError ? (
        <EmptyState icon={<EmptyDocumentsIcon />} title="Couldn't load graduate stories" description={loadError} />
      ) : filtered.length === 0 ? (
        items.length === 0 ? (
          <EmptyState icon={<EmptyDocumentsIcon />} title="No graduate stories yet" description="Add your first story, or use Import From Site above to bring in the stories already on the public site." />
        ) : (
          <EmptyState icon={<EmptySearchIcon />} title="No matches" description="Try a different search or filter." />
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <div key={s.id} className="overflow-hidden rounded-card border border-border bg-white">
              <button onClick={() => openEdit(s)} className="block w-full text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={toDriveEmbedUrl(s.photo.url)} alt={s.photo.alt} className="h-32 w-full object-cover" />
              </button>
              <div className="flex flex-col gap-1.5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-border px-2 py-0.5 font-body text-[10px] font-medium text-muted">{s.course}</span>
                  <span className={`rounded-full px-2 py-0.5 font-body text-[10px] font-semibold ${s.status === "published" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                    {s.status}
                  </span>
                </div>
                <p className="truncate font-body text-sm font-semibold text-ink" title={s.name}>{s.name}</p>
                <p className="truncate font-body text-xs text-muted" title={s.currentWork}>{s.currentWork}</p>
                {!s.consentConfirmed && <p className="font-body text-[11px] font-semibold text-red-600">Consent not confirmed</p>}
                <div className="flex items-center gap-3 pt-1">
                  <button onClick={() => toggleStatus(s)} className="font-body text-xs font-semibold text-navy hover:underline">
                    {s.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button onClick={() => openEdit(s)} className="font-body text-xs font-semibold text-navy hover:underline">Edit</button>
                  <button onClick={() => handleDelete(s.id)} className="font-body text-xs font-semibold text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TestimonialsAndStoriesPage() {
  const [tab, setTab] = useState<"testimonials" | "stories">("testimonials");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-1 border-b border-border">
        {([
          { id: "testimonials" as const, label: "Testimonials" },
          { id: "stories" as const, label: "Graduate Stories" },
        ]).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 font-body text-sm font-semibold transition-colors ${tab === t.id ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "testimonials" ? <TestimonialsSection /> : <GraduateStoriesSection />}
    </div>
  );
}
