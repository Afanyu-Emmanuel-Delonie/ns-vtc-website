"use client";

import { useEffect, useState } from "react";
import {
  collection, getDocs, addDoc, deleteDoc,
  doc, serverTimestamp, query, orderBy, where,
} from "firebase/firestore";
import { sendSignInLinkToEmail } from "firebase/auth";
import { db, auth } from "../../../lib/firebase";
import { authErrorMessage } from "../../../lib/authErrors";
import { EmptyState, EmptyInboxIcon } from "../components/EmptyState";

type Staff = {
  id: string;
  name: string;
  email: string;
  status: "invited" | "active";
  invitedAt: { seconds: number } | null;
  invitedBy: string | null;
};

const inputClass = "min-h-9 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy";

function inviteUrl(email: string) {
  return `${window.location.origin}/accept-invite?email=${encodeURIComponent(email)}`;
}

export default function UsersPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    const snap = await getDocs(query(collection(db, "staff"), orderBy("invitedAt", "desc")));
    setStaff(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Staff)));
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setInviting(true);
    try {
      const existing = await getDocs(query(collection(db, "staff"), where("email", "==", email.trim().toLowerCase())));
      if (!existing.empty) {
        setError("Someone with that email is already on the list.");
        setInviting(false);
        return;
      }
      await sendSignInLinkToEmail(auth, email.trim(), { url: inviteUrl(email.trim()), handleCodeInApp: true });
      await addDoc(collection(db, "staff"), {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        status: "invited",
        invitedAt: serverTimestamp(),
        invitedBy: auth.currentUser?.email ?? null,
      });
      setNotice(`Invite sent to ${email.trim()}.`);
      setName(""); setEmail(""); setShowInvite(false);
      load();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setInviting(false);
    }
  }

  async function handleResend(s: Staff) {
    setBusyId(s.id);
    setError(null);
    setNotice(null);
    try {
      await sendSignInLinkToEmail(auth, s.email, { url: inviteUrl(s.email), handleCodeInApp: true });
      setNotice(`Invite resent to ${s.email}.`);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(s: Staff) {
    if (!confirm(`Remove ${s.name || s.email} from the staff list? This only hides them here — if they already have a sign-in, remove their account from the Firebase Console too.`)) return;
    setBusyId(s.id);
    await deleteDoc(doc(db, "staff", s.id));
    setBusyId(null);
    load();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink">Users</h1>
          <p className="mt-1 font-body text-sm text-muted">Everyone who can sign in to this admin panel, and pending invites.</p>
        </div>
        <button onClick={() => { setShowInvite((v) => !v); setError(null); setNotice(null); }} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
          + Invite Someone
        </button>
      </div>

      {notice && <p className="rounded-control border border-emerald-600/20 bg-emerald-600/10 px-4 py-2.5 font-body text-sm text-emerald-700">{notice}</p>}

      {showInvite && (
        <form onSubmit={handleInvite} className="flex flex-col gap-4 rounded-card border border-border bg-white p-6">
          <p className="font-body text-sm text-muted">
            We&apos;ll email them a sign-in link. Opening it on their own device signs them in and gives them access to this admin panel.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Name *</label>
              <input required className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Claudine Uwase" />
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-semibold text-muted">Email *</label>
              <input required type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
            </div>
          </div>
          {error && <p className="font-body text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <button type="submit" disabled={inviting} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
              {inviting ? "Sending..." : "Send Invite"}
            </button>
            <button type="button" onClick={() => setShowInvite(false)} className="rounded-control border border-border px-4 py-2 font-body text-sm font-semibold text-ink hover:bg-surface">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-card border border-border bg-white">
        {loading ? (
          <p className="px-6 py-8 font-body text-sm text-muted">Loading...</p>
        ) : staff.length === 0 ? (
          <EmptyState
            icon={<EmptyInboxIcon />}
            title="No staff accounts yet"
            description="Invite a teammate to give them access to this admin panel."
            action={
              <button onClick={() => setShowInvite(true)} className="rounded-control bg-navy px-4 py-2 font-body text-sm font-semibold text-white transition-opacity hover:opacity-80">
                + Invite Someone
              </button>
            }
          />
        ) : (
          <>
            {/* Mobile: cards */}
            <div className="divide-y divide-border sm:hidden">
              {staff.map((s) => (
                <div key={s.id} className="flex flex-col gap-2 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-body text-sm font-medium text-ink">{s.name || "—"}</p>
                      <p className="font-body text-xs text-muted">{s.email}</p>
                    </div>
                    <span className={`flex-none rounded-full px-2 py-0.5 text-xs font-semibold ${s.status === "active" ? "bg-emerald-600/10 text-emerald-700" : "bg-orange/10 text-orange"}`}>
                      {s.status === "active" ? "Active" : "Invited"}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 pt-1">
                    {s.status === "invited" && (
                      <button onClick={() => handleResend(s)} disabled={busyId === s.id} className="font-body text-xs font-semibold text-navy hover:underline disabled:opacity-50">
                        {busyId === s.id ? "..." : "Resend Invite"}
                      </button>
                    )}
                    <button onClick={() => handleRemove(s)} disabled={busyId === s.id} className="font-body text-xs font-semibold text-red-500 hover:underline disabled:opacity-50">
                      Remove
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
                    <th className="px-5 py-3 font-semibold text-muted">Name</th>
                    <th className="px-5 py-3 font-semibold text-muted">Email</th>
                    <th className="px-5 py-3 font-semibold text-muted">Status</th>
                    <th className="px-5 py-3 font-semibold text-muted">Invited</th>
                    <th className="px-5 py-3 font-semibold text-muted"></th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((s) => (
                    <tr key={s.id} className="border-b border-border last:border-0 hover:bg-surface/60">
                      <td className="px-5 py-3 font-medium text-ink">{s.name || "—"}</td>
                      <td className="px-5 py-3 text-muted">{s.email}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.status === "active" ? "bg-emerald-600/10 text-emerald-700" : "bg-orange/10 text-orange"}`}>
                          {s.status === "active" ? "Active" : "Invited"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-muted">{s.invitedAt ? new Date(s.invitedAt.seconds * 1000).toLocaleDateString() : "—"}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {s.status === "invited" && (
                            <button onClick={() => handleResend(s)} disabled={busyId === s.id} className="font-body text-xs font-semibold text-navy hover:underline disabled:opacity-50">
                              {busyId === s.id ? "..." : "Resend"}
                            </button>
                          )}
                          <button onClick={() => handleRemove(s)} disabled={busyId === s.id} className="font-body text-xs font-semibold text-red-500 hover:underline disabled:opacity-50">
                            Remove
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
