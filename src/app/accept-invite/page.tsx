"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  isSignInWithEmailLink, signInWithEmailLink, updatePassword,
} from "firebase/auth";
import {
  collection, query, where, getDocs, updateDoc, serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../../lib/firebase";
import { authErrorMessage } from "../../lib/authErrors";

const inputClass =
  "min-h-11 w-full rounded-control border border-border bg-white px-3 font-body text-sm text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2";

function AcceptInvite() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<"checking" | "confirm-email" | "set-password" | "invalid">("checking");
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignInWithEmailLink(auth, window.location.href)) {
      setStep("invalid");
      return;
    }
    const stored = window.localStorage.getItem("emailForSignIn");
    if (stored) {
      completeSignIn(stored);
    } else {
      setStep("confirm-email");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function completeSignIn(emailToUse: string) {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailLink(auth, emailToUse, window.location.href);
      window.localStorage.removeItem("emailForSignIn");
      setEmail(emailToUse);
      setStep("set-password");
    } catch (err) {
      setError(authErrorMessage(err));
      setStep("invalid");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmEmail(e: React.FormEvent) {
    e.preventDefault();
    completeSignIn(email.trim());
  }

  async function handleSetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords don't match."); return; }
    setLoading(true);
    try {
      if (auth.currentUser) await updatePassword(auth.currentUser, password);
      const matches = await getDocs(query(collection(db, "staff"), where("email", "==", email.trim().toLowerCase())));
      await Promise.all(matches.docs.map((d) => updateDoc(d.ref, { status: "active", activatedAt: serverTimestamp() })));
      router.push("/admin");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-[clamp(16px,5vw,64px)] py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-navy transition-opacity hover:opacity-70">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
          Back to Home
        </Link>

        <div className="rounded-3xl border border-border bg-white p-8 shadow-sm sm:p-10">
          <div className="mb-8 border-b border-border pb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-orange">NS-VTC</span>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-ink">Accept Invite</h1>
            <p className="mt-1 text-sm text-muted">Join the NS-VTC admin panel.</p>
          </div>

          {step === "checking" && <p className="font-body text-sm text-muted">Checking your invite link...</p>}

          {step === "invalid" && (
            <div className="flex flex-col gap-4">
              <p className="font-body text-sm text-red-600">{error ?? "This invite link is invalid or has expired."}</p>
              <p className="font-body text-sm text-muted">Ask an admin to send you a new invite from the Users page.</p>
            </div>
          )}

          {step === "confirm-email" && (
            <form onSubmit={handleConfirmEmail} className="flex flex-col gap-4">
              <p className="font-body text-sm text-muted">Confirm the email address this invite was sent to.</p>
              <div>
                <label className="mb-1.5 block font-body text-sm font-medium text-ink">Email</label>
                <input required type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              {error && <p className="font-body text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={loading} className="rounded-control bg-navy px-4 py-2.5 font-body text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
                {loading ? "Checking..." : "Continue"}
              </button>
            </form>
          )}

          {step === "set-password" && (
            <form onSubmit={handleSetPassword} className="flex flex-col gap-4">
              <p className="font-body text-sm text-muted">You&rsquo;re signed in as <span className="font-semibold text-ink">{email}</span>. Set a password so you can sign in normally next time.</p>
              <div>
                <label className="mb-1.5 block font-body text-sm font-medium text-ink">Password</label>
                <input required type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div>
                <label className="mb-1.5 block font-body text-sm font-medium text-ink">Confirm Password</label>
                <input required type="password" className={inputClass} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              </div>
              {error && <p className="font-body text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={loading} className="rounded-control bg-navy px-4 py-2.5 font-body text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
                {loading ? "Saving..." : "Set Password & Continue"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><p className="font-body text-sm text-muted">Loading...</p></div>}>
      <AcceptInvite />
    </Suspense>
  );
}
