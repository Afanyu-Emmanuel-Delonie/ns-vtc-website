"use client";

import { useEffect, useRef, useState } from "react";
import {
  collection, getDocs, setDoc, addDoc, deleteDoc, doc, serverTimestamp, deleteField,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { exportCsv } from "../../../lib/exportCsv";
import { toDriveEmbedUrl, uploadToDrive } from "../../../lib/drive";
import { blogPosts as staticBlogPosts } from "../../(site)/blog/posts";
import { EmptyState, EmptyDocumentsIcon, EmptySearchIcon } from "../components/EmptyState";
import RichTextEditor from "./RichTextEditor";
import { tvetCourses } from "../../constants";

type Status = "draft" | "published";

// Legacy shape, kept only to render/convert articles imported before the
// rich-text editor existed. New articles are stored as bodyHtml only.
type Section = { heading?: string; paragraphs: string[]; list?: string[] };

// The image always loads live from Drive (never copied anywhere else), so
// deleting it in Drive makes it disappear from the site automatically.
type CoverImage = { url: string; alt: string; driveFileId?: string };
type LibraryImage = { id: string; url: string; fileName: string; driveFileId?: string };

type BlogPost = {
  id: string; // Firestore doc id == slug
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  relatedHref: string;
  relatedLabel: string;
  bodyHtml?: string;
  sections?: Section[];
  status: Status;
  coverImage?: CoverImage;
};

type FormState = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  relatedHref: string;
  relatedLabel: string;
  status: Status;
  bodyHtml: string;
  coverImage: CoverImage;
};

const emptyCoverImage: CoverImage = { url: "", alt: "" };

const empty: FormState = {
  slug: "", title: "", excerpt: "", publishedAt: new Date().toISOString().slice(0, 10),
  relatedHref: "", relatedLabel: "", status: "draft", bodyHtml: "", coverImage: { ...emptyCoverImage },
};

const BLOG_IMAGES_DRIVE_FOLDER = "Blog Images";

