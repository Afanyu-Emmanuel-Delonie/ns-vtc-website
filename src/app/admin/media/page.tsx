"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { toDriveEmbedUrl } from "../../../lib/drive";
import { EmptyState, EmptyDocumentsIcon, EmptySearchIcon } from "../components/EmptyState";

type LibraryImage = {
  id: string;
  url: string;
  fileName: string;
  uploadedAt?: { toDate: () => Date };
};

export default function MediaLibraryPage() {
  const [images, setImages] = useState<LibraryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setLoadError(null);
    try {
      const snap = await getDocs(collection(db, "blogImages"));
      const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as LibraryImage));
      docs.sort((a, b) => (b.uploadedAt?.toDate().getTime() ?? 0) - (a.uploadedAt?.toDate().getTime() ?? 0));
      setImages(docs);
    } catch {
      setLoadError("Couldn't load the media library. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleRemove(id: string) {
    if (!window.confirm("Remove this image from the library? The file itself stays in Google Drive — this only removes it from this list.")) return;
    await deleteDoc(doc(db, "blogImages", id));
    setImages((imgs) => imgs.filter((i) => i.id !== id));
  }

  function handleCopy(url: string, id: string) {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
    });
  }

  const filtered = images.filter((img) => img.fileName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink">Media</h1>
        <p className="mt-1 font-body text-sm text-muted">Images uploaded to Google Drive through the blog editor. Pick one from here instead of re-uploading.</p>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by file name..."
        className="min-h-9 w-full max-w-sm rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
      />

      {loading ? (
        <p className="py-14 text-center font-body text-sm text-muted">Loading...</p>
      ) : loadError ? (
        <EmptyState icon={<EmptyDocumentsIcon />} title="Couldn't load images" description={loadError} />
      ) : filtered.length === 0 ? (
        images.length === 0 ? (
          <EmptyState icon={<EmptyDocumentsIcon />} title="No images yet" description="Images you upload from the blog editor's Images tab will show up here." />
        ) : (
          <EmptyState icon={<EmptySearchIcon />} title="No matches" description="Try a different search." />
        )
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((img) => (
            <div key={img.id} className="overflow-hidden rounded-card border border-border bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={toDriveEmbedUrl(img.url)} alt={img.fileName} className="h-32 w-full object-cover" />
              <div className="flex flex-col gap-2 p-3">
                <p className="truncate font-body text-xs font-semibold text-ink" title={img.fileName}>{img.fileName}</p>
                <div className="flex items-center gap-3">
                  <button onClick={() => handleCopy(img.url, img.id)} className="font-body text-xs font-semibold text-navy hover:underline">
                    {copiedId === img.id ? "Copied!" : "Copy Link"}
                  </button>
                  <button onClick={() => handleRemove(img.id)} className="font-body text-xs font-semibold text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
