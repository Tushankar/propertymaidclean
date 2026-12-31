"use client";

/**
 * Content for every screen.
 * Public pages: the built-in content plus the changes the server sent with the page.
 * Admin: the full data from the server; each change is saved back through a short queue.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type {
  AboutContentModel,
  AiVisibilityConfig,
  CmsData,
  ContactPagesContentModel,
  FaqItemModel,
  HomeContentModel,
  MediaAssetItem,
  SeoPageConfig,
  SiteSettingsModel,
} from "@/data/cms-schema";
import type { ServiceItem } from "@/data/services";
import type { CountyLocation, TownLocation } from "@/data/locations";
import { COMPANION_BLOG_ARTICLES, type BlogPost } from "@/data/blog";
import type { GoogleReview } from "@/data/reviews";
import type { BookingRecord, CleanerProfile, EnquiryRecord } from "@/data/professionals";
import type { AdminSnapshot } from "@/app/actions/admin";
import { backend } from "@/lib/backend";
import { DEMO } from "@/lib/demo/flag";
import { createId } from "@/lib/browser-utils";
import {
  CONTENT_KEYS,
  RECORD_KINDS,
  mergeContent,
  publicOverrides,
  type ContentKey,
  type Overrides,
} from "@/lib/content/merge";
import { createSaveQueue } from "@/lib/save-queue";
import { toast } from "@/lib/toast";
import {
  applyEdit,
  isCanvas,
  parseDraft,
  readDraftRaw,
  rebaseDraft,
  same,
  subscribeDraft,
  writeDraftRaw,
  type DraftData,
} from "@/lib/cms/draft";

/** Tells the page preview inside the website editor to fetch what was just saved. */
const SAVED_KEY = "pmc_cms_saved_at";

const noDraft = () => null;
const noSubscribe = () => () => {};

interface Admin {
  email: string;
  data: CmsData;
  versions: Record<string, number>;
}

function fromSnapshot(snapshot: AdminSnapshot): Admin {
  return {
    email: snapshot.email,
    versions: snapshot.versions,
    data: { ...mergeContent(snapshot.overrides), ...snapshot.records },
  };
}

