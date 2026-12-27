"use client";

import { useEffect, useRef, useState } from "react";
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { toDriveEmbedUrl, uploadToDrive } from "../../../lib/drive";
import { EmptyState, EmptyDocumentsIcon, EmptySearchIcon } from "../components/EmptyState";

type Status = "draft" | "published";
type Category = "Workshop" | "Practice Site" | "Safety Training" | "Graduation" | "Event";

type LibraryImage = { id: string; url: string; fileName: string; driveFileId?: string };

type Photo = {
  id: string;
  url: string;
  alt: string;
  driveFileId?: string;
  caption: string;
  category: Category;
  date: string;
  status: Status;
};

type FormState = {
  url: string;
  alt: string;
  driveFileId?: string;
  caption: string;
  category: Category;
  date: string;
  status: Status;
};

const GALLERY_DRIVE_FOLDER = "Gallery";
const CATEGORIES: Category[] = ["Workshop", "Practice Site", "Safety Training", "Graduation", "Event"];

// The photos this gallery originally showed (src/app/components/TrainingGallery.tsx,
// before it switched to reading from Firestore) — offered as a one-time import so
// the section isn't empty while staff add real photos through this page.
const SITE_PHOTOS: { id: string; url: string; alt: string; category: Category; date: string }[] = [
  { id: "welding", url: "/assets/courses/welding.png", alt: "Trainees practising welding in the workshop", category: "Workshop", date: "2026-11-10" },
  { id: "masonry", url: "/assets/courses/masonry.jpeg", alt: "Masonry trainees at work on the practice site", category: "Practice Site", date: "2026-11-12" },
  { id: "scaffolding", url: "/assets/courses/scaffolding.jpeg", alt: "Trainees training on scaffolding assembly", category: "Safety Training", date: "2026-11-14" },
  { id: "steel-fixing", url: "/assets/courses/steel-fixing.jpeg", alt: "Steel fixing trainees tying reinforcement bars", category: "Workshop", date: "2026-11-16" },
  { id: "carpentry", url: "/assets/courses/capentry.png", alt: "Carpentry trainees shaping timber in the workshop", category: "Workshop", date: "2026-11-18" },
  { id: "painting", url: "/assets/courses/painting.png", alt: "Painting trainees applying finishing coats", category: "Workshop", date: "2026-11-20" },
  { id: "tailoring", url: "/assets/courses/tailoring.jpg", alt: "Tailoring trainees working at sewing machines", category: "Workshop", date: "2026-11-22" },
  { id: "hse", url: "/assets/courses/hse.jpeg", alt: "HSE trainees during a safety training session", category: "Safety Training", date: "2026-11-24" },
  { id: "about", url: "/assets/about.png", alt: "NS-VTC practical training session", category: "Workshop", date: "2026-11-26" },
  { id: "about1", url: "/assets/about1.png", alt: "NS-VTC trainees in workshop", category: "Workshop", date: "2026-11-28" },
  { id: "about2", url: "/assets/about2.png", alt: "NS-VTC campus and facilities", category: "Event", date: "2026-11-30" },
];

const empty: FormState = {
  url: "", alt: "", caption: "", category: "Workshop", date: new Date().toISOString().slice(0, 10), status: "draft",
};

