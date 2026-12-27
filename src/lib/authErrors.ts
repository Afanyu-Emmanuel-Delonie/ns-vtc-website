import { FirebaseError } from "firebase/app";

const messages: Record<string, string> = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/user-not-found": "We couldn't find an account with that email.",
  "auth/wrong-password": "Incorrect password. Please try again.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/user-disabled": "This account has been disabled. Contact an administrator.",
  "auth/network-request-failed": "Network error. Check your connection and try again.",
  "auth/invalid-action-code": "This invite link is invalid or has already been used.",
  "auth/expired-action-code": "This invite link has expired. Ask an admin to send a new one.",
  "auth/email-already-in-use": "An account with that email already exists.",
  "auth/weak-password": "Please choose a stronger password (at least 6 characters).",
  "auth/operation-not-allowed": "Email-link sign-in isn't turned on for this project yet. In the Firebase Console, go to Authentication → Sign-in method → Email/Password, then enable \"Email link (passwordless sign-in)\".",
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    return messages[error.code] ?? "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
}
