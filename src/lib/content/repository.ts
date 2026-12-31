/**
 * SERVER CONTENT REPOSITORY: the single place public pages read content from
 * for metadata, JSON-LD, static params, sitemap.xml, robots.txt and llms.txt.
 *
 * Today it returns the bundled defaults. The backend replaces the body of
 * `getPublicContent` with a cached database read (see BACKEND_PLAN.md).
 * Never add customer or staff records to `PublicContent`.
 */
import { DEFAULT_CMS_DATA, type CmsData } from "@/data/cms-schema";

export type PublicContent = Pick<
  CmsData,
  | "site"
  | "home"
  | "about"
  | "contactPages"
  | "copy"
  | "hiddenSections"
  | "seoPages"
  | "aiVisibility"
  | "services"
  | "counties"
  | "towns"
  | "blogPosts"
  | "reviews"
  | "highlights"
  | "faqs"
>;

export async function getPublicContent(): Promise<PublicContent> {
  const {
    site,
    home,
    about,
    contactPages,
    copy,
    hiddenSections,
    seoPages,
    aiVisibility,
    services,
    counties,
    towns,
    blogPosts,
    reviews,
    highlights,
    faqs,
  } = DEFAULT_CMS_DATA;
  return {
    site,
    home,
    about,
    contactPages,
    copy,
    hiddenSections,
    seoPages,
    aiVisibility,
    services,
    counties,
    towns,
    blogPosts,
    reviews,
    highlights,
    faqs,
  };
}
