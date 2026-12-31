"use server";

/**
 * The public forms. Nothing sent by the browser is trusted: input is validated,
 * and ids, status, references and price estimates are set here.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import { computeBookingEstimate } from "@/data/cms-schema";
import type { BookingRecord, EnquiryRecord, StaffApplication } from "@/data/professionals";
import { mergeContent } from "@/lib/content/merge";
import { readContent } from "@/lib/server/content";
import { putRecord } from "@/lib/server/records";
import { allow, clientIp } from "@/lib/server/rate-limit";

export type SubmitResult<T> = { ok: true; record: T } | { ok: false; error: string };

const text = (max: number) => z.string().trim().max(max);
const name = text(100).min(2, "Please enter your full name.");
const email = text(200).email("Please enter a valid email address.");
const phone = text(30).min(7, "Please enter a contact phone number.");

const bookingSchema = z.object({
  source: z.enum(["book-wizard", "get-quote"]),
  postcode: text(40).min(2, "Please enter your postcode or town."),
  areaName: text(80),
  serviceSlug: text(80),
  propertyType: z.enum(["flat", "house", "office", "airbnb", "other"]),
  bedrooms: text(20),
  bathrooms: text(20),
  frequency: z.enum(["one-off", "weekly", "fortnightly", "monthly", "contract"]),
  estimatedHours: z.number().min(1).max(12),
  preferredDate: text(10).regex(/^(\d{4}-\d{2}-\d{2})?$/, "Please choose a date from the calendar."),
  timeSlot: text(60),
  extras: z.array(text(80)).max(20),
  customerName: name,
  customerEmail: email,
  customerPhone: phone,
  addressLine: text(200),
  notes: text(1500),
  assignedCleanerId: text(80).nullable(),
});

const enquirySchema = z.object({
  name,
  email,
  phone: text(30),
  message: text(2000).min(10, "Please add a short message (at least 10 characters)."),
});

const applicationSchema = z.object({
  fullName: name,
  email,
  phone,
  postcode: text(12).min(3, "Please enter your postcode."),
  address: text(200),
  areas: z.array(text(80)).min(1, "Please select at least one area.").max(40),
  services: z.array(text(80)).min(1, "Please select at least one service.").max(30),
  yearsExperience: text(80),
  bio: text(1500),
  availabilityDays: z.array(text(20)).min(1, "Please select at least one day.").max(7),
  availabilityTimes: z.array(text(40)).max(8),
  rightToWorkStatus: text(160),
  dbsStatus: text(160),
  ownTransport: z.boolean(),
  hasOwnSupplies: z.boolean(),
  referencesSummary: text(1500),
  photoDataUrl: z
    .string()
    .max(600_000, "That photo is too large.")
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Please upload a JPG, PNG or WebP photo.")
    .nullable(),
  photoFileName: text(200).nullable(),
});

export type BookingInput = z.input<typeof bookingSchema>;
export type EnquiryInput = z.input<typeof enquirySchema>;
export type ApplicationInput = z.input<typeof applicationSchema>;

async function guarded<S extends z.ZodTypeAny, T>(
  form: string,
  schema: S,
  input: unknown,
  save: (data: z.output<S>) => Promise<T>
): Promise<SubmitResult<T>> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  try {
    if (!(await allow(`form:${form}:${await clientIp()}`, 5, 600))) {
      return { ok: false, error: "Too many requests from this connection. Please try again shortly or call us." };
    }
    return { ok: true, record: await save(parsed.data) };
  } catch (error) {
    console.error(`Could not save ${form}:`, error);
    return { ok: false, error: "We could not save your request. Please call or WhatsApp us instead." };
  }
}

export async function submitBooking(input: BookingInput): Promise<SubmitResult<BookingRecord>> {
  return guarded("booking", bookingSchema, input, async (data) => {
    const { services, cleaners } = mergeContent((await readContent()).overrides);
    const service = services.find((s) => s.slug === data.serviceSlug);
    const estimate = computeBookingEstimate(service, data.estimatedHours, data.extras.length);
    const record: BookingRecord = {
      ...data,
      id: `bk-${randomUUID()}`,
      reference: `PMC-${randomBytes(3).toString("hex").toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: "new",
      assignedCleanerId:
        cleaners.find((c) => c.id === data.assignedCleanerId && c.status === "active")?.id ?? null,
      serviceTitle: service?.title ?? data.serviceSlug,
      estimateSummary: `${estimate.headline} — ${estimate.breakdown}`,
      estimateAmountGbp: estimate.amountGbp,
      estimateIsCustomQuote: estimate.isCustomQuote,
    };
    await putRecord("bookings", record);
    return record;
  });
}

export async function submitEnquiry(input: EnquiryInput): Promise<SubmitResult<EnquiryRecord>> {
  return guarded("enquiry", enquirySchema, input, async (data) => {
    const record: EnquiryRecord = {
      ...data,
      id: `enq-${randomUUID()}`,
      createdAt: new Date().toISOString(),
      status: "new",
    };
    await putRecord("enquiries", record);
    return record;
  });
}

export async function submitApplication(input: ApplicationInput): Promise<SubmitResult<{ fullName: string }>> {
  return guarded("application", applicationSchema, input, async (data) => {
    const record: StaffApplication = {
      ...data,
      id: `staff-${randomUUID()}`,
      submittedAt: new Date().toISOString(),
      status: "pending",
    };
    await putRecord("staffApplications", record);
    // The browser gets back only what the thank-you screen shows.
    return { fullName: record.fullName };
  });
}
