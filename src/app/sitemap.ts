import type { MetadataRoute } from "next";
import { getPublicContent } from "@/lib/content/repository";
import { buildSitemap } from "@/lib/content/sitemap";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(await getPublicContent());
}
