"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import {
  contactSchema,
  submitContactMessage,
  type ContactFormValues,
  type StubSubmissionResult,
} from "@/lib/form-handlers";
import { backend } from "@/lib/backend";
import { DEMO } from "@/lib/demo/flag";
import { useSite } from "./Site";
import { toast } from "@/lib/toast";
import { WhatsAppIcon } from "@/components/BrandIcons";

type ContactErrors = Partial<Record<keyof ContactFormValues, string>>;

export function ContactForm() {
  const site = useSite();
  const [values, setValues] = useState<ContactFormValues>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<StubSubmissionResult | null>(null);

  function updateField<K extends keyof ContactFormValues>(
    field: K,
    value: ContactFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const next: ContactErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactFormValues | undefined;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      toast.error("Please check the highlighted fields.");
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await submitContactMessage(parsed.data, site);
      const saved = await backend.submitEnquiry({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone ?? "",
        message: parsed.data.message,
      }).catch(() => null);
      if (!saved?.ok) {
        toast.error(saved?.error ?? "We could not send your message. Please call or WhatsApp us.");
        return;
      }
      setResult(res);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div
        className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:p-8 space-y-4"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-success shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-lg font-bold text-foreground">
              We have your message
            </h3>
            <p className="text-sm text-muted mt-1">
              {DEMO
                ? "This is a preview, so nothing was sent. The message now shows under Enquiries in the admin dashboard on this device."
                : "We will be in touch. To hear back sooner, you can also message us below."}
            </p>
          </div>
        </div>
        <pre className="whitespace-pre-wrap rounded-xl border border-border bg-white p-4 text-sm text-foreground font-sans">
          {result.summaryText}
        </pre>
        <div className="flex flex-wrap gap-3">
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
          >
            <WhatsAppIcon className="w-4 h-4" />
            Send via WhatsApp
          </a>
          <a
            href={result.mailtoUrl}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Open in Email App
          </a>
        </div>
        <button
          type="button"
          onClick={() => setResult(null)}
          className="text-xs font-semibold text-primary underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label htmlFor="cf-name" className="block text-sm font-semibold text-foreground">
            Full name <span className="text-primary">*</span>
          </label>
          <input
            id="cf-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Jane Smith"
            value={values.name}
            onChange={(e) => updateField("name", e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "cf-name-err" : undefined}
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />
          {errors.name && (
            <p id="cf-name-err" className="text-xs text-red-700 font-medium">
              {errors.name}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="cf-email" className="block text-sm font-semibold text-foreground">
            Email address <span className="text-primary">*</span>
          </label>
          <input
            id="cf-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jane@example.com"
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "cf-email-err" : undefined}
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
          />
          {errors.email && (
            <p id="cf-email-err" className="text-xs text-red-700 font-medium">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="cf-phone" className="block text-sm font-semibold text-foreground">
          Phone number
        </label>
        <input
          id="cf-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="07700 900000"
          value={values.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="cf-message" className="block text-sm font-semibold text-foreground">
          Message <span className="text-primary">*</span>
        </label>
        <textarea
          id="cf-message"
          name="message"
          rows={5}
          placeholder="Tell us about your cleaning requirements…"
          value={values.message}
          onChange={(e) => updateField("message", e.target.value)}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "cf-message-err" : undefined}
          className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-light focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
        />
        {errors.message && (
          <p id="cf-message-err" className="text-xs text-red-700 font-medium">
            {errors.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60 transition-colors shadow-sm"
      >
        {submitting ? "Preparing message…" : "Send Message"}
      </button>
    </form>
  );
}
