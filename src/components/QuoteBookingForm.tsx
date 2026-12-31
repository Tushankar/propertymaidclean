"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Check, ClipboardCopy, Mail, Minus, Plus } from "lucide-react";
import { SERVICES } from "@/data/services";
import {
  quoteSchema,
  submitQuoteRequest,
  type QuoteFormValues,
  type StubSubmissionResult,
} from "@/lib/form-handlers";
import { createId, submitBookingStub } from "@/lib/browser-utils";
import { computeBookingEstimate } from "@/data/cms-schema";
import { useCms } from "./CmsProvider";
import { useSite } from "./Site";
import { toast } from "@/lib/toast";
import { WhatsAppIcon } from "@/components/BrandIcons";

const EXTRAS_OPTIONS = [
  "Inside oven",
  "Inside fridge / freezer",
  "Inside cupboards",
  "Carpet & upholstery",
  "Interior windows",
];

const FREQUENCY_OPTIONS = [
  ["one-off", "One-off clean"],
  ["weekly", "Weekly"],
  ["fortnightly", "Fortnightly"],
  ["monthly", "Monthly"],
  ["contract", "Ongoing contract"],
] as const;

const PROPERTY_OPTIONS = [
  ["flat", "Flat / Apartment"],
  ["house", "House / Terrace"],
  ["airbnb", "Airbnb / Short-let"],
  ["office", "Office / Commercial"],
  ["other", "Other"],
] as const;

const BEDROOM_OPTIONS = [
  ["Studio / N/A", "Studio / N/A"],
  ["1", "1 bedroom"],
  ["2", "2 bedrooms"],
  ["3", "3 bedrooms"],
  ["4", "4 bedrooms"],
  ["5+", "5+ bedrooms"],
] as const;

const BATHROOM_OPTIONS = [
  ["1", "1 bathroom"],
  ["2", "2 bathrooms"],
  ["3", "3 bathrooms"],
  ["4+", "4+ bathrooms"],
] as const;

const TIME_OPTIONS = [
  ["flexible", "Flexible", "8am–8pm"],
  ["morning", "Morning", "8am–12pm"],
  ["afternoon", "Afternoon", "12pm–5pm"],
  ["evening", "Evening", "5pm–8pm"],
] as const;

type FieldErrors = Partial<Record<keyof QuoteFormValues, string>>;

/** Form order, mapped to each field's id suffix, so errors can receive focus. */
const ERROR_FIELDS = [
  ["service", "service"],
  ["postcode", "postcode"],
  ["fullName", "name"],
  ["email", "email"],
  ["phone", "phone"],
  ["notes", "notes"],
] as const;

const CONTROL =
  "w-full scroll-mb-48 rounded-lg border border-slate-300 bg-white px-4 text-base text-foreground placeholder:text-muted-light outline-none transition-colors hover:border-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-red-600";

function labelFor(options: readonly (readonly [string, string])[], value?: string) {
  return options.find(([key]) => key === value)?.[1] ?? "";
}

