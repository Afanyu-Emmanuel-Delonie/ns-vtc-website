// A page added to Firestore after the last deploy has no static file of
// its own; Firebase Hosting (firebase.json) falls back to the "_" shell
// for that route, but the browser's address bar still shows the real
// slug. That shell was statically generated for slug "_", so the route
// param Next.js embeds for it (useParams()) is always "_", never the
// real one — read the live URL instead so the right content loads.
export function slugFromPathname(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const segments = window.location.pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1];
  return last ? decodeURIComponent(last) : fallback;
}