export default function GalleryAdminPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [mode, setMode] = useState<"list" | "form">("list");
  const [editing, setEditing] = useState<Photo | null>(null);
  const [form, setForm] = useState<FormState>(empty);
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
      const snap = await getDocs(collection(db, "gallery"));
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Photo));
      list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setPhotos(list);
    } catch {
      setLoadError("Couldn't load the gallery. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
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
      const uploaded = await uploadToDrive(file, GALLERY_DRIVE_FOLDER);
      setForm((f) => ({ ...f, url: uploaded.url, driveFileId: uploaded.id }));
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
    setForm(empty);
    setUploadError(null);
    setLibraryOpen(false);
    setMode("form");
  }

  function openEdit(p: Photo) {
    setEditing(p);
    setForm({ url: p.url, alt: p.alt, driveFileId: p.driveFileId, caption: p.caption, category: p.category, date: p.date, status: p.status });
    setUploadError(null);
    setLibraryOpen(false);
    setMode("form");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        url: form.url,
        alt: form.alt,
        ...(form.driveFileId ? { driveFileId: form.driveFileId } : {}),
        caption: form.caption,
        category: form.category,
        date: form.date,
        status: form.status,
        updatedAt: serverTimestamp(),
      };
      if (editing) {
        await setDoc(doc(db, "gallery", editing.id), payload, { merge: true });
      } else {
        await addDoc(collection(db, "gallery"), { ...payload, createdAt: serverTimestamp() });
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
    if (!confirm("Permanently delete this photo from the gallery? This cannot be undone.")) return;
    await deleteDoc(doc(db, "gallery", id));
    load();
  }

  async function handleImport() {
    setImporting(true);
    setImportError(null);
    try {
      const existingIds = new Set(photos.map((p) => p.id));
      const toImport = SITE_PHOTOS.filter((p) => !existingIds.has(p.id));
      for (const p of toImport) {
        await setDoc(doc(db, "gallery", p.id), {
          url: p.url, alt: p.alt, caption: "", category: p.category, date: p.date,
          status: "published", createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
      }
      load();
    } catch {
      setImportError("Couldn't import the site's existing photos. Please try again.");
    } finally {
      setImporting(false);
    }
  }

  async function toggleStatus(p: Photo) {
    await setDoc(doc(db, "gallery", p.id), { status: p.status === "published" ? "draft" : "published" }, { merge: true });
    load();
  }

  const filtered = photos.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (search && !p.caption.toLowerCase().includes(search.toLowerCase()) && !p.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";

  if (mode === "form") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">{editing ? "Edit Photo" : "Add Photo"}</h1>
          <p className="mt-1 font-body text-sm text-muted">Shown in the &ldquo;See Our Training in Photos&rdquo; gallery once published.</p>
        </div>

        <form onSubmit={handleSave} className="flex max-w-2xl flex-col gap-4 rounded-card border border-border bg-white p-6">
          {error && <p className="font-body text-sm text-red-600">{error}</p>}

          <div className="rounded-card border border-dashed border-navy/30 bg-navy/5 px-4 py-3">
            <p className="font-body text-sm text-ink">
              Photos live in Google Drive, not on this site — the page always loads the image straight from Drive. Replace or delete the file in Drive and it updates here automatically.
            </p>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploading}
                className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Upload to Drive"}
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
                        onClick={() => { setForm((f) => ({ ...f, url: img.url, driveFileId: img.driveFileId })); setLibraryOpen(false); }}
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
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Or paste a Drive Share Link</label>
            <input className={inputClass} value={form.url} onChange={(e) => set("url", e.target.value)} placeholder="https://drive.google.com/file/d/..." />
            <p className="mt-1.5 font-body text-xs text-muted">If the image is already in Drive: right-click it → Share → Copy link (set to &ldquo;Anyone with the link&rdquo;).</p>
          </div>

          {form.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={toDriveEmbedUrl(form.url)} alt={form.alt} className="h-56 w-full rounded-card border border-border object-cover" />
          )}

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Alt Text * (describes the photo for screen readers)</label>
            <input required className={inputClass} value={form.alt} onChange={(e) => set("alt", e.target.value)} placeholder="e.g. Trainees practising welding in the workshop" />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-semibold text-muted">Caption (optional)</label>
            <input className={inputClass} value={form.caption} onChange={(e) => set("caption", e.target.value)} placeholder="e.g. Welding trainees at work in the practice site" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Category *</label>
              <select required className={inputClass} value={form.category} onChange={(e) => set("category", e.target.value as Category)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Date *</label>
              <input required type="date" className={inputClass} value={form.date} onChange={(e) => set("date", e.target.value)} />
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
            <button type="submit" disabled={saving || !form.url} className="rounded-control bg-navy px-5 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50">
              {saving ? "Saving..." : "Save Photo"}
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
          <h1 className="font-heading text-2xl font-extrabold text-ink">Gallery</h1>
          <p className="mt-1 font-body text-sm text-muted">Manage the training photos shown on the public site.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleImport}
            disabled={importing}
            className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface disabled:opacity-50"
          >
            {importing ? "Importing..." : "Import From Site"}
          </button>
          <button onClick={openAdd} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            + Add Photo
          </button>
        </div>
      </div>
      {importError && <p className="font-body text-sm text-red-600">{importError}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by caption or category..."
          className="min-h-9 w-full max-w-sm rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        />
        {(["all", "published", "draft"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-control px-3 py-1.5 font-body text-xs font-semibold capitalize transition-colors ${
              statusFilter === s ? "bg-navy text-white" : "border border-border text-muted hover:bg-surface"
            }`}
          >
            {s}
          </button>
        ))}
        <span className="font-body text-xs text-muted">{filtered.length} results</span>
      </div>

      {loading ? (
        <p className="py-14 text-center font-body text-sm text-muted">Loading...</p>
      ) : loadError ? (
        <EmptyState icon={<EmptyDocumentsIcon />} title="Couldn't load the gallery" description={loadError} />
      ) : filtered.length === 0 ? (
        photos.length === 0 ? (
          <EmptyState icon={<EmptyDocumentsIcon />} title="No photos yet" description="Add your first training photo, or use Import From Site above to bring in the photos already on the public site." />
        ) : (
          <EmptyState icon={<EmptySearchIcon />} title="No matches" description="Try a different search or filter." />
        )
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-card border border-border bg-white">
              <button onClick={() => openEdit(p)} className="block w-full text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={toDriveEmbedUrl(p.url)} alt={p.alt} className="h-32 w-full object-cover" />
              </button>
              <div className="flex flex-col gap-1.5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-border px-2 py-0.5 font-body text-[10px] font-medium text-muted">{p.category}</span>
                  <span className={`rounded-full px-2 py-0.5 font-body text-[10px] font-semibold ${p.status === "published" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                    {p.status}
                  </span>
                </div>
                {p.caption && <p className="truncate font-body text-xs text-ink" title={p.caption}>{p.caption}</p>}
                <div className="flex items-center gap-3 pt-1">
                  <button onClick={() => toggleStatus(p)} className="font-body text-xs font-semibold text-navy hover:underline">
                    {p.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button onClick={() => openEdit(p)} className="font-body text-xs font-semibold text-navy hover:underline">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="font-body text-xs font-semibold text-red-600 hover:underline">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
