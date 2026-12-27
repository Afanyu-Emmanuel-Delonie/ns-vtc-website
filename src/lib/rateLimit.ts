import { collection, doc, increment, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "./firebase";

export class RateLimitError extends Error {}

const RATE_LIMIT_MESSAGE =
  "You've already sent the maximum number of requests from this email or phone number. Please contact us directly if you need further help.";

function normalizeKey(email?: string | null, phone?: string | null): string | null {
  const e = email?.trim().toLowerCase();
  if (e) return e;
  const p = phone?.trim();
  return p || null;
}

// Writes a new document to `collectionPath` together with an atomic,
// rules-enforced increment of a per-email (or per-phone, if no email was
// collected) submission counter, so a visitor can send at most 2 requests
// to a given public form — enforced in firestore.rules, not only here,
// since this is a static site with no server of its own to rate-limit
// requests itself. Throws RateLimitError (not a generic Firebase error)
// once the cap is reached, so callers can show a specific message.
export async function submitWithRateLimit(
  formKey: string,
  data: Record<string, unknown>,
  identity: { email?: string | null; phone?: string | null },
): Promise<string> {
  const key = normalizeKey(identity.email, identity.phone);
  if (!key) throw new Error("An email or phone number is required.");

  const submissionRef = doc(collection(db, formKey));
  const rateLimitRef = doc(db, "rateLimits", `${formKey}__${key}`);

  const batch = writeBatch(db);
  batch.set(submissionRef, { ...data, createdAt: serverTimestamp() });
  batch.set(rateLimitRef, { count: increment(1), updatedAt: serverTimestamp() }, { merge: true });

  try {
    await batch.commit();
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "permission-denied") throw new RateLimitError(RATE_LIMIT_MESSAGE);
    throw err;
  }

  return submissionRef.id;
}
