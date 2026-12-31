"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_CMS_DATA,
  type AboutContentModel,
  type AiVisibilityConfig,
  type CmsData,
  type ContactPagesContentModel,
  type FaqItemModel,
  type HomeContentModel,
  type MediaAssetItem,
  type SeoPageConfig,
  type SiteSettingsModel,
} from "@/data/cms-schema";
import type { ServiceItem } from "@/data/services";
import type { CountyLocation, TownLocation } from "@/data/locations";
import { COMPANION_BLOG_ARTICLES, type BlogPost } from "@/data/blog";
import type { GoogleReview } from "@/data/reviews";
import type {
  BookingRecord,
  CleanerProfile,
  EnquiryRecord,
  StaffApplication,
} from "@/data/professionals";
import { createId, type AdminSession } from "@/lib/api-stubs";
import {
  applyEdit,
  isCanvas,
  parseDraft,
  readDraftRaw,
  rebaseDraft,
  subscribeDraft,
  writeDraftRaw,
  type DraftData,
} from "@/lib/cms/draft";

const STORAGE_KEY = "pmc_cms_store_v1";
const SESSION_KEY = "pmc_admin_session_stub_v1";
const STORE_EVENT = "pmc-cms-store-updated";
const SESSION_EVENT = "pmc-admin-session-updated";

let cachedRaw: string | null = null;
let cachedData: CmsData = DEFAULT_CMS_DATA;

let cachedSessionRaw: string | null = null;
let cachedSession: AdminSession | null = null;

function subscribeStore(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(STORE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(STORE_EVENT, cb);
  };
}

function mergeSeoPages(stored: SeoPageConfig[] | undefined): SeoPageConfig[] {
  if (!stored) return DEFAULT_CMS_DATA.seoPages;
  const ids = new Set(stored.map((p) => p.id));
  return [...stored, ...DEFAULT_CMS_DATA.seoPages.filter((p) => !ids.has(p.id))];
}

function getStoreSnapshot(): CmsData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CMS_DATA;
    if (raw === cachedRaw) return cachedData;
    const parsed = JSON.parse(raw) as Partial<CmsData>;
    cachedRaw = raw;
    cachedData = {
      ...DEFAULT_CMS_DATA,
      ...parsed,
      site: { ...DEFAULT_CMS_DATA.site, ...(parsed.site ?? {}) },
      home: { ...DEFAULT_CMS_DATA.home, ...(parsed.home ?? {}) },
      about: { ...DEFAULT_CMS_DATA.about, ...(parsed.about ?? {}) },
      contactPages: {
        ...DEFAULT_CMS_DATA.contactPages,
        ...(parsed.contactPages ?? {}),
      },
      aiVisibility: {
        ...DEFAULT_CMS_DATA.aiVisibility,
        ...(parsed.aiVisibility ?? {}),
      },
      seoPages: mergeSeoPages(parsed.seoPages),
    };
    return cachedData;
  } catch {
    return DEFAULT_CMS_DATA;
  }
}

function getServerStoreSnapshot(): CmsData {
  return DEFAULT_CMS_DATA;
}

function persistCms(next: CmsData): boolean {
  const stamped: CmsData = { ...next, updatedAt: new Date().toISOString() };
  try {
    const raw = JSON.stringify(stamped);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedData = stamped;
    window.dispatchEvent(new Event(STORE_EVENT));
    return true;
  } catch (err) {
    console.warn("Could not persist CMS store to localStorage:", err);
    return false;
  }
}

function subscribeSession(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(SESSION_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SESSION_EVENT, cb);
  };
}

function getSessionSnapshot(): AdminSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    if (raw === cachedSessionRaw) return cachedSession;
    cachedSessionRaw = raw;
    cachedSession = JSON.parse(raw) as AdminSession;
    return cachedSession;
  } catch {
    return null;
  }
}

function getServerSessionSnapshot(): AdminSession | null {
  return null;
}

