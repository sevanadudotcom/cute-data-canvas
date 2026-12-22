export const SITE_URL = "https://sewanadu.in";
export const SITE_NAME = "SewaNadu";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
export const DEFAULT_OG_IMAGE_ALT =
  "SewaNadu — Indian e-Services & Civic Interaction Guide across 36 States & UTs";

export interface SeoHeadInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  ogTitle?: string;
  ogDescription?: string;
  image?: string;
  imageAlt?: string;
  robots?: string;
}

/**
 * Truncates long descriptions cleanly at a word boundary so search snippets
 * stay within the recommended ~155–160 character window.
 */
export function clampMetaDescription(text: string, maxLength = 158): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const base = lastSpace > maxLength * 0.7 ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[,:;.\-–—\s]+$/, "")}…`;
}

/**
 * Resolves a route path into an absolute canonical URL on SewaNadu.
 */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "/" : normalized.replace(/\/+$/, "")}`;
}

/**
 * Builds consistent TanStack Router `head()` metadata with absolute canonical
 * URLs, OpenGraph tags, Twitter cards, and social share images.
 */
export function buildSeoHead({
  title,
  description,
  path,
  type = "website",
  ogTitle,
  ogDescription,
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_IMAGE_ALT,
  robots,
}: SeoHeadInput) {
  const canonical = absoluteUrl(path);
  const safeDesc = clampMetaDescription(description);
  const safeOgTitle = ogTitle || title;
  const safeOgDesc = clampMetaDescription(ogDescription || description);

  return {
    meta: [
      { title },
      { name: "description", content: safeDesc },
      ...(robots ? [{ name: "robots", content: robots }] : []),
      { property: "og:title", content: safeOgTitle },
      { property: "og:description", content: safeOgDesc },
      { property: "og:type", content: type },
      { property: "og:url", content: canonical },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_IN" },
      { property: "og:image", content: image },
      { property: "og:image:secure_url", content: image },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: imageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: safeOgTitle },
      { name: "twitter:description", content: safeOgDesc },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: imageAlt },
    ],
    links: [{ rel: "canonical", href: canonical }],
  };
}
