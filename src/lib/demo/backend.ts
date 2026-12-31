/**
 * The preview's stand-in for the server actions, with the same signatures.
 * Changes are kept in this browser, so a viewer can try every screen.
 */
import type { AdminSnapshot } from "@/app/actions/admin";
import type { ApplicationInput, BookingInput, EnquiryInput, SubmitResult } from "@/app/actions/public";
import { computeBookingEstimate } from "@/data/cms-schema";
import type { BookingRecord, EnquiryRecord, StaffApplication } from "@/data/professionals";
import { mergeContent, type ContentKey, type Overrides, type RecordKind, type Records } from "@/lib/content/merge";
import { createId } from "@/lib/browser-utils";
import type { SaveResult } from "@/lib/server/content";
import { sampleApplications, sampleBookings, sampleEnquiries, sampleTraffic } from "./sample-data";

const STORE_KEY = "pmc_preview_store_v1";
const SESSION_KEY = "pmc_preview_session_v1";

interface Store {
  overrides: Overrides;
  records: Records;
}

const sampleRecords = (): Records => ({
  bookings: sampleBookings(),
  enquiries: sampleEnquiries(),
  staffApplications: sampleApplications(),
});

function read(): Store {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "null") as Store | null;
    if (saved) return saved;
  } catch {
    // Storage is blocked or damaged: start from the sample data.
  }
  return { overrides: {}, records: sampleRecords() };
}

/** False when the browser refuses to store it. */
function write(store: Store): boolean {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export async function loadAdmin(): Promise<AdminSnapshot | null> {
  const email = window.localStorage.getItem(SESSION_KEY);
  return email ? { email, versions: {}, ...read() } : null;
}

export async function signIn(email: string, _password: string): Promise<{ error: string | null }> {
  void _password;
  window.localStorage.setItem(SESSION_KEY, email);
  return { error: null };
}

export async function signOut(): Promise<void> {
  window.localStorage.removeItem(SESSION_KEY);
}

export async function changePassword(_current: string, _next: string): Promise<{ error: string | null }> {
  void _current;
  void _next;
  return { error: "Passwords cannot be changed in the preview." };
}

export async function saveContent(key: ContentKey, value: unknown, baseVersion: number): Promise<SaveResult> {
  const store = read();
  const saved = write({ ...store, overrides: { ...store.overrides, [key]: value } });
  return saved
    ? { ok: true, version: baseVersion + 1, value }
    : { ok: false, conflict: false, error: "This browser is out of space. Remove some uploaded photos." };
}

export async function resetContent(): Promise<void> {
  write({ ...read(), overrides: {} });
}

export async function saveRecord(kind: RecordKind, record: { id: string }): Promise<{ error: string | null }> {
  const store = read();
  const list = store.records[kind] as { id: string }[];
  const next = list.some((r) => r.id === record.id)
    ? list.map((r) => (r.id === record.id ? record : r))
    : [record, ...list];
  const saved = write({ ...store, records: { ...store.records, [kind]: next } });
  return { error: saved ? null : "This browser is out of space." };
}

export async function deleteRecord(kind: RecordKind, id: string): Promise<void> {
  const store = read();
  const next = (store.records[kind] as { id: string }[]).filter((r) => r.id !== id);
  write({ ...store, records: { ...store.records, [kind]: next } });
}

export async function traffic() {
  return sampleTraffic();
}

export async function submitBooking(input: BookingInput): Promise<SubmitResult<BookingRecord>> {
  const service = mergeContent(read().overrides).services.find((s) => s.slug === input.serviceSlug);
  const estimate = computeBookingEstimate(service, input.estimatedHours, input.extras.length);
  const record: BookingRecord = {
    ...input,
    id: createId("bk"),
    reference: `PMC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "new",
    serviceTitle: service?.title ?? input.serviceSlug,
    estimateSummary: `${estimate.headline} — ${estimate.breakdown}`,
    estimateAmountGbp: estimate.amountGbp,
    estimateIsCustomQuote: estimate.isCustomQuote,
  };
  await saveRecord("bookings", record);
  return { ok: true, record };
}

export async function submitEnquiry(input: EnquiryInput): Promise<SubmitResult<EnquiryRecord>> {
  const record: EnquiryRecord = { ...input, id: createId("enq"), createdAt: new Date().toISOString(), status: "new" };
  await saveRecord("enquiries", record);
  return { ok: true, record };
}

export async function submitApplication(input: ApplicationInput): Promise<SubmitResult<{ fullName: string }>> {
  const record: StaffApplication = {
    ...input,
    id: createId("staff"),
    submittedAt: new Date().toISOString(),
    status: "pending",
  };
  await saveRecord("staffApplications", record);
  return { ok: true, record: { fullName: record.fullName } };
}