function Field({
  id,
  label,
  required,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
        {required && <span className="text-primary"> *</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** Shared styles for a tile or chip that wraps a visually hidden radio or checkbox. */
const CHOICE =
  "relative cursor-pointer scroll-mb-48 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";

const PILL = `${CHOICE} flex min-h-11 items-center rounded-full border border-slate-300 bg-white px-4 font-medium text-foreground hover:border-slate-400 has-checked:border-primary has-checked:bg-primary has-checked:text-white`;

function PillGroup({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly (readonly [string, string])[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-foreground">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([key, text]) => (
          <label key={key} className={PILL}>
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Stepper({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [string, string])[];
  value?: string;
  onChange: (value: string) => void;
}) {
  const index = Math.max(0, options.findIndex(([key]) => key === value));
  const button =
    "flex h-11 w-11 shrink-0 scroll-mb-48 items-center justify-center rounded-lg bg-surface-teal text-teal-hover transition-colors hover:bg-teal-light disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div role="group" aria-label={label} className="space-y-2">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-300 p-1">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={index === 0}
          onClick={() => onChange(options[index - 1][0])}
          className={button}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="text-center text-base font-semibold text-foreground">
          {options[index][1]}
        </span>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          disabled={index === options.length - 1}
          onClick={() => onChange(options[index + 1][0])}
          className={button}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Group({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="border-t border-border pt-8 first:border-t-0 first:pt-0">
      <legend className="float-left mb-5 flex w-full items-center gap-3 font-heading text-lg font-bold text-foreground">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-hover text-sm text-white"
        >
          {step}
        </span>
        {title}
      </legend>
      <div className="clear-both space-y-5">{children}</div>
    </fieldset>
  );
}

export function QuoteBookingForm({
  defaultService,
  defaultPostcode = "",
  compact = false,
  idPrefix = "quote",
}: {
  defaultService?: string;
  defaultPostcode?: string;
  compact?: boolean;
  idPrefix?: string;
}) {
  const { data, addBooking } = useCms();
  const site = useSite();
  const initialService =
    data.services.find((s) => s.slug === defaultService)?.title ??
    data.services[0]?.title ??
    SERVICES[0].title;

  const [values, setValues] = useState<QuoteFormValues>({
    service: initialService,
    frequency: "one-off",
    propertyType: "house",
    bedrooms: "2",
    bathrooms: "1",
    extras: [],
    postcode: defaultPostcode,
    preferredDate: "",
    preferredTime: "flexible",
    fullName: "",
    email: "",
    phone: "",
    notes: "",
  });

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<StubSubmissionResult | null>(null);
  const [showAllServices, setShowAllServices] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const selectedService = data.services.find((s) => s.title === values.service);

  // The result replaces a long form, so bring it into view and announce it.
  useEffect(() => {
    if (!result) return;
    resultRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView({ block: "start" });
  }, [result]);

  function handleEdit() {
    setResult(null);
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ block: "start" }));
  }

  function updateField<K extends keyof QuoteFormValues>(
    field: K,
    value: QuoteFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function toggleExtra(extra: string) {
    setValues((prev) => ({
      ...prev,
      extras: prev.extras.includes(extra)
        ? prev.extras.filter((item) => item !== extra)
        : [...prev.extras, extra],
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = quoteSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof QuoteFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      toast.error("Please check the highlighted fields.");
      const first = ERROR_FIELDS.find(([key]) => nextErrors[key]);
      if (first) document.getElementById(`${idPrefix}-${first[1]}`)?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await submitQuoteRequest(parsed.data, site);
      const svc = data.services.find((s) => s.title === parsed.data.service);
      const est = computeBookingEstimate(svc, 3, parsed.data.extras.length);
      const booking = {
        id: createId("bk"),
        reference: `PMC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        status: "new" as const,
        assignedCleanerId: null,
        source: "get-quote" as const,
        postcode: parsed.data.postcode,
        areaName: parsed.data.postcode,
        serviceSlug: svc?.slug ?? "regular-cleaning",
        serviceTitle: parsed.data.service,
        propertyType: parsed.data.propertyType,
        bedrooms: parsed.data.bedrooms ?? "2",
        bathrooms: parsed.data.bathrooms ?? "1",
        frequency: parsed.data.frequency,
        estimatedHours: 3,
        preferredDate: parsed.data.preferredDate ?? "",
        timeSlot: parsed.data.preferredTime,
        extras: parsed.data.extras,
        estimateSummary: `${est.headline} — ${est.breakdown}`,
        estimateAmountGbp: est.amountGbp,
        estimateIsCustomQuote: est.isCustomQuote,
        customerName: parsed.data.fullName,
        customerEmail: parsed.data.email,
        customerPhone: parsed.data.phone,
        addressLine: "",
        notes: parsed.data.notes ?? "",
      };
      await submitBookingStub(booking);
      addBooking(booking);
      setResult(res);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopySummary() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.summaryText);
      toast.success("Summary copied.");
    } catch {
      toast.error("Could not copy. Select the text and copy it manually.");
    }
  }

  const summaryRows = [
    ["How often", labelFor(FREQUENCY_OPTIONS, values.frequency)],
    ["Property", labelFor(PROPERTY_OPTIONS, values.propertyType)],
    [
      "Size",
      [
        labelFor(BEDROOM_OPTIONS, values.bedrooms),
        labelFor(BATHROOM_OPTIONS, values.bathrooms),
      ].join(", "),
    ],
    ...(compact ? [] : [["Extras", values.extras.join(", ") || "None"]]),
    [
      "Date",
      values.preferredDate
        ? new Date(`${values.preferredDate}T00:00:00`).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "Not chosen",
    ],
    [
      "Time",
      TIME_OPTIONS.filter(([key]) => key === values.preferredTime)
        .map(([, name, hours]) => `${name} (${hours})`)
        .join(""),
    ],
  ];

  if (result) {
    const sentRows = [
      ["Service", values.service],
      ...summaryRows,
      ["Postcode", values.postcode],
      ["Name", values.fullName],
      ["Email", values.email],
      ["Phone", values.phone],
      ...(values.notes ? [["Notes", values.notes]] : []),
    ];

    return (
      <div ref={resultRef} tabIndex={-1} className="mx-auto max-w-2xl scroll-mt-28 space-y-5 text-left">
        <div>
          <h3 className="text-2xl font-bold text-foreground">One more step: send your request</h3>
          <p className="mt-2 text-sm text-muted">
            We have not received it yet. Send it to us by WhatsApp or email below.
          </p>
        </div>

        <dl className="rounded-2xl border border-teal-light bg-surface-teal px-5 py-2 text-sm">
          {sentRows.map(([term, detail]) => (
            <div key={term} className="flex justify-between gap-4 py-2">
              <dt className="shrink-0 text-muted">{term}</dt>
              <dd className="min-w-0 whitespace-pre-wrap text-right font-medium text-foreground wrap-anywhere">
                {detail}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-3">
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-lg bg-[#0f766e] px-5 text-base font-semibold text-white transition-opacity hover:opacity-90"
          >
            <WhatsAppIcon className="w-5 h-5" />
            Send via WhatsApp
          </a>
          <a
            href={result.mailtoUrl}
            className="inline-flex min-h-12 flex-1 basis-44 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Open in email app
          </a>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-12 flex-1 basis-44 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary"
          >
            <ClipboardCopy className="w-4 h-4" aria-hidden="true" />
            Copy summary
          </button>
        </div>

        <p className="text-sm text-muted">
          Once we have it, we confirm your exact price before any work begins.
        </p>

        <button
          type="button"
          onClick={handleEdit}
          className="min-h-11 text-sm font-semibold text-primary underline hover:text-primary-hover"
        >
          Edit my request
        </button>
      </div>
    );
  }

  /** Shared attributes for text inputs that can show a validation error. */
  const inputProps = (suffix: string, error?: string) => ({
    id: `${idPrefix}-${suffix}`,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${idPrefix}-${suffix}-err` : undefined,
    className: `${CONTROL} h-12`,
  });

  const check = quoteSchema.safeParse(values);
  const missing = check.success
    ? []
    : ERROR_FIELDS.filter(([key]) => check.error.issues.some((issue) => issue.path[0] === key)).map(
        ([key, label]) => (key === "notes" ? "shorter notes" : label)
      );
  const neededText = missing.length
    ? `Still needed: ${missing.join(", ")}`
    : "All set. Ready to review.";

  // Narrow layouts start with the featured services, plus whichever one is selected.
  const canCollapse = data.services.some((s) => s.featuredOnHome) &&
    data.services.some((s) => !s.featuredOnHome);

  const priceText = (service: (typeof data.services)[number]) => {
    if (service.isCustomQuoteOnly) return "Custom quote";
    if (service.priceUnit === "from") return `From ${service.priceFrom}`;
    return `From ${service.priceFrom} / ${service.priceUnit.replace(/^per /, "")}`;
  };

  const price = (className: string) => {
    if (!selectedService) return null;
    if (selectedService.isCustomQuoteOnly) {
      return <p className={`font-heading font-bold text-teal-hover ${className}`}>Custom quote</p>;
    }
    const fromUnit = selectedService.priceUnit === "from";
    return (
      <p className="text-sm text-muted">
        From{" "}
        <span className={`font-heading font-bold text-teal-hover ${className}`}>
          {selectedService.priceFrom}
        </span>{" "}
        {!fromUnit && selectedService.priceUnit}
      </p>
    );
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="@container scroll-mt-28 text-left">
      <div className="grid gap-10 @4xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="@container min-w-0 space-y-8">
          <Group step={1} title="Choose your clean">
            <div className="space-y-3">
              <div
                role="radiogroup"
                aria-label="Cleaning service"
                aria-describedby={errors.service ? `${idPrefix}-service-err` : undefined}
                className="grid grid-cols-2 gap-3 @xl:grid-cols-3"
              >
                {data.services.map((service, index) => {
                  const selected = service.title === values.service;
                  const collapsed =
                    canCollapse && !showAllServices && !service.featuredOnHome && !selected;
                  const display = !collapsed ? "flex" : compact ? "hidden" : "hidden @md:flex";
                  const isFocusTarget = selected || (!selectedService && index === 0);
                  return (
                    <label
                      key={service.slug}
                      className={`${CHOICE} ${display} min-h-22 flex-col justify-between gap-2 rounded-xl border-2 border-slate-300 bg-white p-3.5 hover:border-slate-400 has-checked:border-primary has-checked:bg-surface-blush`}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        id={isFocusTarget ? `${idPrefix}-service` : undefined}
                        name={`${idPrefix}-service`}
                        value={service.title}
                        checked={selected}
                        onChange={() => updateField("service", service.title)}
                      />
                      <span className="flex items-start justify-between gap-2 font-semibold leading-snug text-foreground">
                        {service.title}
                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        )}
                      </span>
                      <span className="text-[13px] font-semibold text-teal-hover">
                        {priceText(service)}
                      </span>
                    </label>
                  );
                })}
              </div>
              {canCollapse && (
                <button
                  type="button"
                  onClick={() => setShowAllServices((open) => !open)}
                  aria-expanded={showAllServices}
                  className={`min-h-11 w-full rounded-lg border border-slate-300 bg-white text-sm font-semibold text-teal-hover hover:border-slate-400 ${compact ? "" : "@md:hidden"}`}
                >
                  {showAllServices ? "Show fewer services" : `Show all ${data.services.length} services`}
                </button>
              )}
              {errors.service && (
                <p id={`${idPrefix}-service-err`} className="text-sm font-medium text-red-700">
                  {errors.service}
                </p>
              )}
            </div>
            <PillGroup
              legend="How often?"
              name={`${idPrefix}-frequency`}
              options={FREQUENCY_OPTIONS}
              value={values.frequency}
              onChange={(v) => updateField("frequency", v as QuoteFormValues["frequency"])}
            />
          </Group>

          <Group step={2} title="Your property">
            <PillGroup
              legend="Property type"
              name={`${idPrefix}-property`}
              options={PROPERTY_OPTIONS}
              value={values.propertyType}
              onChange={(v) => updateField("propertyType", v as QuoteFormValues["propertyType"])}
            />
            <div className="grid gap-4 @md:grid-cols-2">
              <Stepper
                label="Bedrooms"
                options={BEDROOM_OPTIONS}
                value={values.bedrooms}
                onChange={(v) => updateField("bedrooms", v)}
              />
              <Stepper
                label="Bathrooms"
                options={BATHROOM_OPTIONS}
                value={values.bathrooms}
                onChange={(v) => updateField("bathrooms", v)}
              />
            </div>

            {!compact && (
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-foreground">
                  Add extras <span className="font-normal text-muted">(optional, quoted separately)</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {EXTRAS_OPTIONS.map((extra) => {
                    const added = values.extras.includes(extra);
                    const Icon = added ? Check : Plus;
                    return (
                      <label
                        key={extra}
                        className={`${CHOICE} flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-foreground hover:border-slate-400 has-checked:border-primary has-checked:bg-surface-blush`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={added}
                          onChange={() => toggleExtra(extra)}
                        />
                        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        {extra}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </Group>

          <Group step={3} title="Where and when">
            <div className="grid gap-5 @md:grid-cols-2">
              <Field
                id={`${idPrefix}-postcode`}
                label="Postcode or town"
                required
                error={errors.postcode}
              >
                <input
                  {...inputProps("postcode", errors.postcode)}
                  type="text"
                  autoComplete="postal-code"
                  placeholder="LU1 2AA"
                  value={values.postcode}
                  onChange={(e) => updateField("postcode", e.target.value)}
                />
              </Field>
              <Field id={`${idPrefix}-date`} label="Preferred date">
                <input
                  id={`${idPrefix}-date`}
                  type="date"
                  value={values.preferredDate}
                  onChange={(e) => updateField("preferredDate", e.target.value)}
                  className={`${CONTROL} h-12`}
                />
              </Field>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-foreground">Preferred time</legend>
              <div className="grid grid-cols-2 gap-2 @xl:grid-cols-4">
                {TIME_OPTIONS.map(([key, name, hours]) => (
                  <label
                    key={key}
                    className={`${CHOICE} flex min-h-15 flex-col items-center justify-center rounded-xl border border-slate-300 bg-white px-2 text-foreground hover:border-slate-400 has-checked:border-primary has-checked:bg-primary has-checked:text-white`}
                  >
                    <input
                      type="radio"
                      className="sr-only"
                      name={`${idPrefix}-time`}
                      value={key}
                      checked={values.preferredTime === key}
                      onChange={() => updateField("preferredTime", key)}
                    />
                    <span className="font-semibold">{name}</span>
                    <span className="text-xs">{hours}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </Group>

          <Group step={4} title="Your details">
            <div className="grid gap-5 @md:grid-cols-2">
              <Field
                id={`${idPrefix}-name`}
                label="Full name"
                required
                error={errors.fullName}
                className="@md:col-span-2"
              >
                <input
                  {...inputProps("name", errors.fullName)}
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Smith"
                  value={values.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                />
              </Field>
              <Field id={`${idPrefix}-email`} label="Email address" required error={errors.email}>
                <input
                  {...inputProps("email", errors.email)}
                  type="email"
                  autoComplete="email"
                  placeholder="jane@example.com"
                  value={values.email}
                  onChange={(e) => updateField("email", e.target.value)}
                />
              </Field>
              <Field id={`${idPrefix}-phone`} label="Phone number" required error={errors.phone}>
                <input
                  {...inputProps("phone", errors.phone)}
                  type="tel"
                  autoComplete="tel"
                  placeholder="07700 900000"
                  value={values.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </Field>
            </div>
            <Field
              id={`${idPrefix}-notes`}
              label="Anything we should know?"
              error={errors.notes}
            >
              <textarea
                {...inputProps("notes", errors.notes)}
                className={`${CONTROL} py-3`}
                rows={compact ? 3 : 4}
                placeholder="Priority areas, pets, parking or access instructions"
                value={values.notes}
                onChange={(e) => updateField("notes", e.target.value)}
              />
            </Field>
          </Group>
        </div>

        <aside
          aria-label="Your quote summary"
          className="hidden self-start rounded-2xl border border-teal-light bg-surface-teal p-6 @4xl:sticky @4xl:top-24 @4xl:block"
        >
          <h3 className="text-base font-semibold text-foreground">
            {selectedService?.title ?? values.service}
          </h3>
          <div className="mt-2">{price(selectedService?.isCustomQuoteOnly ? "text-2xl" : "text-4xl")}</div>
          <p className="mt-2 text-sm text-muted">
            We confirm your exact price before any work begins.
          </p>

          <dl className="mt-5 divide-y divide-teal/15 border-y border-teal/15 text-sm">
            {summaryRows.map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-muted">{term}</dt>
                <dd className="text-right font-medium text-foreground">{detail}</dd>
              </div>
            ))}
          </dl>

          <p aria-live="polite" className="mt-4 text-sm text-muted">
            {neededText}
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="mt-3 min-h-13 w-full rounded-lg bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {submitting ? "Preparing your request…" : "Review and send request"}
          </button>
          <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted">
            <li>Check your summary</li>
            <li>Send it by WhatsApp or email</li>
            <li>We confirm your price</li>
          </ol>
          <p className="mt-3 text-sm text-muted">
            Rather talk?{" "}
            <a href={site.phoneHref} className="font-semibold text-primary underline">
              {site.phone}
            </a>
          </p>
        </aside>
      </div>

      {/* Narrow layouts: price and submit stay pinned, above the site's mobile action bar. */}
      <div className="sticky bottom-[76px] z-30 mt-8 flex items-center justify-between gap-3 rounded-2xl border border-teal-light bg-surface-teal p-3 shadow-lg md:bottom-3 @4xl:hidden">
        <div className="min-w-0">
          {price("text-xl")}
          <p aria-live="polite" className="text-xs text-muted">
            {missing.length
              ? `${missing.length} ${missing.length === 1 ? "detail" : "details"} still needed`
              : "Next: send by WhatsApp or email"}
          </p>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="min-h-12 shrink-0 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {submitting ? "Preparing…" : "Review request"}
        </button>
      </div>
    </form>
  );
}
