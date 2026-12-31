"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BedDouble,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Flame,
  Home,
  LayoutGrid,
  Leaf,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Repeat,
  ShieldCheck,
  Snowflake,
  Sofa,
  Sparkles,
  Square,
  Star,
  UserCheck,
} from "lucide-react";
import { useCms } from "./CmsProvider";
import { ServiceIcon } from "./ServiceIcon";
import { computeBookingEstimate } from "@/data/cms-schema";
import {
  BOOKING_EXTRAS_OPTIONS,
  BOOKING_TIME_SLOTS,
  type BookingRecord,
} from "@/data/professionals";
import { createId, submitBookingStub } from "@/lib/browser-utils";
import { buildWhatsAppUrl } from "@/data/site";
import { useSite } from "./Site";
import { toast } from "@/lib/toast";
import { WhatsAppIcon } from "@/components/BrandIcons";

const STEPS = [
  { id: 1, label: "Property" },
  { id: 2, label: "Service & Extras" },
  { id: 3, label: "Date & Cleaner" },
  { id: 4, label: "Your Details" },
] as const;

const PROPERTY_TYPES: {
  id: BookingRecord["propertyType"];
  label: string;
  desc: string;
  icon: typeof Home;
}[] = [
  { id: "house", label: "House", desc: "Terrace, semi or detached", icon: Home },
  { id: "flat", label: "Flat", desc: "Apartment or studio", icon: Building2 },
  { id: "airbnb", label: "Airbnb / Short-Let", desc: "Guest turnover", icon: BedDouble },
  { id: "office", label: "Office / Commercial", desc: "Workspace or studio", icon: Briefcase },
  { id: "other", label: "Other", desc: "Post-build or site", icon: Sparkles },
];

const FREQUENCIES: {
  id: BookingRecord["frequency"];
  label: string;
  sub: string;
  badge?: string;
}[] = [
  { id: "weekly", label: "Weekly", sub: "Same cleaner every week", badge: "Most popular" },
  { id: "fortnightly", label: "Fortnightly", sub: "Every 2 weeks" },
  { id: "monthly", label: "Monthly", sub: "Once a month refresh" },
  { id: "one-off", label: "One-off", sub: "Single visit clean" },
  { id: "contract", label: "Commercial", sub: "Custom recurring plan" },
];

const EXTRAS_META: Record<string, { icon: typeof Flame; hint: string }> = {
  "Inside oven": { icon: Flame, hint: "Deep grease removal" },
  "Inside fridge / freezer": { icon: Snowflake, hint: "Shelving & seals" },
  "Inside cupboards": { icon: LayoutGrid, hint: "Kitchen units inside" },
  "Carpet & upholstery": { icon: Sofa, hint: "Steam / stain care" },
  "Interior windows": { icon: Square, hint: "Glass, frames & sills" },
  "Eco-friendly products": { icon: Leaf, hint: "Plant-based range" },
};

const HOUR_PRESETS = [2, 3, 4, 5, 6, 8];

interface DayTile {
  iso: string;
  weekday: string;
  dayNum: string;
  month: string;
  isWeekend: boolean;
}

