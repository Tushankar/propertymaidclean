/**
 * The defaults in `src/data` plus whatever the owner has changed.
 * Used by the server (public pages) and the browser (provider and admin).
 */
import { DEFAULT_CMS_DATA, type CmsData } from "@/data/cms-schema";

export const CONTENT_KEYS = [
  "site",
  "home",
  "about",
  "contactPages",
  "copy",
  "hiddenSections",
  "seoPages",
  "aiVisibility",
  "services",
  "counties",
  "towns",
  "blogPosts",
  "reviews",
  "highlights",
  "faqs",
  "cleaners",
  "mediaLibrary",
] as const;

export type ContentKey = (typeof CONTENT_KEYS)[number];
export type Overrides = Partial<Pick<CmsData, ContentKey>>;

export const RECORD_KINDS = ["bookings", "enquiries", "staffApplications"] as const;
export type RecordKind = (typeof RECORD_KINDS)[number];
export type Records = Pick<CmsData, RecordKind>;

export function mergeContent(overrides: Overrides): CmsData {
  const d = DEFAULT_CMS_DATA;
  const seoIds = new Set(overrides.seoPages?.map((p) => p.id));
  return {
    ...d,
    ...overrides,
    // Single objects merge field by field, so fields added in code later still have a value.
    site: { ...d.site, ...overrides.site },
    home: { ...d.home, ...overrides.home },
    about: { ...d.about, ...overrides.about },
    contactPages: { ...d.contactPages, ...overrides.contactPages },
    aiVisibility: { ...d.aiVisibility, ...overrides.aiVisibility },
    seoPages: overrides.seoPages
      ? [...overrides.seoPages, ...d.seoPages.filter((p) => !seoIds.has(p.id))]
      : d.seoPages,
  };
}

/** What a visitor may see: no drafts, paused cleaners, media list or unused internals. */
export function publicOverrides(overrides: Overrides): Overrides {
  const out: Overrides = { ...overrides };
  delete out.mediaLibrary;
  if (out.blogPosts) {
    out.blogPosts = out.blogPosts.filter((p) => p.published || (p.isDraftNotice && !p.migratedFrom));
  }
  if (out.cleaners) out.cleaners = out.cleaners.filter((c) => c.status === "active");
  return out;
}