interface CmsContextValue {
  /** What this document shows: the published site, plus the draft inside the editor preview. */
  data: CmsData;
  /** The published site, without unpublished edits. */
  published: CmsData;
  draft: DraftData;
  draftRaw: string | null;
  /** Save one field to the draft. False when the browser has no room left. */
  editDraft: (path: string, value: unknown) => boolean;
  /** False, with the draft kept, when the server did not accept it. */
  publishDraft: () => Promise<boolean>;
  replaceDraft: (raw: string | null) => void;
  adminSession: { email: string } | null;
  adminStatus: "loading" | "signedOut" | "signedIn";
  /** Returns an error message, or null once signed in. */
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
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
  updateEnquiry: (
    id: string,
    patch: Partial<Pick<EnquiryRecord, "status" | "adminNote">>
  ) => void;
  deleteEnquiry: (id: string) => void;
  approveStaffApplication: (id: string, reviewNote?: string) => void;
  rejectStaffApplication: (id: string, reviewNote?: string) => void;
  deleteStaffApplication: (id: string) => void;
  addMediaItem: (item: MediaAssetItem) => void;
  deleteMediaItem: (id: string) => void;
  importDataJson: (rawJson: string) => { ok: boolean; error?: string };
  resetAllData: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ initial, children }: { initial: Overrides; children: ReactNode }) {
  const pathname = usePathname();
  const draftRaw = useSyncExternalStore(subscribeDraft, readDraftRaw, noDraft);
  const inCanvas = useSyncExternalStore(noSubscribe, isCanvas, () => false);
  // The preview keeps its edits in the browser, so every page reads them from there.
  const needsAdmin = DEMO || pathname.startsWith("/admin") || inCanvas;

  const [admin, setAdmin] = useState<Admin | null>(null);
  const [checked, setChecked] = useState(false);
  // The ref is current immediately, so several changes in one click build on each other.
  const store = useRef<Admin | null>(null);
  const [queue] = useState(createSaveQueue);

  const apply = useCallback((next: Admin | null) => {
    store.current = next;
    setAdmin(next);
  }, []);

  const reload = useCallback(async () => {
    try {
      const snapshot = await backend.loadAdmin();
      apply(snapshot ? fromSnapshot(snapshot) : null);
    } catch {
      toast.error("Could not reach the server.");
    }
    setChecked(true);
  }, [apply]);

  useEffect(() => {
    if (!needsAdmin) return;
    // Fetch on arrival, when the tab is returned to and every minute, so new enquiries appear.
    const refresh = () => {
      if (queue.idle()) void reload();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === SAVED_KEY) refresh();
    };
    const warn = (event: BeforeUnloadEvent) => {
      if (!queue.idle()) event.preventDefault();
    };
    const first = window.setTimeout(refresh, 0);
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", onStorage);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("beforeunload", warn);
    };
  }, [needsAdmin, queue, reload]);

  const publicData = useMemo(() => mergeContent(initial), [initial]);
  const published = useMemo(() => {
    if (!needsAdmin || !admin) return publicData;
    // Outside the admin, the preview still hides drafts and paused cleaners.
    if (DEMO && !inCanvas && !pathname.startsWith("/admin")) return publicOverrides(admin.data) as CmsData;
    return admin.data;
  }, [admin, inCanvas, needsAdmin, pathname, publicData]);
  const draft = useMemo(() => parseDraft(draftRaw), [draftRaw]);
  const data = useMemo(
    () => (inCanvas ? { ...published, ...draft } : published),
    [inCanvas, published, draft]
  );

  const failed = useCallback(
    async (message: string) => {
      toast.error(message);
      await reload();
    },
    [reload]
  );

  const saveContent = useCallback(
    (key: ContentKey) =>
      queue.push(`content:${key}`, async () => {
        const current = store.current;
        if (!current) return false;
        const value = current.data[key];
        const result = await backend.saveContent(key, value, current.versions[key] ?? 0).catch(() => null);
        if (!result?.ok) {
          await failed(result?.error ?? "Your change was not saved. Check the connection and sign in again.");
          return false;
        }
        const latest = store.current;
        if (latest) {
          // Uploaded photos come back as short URLs. Keep newer typing if there is any.
          const stored = latest.data[key] === value ? { [key]: result.value } : {};
          apply({
            ...latest,
            versions: { ...latest.versions, [key]: result.version },
            data: { ...latest.data, ...stored },
          });
        }
        window.localStorage.setItem(SAVED_KEY, String(Date.now()));
        return true;
      }),
    [apply, failed, queue]
  );

  /** Queue whatever differs between two versions of the data. */
  const persist = useCallback(
    (before: CmsData, after: CmsData) => {
      for (const key of CONTENT_KEYS) {
        if (before[key] !== after[key]) saveContent(key);
      }
      for (const kind of RECORD_KINDS) {
        if (before[kind] === after[kind]) continue;
        const old = new Map<string, unknown>(before[kind].map((r) => [r.id, r]));
        for (const record of after[kind]) {
          if (old.get(record.id) !== record) {
            queue.push(`${kind}:${record.id}`, async () => {
              const result = await backend.saveRecord(kind, record).catch(() => null);
              if (result && !result.error) return true;
              await failed(result?.error ?? "Your change was not saved. Check the connection and sign in again.");
              return false;
            });
          }
          old.delete(record.id);
        }
        for (const id of old.keys()) {
          queue.push(`${kind}:${id}`, async () => {
            try {
              await backend.deleteRecord(kind, id);
              return true;
            } catch {
              await failed("That record was not deleted. Check the connection and sign in again.");
              return false;
            }
          });
        }
      }
    },
    [failed, queue, saveContent]
  );

  const commit = useCallback(
    (fn: (current: CmsData) => CmsData) => {
      const current = store.current;
      if (!current) return;
      const next = fn(current.data);
      apply({ ...current, data: next });
      persist(current.data, next);
    },
    [apply, persist]
  );

  const update = useCallback(
    (fn: (current: CmsData) => CmsData) => {
      const before = store.current?.data;
      if (!before) return;
      commit(fn);
      const raw = readDraftRaw();
      if (raw) writeDraftRaw(JSON.stringify(rebaseDraft(parseDraft(raw), before, store.current!.data)));
    },
    [commit]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      try {
        const { error } = await backend.signIn(email, password);
        if (error) return error;
        await reload();
        return null;
      } catch {
        return "Could not reach the server. Please try again.";
      }
    },
    [reload]
  );

  const signOut = useCallback(async () => {
    await queue.flush();
    await backend.signOut();
    writeDraftRaw(null);
    apply(null);
  }, [apply, queue]);

  const adminStatus = admin ? "signedIn" : checked ? "signedOut" : "loading";
  const adminEmail = admin?.email;

  const value = useMemo<CmsContextValue>(
    () => ({
      data,
      published,
      draft,
      draftRaw,
      editDraft: (path, value) =>
        writeDraftRaw(JSON.stringify(applyEdit(published, parseDraft(readDraftRaw()), path, value))),
      publishDraft: async () => {
        const current = store.current;
        if (!current) return false;
        const changes = parseDraft(readDraftRaw());
        commit((c) => ({ ...c, ...changes }));
        if (!(await queue.flush())) return false;
        // Keep anything typed while the save was on its way.
        if (same(parseDraft(readDraftRaw()), changes)) writeDraftRaw(null);
        return true;
      },
      replaceDraft: writeDraftRaw,
      adminSession: adminEmail ? { email: adminEmail } : null,
      adminStatus,
      signIn,
      signOut,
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
        const current = store.current?.data;
        if (!current) return 0;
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

        update((c) => ({ ...c, blogPosts: [...c.blogPosts, ...imported] }));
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
      // A backup restores website content only. Customer records are never overwritten.
      importDataJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson) as Partial<CmsData>;
          if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.services)) {
            return { ok: false, error: "That is not a content backup file." };
          }
          update((c) => {
            const next: Record<string, unknown> = { ...c };
            for (const key of CONTENT_KEYS) {
              if (parsed[key] !== undefined && !same(parsed[key], c[key])) next[key] = parsed[key];
            }
            return next as unknown as CmsData;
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
      resetAllData: async () => {
        await queue.flush();
        await backend.resetContent();
        writeDraftRaw(null);
        await reload();
      },
    }),
    [adminEmail, adminStatus, commit, data, draft, draftRaw, published, queue, reload, signIn, signOut, update]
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
