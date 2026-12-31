/**
 * Public URL for a piece of content.
 *
 * Without a backend, items created in /admin exist only in this browser, so the
 * server has no page for them. Those link to /preview. Once the backend serves
 * content, delete /preview and drop the fallback below.
 */
import { BLOG_POSTS } from "@/data/blog";
import { COUNTIES, TOWNS } from "@/data/locations";
import { SERVICES } from "@/data/services";

export type ContentKind = "services" | "blog" | "area";

const BUILT: Record<ContentKind, Set<string>> = {
  services: new Set(SERVICES.map((s) => s.slug)),
  blog: new Set(BLOG_POSTS.map((p) => p.slug)),
  area: new Set([...COUNTIES, ...TOWNS].map((a) => a.slug)),
};

export function publicHref(kind: ContentKind, slug: string): string {
  if (!BUILT[kind].has(slug)) return `/preview/${kind}/${slug}`;
  return kind === "area" ? `/cleaning-${slug}` : `/${kind}/${slug}`;
}
