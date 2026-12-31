/** One sitemap builder for /sitemap.xml and the admin preview. */
import type { MetadataRoute } from "next";
import { SITE } from "@/data/site";
import type { PublicContent } from "./repository";

type Frequency = "weekly" | "monthly";

const PAGE_HINTS: Record<string, [Frequency, number]> = {
  "/": ["weekly", 1],
  "/book": ["monthly", 0.95],
  "/professionals": ["weekly", 0.9],
  "/join-our-team": ["monthly", 0.8],
  "/services": ["monthly", 0.9],
  "/pricing": ["monthly", 0.9],
  "/reviews": ["monthly", 0.8],
  "/about": ["monthly", 0.8],
  "/blog": ["weekly", 0.8],
  "/contact": ["monthly", 0.8],
  "/get-quote": ["monthly", 0.9],
};

export function buildSitemap(
  content: Pick<PublicContent, "seoPages" | "services" | "counties" | "towns" | "blogPosts">
): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = content.seoPages
    .filter((p) => p.includeInSitemap && !p.noIndex)
    .map((p) => {
      const [changeFrequency, priority] = PAGE_HINTS[p.path] ?? ["monthly", 0.5];
      return { url: `${SITE.url}${p.path}`, changeFrequency, priority };
    });

  const entry = (path: string, priority: number) => ({
    url: `${SITE.url}${path}`,
    changeFrequency: "monthly" as const,
    priority,
  });

  return [
    ...pages,
    ...content.services.map((s) => entry(`/services/${s.slug}`, 0.85)),
    ...content.counties.map((c) => entry(`/cleaning-${c.slug}`, 0.9)),
    ...content.towns.map((t) => entry(`/cleaning-${t.slug}`, 0.8)),
    ...content.blogPosts
      .filter((post) => post.published)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map((post) => ({
        ...entry(`/blog/${post.slug}`, 0.7),
        lastModified: new Date(post.publishedAt),
      })),
  ];
}
