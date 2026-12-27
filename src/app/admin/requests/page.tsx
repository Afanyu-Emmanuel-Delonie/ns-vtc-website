"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, writeBatch, orderBy, query, doc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import Link from "next/link";
import { exportCsv } from "../../../lib/exportCsv";
import { EmptyState, EmptyDocumentsIcon, EmptySearchIcon } from "../components/EmptyState";

type CorporateRequest = {
  id: string;
  organisationName: string;
  organisationType: string;
  contactName: string;
  jobTitle: string;
  phone: string;
  email: string;
  siteDistrict: string;
  startDate: string;
  servicesNeeded?: string[];
  participants: string;
  location: string;
  details: string;
  fileUrl: string | null;
  fileName: string | null;
  referenceNumber: string;
  createdAt: { seconds: number } | null;
};

function ConfirmDialog({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-white p-6 shadow-xl">
        <p className="font-body text-sm text-ink">{message}</p>
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-control border border-border px-4 py-2 font-body text-sm font-medium text-ink hover:bg-surface">Cancel</button>
          <button onClick={onConfirm} className="rounded-control bg-red-600 px-4 py-2 font-body text-sm font-semibold text-white hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<CorporateRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [confirm, setConfirm] = useState<{ message: string; onConfirm: () => void } | null>(null);

  function ask(message: string, onConfirm: () => void) {
    setConfirm({ message, onConfirm });
  }

  async function handleDelete(id: string) {
    ask("Delete this request? This cannot be undone.", async () => {
      setConfirm(null);
      setDeleting(id);
      await deleteDoc(doc(db, "corporateRequests", id));
      setRequests((prev) => prev.filter((r) => r.id !== id));
      setDeleting(null);
    });
  }

  async function handleClearAll() {
    ask(`Delete all ${filtered.length} visible request(s)? This cannot be undone.`, async () => {
      setConfirm(null);
      setClearing(true);
      const batch = writeBatch(db);
      filtered.forEach((r) => batch.delete(doc(db, "corporateRequests", r.id)));
      await batch.commit();
      setRequests((prev) => prev.filter((r) => !filtered.find((f) => f.id === r.id)));
      setClearing(false);
    });
  }

  async function load() {
    setLoading(true);
    setLoadError(null);
    try {
      const q = query(collection(db, "corporateRequests"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() } as CorporateRequest)));
    } catch {
      setLoadError("Couldn't load requests. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = requests.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.organisationName?.toLowerCase().includes(q) ||
      r.contactName?.toLowerCase().includes(q) ||
      r.phone?.includes(search) ||
      r.email?.toLowerCase().includes(q) ||
      r.referenceNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {confirm && <ConfirmDialog message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-ink">Requests</h1>
            <p className="mt-1 font-body text-sm text-muted">Training quote requests submitted through the corporate training page.</p>
          </div>
          <button
            onClick={() => exportCsv("requests.csv", requests.map(({ id, createdAt, servicesNeeded, ...r }) => ({
              ...r, services: (servicesNeeded ?? []).join(", "),
              date: createdAt ? new Date(createdAt.seconds * 1000).toLocaleDateString() : "",
            })))}
            className="inline-flex items-center gap-2 rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
            Export CSV
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Search by organisation, name, phone, email or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-9 w-full max-w-sm rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
          />
          <span className="self-center font-body text-sm text-muted">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</span>
          {filtered.length > 0 && (
            <button
              onClick={handleClearAll}
              disabled={clearing}
              className="ml-auto rounded-control border border-red-200 px-3 py-1.5 font-body text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              {clearing ? "Clearing..." : `Clear ${filtered.length === requests.length ? "All" : "Filtered"} (${filtered.length})`}
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-card border border-border bg-white">
          {loading ? (
            <p className="px-6 py-8 font-body text-sm text-muted">Loading...</p>
          ) : loadError ? (
            <EmptyState icon={<EmptyDocumentsIcon />} title="Couldn't load requests" description={loadError} />
          ) : filtered.length === 0 ? (
            requests.length === 0 ? (
              <EmptyState
                icon={<EmptyDocumentsIcon />}
                title="No requests yet"
                description="Training quote requests from the corporate training page will appear here as they come in."
              />
            ) : (
              <EmptyState
                icon={<EmptySearchIcon />}
                title="No matching requests"
                description="Try a different search term."
                action={
                  <button onClick={() => setSearch("")} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
                    Clear search
                  </button>
                }
              />
            )
          ) : (
            <>
              {/* Mobile: cards */}
              <div className="divide-y divide-border sm:hidden">
                {filtered.map((r) => (
                  <div key={r.id} className="flex flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-body text-sm font-medium text-ink">{r.organisationName}</p>
                        <p className="font-body text-xs text-muted">{r.contactName}</p>
                      </div>
                      <span className="flex-none rounded-full bg-navy/10 px-2 py-0.5 text-xs font-semibold text-navy">{r.referenceNumber}</span>
                    </div>
                    <p className="font-body text-xs text-muted">{r.phone || "—"} &middot; {r.siteDistrict || "—"}</p>
                    <p className="font-body text-xs text-muted">{r.createdAt ? new Date(r.createdAt.seconds * 1000).toLocaleDateString() : "—"}</p>
                    <div className="flex items-center gap-4 pt-1">
                      <Link href={`/admin/requests/detail?id=${r.id}`} className="font-body text-xs font-semibold text-navy hover:underline">View</Link>
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={deleting === r.id}
                        className="font-body text-xs font-semibold text-red-500 hover:underline disabled:opacity-50"
                      >
                        {deleting === r.id ? "..." : "Delete"}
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
                      <th className="px-5 py-3 font-semibold text-muted">Organisation</th>
                      <th className="px-5 py-3 font-semibold text-muted">Contact</th>
                      <th className="px-5 py-3 font-semibold text-muted">Reference</th>
                      <th className="px-5 py-3 font-semibold text-muted">District</th>
                      <th className="px-5 py-3 font-semibold text-muted">Date</th>
                      <th className="px-5 py-3 font-semibold text-muted"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.id} className="border-b border-border last:border-0 hover:bg-surface/60">
                        <td className="px-5 py-3">
                          <p className="font-medium text-ink">{r.organisationName}</p>
                          <p className="text-xs text-muted">{r.organisationType || "—"}</p>
                        </td>
                        <td className="px-5 py-3">
                          <p className="text-ink">{r.contactName}</p>
                          <p className="text-xs text-muted">{r.phone || "—"}</p>
                        </td>
                        <td className="px-5 py-3">
                          <span className="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-semibold text-navy">{r.referenceNumber}</span>
                        </td>
                        <td className="px-5 py-3 text-muted">{r.siteDistrict || "—"}</td>
                        <td className="px-5 py-3 text-muted">{r.createdAt ? new Date(r.createdAt.seconds * 1000).toLocaleDateString() : "—"}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Link href={`/admin/requests/detail?id=${r.id}`} className="font-body text-xs font-semibold text-navy hover:underline">View</Link>
                            <button
                              onClick={() => handleDelete(r.id)}
                              disabled={deleting === r.id}
                              className="font-body text-xs font-semibold text-red-500 hover:underline disabled:opacity-50"
                            >
                              {deleting === r.id ? "..." : "Delete"}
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
    </>
  );
}