const noDraft = () => null;
const noSubscribe = () => () => {};

interface CmsContextValue {
  /** What this document shows: the published site, plus the draft inside the editor preview. */
  data: CmsData;
  /** The published site, without unpublished edits. */
  published: CmsData;
  draft: DraftData;
  draftRaw: string | null;
  /** Save one field to the draft. False when the browser has no room left. */
  editDraft: (path: string, value: unknown) => boolean;
  /** False, with the draft kept, when the browser has no room left. */
  publishDraft: () => boolean;
  replaceDraft: (raw: string | null) => void;
  adminSession: AdminSession | null;
  setAdminSession: (session: AdminSession | null) => void;
  updateSite: (patch: Partial<SiteSettingsModel>) => void;
  updateHome: (patch: Partial<HomeContentModel>) => void;
  updateAbout: (patch: Partial<AboutContentModel>) => void;
  updateHighlights: (highlights: CmsData["highlights"]) => void;
  updateContactPages: (patch: Partial<ContactPagesContentModel>) => void;
  upsertSeoPage: (page: SeoPageConfig) => void;
  updateAiVisibility: (patch: Partial<AiVisibilityConfig>) => void;
  upsertService: (service: ServiceItem) => void;
  deleteService: (slug: string) => void;
  upsertCounty: (county: CountyLocation) => void;
  upsertTown: (town: TownLocation) => void;
  deleteTown: (slug: string) => void;
  upsertBlogPost: (post: BlogPost) => void;
  deleteBlogPost: (slug: string) => void;
  migrateGrandRankerPosts: (slugs?: string[]) => number;
  upsertReview: (review: GoogleReview) => void;
  deleteReview: (reviewId: string) => void;
  upsertFaq: (faq: FaqItemModel) => void;
  deleteFaq: (id: string) => void;
  upsertCleaner: (cleaner: CleanerProfile) => void;
  deleteCleaner: (id: string) => void;
  addBooking: (booking: BookingRecord) => void;
  updateBooking: (
    id: string,
    patch: Partial<
      Pick<
        BookingRecord,
        "status" | "assignedCleanerId" | "adminNote" | "preferredDate" | "timeSlot"
      >
    >
  ) => void;
  deleteBooking: (id: string) => void;
  addEnquiry: (enquiry: EnquiryRecord) => void;
  updateEnquiry: (
    id: string,
    patch: Partial<Pick<EnquiryRecord, "status" | "adminNote">>
  ) => void;
  deleteEnquiry: (id: string) => void;
  addStaffApplication: (application: StaffApplication) => void;
  approveStaffApplication: (id: string, reviewNote?: string) => void;
  rejectStaffApplication: (id: string, reviewNote?: string) => void;
  deleteStaffApplication: (id: string) => void;
  addMediaItem: (item: MediaAssetItem) => void;
  deleteMediaItem: (id: string) => void;
  importDataJson: (rawJson: string) => { ok: boolean; error?: string };
  resetAllData: () => void;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const published = useSyncExternalStore(
    subscribeStore,
    getStoreSnapshot,
    getServerStoreSnapshot
  );
  const draftRaw = useSyncExternalStore(subscribeDraft, readDraftRaw, noDraft);
  const inCanvas = useSyncExternalStore(noSubscribe, isCanvas, () => false);
  const draft = useMemo(() => parseDraft(draftRaw), [draftRaw]);
  const data = useMemo(
    () => (inCanvas ? { ...published, ...draft } : published),
    [inCanvas, published, draft]
  );
  const adminSession = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getServerSessionSnapshot
  );

  const setAdminSession = useCallback((session: AdminSession | null) => {
    try {
      if (session) {
        const raw = JSON.stringify(session);
        window.localStorage.setItem(SESSION_KEY, raw);
        cachedSessionRaw = raw;
        cachedSession = session;
      } else {
        window.localStorage.removeItem(SESSION_KEY);
        cachedSessionRaw = null;
        cachedSession = null;
      }
      window.dispatchEvent(new Event(SESSION_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const update = useCallback((fn: (current: CmsData) => CmsData) => {
    const current = getStoreSnapshot();
    const next = fn(current);
    if (!persistCms(next)) return;
    const raw = readDraftRaw();
    if (raw) writeDraftRaw(JSON.stringify(rebaseDraft(parseDraft(raw), current, next)));
  }, []);

  const value = useMemo<CmsContextValue>(
    () => ({
      data,
      published,
      draft,
      draftRaw,
      editDraft: (path, value) =>
        writeDraftRaw(
          JSON.stringify(applyEdit(getStoreSnapshot(), parseDraft(readDraftRaw()), path, value))
        ),
      publishDraft: () => {
        const raw = readDraftRaw();
        // Freed first, so the two copies of an uploaded photo never need room at once.
        writeDraftRaw(null);
        if (persistCms({ ...getStoreSnapshot(), ...parseDraft(raw) })) return true;
        writeDraftRaw(raw);
        return false;
      },
      replaceDraft: writeDraftRaw,
      adminSession,
      setAdminSession,
      updateSite: (patch) =>
        update((c) => ({ ...c, site: { ...c.site, ...patch } })),
      updateHome: (patch) =>
        update((c) => ({ ...c, home: { ...c.home, ...patch } })),
      updateAbout: (patch) =>
        update((c) => ({ ...c, about: { ...c.about, ...patch } })),
      updateHighlights: (highlights) => update((c) => ({ ...c, highlights })),
      updateContactPages: (patch) =>
        update((c) => ({ ...c, contactPages: { ...c.contactPages, ...patch } })),
      upsertSeoPage: (page) =>
        update((c) => {
          const exists = c.seoPages.some((p) => p.id === page.id);
          return {
            ...c,
            seoPages: exists
              ? c.seoPages.map((p) => (p.id === page.id ? page : p))
              : [...c.seoPages, page],
          };
        }),
      updateAiVisibility: (patch) =>
        update((c) => ({ ...c, aiVisibility: { ...c.aiVisibility, ...patch } })),
      upsertService: (service) =>
        update((c) => {
          const exists = c.services.some((s) => s.slug === service.slug);
          return {
            ...c,
            services: exists
              ? c.services.map((s) => (s.slug === service.slug ? service : s))
              : [...c.services, service],
          };
        }),
      deleteService: (slug) =>
        update((c) => ({
          ...c,
          services: c.services.filter((s) => s.slug !== slug),
        })),
      upsertCounty: (county) =>
        update((c) => ({
          ...c,
          counties: c.counties.map((x) => (x.slug === county.slug ? county : x)),
        })),
      upsertTown: (town) =>
        update((c) => {
          const exists = c.towns.some((t) => t.slug === town.slug);
          return {
            ...c,
            towns: exists
              ? c.towns.map((t) => (t.slug === town.slug ? town : t))
              : [...c.towns, town],
          };
        }),
      deleteTown: (slug) =>
        update((c) => ({
          ...c,
          towns: c.towns.filter((t) => t.slug !== slug),
        })),
      upsertBlogPost: (post) =>
        update((c) => {
          const exists = c.blogPosts.some((p) => p.id === post.id);
          return {
            ...c,
            blogPosts: exists
              ? c.blogPosts.map((p) => (p.id === post.id ? post : p))
              : [post, ...c.blogPosts],
          };
        }),
      deleteBlogPost: (slug) =>
        update((c) => ({
          ...c,
          blogPosts: c.blogPosts.filter((p) => p.slug !== slug),
        })),
      migrateGrandRankerPosts: (slugs) => {
        const current = getStoreSnapshot();
        const existingSlugs = new Set(current.blogPosts.map((p) => p.slug));
        const candidates = COMPANION_BLOG_ARTICLES.filter((item) => {
          if (slugs && !slugs.includes(item.slug)) return false;
          return !existingSlugs.has(item.slug);
        });
        if (candidates.length === 0) return 0;

        const imported: BlogPost[] = candidates.map((item) => ({
          id: createId("gr"),
          slug: item.slug,
          title: item.title,
          excerpt: `Migrated draft stub from ${item.url}. Paste the verified full article body from GrandRanker before publishing.`,
          author: current.site.shortName,
          publishedAt: item.lastmod
            ? `${item.lastmod}T09:00:00Z`
            : new Date().toISOString(),
          category: "GrandRanker Migration",
          tags: ["migrated-draft", "grandranker"],
          featuredImage: "/images/blog-weekly.jpg",
          seoTitle: `${item.title} | ${current.site.shortName}`,
          seoDescription: `Draft stub migrated from blog.propertiesmaidclean.co.uk/${item.slug}. Review and add full article body before publishing.`,
          published: false,
          isDraftNotice: true,
          sourceUrl: item.url,
          migratedFrom: "grandranker",
          content: `## Migration Draft — Review Before Publishing\n\nOriginal live article URL: [${item.url}](${item.url})\n\nCopy and paste the full verified article text from the companion GrandRanker blog here, select a featured image, verify SEO title/description, then toggle **Published** to go live on the main website.`,
        }));

        persistCms({ ...current, blogPosts: [...current.blogPosts, ...imported] });
        return imported.length;
      },
      upsertReview: (review) =>
        update((c) => {
          const exists = c.reviews.some((r) => r.reviewId === review.reviewId);
          return {
            ...c,
            reviews: exists
              ? c.reviews.map((r) => (r.reviewId === review.reviewId ? review : r))
              : [review, ...c.reviews],
          };
        }),
      deleteReview: (reviewId) =>
        update((c) => ({
          ...c,
          reviews: c.reviews.filter((r) => r.reviewId !== reviewId),
        })),
      upsertFaq: (faq) =>
        update((c) => {
          const exists = c.faqs.some((f) => f.id === faq.id);
          return {
            ...c,
            faqs: exists
              ? c.faqs.map((f) => (f.id === faq.id ? faq : f))
              : [...c.faqs, faq],
          };
        }),
      deleteFaq: (id) =>
        update((c) => ({ ...c, faqs: c.faqs.filter((f) => f.id !== id) })),
      upsertCleaner: (cleaner) =>
        update((c) => {
          const exists = c.cleaners.some((x) => x.id === cleaner.id);
          return {
            ...c,
            cleaners: exists
              ? c.cleaners.map((x) => (x.id === cleaner.id ? cleaner : x))
              : [cleaner, ...c.cleaners],
          };
        }),
      deleteCleaner: (id) =>
        update((c) => ({
          ...c,
          cleaners: c.cleaners.filter((x) => x.id !== id),
        })),
      addBooking: (booking) =>
        update((c) => ({ ...c, bookings: [booking, ...c.bookings] })),
      updateBooking: (id, patch) =>
        update((c) => ({
          ...c,
          bookings: c.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        })),
      deleteBooking: (id) =>
        update((c) => ({
          ...c,
          bookings: c.bookings.filter((b) => b.id !== id),
        })),
      addEnquiry: (enquiry) =>
        update((c) => ({ ...c, enquiries: [enquiry, ...c.enquiries] })),
      updateEnquiry: (id, patch) =>
        update((c) => ({
          ...c,
          enquiries: c.enquiries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),
      deleteEnquiry: (id) =>
        update((c) => ({
          ...c,
          enquiries: c.enquiries.filter((e) => e.id !== id),
        })),
      addStaffApplication: (application) =>
        update((c) => ({
          ...c,
          staffApplications: [application, ...c.staffApplications],
        })),
      approveStaffApplication: (id, reviewNote) =>
        update((c) => {
          const app = c.staffApplications.find((a) => a.id === id);
          if (!app) return c;
          const existingCleanerId = app.publishedCleanerId ?? createId("cleaner");
          const previous = c.cleaners.find((x) => x.id === existingCleanerId);
          const newProfile: CleanerProfile = {
            id: existingCleanerId,
            name: app.fullName,
            roleTitle: "Approved Team Member",
            photoUrl: app.photoDataUrl,
            bio:
              app.bio.trim() ||
              `Approved applicant covering ${app.areas.join(", ")}.`,
            areas: app.areas,
            services: app.services,
            availability: `${app.availabilityDays.join(", ")} · ${app.availabilityTimes.join(", ")}`,
            experienceLabel: app.yearsExperience || "Experienced",
            rating: null,
            reviewCount: null,
            // Public badges state that a check was made. What the applicant declared is not
            // a check, so they start off until the owner ticks them on the profile.
            dbsChecked: previous?.dbsChecked ?? false,
            insured: previous?.insured ?? false,
            vetted: previous?.vetted ?? false,
            rightToWorkVerified: previous?.rightToWorkVerified ?? false,
            status: "active",
            isPlaceholder: false,
            sourceApplicationId: app.id,
          };
          const cleanerExists = c.cleaners.some((x) => x.id === existingCleanerId);
          return {
            ...c,
            staffApplications: c.staffApplications.map((a) =>
              a.id === id
                ? {
                    ...a,
                    status: "approved",
                    reviewNote: reviewNote ?? a.reviewNote,
                    publishedCleanerId: existingCleanerId,
                  }
                : a
            ),
            cleaners: cleanerExists
              ? c.cleaners.map((x) => (x.id === existingCleanerId ? newProfile : x))
              : [newProfile, ...c.cleaners],
          };
        }),
      rejectStaffApplication: (id, reviewNote) =>
        update((c) => ({
          ...c,
          staffApplications: c.staffApplications.map((a) =>
            a.id === id
              ? { ...a, status: "rejected", reviewNote: reviewNote ?? a.reviewNote }
              : a
          ),
        })),
      deleteStaffApplication: (id) =>
        update((c) => ({
          ...c,
          staffApplications: c.staffApplications.filter((a) => a.id !== id),
        })),
      addMediaItem: (item) =>
        update((c) => ({ ...c, mediaLibrary: [item, ...c.mediaLibrary] })),
      deleteMediaItem: (id) =>
        update((c) => ({
          ...c,
          mediaLibrary: c.mediaLibrary.filter((m) => m.id !== id),
        })),
      importDataJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson) as Partial<CmsData>;
          if (!parsed || typeof parsed !== "object" || !parsed.services) {
            return { ok: false, error: "Invalid CMS JSON export file." };
          }
          persistCms({
            ...DEFAULT_CMS_DATA,
            ...parsed,
            site: { ...DEFAULT_CMS_DATA.site, ...(parsed.site ?? {}) },
            home: { ...DEFAULT_CMS_DATA.home, ...(parsed.home ?? {}) },
            about: { ...DEFAULT_CMS_DATA.about, ...(parsed.about ?? {}) },
            contactPages: {
              ...DEFAULT_CMS_DATA.contactPages,
              ...(parsed.contactPages ?? {}),
            },
            aiVisibility: {
              ...DEFAULT_CMS_DATA.aiVisibility,
              ...(parsed.aiVisibility ?? {}),
            },
          });
          writeDraftRaw(null);
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            error: err instanceof Error ? err.message : "Could not parse JSON.",
          };
        }
      },
      resetAllData: () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
          writeDraftRaw(null);
          cachedRaw = null;
          cachedData = DEFAULT_CMS_DATA;
          window.dispatchEvent(new Event(STORE_EVENT));
        } catch {
          // Ignore
        }
      },
    }),
    [adminSession, data, draft, draftRaw, published, setAdminSession, update]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used within a CmsProvider");
  }
  return ctx;
}
