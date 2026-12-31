/** Server-side page metadata, built from the content repository. */
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { getPublicContent } from "./repository";

export async function pageMetadata(path: string): Promise<Metadata> {
  const { seoPages } = await getPublicContent();
  const page = seoPages.find((p) => p.path === path);
  if (!page) return {};
  return {
    ...buildPageMetadata({
      title: page.title,
      description: page.description,
      path: page.path,
      image: page.ogImage,
      noIndex: page.noIndex,
      absoluteTitle: true,
    }),
    keywords: page.keywords || undefined,
  };
}

export async function getCounty(slug: string) {
  const { counties } = await getPublicContent();
  return counties.find((c) => c.slug === slug);
}

export async function getTown(slug: string) {
  const { towns } = await getPublicContent();
  return towns.find((t) => t.slug === slug);
}

export async function areaMetadata(type: "county" | "town", slug: string): Promise<Metadata> {
  const area = type === "county" ? await getCounty(slug) : await getTown(slug);
  if (!area) return {};
  return buildPageMetadata({
    title: area.metaTitle,
    description: area.metaDescription,
    path: `/cleaning-${area.slug}`,
    absoluteTitle: true,
  });
}
