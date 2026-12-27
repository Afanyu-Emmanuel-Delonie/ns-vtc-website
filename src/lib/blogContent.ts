export type Section = { heading?: string; paragraphs: string[]; list?: string[] };

export type CoverImage = { url: string; alt: string; driveFileId?: string };

export type BlogPostDoc = {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  relatedHref: string;
  relatedLabel: string;
  bodyHtml?: string;
  sections?: Section[];
  status: "draft" | "published";
  coverImage?: CoverImage;
};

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

// Legacy posts only have `sections`; posts written in the rich-text editor
// have `bodyHtml` directly — render whichever is present.
export function bodyOf(p: Pick<BlogPostDoc, "bodyHtml" | "sections">): string {
  return p.bodyHtml ?? sectionsToHtml(p.sections ?? []);
}