// Dropped from auto-generated slugs (unless they're the only word) so the
// slug stays short and keyword-dense, which search engines favour.
const SLUG_STOPWORDS = new Set([
  "a", "an", "the", "of", "to", "in", "on", "for", "and", "or", "with",
  "your", "how", "what", "why", "is", "are", "at", "by", "from",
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

// Suggests the most relevant internal page + link label for an article,
// based on its title — so non-technical staff don't need to know site
// paths, and articles consistently link to the right page for SEO.
type TopicLink = { keywords: string[]; href: string; label: string };

const TOPIC_LINKS: TopicLink[] = [
  ...tvetCourses.map((c) => ({
    keywords: [c.title.toLowerCase(), c.slug.replace(/-/g, " ")],
    href: `/programs/${c.slug}`,
    label: `View the ${c.title} course`,
  })),
  { keywords: ["health and safety", "hse", "safety training"], href: "/programs/hse", label: "View the HSE Training program" },
  { keywords: ["short course"], href: "/programs/short-courses", label: "View our Short Courses" },
  { keywords: ["admission", "apply", "application", "enroll", "enrol"], href: "/admissions", label: "View the full Admissions page" },
  { keywords: ["career", "job", "cv", "employment", "internship", "hire"], href: "/careers", label: "Register your CV with NS-VTC Careers" },
  { keywords: ["corporate", "workforce", "company", "companies", "contractor"], href: "/corporate-training", label: "Explore Corporate Training" },
];

function detectTopicLink(title: string): TopicLink | null {
  const lower = title.toLowerCase();
  for (const topic of TOPIC_LINKS) {
    if (topic.keywords.some((k) => lower.includes(k))) return topic;
  }
  return null;
}

const EXCERPT_MAX_LENGTH = 160; // matches the length search engines typically show

function htmlToPlainText(html: string): string {
  return html
    .replace(/<\/(p|h[1-6]|li|blockquote)>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function summarize(text: string, maxLength = EXCERPT_MAX_LENGTH): string {
  if (text.length <= maxLength) return text;
  const truncated = text.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${truncated.slice(0, lastSpace > 0 ? lastSpace : maxLength)}...`;
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function sectionsToHtml(sections: Section[]): string {
  return sections
    .map((s) => {
      let html = "";
      if (s.heading) html += `<h2>${escapeHtml(s.heading)}</h2>`;
      for (const p of s.paragraphs ?? []) html += `<p>${escapeHtml(p)}</p>`;
      if (s.list && s.list.length > 0) {
        html += `<ul>${s.list.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
      }
      return html;
    })
    .join("");
}

function bodyOf(p: Pick<BlogPost, "bodyHtml" | "sections">): string {
  return p.bodyHtml ?? sectionsToHtml(p.sections ?? []);
}

const LINE_HEIGHT = 20;
const MAX_LINES = 8;

function AutoTextarea({ value, onChange, placeholder, className, disabled }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string; disabled?: boolean;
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
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      rows={1}
      style={{ resize: "none", overflowY: "hidden" }}
      className={className}
    />
  );
}

const statusColors: Record<Status, string> = {
  published: "bg-navy/10 text-navy",
  draft: "bg-surface text-muted",
};

function EditIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function PostForm({ initial, initialSlug, onSave, onCancel, saving }: {
  initial: FormState;
  initialSlug: string | null; // null when adding; the original published slug when editing
  onSave: (data: FormState, slugChanged: boolean) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(initial);
  const [tab, setTab] = useState<"content" | "images">("content");
  const [slugTouched, setSlugTouched] = useState(!!initialSlug);
  const [relatedTouched, setRelatedTouched] = useState(!!(initial.relatedHref || initial.relatedLabel));
  const [excerptTouched, setExcerptTouched] = useState(!!initial.excerpt);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryImages, setLibraryImages] = useState<LibraryImage[] | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  async function openLibrary() {
    setLibraryOpen(true);
    if (libraryImages) return; // already loaded this session
    try {
      const snap = await getDocs(collection(db, "blogImages"));
      setLibraryImages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as LibraryImage)).reverse());
    } catch {
      setLibraryError("Couldn't load previously uploaded images.");
    }
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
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
      const uploaded = await uploadToDrive(file, BLOG_IMAGES_DRIVE_FOLDER);
      setForm((f) => ({ ...f, coverImage: { driveFileId: uploaded.id, url: uploaded.url, alt: f.coverImage.alt } }));
      addDoc(collection(db, "blogImages"), {
        fileName: file.name, url: uploaded.url, driveFileId: uploaded.id, uploadedAt: serverTimestamp(),
      }).catch(() => {}); // library listing is a convenience; a failed log shouldn't block the upload
    } catch {
      setUploadError("Couldn't upload to Drive. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function handleTitleChange(title: string) {
    set("title", title);
    if (!slugTouched) set("slug", slugify(title));
    if (!relatedTouched) {
      const topic = detectTopicLink(title);
      setForm((f) => ({ ...f, relatedHref: topic?.href ?? "", relatedLabel: topic?.label ?? "" }));
    }
  }

  function handleBodyChange(html: string) {
    set("bodyHtml", html);
    if (!excerptTouched) set("excerpt", summarize(htmlToPlainText(html)));
  }

  const slugChanged = initialSlug != null && initialSlug !== form.slug;
  const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";
  const taClass = "w-full rounded-control border border-border bg-white px-3 py-2 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form, slugChanged); }} className="flex flex-col gap-4">
      <div className="flex gap-1 border-b border-border">
        {([
          { id: "content" as const, label: "Blog" },
          { id: "images" as const, label: "Images" },
        ]).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-4 py-2 font-body text-sm font-semibold transition-colors ${
              tab === t.id ? "border-navy text-navy" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={`flex flex-col gap-4 ${tab === "content" ? "" : "hidden"}`}>
      <div>
        <label className="mb-1 block font-body text-xs font-semibold text-muted">Title *</label>
        <input required className={inputClass} value={form.title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="e.g. Welding Training in Bugesera: What to Expect" />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="font-body text-xs font-semibold text-muted">Slug (used in the article&rsquo;s web address) *</label>
          {slugTouched ? (
            <button
              type="button"
              onClick={() => { setSlugTouched(false); set("slug", slugify(form.title)); }}
              className="font-body text-xs font-semibold text-navy hover:underline"
            >
              Auto-generate from title
            </button>
          ) : (
            <button type="button" onClick={() => setSlugTouched(true)} className="font-body text-xs font-semibold text-navy hover:underline">
              Edit manually
            </button>
          )}
        </div>
        <input
          required
          disabled={!slugTouched}
          className={`${inputClass} disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted`}
          value={form.slug}
          onChange={(e) => set("slug", slugify(e.target.value))}
        />
        {slugChanged ? (
          <p className="mt-1.5 font-body text-xs text-orange-600">
            This article is published at <code>/blog/{initialSlug}</code>. Saving will move it to <code>/blog/{form.slug}</code> — anyone with the old link will get a 404.
          </p>
        ) : (
          <p className="mt-1.5 font-body text-xs text-muted">
            {slugTouched ? "Set manually." : "Auto-filled from your title, kept short and keyword-focused for search engines."}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Status *</label>
          <select required className={inputClass} value={form.status} onChange={(e) => set("status", e.target.value as Status)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Published Date *</label>
          <input required type="date" className={inputClass} value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} />
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="font-body text-xs font-semibold text-muted">Excerpt * (shown on the blog list and in search results)</label>
          {excerptTouched ? (
            <button
              type="button"
              onClick={() => { setExcerptTouched(false); set("excerpt", summarize(htmlToPlainText(form.bodyHtml))); }}
              className="font-body text-xs font-semibold text-navy hover:underline"
            >
              Auto-generate from article
            </button>
          ) : (
            <button type="button" onClick={() => setExcerptTouched(true)} className="font-body text-xs font-semibold text-navy hover:underline">
              Edit manually
            </button>
          )}
        </div>
        <AutoTextarea
          value={form.excerpt}
          onChange={(v) => set("excerpt", v)}
          placeholder={excerptTouched ? "One or two sentences summarising the article." : "We'll generate this from the article body below."}
          className={`${taClass} ${!excerptTouched ? "cursor-not-allowed bg-surface text-muted" : ""}`}
          disabled={!excerptTouched}
        />
        <p className="mt-1.5 font-body text-xs text-muted">
          {excerptTouched
            ? "Set manually. Keep it to about one or two sentences."
            : "Auto-filled from the start of the article, trimmed to the length search engines show."}
        </p>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="font-body text-xs font-semibold text-muted">Related Page (optional — linked at the end of the article)</label>
          {relatedTouched ? (
            <button
              type="button"
              onClick={() => { setRelatedTouched(false); const topic = detectTopicLink(form.title); setForm((f) => ({ ...f, relatedHref: topic?.href ?? "", relatedLabel: topic?.label ?? "" })); }}
              className="font-body text-xs font-semibold text-navy hover:underline"
            >
              Auto-fill from title
            </button>
          ) : (
            <button type="button" onClick={() => setRelatedTouched(true)} className="font-body text-xs font-semibold text-navy hover:underline">
              Edit manually
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            disabled={!relatedTouched}
            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted`}
            value={form.relatedHref}
            onChange={(e) => set("relatedHref", e.target.value)}
            placeholder="e.g. /programs/welding"
          />
          <input
            disabled={!relatedTouched}
            className={`${inputClass} disabled:cursor-not-allowed disabled:bg-surface disabled:text-muted`}
            value={form.relatedLabel}
            onChange={(e) => set("relatedLabel", e.target.value)}
            placeholder="e.g. View the Welding Training course"
          />
        </div>
        <p className="mt-1.5 font-body text-xs text-muted">
          {relatedTouched
            ? "Set manually. Pointing readers to a real page on the site (not an outside link) helps search engines understand how your pages connect."
            : form.relatedHref
              ? "Auto-filled based on your title — this links readers (and search engines) to the most relevant page."
              : "We'll suggest a page automatically once your title mentions a course, admissions, careers or corporate training."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="font-body text-xs font-semibold text-muted">Article Body *</label>
        <RichTextEditor value={form.bodyHtml} onChange={handleBodyChange} placeholder="Start writing the article, or upload a Word document below..." />
      </div>
      </div>

      <div className={`flex flex-col gap-4 ${tab === "images" ? "" : "hidden"}`}>
        <div className="rounded-card border border-dashed border-navy/30 bg-navy/5 px-4 py-3">
          <p className="font-body text-sm text-ink">
            Cover images live in Google Drive, not on this site — the page always loads the image straight from Drive. Replace or delete the file in Drive and it updates here automatically; nothing is duplicated.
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
                      onClick={() => { setForm((f) => ({ ...f, coverImage: { url: img.url, driveFileId: img.driveFileId, alt: f.coverImage.alt } })); setLibraryOpen(false); }}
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
          <input
            className={inputClass}
            value={form.coverImage.url}
            onChange={(e) => set("coverImage", { driveFileId: undefined, url: e.target.value, alt: form.coverImage.alt })}
            placeholder="https://drive.google.com/file/d/.../view"
          />
          <p className="mt-1.5 font-body text-xs text-muted">If the image is already in Drive: right-click it → Share → Copy link (set to &ldquo;Anyone with the link&rdquo;).</p>
        </div>

        <div>
          <label className="mb-1 block font-body text-xs font-semibold text-muted">Alt Text {form.coverImage.url && "*"}</label>
          <input
            required={!!form.coverImage.url}
            className={inputClass}
            value={form.coverImage.alt}
            onChange={(e) => set("coverImage", { ...form.coverImage, alt: e.target.value })}
            placeholder="Describe the image for screen readers and search engines"
          />
        </div>

        {form.coverImage.url && (
          <div>
            <p className="mb-1 font-body text-xs font-semibold text-muted">Preview</p>
            <div className="overflow-hidden rounded-card border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={toDriveEmbedUrl(form.coverImage.url)}
                alt={form.coverImage.alt}
                className="h-auto max-h-80 w-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            </div>
            <p className="mt-1.5 font-body text-xs text-muted">If nothing shows above, double-check the link is shared as &ldquo;Anyone with the link.&rdquo;</p>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50">
          {saving ? "Saving..." : "Save Article"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function BlogAdminPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"list" | "add" | "edit" | "view">("list");
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [viewing, setViewing] = useState<BlogPost | null>(null);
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
      const snap = await getDocs(collection(db, "blogPosts"));
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as BlogPost)));
    } catch (err) {
      setLoadError(
        err instanceof Error && err.message.includes("permission")
          ? "Couldn't load articles: Firestore rules for \"blogPosts\" haven't been deployed yet."
          : "Couldn't load articles. Please try again."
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
      const payload: Record<string, unknown> = {
        slug: data.slug,
        title: data.title,
        excerpt: data.excerpt,
        publishedAt: data.publishedAt,
        relatedHref: data.relatedHref,
        relatedLabel: data.relatedLabel,
        status: data.status,
        bodyHtml: data.bodyHtml,
        updatedAt: serverTimestamp(),
      };
      if (data.coverImage.url) {
        payload.coverImage = { url: data.coverImage.url, alt: data.coverImage.alt, ...(data.coverImage.driveFileId ? { driveFileId: data.coverImage.driveFileId } : {}) };
      } else if (editing && !slugChanged) {
        // deleteField() only clears a field on an existing doc's merge
        // update — setDoc() without merge (every path below that creates a
        // doc, including a slug change) rejects it outright.
        payload.coverImage = deleteField();
      }

      if (editing) {
        if (slugChanged) {
          await setDoc(doc(db, "blogPosts", data.slug), { ...payload, createdAt: serverTimestamp() });
          await deleteDoc(doc(db, "blogPosts", editing.id));
        } else {
          await setDoc(doc(db, "blogPosts", editing.id), payload, { merge: true });
        }
      } else {
        await setDoc(doc(db, "blogPosts", data.slug), { ...payload, createdAt: serverTimestamp() });
      }

      setMode("list");
      setEditing(null);
      load();
    } catch {
      setError("Failed to save. The slug may already be in use.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Permanently delete this article? This cannot be undone.")) return;
    await deleteDoc(doc(db, "blogPosts", id));
    load();
  }

  async function toggleStatus(p: BlogPost) {
    await setDoc(doc(db, "blogPosts", p.id), { status: p.status === "published" ? "draft" : "published" }, { merge: true });
    load();
  }

  async function handleImport() {
    setImporting(true);
    setImportError(null);
    try {
      const existingSlugs = new Set(posts.map((p) => p.id));
      const toImport = staticBlogPosts.filter((p) => !existingSlugs.has(p.slug));
      for (const p of toImport) {
        await setDoc(doc(db, "blogPosts", p.slug), {
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          publishedAt: p.publishedAt,
          relatedHref: p.relatedHref,
          relatedLabel: p.relatedLabel,
          bodyHtml: sectionsToHtml(p.sections),
          status: "published",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await load();
    } catch (err) {
      setImportError(
        err instanceof Error && err.message.includes("permission")
          ? "Import failed: Firestore rules for \"blogPosts\" haven't been deployed yet."
          : "Import failed. Please try again."
      );
    } finally {
      setImporting(false);
    }
  }

  const filtered = posts.filter((p) => {
    const matchSearch = p.title?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const notYetImported = staticBlogPosts.filter((p) => !posts.some((existing) => existing.id === p.slug));

  if (mode === "view" && viewing) {
    return (
      <div className="flex flex-col gap-6">
        <button onClick={() => { setMode("list"); setViewing(null); }} className="inline-flex w-fit items-center gap-1.5 font-body text-sm text-muted hover:text-ink">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          Back
        </button>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold uppercase tracking-wide ${statusColors[viewing.status]}`}>{viewing.status}</span>
              <span className="rounded-full border border-border px-2.5 py-0.5 font-body text-[11px] font-medium text-muted">{viewing.publishedAt}</span>
            </div>
            <h1 className="mt-3 font-heading text-2xl font-extrabold text-ink">{viewing.title}</h1>
            <p className="mt-2 max-w-2xl font-body text-sm leading-relaxed text-muted">{viewing.excerpt}</p>
          </div>
          <button onClick={() => { setEditing(viewing); setMode("edit"); }} className="flex-none rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">Edit</button>
        </div>

        <div className="max-w-2xl overflow-hidden rounded-card border border-border bg-white">
          {viewing.coverImage?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={toDriveEmbedUrl(viewing.coverImage.url)} alt={viewing.coverImage.alt} className="h-64 w-full object-cover" />
          )}
          <div className="p-8">
          <div className="rich-content" dangerouslySetInnerHTML={{ __html: bodyOf(viewing) }} />
          {viewing.relatedHref && (
            <p className="mt-6 border-t border-border pt-4 font-body text-sm font-semibold text-navy">
              {viewing.relatedLabel || "Related link"}: {viewing.relatedHref}
            </p>
          )}
          </div>
        </div>
      </div>
    );
  }

  if (mode === "add" || mode === "edit") {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">{mode === "add" ? "Add Article" : "Edit Article"}</h1>
          <p className="mt-1 font-body text-sm text-muted">Fill in the details below.</p>
        </div>
        {error && <p className="rounded-card bg-red-50 px-4 py-3 font-body text-sm text-red-700">{error}</p>}
        <div className="rounded-card border border-border bg-white p-6">
          <PostForm
            initial={editing ? {
              slug: editing.slug, title: editing.title, excerpt: editing.excerpt, publishedAt: editing.publishedAt,
              relatedHref: editing.relatedHref, relatedLabel: editing.relatedLabel, status: editing.status,
              bodyHtml: bodyOf(editing),
              coverImage: editing.coverImage ?? { ...emptyCoverImage },
            } : empty}
            initialSlug={editing ? editing.slug : null}
            onSave={handleSave}
            onCancel={() => { setMode("list"); setEditing(null); setError(null); }}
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
          <h1 className="font-heading text-2xl font-extrabold text-ink">Blog</h1>
          <p className="mt-1 font-body text-sm text-muted">Manage articles shown on the public blog.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setMode("add")} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
            + Add Article
          </button>
          <button
            onClick={() => exportCsv("blog-posts.csv", posts.map(({ sections, bodyHtml, ...p }) => ({ ...p, hasBody: Boolean(bodyHtml || sections?.length) })))}
            className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      {loadError && (
        <p className="rounded-card bg-red-50 px-4 py-3 font-body text-sm text-red-700">{loadError}</p>
      )}
      {importError && (
        <p className="rounded-card bg-red-50 px-4 py-3 font-body text-sm text-red-700">{importError}</p>
      )}

      {!loadError && notYetImported.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-dashed border-navy/30 bg-navy/5 px-5 py-4">
          <p className="font-body text-sm text-ink">
            {notYetImported.length} article{notYetImported.length !== 1 ? "s" : ""} from the live site {notYetImported.length !== 1 ? "aren't" : "isn't"} in this list yet.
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
        <span className="self-center font-body text-sm text-muted">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {loading ? (
          <p className="px-6 py-8 font-body text-sm text-muted">Loading...</p>
        ) : filtered.length === 0 ? (
          posts.length === 0 ? (
            <EmptyState
              icon={<EmptyDocumentsIcon />}
              title="No articles yet"
              description="Add your first article, or import the ones already on the live site."
              action={
                <button onClick={() => setMode("add")} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
                  + Add Article
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={<EmptySearchIcon />}
              title="No matching articles"
              description="Try a different search term or filter."
              action={
                <button onClick={() => { setSearch(""); setStatusFilter("all"); }} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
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
                <div
                  key={p.id}
                  onClick={() => { setViewing(p); setMode("view"); }}
                  className="flex cursor-pointer flex-col gap-2 p-4 active:bg-surface/60"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-body text-sm font-medium text-ink">{p.title}</p>
                    <span className={`flex-none rounded-full px-2 py-0.5 text-xs font-semibold ${statusColors[p.status]}`}>{p.status}</span>
                  </div>
                  <p className="font-body text-xs text-muted">{p.publishedAt}</p>
                  <div className="flex items-center gap-4 pt-1" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => toggleStatus(p)} className="font-body text-xs font-semibold text-muted hover:underline">
                      {p.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button onClick={() => { setEditing(p); setMode("edit"); }} aria-label="Edit" className="text-muted hover:text-ink">
                      <EditIcon />
                    </button>
                    <button onClick={() => handleDelete(p.id)} aria-label="Delete" className="text-red-600 hover:text-red-700">
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full font-body text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface text-left">
                    <th className="px-5 py-3 font-semibold text-muted">Title</th>
                    <th className="px-5 py-3 font-semibold text-muted">Status</th>
                    <th className="px-5 py-3 font-semibold text-muted">Published</th>
                    <th className="px-5 py-3 font-semibold text-muted"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => { setViewing(p); setMode("view"); }}
                      className="cursor-pointer border-b border-border last:border-0 hover:bg-surface/60"
                    >
                      <td className="px-5 py-3 font-medium text-ink">{p.title}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusColors[p.status]}`}>{p.status}</span>
                      </td>
                      <td className="px-5 py-3 text-muted">{p.publishedAt}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => toggleStatus(p)} className="font-body text-xs font-semibold text-muted hover:underline">
                            {p.status === "published" ? "Unpublish" : "Publish"}
                          </button>
                          <button onClick={() => { setEditing(p); setMode("edit"); }} aria-label="Edit" className="text-muted hover:text-ink">
                            <EditIcon />
                          </button>
                          <button onClick={() => handleDelete(p.id)} aria-label="Delete" className="text-red-600 hover:text-red-700">
                            <TrashIcon />
                          </button>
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
