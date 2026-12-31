import { z } from "zod";
import { SITE, buildWhatsAppUrl } from "@/data/site";

export const quoteSchema = z.object({
  service: z.string().min(1, "Please select a cleaning service."),
  frequency: z.enum(["one-off", "weekly", "fortnightly", "monthly", "contract"]),
  propertyType: z.enum(["flat", "house", "office", "airbnb", "other"]),
  bedrooms: z.string().optional(),
  bathrooms: z.string().optional(),
  extras: z.array(z.string()),
  postcode: z
    .string()
    .trim()
    .min(3, "Please enter a valid UK postcode or area.")
    .max(12, "Postcode looks too long."),
  preferredDate: z.string().optional(),
  preferredTime: z.enum(["morning", "afternoon", "evening", "flexible"]),
  fullName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a contact phone number.")
    .max(20, "Phone number looks too long."),
  notes: z.string().max(1500, "Please keep notes under 1,500 characters.").optional(),
});

export type QuoteFormValues = z.infer<typeof quoteSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(20, "Phone number looks too long.").optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please add a short message about your cleaning requirements (at least 10 characters).")
    .max(2000, "Please keep your message under 2,000 characters."),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export interface StubSubmissionResult {
  mode: "frontend-stub";
  summaryText: string;
  whatsappUrl: string;
  mailtoUrl: string;
  submittedAt: string;
}

type Contact = { shortName: string; email: string; whatsappHref: string };

export function formatQuoteSummary(values: QuoteFormValues, contact: Contact = SITE): string {
  const lines = [
    `Cleaning Quote Request — ${contact.shortName}`,
    `Service: ${values.service}`,
    `Frequency: ${values.frequency}`,
    `Property type: ${values.propertyType}`,
    values.bedrooms ? `Bedrooms: ${values.bedrooms}` : null,
    values.bathrooms ? `Bathrooms: ${values.bathrooms}` : null,
    values.extras.length > 0 ? `Extras: ${values.extras.join(", ")}` : null,
    `Postcode / Area: ${values.postcode}`,
    values.preferredDate ? `Preferred date: ${values.preferredDate}` : null,
    `Preferred time: ${values.preferredTime}`,
    `Name: ${values.fullName}`,
    `Email: ${values.email}`,
    `Phone: ${values.phone}`,
    values.notes ? `Notes: ${values.notes}` : null,
  ];
  return lines.filter(Boolean).join("\n");
}

export function formatContactSummary(values: ContactFormValues, contact: Contact = SITE): string {
  const lines = [
    `Website Enquiry — ${contact.shortName}`,
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    values.phone ? `Phone: ${values.phone}` : null,
    `Message: ${values.message}`,
  ];
  return lines.filter(Boolean).join("\n");
}

/**
 * FRONTEND-ONLY STUB: Quote / Booking Submission Handler
 *
 * No request is sent to any backend server. Replace this function body with
 * your preferred integration when wiring production:
 *   - Jobber embedded form / webhook
 *   - Next.js Route Handler (POST /api/quote) -> Resend / SendGrid / SMTP
 *   - Formspree / Make / Zapier endpoint
 */
export async function submitQuoteRequest(
  values: QuoteFormValues,
  contact: Contact = SITE
): Promise<StubSubmissionResult> {
  const summaryText = formatQuoteSummary(values, contact);
  const subject = encodeURIComponent(
    `Free Quote Request: ${values.service} (${values.postcode})`
  );
  const body = encodeURIComponent(summaryText);

  if (process.env.NODE_ENV === "development") {
    console.info("[STUB submitQuoteRequest] Ready for backend integration:", values);
  }

  return {
    mode: "frontend-stub",
    summaryText,
    whatsappUrl: buildWhatsAppUrl(summaryText, contact.whatsappHref),
    mailtoUrl: `mailto:${contact.email}?subject=${subject}&body=${body}`,
    submittedAt: new Date().toISOString(),
  };
}

/**
 * FRONTEND-ONLY STUB: Contact Form Submission Handler
 *
 * Live site posts to `/api/contact/contact-us` (not present in this frontend-only build).
 * Replace this body with your backend route, email provider, or CRM webhook.
 */
export async function submitContactMessage(
  values: ContactFormValues,
  contact: Contact = SITE
): Promise<StubSubmissionResult> {
  const summaryText = formatContactSummary(values, contact);
  const subject = encodeURIComponent(`Website Enquiry from ${values.name}`);
  const body = encodeURIComponent(summaryText);

  if (process.env.NODE_ENV === "development") {
    console.info("[STUB submitContactMessage] Ready for backend integration:", values);
  }

  return {
    mode: "frontend-stub",
    summaryText,
    whatsappUrl: buildWhatsAppUrl(summaryText, contact.whatsappHref),
    mailtoUrl: `mailto:${contact.email}?subject=${subject}&body=${body}`,
    submittedAt: new Date().toISOString(),
  };
}