const emptySubscribe = () => () => {};
function getClientTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildUpcomingDays(baseIso: string, count = 14): DayTile[] {
  if (!baseIso) return [];
  const [y, m, d] = baseIso.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const tiles: DayTile[] = [];
  for (let i = 1; i <= count; i++) {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
      dt.getDate()
    ).padStart(2, "0")}`;
    const dow = dt.getDay();
    tiles.push({
      iso,
      weekday: dt.toLocaleDateString("en-GB", { weekday: "short" }),
      dayNum: String(dt.getDate()),
      month: dt.toLocaleDateString("en-GB", { month: "short" }),
      isWeekend: dow === 0 || dow === 6,
    });
  }
  return tiles;
}

function formatReadableDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StepperControl({
  id,
  label,
  value,
  min,
  max,
  suffixSingular,
  suffixPlural,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  suffixSingular: string;
  suffixPlural: string;
  onChange: (next: number) => void;
}) {
  const display =
    value === 0
      ? "Studio / 0"
      : value >= max
        ? `${value}+ ${suffixPlural}`
        : `${value} ${value === 1 ? suffixSingular : suffixPlural}`;

  return (
    <div className="rounded-2xl border border-border bg-white p-4 flex items-center justify-between gap-3 shadow-2xs">
      <div>
        <label htmlFor={id} className="block text-sm font-bold text-foreground">
          {label}
        </label>
        <p id={`${id}-val`} className="text-xs text-muted mt-0.5">
          {display}
        </p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="h-9 w-9 rounded-full border border-border bg-surface flex items-center justify-center text-foreground hover:border-primary hover:text-primary disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <span
          id={id}
          aria-live="polite"
          className="w-7 text-center text-base font-bold text-foreground tabular-nums"
        >
          {value >= max ? `${value}+` : value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="h-9 w-9 rounded-full border border-primary/40 bg-surface-blush flex items-center justify-center text-primary hover:bg-primary hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function BookingWizard() {
  const { data, addBooking } = useCms();
  const site = useSite();
  const searchParams = useSearchParams();
  const todayIso = useSyncExternalStore(
    emptySubscribe,
    getClientTodayIso,
    () => ""
  );

  const initialService =
    data.services.find((s) => s.slug === searchParams.get("service"))?.slug ??
    data.services[0]?.slug ??
    "regular-cleaning";
  const initialArea = searchParams.get("area") ?? "";
  const initialCleaner = searchParams.get("cleaner") ?? "";

  const [step, setStep] = useState(1);
  const [postcode, setPostcode] = useState(initialArea);
  const [areaName, setAreaName] = useState(initialArea || "London");
  const [propertyType, setPropertyType] = useState<BookingRecord["propertyType"]>("house");
  const [bedroomCount, setBedroomCount] = useState(2);
  const [bathroomCount, setBathroomCount] = useState(1);
  const [serviceSlug, setServiceSlug] = useState(initialService);
  const [frequency, setFrequency] = useState<BookingRecord["frequency"]>("weekly");
  const [estimatedHours, setEstimatedHours] = useState(3);
  const [extras, setExtras] = useState<string[]>([]);
  const [preferredDate, setPreferredDate] = useState("");
  const [timeSlot, setTimeSlot] = useState<string>(BOOKING_TIME_SLOTS[1]);
  const [preferredCleanerId, setPreferredCleanerId] = useState(initialCleaner);
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [notes, setNotes] = useState("");

  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);

  const upcomingDays = useMemo(() => buildUpcomingDays(todayIso, 14), [todayIso]);

  const selectedService = useMemo(
    () => data.services.find((s) => s.slug === serviceSlug),
    [data.services, serviceSlug]
  );

  const isHourlyService = Boolean(
    selectedService &&
      !selectedService.isCustomQuoteOnly &&
      selectedService.priceUnit.toLowerCase().includes("hour")
  );

  const activeCleaners = useMemo(() => {
    const active = data.cleaners.filter((c) => c.status === "active");
    return [...active].sort((a, b) => {
      const aMatch = a.areas.includes(areaName) ? 0 : 1;
      const bMatch = b.areas.includes(areaName) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [areaName, data.cleaners]);

  const estimate = useMemo(
    () => computeBookingEstimate(selectedService, estimatedHours, extras.length),
    [selectedService, estimatedHours, extras.length]
  );

  const areaChoices = useMemo(() => {
    const names = [
      ...data.counties.map((c) => c.name),
      ...data.towns.map((t) => t.name),
    ];
    return Array.from(new Set(names));
  }, [data.counties, data.towns]);

  const bedroomsLabel =
    bedroomCount === 0 ? "Studio / N/A" : bedroomCount >= 5 ? "5+" : String(bedroomCount);
  const bathroomsLabel = bathroomCount >= 4 ? "4+" : String(bathroomCount);

  function toggleExtra(extra: string) {
    setExtras((prev) =>
      prev.includes(extra) ? prev.filter((x) => x !== extra) : [...prev, extra]
    );
  }

  function validateStep(current: number): string | null {
    if (current === 1 && postcode.trim().length < 2) {
      return "Please enter your UK postcode or town so we can check cleaner coverage.";
    }
    if (current === 2 && !selectedService) {
      return "Please choose a cleaning service.";
    }
    if (current === 3 && !preferredDate) {
      return "Please pick a preferred date from the calendar tiles or date picker.";
    }
    if (current === 4) {
      if (customerName.trim().length < 2) return "Please enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
        return "Please enter a valid email address.";
      }
      if (customerPhone.trim().length < 7) {
        return "Please enter a valid UK contact phone number.";
      }
    }
    return null;
  }

  function goNext() {
    const err = validateStep(step);
    if (err) {
      toast.error(err);
      return;
    }
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleConfirm() {
    const err = validateStep(4);
    if (err || !selectedService) {
      toast.error(err ?? "Please complete all required fields.");
      return;
    }

    const reference = `PMC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const booking: BookingRecord = {
      id: createId("bk"),
      reference,
      createdAt: new Date().toISOString(),
      status: "new",
      assignedCleanerId: preferredCleanerId || null,
      source: "book-wizard",
      postcode: postcode.trim(),
      areaName,
      serviceSlug: selectedService.slug,
      serviceTitle: selectedService.title,
      propertyType,
      bedrooms: bedroomsLabel,
      bathrooms: bathroomsLabel,
      frequency,
      estimatedHours,
      preferredDate,
      timeSlot,
      extras,
      estimateSummary: `${estimate.headline} — ${estimate.breakdown}`,
      estimateAmountGbp: estimate.amountGbp,
      estimateIsCustomQuote: estimate.isCustomQuote,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      addressLine: addressLine.trim(),
      notes: notes.trim(),
    };

    await submitBookingStub(booking);
    addBooking(booking);
    setConfirmed(booking);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function buildSummaryText(b: BookingRecord): string {
    return [
      `Booking Request (${b.reference}) — ${data.site.shortName}`,
      `Service: ${b.serviceTitle} (${b.frequency})`,
      `Estimate: ${b.estimateSummary}`,
      `Area / Postcode: ${b.areaName} (${b.postcode})`,
      `Property: ${b.propertyType}, ${b.bedrooms} bed, ${b.bathrooms} bath`,
      b.extras.length ? `Extras: ${b.extras.join(", ")} (quoted separately)` : null,
      `Date & slot: ${b.preferredDate} · ${b.timeSlot}`,
      b.assignedCleanerId
        ? `Preferred cleaner: ${
            data.cleaners.find((c) => c.id === b.assignedCleanerId)?.name ??
            b.assignedCleanerId
          }`
        : null,
      `Customer: ${b.customerName} · ${b.customerPhone} · ${b.customerEmail}`,
      b.addressLine ? `Address: ${b.addressLine}` : null,
      b.notes ? `Notes: ${b.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (confirmed) {
    const summaryText = buildSummaryText(confirmed);
    const mailtoUrl = `mailto:${data.site.email}?subject=${encodeURIComponent(
      `Booking Request ${confirmed.reference} — ${confirmed.serviceTitle}`
    )}&body=${encodeURIComponent(summaryText)}`;

    return (
      <div className="max-w-3xl mx-auto rounded-3xl border border-emerald-200 bg-white p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-success">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-success">
              Booking Reference: {confirmed.reference}
            </p>
            <h2 className="text-2xl font-bold text-foreground mt-0.5">
              We&apos;ve got your booking request!
            </h2>
            <p className="text-sm text-muted mt-1">
              No payment was taken today. Your request is saved in{" "}
              <Link href="/admin" className="font-semibold text-primary underline">
                /admin → Bookings
              </Link>{" "}
              (local preview storage). Send it directly to {data.site.shortName} below:
            </p>
          </div>
        </div>

        <pre className="whitespace-pre-wrap rounded-2xl border border-border bg-surface p-5 text-sm text-foreground font-sans leading-relaxed">
          {summaryText}
        </pre>

        <div className="flex flex-wrap gap-3">
          <a
            href={buildWhatsAppUrl(summaryText, site.whatsappHref)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-sm font-semibold text-white hover:opacity-95"
          >
            <WhatsAppIcon className="w-4 h-4" />
            Send via WhatsApp
          </a>
          <a
            href={mailtoUrl}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Send via Email
          </a>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(summaryText);
                toast.success("Summary copied.");
              } catch {
                toast.error("Could not copy the summary.");
              }
            }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-sm font-semibold text-foreground hover:border-primary"
          >
            <ClipboardCopy className="w-4 h-4" aria-hidden="true" />
            Copy summary
          </button>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-teal-light bg-surface-teal px-5 py-3 text-sm font-semibold text-teal hover:bg-teal hover:text-white transition-colors"
          >
            View in Admin →
          </Link>
        </div>

        <button
          type="button"
          onClick={() => {
            setConfirmed(null);
            setStep(1);
          }}
          className="text-xs font-semibold text-primary underline"
        >
          Start another booking request
        </button>
      </div>
    );
  }

  const selectedCleaner = preferredCleanerId
    ? data.cleaners.find((c) => c.id === preferredCleanerId)
    : undefined;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Main Booking Flow */}
      <div className="lg:col-span-8 space-y-5">
        {/* Sleek Housekeep-style Stepper + Progress bar */}
        <div className="rounded-2xl border border-border bg-white px-4 py-3.5 sm:px-6 shadow-2xs space-y-3">
          <div className="flex items-center justify-between gap-2 overflow-x-auto">
            {STEPS.map((s, idx) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <div key={s.id} className="flex items-center gap-2 shrink-0 flex-1 last:flex-none">
                  <button
                    type="button"
                    onClick={() => {
                      if (s.id < step) {
                        setStep(s.id);
                      }
                    }}
                    disabled={s.id > step}
                    className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-primary text-white"
                        : done
                          ? "bg-surface-blush text-primary hover:bg-primary-light"
                          : "text-muted-light cursor-not-allowed"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                        active
                          ? "bg-white text-primary"
                          : done
                            ? "bg-primary text-white"
                            : "bg-surface border border-border text-muted"
                      }`}
                    >
                      {done ? <Check className="w-3 h-3" aria-hidden="true" /> : s.id}
                    </span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                  {idx < STEPS.length - 1 && (
                    <span
                      className={`hidden sm:block h-0.5 flex-1 rounded-full ${
                        done ? "bg-primary" : "bg-border"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div className="h-1.5 rounded-full bg-surface overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${(step / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Active Step Card */}
        <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
          {/* STEP 1: Postcode, Property Type & +/- Room Steppers */}
          {step === 1 && (
            <div className="space-y-7">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-1">
                  Tell us about your home
                </h2>
                <p className="text-sm text-muted">
                  Serving Greater London and 8 Home Counties, {data.site.serviceDays},{" "}
                  {data.site.serviceTime}.
                </p>
              </div>

              {/* Postcode & Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="bk-postcode"
                    className="block text-sm font-bold text-foreground"
                  >
                    Your postcode or town <span className="text-primary">*</span>
                  </label>
                  <div className="relative">
                    <MapPin
                      className="w-4 h-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="bk-postcode"
                      type="text"
                      autoComplete="postal-code"
                      placeholder="e.g. LU1 2AA or EC1V 2NX"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                      className="w-full rounded-xl border border-border bg-white pl-10 pr-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-area" className="block text-sm font-bold text-foreground">
                    County / Area
                  </label>
                  <select
                    id="bk-area"
                    value={areaName}
                    onChange={(e) => setAreaName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm font-medium text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  >
                    {areaChoices.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 -mt-3">
                {data.counties.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => {
                      setAreaName(c.name);
                      if (!postcode.trim()) setPostcode(c.name);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      areaName === c.name
                        ? "border-primary bg-surface-blush text-primary"
                        : "border-border bg-surface text-muted hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>

              {/* Property Type Cards */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-bold text-foreground">
                  Property type
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {PROPERTY_TYPES.map((pt) => {
                    const Icon = pt.icon;
                    const active = propertyType === pt.id;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setPropertyType(pt.id)}
                        className={`rounded-2xl border p-3.5 text-left transition-all flex flex-col gap-2 ${
                          active
                            ? "border-primary bg-surface-blush ring-1 ring-primary/25"
                            : "border-border bg-white hover:border-primary/40"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                            active
                              ? "bg-primary text-white"
                              : "bg-surface text-teal"
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-foreground leading-tight">
                            {pt.label}
                          </p>
                          <p className="text-[10px] text-muted mt-0.5 leading-snug">
                            {pt.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Housekeep-style +/- Room Steppers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <StepperControl
                  id="bk-bedrooms"
                  label="Bedrooms"
                  value={bedroomCount}
                  min={0}
                  max={5}
                  suffixSingular="bedroom"
                  suffixPlural="bedrooms"
                  onChange={setBedroomCount}
                />
                <StepperControl
                  id="bk-bathrooms"
                  label="Bathrooms"
                  value={bathroomCount}
                  min={1}
                  max={4}
                  suffixSingular="bathroom"
                  suffixPlural="bathrooms"
                  onChange={setBathroomCount}
                />
              </div>
              <p className="text-[11px] text-muted-light -mt-4">
                Room counts help us match the right team and confirm your exact quote — no
                unverified room surcharges are added to the published starting rate.
              </p>
            </div>
          )}

          {/* STEP 2: Service Cards, Frequency Pills, Hours & Extra Icon Tiles */}
          {step === 2 && (
            <div className="space-y-7">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-1">
                  Choose your service &amp; frequency
                </h2>
                <p className="text-sm text-muted">
                  All rates come directly from our published pricing guide.
                </p>
              </div>

              {/* Service Icon Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.services.map((svc) => {
                  const selected = svc.slug === serviceSlug;
                  return (
                    <button
                      key={svc.slug}
                      type="button"
                      onClick={() => setServiceSlug(svc.slug)}
                      className={`relative rounded-2xl border p-4 text-left transition-all flex flex-col gap-2.5 ${
                        selected
                          ? "border-primary bg-surface-blush ring-1 ring-primary/25 shadow-xs"
                          : "border-border bg-white hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-primary text-white"
                              : "bg-primary-light text-primary"
                          }`}
                        >
                          <ServiceIcon icon={svc.icon} className="w-4 h-4" />
                        </span>
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                            <Check className="w-3 h-3" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-foreground leading-snug">
                          {svc.shortTitle}
                        </p>
                        <p className="text-xs font-semibold text-primary mt-0.5">
                          {svc.isCustomQuoteOnly
                            ? "Custom quote"
                            : `From ${svc.priceFrom} ${svc.priceUnit}`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Frequency Pill Cards */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-bold text-foreground inline-flex items-center gap-1.5">
                  <Repeat className="w-4 h-4 text-teal" aria-hidden="true" />
                  How often?
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {FREQUENCIES.map((freq) => {
                    const active = frequency === freq.id;
                    return (
                      <button
                        key={freq.id}
                        type="button"
                        onClick={() => setFrequency(freq.id)}
                        className={`relative rounded-2xl border p-3.5 text-left transition-all ${
                          active
                            ? "border-primary bg-surface-blush ring-1 ring-primary/25"
                            : "border-border bg-white hover:border-primary/40"
                        }`}
                      >
                        {freq.badge && (
                          <span className="inline-block mb-1.5 rounded-full bg-teal text-white px-2 py-0.5 text-[10px] font-bold">
                            {freq.badge}
                          </span>
                        )}
                        <p className="text-sm font-bold text-foreground leading-tight">
                          {freq.label}
                        </p>
                        <p className="text-[11px] text-muted mt-0.5 leading-snug">
                          {freq.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Hours Picker (for hourly services) */}
              {isHourlyService && (
                <div className="rounded-2xl border border-border bg-surface p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-foreground inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-primary" aria-hidden="true" />
                        How many hours would you like?
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        Multiplied by {selectedService?.priceFrom} {selectedService?.priceUnit} published rate.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEstimatedHours((h) => Math.max(2, h - 1))}
                        aria-label="Decrease hours"
                        className="h-8 w-8 rounded-full border border-border bg-white flex items-center justify-center hover:border-primary"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-14 text-center text-sm font-bold text-primary">
                        {estimatedHours} hrs
                      </span>
                      <button
                        type="button"
                        onClick={() => setEstimatedHours((h) => Math.min(10, h + 1))}
                        aria-label="Increase hours"
                        className="h-8 w-8 rounded-full border border-primary/40 bg-white text-primary flex items-center justify-center hover:bg-primary hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {HOUR_PRESETS.map((hrs) => (
                      <button
                        key={hrs}
                        type="button"
                        onClick={() => setEstimatedHours(hrs)}
                        className={`rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                          estimatedHours === hrs
                            ? "border-primary bg-primary text-white"
                            : "border-border bg-white text-foreground hover:border-primary/50"
                        }`}
                      >
                        {hrs} hrs
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Extras Icon Tiles */}
              <fieldset className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <legend className="text-sm font-bold text-foreground">
                    Add extras (optional)
                  </legend>
                  <span className="text-[11px] font-medium text-muted">
                    Quoted separately — no unverified fees added
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {BOOKING_EXTRAS_OPTIONS.map((extra) => {
                    const checked = extras.includes(extra);
                    const meta = EXTRAS_META[extra] ?? {
                      icon: Sparkles,
                      hint: "Add-on task",
                    };
                    const Icon = meta.icon;
                    return (
                      <button
                        key={extra}
                        type="button"
                        onClick={() => toggleExtra(extra)}
                        aria-pressed={checked}
                        className={`relative rounded-2xl border p-3.5 text-left transition-all flex items-start gap-3 ${
                          checked
                            ? "border-primary bg-surface-blush ring-1 ring-primary/25"
                            : "border-border bg-white hover:border-primary/40"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            checked
                              ? "bg-primary text-white"
                              : "bg-surface-teal text-teal"
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-foreground leading-snug">
                            {extra}
                          </p>
                          <p className="text-[10px] text-muted mt-0.5">{meta.hint}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {/* STEP 3: Horizontal Date Tiles, Time Slot Pills & Visual Cleaner Cards */}
          {step === 3 && (
            <div className="space-y-7">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-1">
                  Pick your date, time &amp; cleaner
                </h2>
                <p className="text-sm text-muted">
                  Available {data.site.serviceDays}, {data.site.serviceTime}.
                </p>
              </div>

              {/* Calendar Date Tiles */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-foreground inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-primary" aria-hidden="true" />
                    Choose a date <span className="text-primary">*</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCustomDate((prev) => !prev)}
                    className="text-xs font-semibold text-teal hover:underline"
                  >
                    {showCustomDate ? "Hide calendar input" : "Pick a later date →"}
                  </button>
                </div>

                {upcomingDays.length > 0 ? (
                  <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                    {upcomingDays.map((day) => {
                      const active = preferredDate === day.iso;
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => setPreferredDate(day.iso)}
                          className={`min-w-[66px] rounded-2xl border px-2 py-3 text-center transition-all shrink-0 ${
                            active
                              ? "border-primary bg-primary text-white shadow-xs"
                              : day.isWeekend
                                ? "border-border bg-surface-teal/40 text-foreground hover:border-primary/50"
                                : "border-border bg-white text-foreground hover:border-primary/50"
                          }`}
                        >
                          <p
                            className={`text-[10px] font-semibold uppercase ${
                              active ? "text-white/85" : "text-muted"
                            }`}
                          >
                            {day.weekday}
                          </p>
                          <p className="text-lg font-bold leading-tight my-0.5 tabular-nums">
                            {day.dayNum}
                          </p>
                          <p
                            className={`text-[10px] font-medium ${
                              active ? "text-white/85" : "text-muted-light"
                            }`}
                          >
                            {day.month}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="h-20 rounded-2xl bg-surface animate-pulse" />
                )}

                {(showCustomDate ||
                  (preferredDate &&
                    !upcomingDays.some((d) => d.iso === preferredDate))) && (
                  <div className="max-w-xs space-y-1">
                    <label
                      htmlFor="bk-date-custom"
                      className="text-xs font-semibold text-muted"
                    >
                      Custom date
                    </label>
                    <input
                      id="bk-date-custom"
                      type="date"
                      value={preferredDate}
                      min={todayIso || undefined}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Time Slot Pills */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-bold text-foreground inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal" aria-hidden="true" />
                  Arrival window
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {BOOKING_TIME_SLOTS.map((slot) => {
                    const active = timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all text-center ${
                          active
                            ? "border-primary bg-surface-blush text-primary ring-1 ring-primary/25"
                            : "border-border bg-white text-foreground hover:border-primary/40"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Visual Cleaner Selection Cards */}
              <fieldset className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <legend className="text-sm font-bold text-foreground inline-flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                    Choose your cleaner (optional)
                  </legend>
                  <Link
                    href="/professionals"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Browse full profiles →
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => setPreferredCleanerId("")}
                  className={`w-full rounded-2xl border p-4 text-left transition-all flex items-center justify-between gap-3 ${
                    preferredCleanerId === ""
                      ? "border-primary bg-surface-blush ring-1 ring-primary/25"
                      : "border-border bg-white hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal text-white shrink-0">
                      <Sparkles className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Match me with the best available cleaner
                      </p>
                      <p className="text-xs text-muted">
                        Recommended — fastest confirmation with the same dedicated face on
                        recurring cleans.
                      </p>
                    </div>
                  </div>
                  {preferredCleanerId === "" && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  )}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeCleaners.map((c) => {
                    const selected = preferredCleanerId === c.id;
                    const coversArea = c.areas.includes(areaName);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setPreferredCleanerId(c.id)}
                        className={`rounded-2xl border p-4 text-left transition-all flex items-start gap-3 ${
                          selected
                            ? "border-primary bg-surface-blush ring-1 ring-primary/25"
                            : "border-border bg-white hover:border-primary/40"
                        }`}
                      >
                        {c.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={c.photoUrl}
                            alt={c.name}
                            className="h-12 w-12 rounded-xl object-cover border border-border shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-xl bg-surface border border-border flex items-center justify-center text-muted-light shrink-0">
                            <UserCheck className="w-5 h-5" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-foreground truncate">
                              {c.name}
                            </p>
                            {selected && (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                                <Check className="w-3 h-3" aria-hidden="true" />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted truncate">
                            {c.areas.slice(0, 3).join(", ")}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            {coversArea && (
                              <span className="inline-flex items-center rounded-full bg-teal-light px-2 py-0.5 text-[10px] font-semibold text-teal">
                                Covers {areaName}
                              </span>
                            )}
                            {c.dbsChecked && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-foreground">
                                <BadgeCheck className="w-3 h-3 text-teal" aria-hidden="true" />
                                DBS
                              </span>
                            )}
                            {c.rating !== null && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                {c.rating.toFixed(1)}
                              </span>
                            )}
                            {c.isPlaceholder && (
                              <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                Placeholder
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {/* STEP 4: Contact Details & Final Review */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-1">
                  Almost done — your details
                </h2>
                <p className="text-sm text-muted">
                  We&apos;ll confirm your final price and allocated cleaner before any work
                  begins. No card required today.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="bk-name" className="block text-sm font-bold text-foreground">
                    Full name <span className="text-primary">*</span>
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="bk-phone" className="block text-sm font-bold text-foreground">
                    Phone number <span className="text-primary">*</span>
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="07xxx xxxxxx"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="bk-email" className="block text-sm font-bold text-foreground">
                    Email address <span className="text-primary">*</span>
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.co.uk"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="bk-addr" className="block text-sm font-bold text-foreground">
                    Street address (optional)
                  </label>
                  <input
                    id="bk-addr"
                    type="text"
                    autoComplete="street-address"
                    placeholder="Flat / house number & street"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bk-notes" className="block text-sm font-bold text-foreground">
                  Access instructions or priorities (optional)
                </label>
                <textarea
                  id="bk-notes"
                  rows={3}
                  placeholder="Parking, pets, key safe / collection, focus rooms…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-border px-4 py-2.5 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>
          )}

          {/* Inline mobile estimate strip (non-fixed so it never overlaps mobile sticky Call/WhatsApp bar) */}
          <div className="lg:hidden mt-6 rounded-2xl border border-primary/20 bg-surface-blush/50 px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                Estimate
              </p>
              <p className="text-lg font-bold text-foreground leading-tight">
                {estimate.headline}
              </p>
            </div>
            <p className="text-[11px] text-muted text-right max-w-[160px]">
              {isHourlyService
                ? `${estimatedHours} hrs · ${frequency}`
                : selectedService?.shortTitle}
            </p>
          </div>

          {/* Wizard Navigation Buttons */}
          <div className="mt-7 pt-6 border-t border-border flex items-center justify-between gap-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setStep((s) => s - 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white hover:bg-primary-hover shadow-sm transition-colors"
              >
                Continue
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-semibold text-white hover:bg-primary-hover shadow-sm transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Request Booking
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Housekeep-style Sticky Receipt Summary Sidebar */}
      <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
        <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-sm">
          <div className="bg-surface-blush/70 px-6 py-4 border-b border-border flex items-center gap-3">
            {selectedService && (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary shadow-2xs shrink-0">
                <ServiceIcon icon={selectedService.icon} className="w-5 h-5" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Booking Summary
              </p>
              <p className="text-sm font-bold text-foreground truncate">
                {selectedService?.shortTitle ?? "Select service"}
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Area / Postcode</dt>
                <dd className="font-semibold text-foreground text-right">
                  {postcode.trim() ? `${postcode.trim()} · ${areaName}` : areaName}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Property</dt>
                <dd className="font-semibold text-foreground capitalize text-right">
                  {propertyType} · {bedroomsLabel} bed · {bathroomsLabel} bath
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Frequency</dt>
                <dd className="font-semibold text-foreground capitalize">{frequency}</dd>
              </div>
              {isHourlyService && (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Duration</dt>
                  <dd className="font-semibold text-foreground">
                    {estimatedHours} hrs × {selectedService?.priceFrom}/hr
                  </dd>
                </div>
              )}
              {preferredDate && (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted">Date &amp; slot</dt>
                  <dd className="font-semibold text-foreground text-right">
                    {formatReadableDate(preferredDate)}
                    <span className="block text-[11px] font-medium text-muted">
                      {timeSlot}
                    </span>
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Cleaner</dt>
                <dd className="font-semibold text-foreground text-right max-w-[170px] truncate">
                  {selectedCleaner ? selectedCleaner.name : "Best available"}
                </dd>
              </div>
              {extras.length > 0 && (
                <div className="pt-1">
                  <dt className="text-muted mb-1.5">Extras (quoted separately)</dt>
                  <dd className="flex flex-wrap gap-1">
                    {extras.map((ex) => (
                      <span
                        key={ex}
                        className="rounded-full bg-surface-teal px-2.5 py-0.5 text-[10px] font-semibold text-teal"
                      >
                        {ex}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>

            <div className="border-t border-border pt-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-muted">Estimated total</span>
                <span className="text-2xl font-bold text-primary">
                  {estimate.headline}
                </span>
              </div>
              <p className="text-[11px] text-muted-light mt-1.5 leading-relaxed">
                {estimate.breakdown}
              </p>
            </div>

            <ul className="border-t border-border pt-4 space-y-2 text-xs text-muted">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
                Fully insured &amp; 100% DBS checked
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
                Re-clean satisfaction guarantee
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>
                  Questions? Call{" "}
                  <a
                    href={site.phoneHref}
                    className="font-semibold text-foreground hover:text-primary"
                  >
                    {data.site.phone}
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
