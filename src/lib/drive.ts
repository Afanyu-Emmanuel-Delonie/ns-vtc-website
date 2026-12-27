// Shared with the public blog ([slug]/page.tsx) once articles read coverImage
// from Firestore — keep this the single source for turning a Drive share
// link into something that actually loads in an <img> tag.
export function toDriveEmbedUrl(url: string): string {
  const match = url.match(/\/file\/d\/([^/]+)/) || url.match(/[?&]id=([^&]+)/);
  const fileId = match?.[1];
  // drive.google.com/uc?export=view blocks <img> loads from other sites even
  // when the file is public (it works only as a direct, top-level visit) —
  // this host serves the same file but actually embeds.
  return fileId ? `https://lh3.googleusercontent.com/d/${fileId}` : url;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Uploads go through a Google Apps Script web app, not Firebase Storage:
// documents and images live in Drive, only their link and metadata sit in
// Firestore. Pass private: true for anything that shouldn't be shared with
// "anyone with the link" (CVs, job descriptions, request attachments) — the
// script leaves those with Drive's default (owner-only) sharing instead.
export async function uploadToDrive(
  file: File,
  folder: string,
  options?: { private?: boolean }
): Promise<{ id: string; url: string }> {
  const scriptUrl = process.env.NEXT_PUBLIC_DRIVE_SCRIPT_URL;
  const secret = process.env.NEXT_PUBLIC_DRIVE_SCRIPT_SECRET;
  if (!scriptUrl || !secret) throw new Error("Drive upload isn't configured.");

  const data = await fileToBase64(file);
  const res = await fetch(scriptUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      secret,
      name: file.name,
      type: file.type,
      data,
      folder,
      private: options?.private ?? false,
    }),
  });
  const result = await res.json();
  if (!result.ok) throw new Error("Upload failed.");
  return { id: result.id, url: result.url };
}
