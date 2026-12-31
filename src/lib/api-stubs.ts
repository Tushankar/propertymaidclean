/**
 * FRONTEND-ONLY API & AUTH INTEGRATION STUBS
 * --------------------------------------------------------------------------
 * This project runs strictly in the browser (no fake backend server).
 * Demo/preview edits persist to `localStorage` via `CmsProvider` so the owner
 * can test every admin workflow immediately.
 *
 * Replace the functions below with real server/API calls before production:
 *   1. Auth:         NextAuth / Auth.js, Clerk, or Supabase Auth (HttpOnly cookies + RBAC)
 *   2. Database:     Supabase Postgres / Neon + Drizzle or Prisma (bookings, staff, CMS tables)
 *   3. Media Upload: Cloudflare R2 / AWS S3 / Cloudinary / Uploadthing (signed PUT URLs)
 *   4. Email / SMS:  Resend / Postmark / Twilio for confirmation & admin alerts
 *   5. Payments:     Stripe Checkout / Jobber (never store card numbers in frontend state!)
 */

import type { CmsData } from "@/data/cms-schema";
import type {
  BookingRecord,
  EnquiryRecord,
  StaffApplication,
} from "@/data/professionals";

export interface AdminSession {
  email: string;
  role: "owner-demo";
  signedInAt: string;
  mode: "frontend-stub-auth";
}

export interface ApiStubResponse<T = undefined> {
  ok: true;
  mode: "frontend-stub";
  data?: T;
  integrationHint: string;
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

/**
 * STUB AUTH: Admin Login
 * NEVER rely on client-side auth in production!
 * Replace with a real server-verified login route (e.g. Auth.js / Supabase Auth).
 */
export async function signInAdminStub(email: string, _password: string): Promise<AdminSession> {
  void _password;
  if (process.env.NODE_ENV === "development") {
    console.info("[STUB auth.signInAdmin] Demo session created for:", email);
  }
  return {
    email: email.trim() || "owner@propertiesmaidclean.co.uk",
    role: "owner-demo",
    signedInAt: new Date().toISOString(),
    mode: "frontend-stub-auth",
  };
}

export async function signOutAdminStub(): Promise<ApiStubResponse> {
  return {
    ok: true,
    mode: "frontend-stub",
    integrationHint: "Replace with server session sign-out / cookie invalidation.",
  };
}

export async function submitBookingStub(
  booking: BookingRecord
): Promise<ApiStubResponse<BookingRecord>> {
  if (process.env.NODE_ENV === "development") {
    console.info("[STUB POST /api/bookings]", booking);
  }
  return {
    ok: true,
    mode: "frontend-stub",
    data: booking,
    integrationHint:
      "Connect to POST /api/bookings -> Postgres + Resend email + WhatsApp/Jobber webhook.",
  };
}

export async function submitEnquiryStub(
  enquiry: EnquiryRecord
): Promise<ApiStubResponse<EnquiryRecord>> {
  if (process.env.NODE_ENV === "development") {
    console.info("[STUB POST /api/enquiries]", enquiry);
  }
  return {
    ok: true,
    mode: "frontend-stub",
    data: enquiry,
    integrationHint:
      "Connect to POST /api/contact -> Resend / SendGrid + CRM database table.",
  };
}

export async function submitStaffApplicationStub(
  application: StaffApplication
): Promise<ApiStubResponse<StaffApplication>> {
  if (process.env.NODE_ENV === "development") {
    console.info("[STUB POST /api/staff-applications]", application.id);
  }
  return {
    ok: true,
    mode: "frontend-stub",
    data: application,
    integrationHint:
      "Connect to POST /api/staff-applications -> private storage for ID/photo + DB queue.",
  };
}

export async function saveCmsSnapshotStub(snapshot: CmsData): Promise<ApiStubResponse> {
  if (process.env.NODE_ENV === "development") {
    console.info("[STUB PUT /api/cms] Snapshot updated:", snapshot.updatedAt);
  }
  return {
    ok: true,
    mode: "frontend-stub",
    integrationHint:
      "Connect to authenticated PUT /api/cms + Next.js revalidatePath() for live SSR updates.",
  };
}

/**
 * Compresses an uploaded image client-side into a small JPEG data URL
 * strictly for frontend-only localStorage preview (so photos don't exceed quota).
 * Replace with a signed S3 / Cloudflare R2 / Cloudinary upload in production!
 */
export function readImagePreviewCompressed(
  file: File,
  maxWidth = 640,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please upload a valid image file (JPG, PNG, or WebP)."));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("Image is larger than 8 MB. Please pick a smaller file."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode image."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function downloadCmsJson(data: CmsData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `properties-maid-clean-cms-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadTextFile(filename: string, content: string, mime = "text/plain"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export interface AnalyticsIntegrationStub {
  connected: false;
  visitors30d: null;
  pageviews30d: null;
  organicSharePct: null;
  providerHint: string;
}

/**
 * STUB ANALYTICS: Replace with server-side GA4 Data API, Plausible API,
 * or Vercel Web Analytics API route (GET /api/admin/analytics).
 * NEVER invent visitor numbers in the UI.
 */
export async function fetchAnalyticsOverviewStub(): Promise<AnalyticsIntegrationStub> {
  return {
    connected: false,
    visitors30d: null,
    pageviews30d: null,
    organicSharePct: null,
    providerHint:
      "Connect GA4 Data API (measurement ID G-302TNP008C found on companion blog), Plausible, or Vercel Analytics.",
  };
}
