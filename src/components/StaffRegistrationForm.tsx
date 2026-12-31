"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, UploadCloud, UserCheck, X } from "lucide-react";
import { useCms } from "./CmsProvider";
import {
  AVAILABILITY_DAYS,
  AVAILABILITY_WINDOWS,
  DBS_STATUS_OPTIONS,
  RIGHT_TO_WORK_OPTIONS,
} from "@/data/professionals";
import { readImagePreviewCompressed } from "@/lib/browser-utils";
import { backend } from "@/lib/backend";
import { DEMO } from "@/lib/demo/flag";
import { toast } from "@/lib/toast";
import { SiteLink, SiteValue } from "@/components/Site";

export function StaffRegistrationForm() {
  const { data } = useCms();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postcode, setPostcode] = useState("");
  const [address, setAddress] = useState("");
  const [areas, setAreas] = useState<string[]>([]);
  const [services, setServices] = useState<string[]>([]);
  const [yearsExperience, setYearsExperience] = useState("");
  const [bio, setBio] = useState("");
  const [availabilityDays, setAvailabilityDays] = useState<string[]>([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ]);
  const [availabilityTimes, setAvailabilityTimes] = useState<string[]>([
    "Morning (8am–12pm)",
  ]);
  const [rightToWorkStatus, setRightToWorkStatus] = useState<string>(
    RIGHT_TO_WORK_OPTIONS[0]
  );
  const [dbsStatus, setDbsStatus] = useState<string>(DBS_STATUS_OPTIONS[0]);
  const [ownTransport, setOwnTransport] = useState(false);
  const [hasOwnSupplies, setHasOwnSupplies] = useState(false);
  const [referencesSummary, setReferencesSummary] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoFileName, setPhotoFileName] = useState<string | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);

  const [submitted, setSubmitted] = useState<{ fullName: string } | null>(null);
  const [sending, setSending] = useState(false);

  const areaOptions = Array.from(
    new Set([...data.counties.map((c) => c.name), ...data.towns.map((t) => t.name)])
  );

  function toggleValue(list: string[], value: string, setter: (v: string[]) => void) {
    setter(
      list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
    );
  }

  async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const preview = await readImagePreviewCompressed(file, 480, 0.78);
      setPhotoDataUrl(preview);
      setPhotoFileName(file.name);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not process photo.");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (fullName.trim().length < 2) return toast.error("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return toast.error("Please enter a valid email address.");
    }
    if (phone.trim().length < 7) return toast.error("Please enter a contact phone number.");
    if (postcode.trim().length < 3) return toast.error("Please enter your postcode.");
    if (areas.length === 0) return toast.error("Please select at least one area you can cover.");
    if (services.length === 0) return toast.error("Please select at least one cleaning service.");
    if (availabilityDays.length === 0) {
      return toast.error("Please select at least one day you are available.");
    }
    if (!consentChecked) {
      return toast.error("Please confirm the accuracy and GDPR consent checkbox.");
    }

    setSending(true);
    const result = await backend.submitApplication({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      postcode: postcode.trim(),
      address: address.trim(),
      areas,
      services,
      yearsExperience: yearsExperience.trim(),
      bio: bio.trim(),
      availabilityDays,
      availabilityTimes,
      rightToWorkStatus,
      dbsStatus,
      ownTransport,
      hasOwnSupplies,
      referencesSummary: referencesSummary.trim(),
      photoDataUrl,
      photoFileName,
    }).catch(() => null);
    setSending(false);
    if (!result?.ok) {
      toast.error(result?.error ?? "We could not send your application. Please email it to us.");
      return;
    }
    setSubmitted(result.record);
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 sm:p-10 shadow-sm space-y-5 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-success">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
          Application received
        </h2>
        <p className="text-sm sm:text-base text-muted max-w-xl mx-auto">
          Thank you, <strong>{submitted.fullName}</strong>.{" "}
          {DEMO
            ? "This is a preview, so nothing was sent. The application now shows under Staff applications in the admin dashboard on this device."
            : "We will review your application and contact you."}{" "}
          Questions? Email{" "}
          <SiteLink to="email"  className="font-semibold text-primary underline">
            <SiteValue field="email" />
          </SiteLink>
          .
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSubmitted(null)}
            className="rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground hover:border-primary"
          >
            Submit another application
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-sm space-y-8"
    >
      {/* Personal & Contact */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-bold text-foreground mb-1">
          1. Personal &amp; Contact Details
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="st-name" className="block text-sm font-semibold text-foreground">
              Full name <span className="text-primary">*</span>
            </label>
            <input
              id="st-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="st-email" className="block text-sm font-semibold text-foreground">
              Email address <span className="text-primary">*</span>
            </label>
            <input
              id="st-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="st-phone" className="block text-sm font-semibold text-foreground">
              Phone number <span className="text-primary">*</span>
            </label>
            <input
              id="st-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="st-postcode" className="block text-sm font-semibold text-foreground">
              Postcode <span className="text-primary">*</span>
            </label>
            <input
              id="st-postcode"
              type="text"
              autoComplete="postal-code"
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="st-addr" className="block text-sm font-semibold text-foreground">
            Current town / address line (optional)
          </label>
          <input
            id="st-addr"
            type="text"
            autoComplete="street-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
          />
        </div>
      </fieldset>

      {/* Areas & Services */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-bold text-foreground">
          2. Areas Covered &amp; Services Offered
        </legend>
        <div>
          <p className="text-sm font-semibold text-foreground mb-2">
            Which areas can you travel to? <span className="text-primary">*</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {areaOptions.map((area) => {
              const checked = areas.includes(area);
              return (
                <label
                  key={area}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    checked
                      ? "border-primary bg-surface-blush text-primary"
                      : "border-border bg-white text-foreground hover:border-primary/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(areas, area, setAreas)}
                    className="accent-primary"
                  />
                  {area}
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground mb-2">
            Which services do you have experience with? <span className="text-primary">*</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {data.services.map((s) => {
              const checked = services.includes(s.slug);
              return (
                <label
                  key={s.slug}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium cursor-pointer ${
                    checked
                      ? "border-primary bg-surface-blush text-primary"
                      : "border-border bg-white text-foreground hover:border-primary/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValue(services, s.slug, setServices)}
                    className="accent-primary"
                  />
                  {s.title}
                </label>
              );
            })}
          </div>
        </div>
      </fieldset>

      {/* Experience & Availability */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-bold text-foreground">
          3. Experience &amp; Availability
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="st-exp" className="block text-sm font-semibold text-foreground">
              Cleaning experience (years / background)
            </label>
            <input
              id="st-exp"
              type="text"
              placeholder="e.g. 2 years domestic & end of tenancy"
              value={yearsExperience}
              onChange={(e) => setYearsExperience(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="st-refs" className="block text-sm font-semibold text-foreground">
              References summary (optional)
            </label>
            <input
              id="st-refs"
              type="text"
              placeholder="e.g. 2 previous client/employer referees available"
              value={referencesSummary}
              onChange={(e) => setReferencesSummary(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="st-bio" className="block text-sm font-semibold text-foreground">
            Short profile introduction (shown on /professionals if approved)
          </label>
          <textarea
            id="st-bio"
            rows={3}
            placeholder="Tell customers about your cleaning style, reliability, and favourite services…"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground mb-2">
            Available days <span className="text-primary">*</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {AVAILABILITY_DAYS.map((day) => {
              const checked = availabilityDays.includes(day);
              return (
                <label
                  key={day}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    checked
                      ? "border-teal bg-surface-teal text-teal"
                      : "border-border bg-white text-foreground"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      toggleValue(availabilityDays, day, setAvailabilityDays)
                    }
                    className="accent-teal"
                  />
                  {day}
                </label>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground mb-2">Time windows</p>
          <div className="flex flex-wrap gap-2">
            {AVAILABILITY_WINDOWS.map((win) => {
              const checked = availabilityTimes.includes(win);
              return (
                <label
                  key={win}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    checked
                      ? "border-teal bg-surface-teal text-teal"
                      : "border-border bg-white text-foreground"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      toggleValue(availabilityTimes, win, setAvailabilityTimes)
                    }
                    className="accent-teal"
                  />
                  {win}
                </label>
              );
            })}
          </div>
        </div>
      </fieldset>

      {/* Compliance & Photo */}
      <fieldset className="space-y-4">
        <legend className="text-lg font-bold text-foreground">
          4. Right to Work, DBS &amp; Profile Photo
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="st-rtw" className="block text-sm font-semibold text-foreground">
              UK Right-to-Work status
            </label>
            <select
              id="st-rtw"
              value={rightToWorkStatus}
              onChange={(e) => setRightToWorkStatus(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            >
              {RIGHT_TO_WORK_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="st-dbs" className="block text-sm font-semibold text-foreground">
              DBS check status
            </label>
            <select
              id="st-dbs"
              value={dbsStatus}
              onChange={(e) => setDbsStatus(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-2.5 text-sm"
            >
              {DBS_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={ownTransport}
              onChange={(e) => setOwnTransport(e.target.checked)}
              className="accent-primary"
            />
            I have my own transport / driving licence
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={hasOwnSupplies}
              onChange={(e) => setHasOwnSupplies(e.target.checked)}
              className="accent-primary"
            />
            I can bring my own cleaning supplies/equipment
          </label>
        </div>

        {/* Photo upload UI */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">
            Profile photo upload (preview stored locally only)
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border-2 border-dashed border-border bg-surface p-5">
            {photoDataUrl ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoDataUrl}
                  alt="Uploaded cleaner profile preview"
                  className="h-20 w-20 rounded-2xl object-cover border border-border"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotoDataUrl(null);
                    setPhotoFileName(null);
                  }}
                  aria-label="Remove photo"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-foreground text-white flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-white border border-border flex items-center justify-center text-muted-light shrink-0">
                <UserCheck className="w-8 h-8" aria-hidden="true" />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="st-photo"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-foreground hover:border-primary cursor-pointer"
              >
                <UploadCloud className="w-4 h-4 text-primary" aria-hidden="true" />
                {photoFileName ? `Replace (${photoFileName})` : "Choose JPG / PNG / WebP"}
              </label>
              <input
                id="st-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="sr-only"
              />
              <p className="text-xs text-muted-light">
                Max 8 MB. Do not upload passports or other ID documents.
              </p>
            </div>
          </div>
        </div>
      </fieldset>

      <label className="flex items-start gap-2.5 text-xs text-muted leading-relaxed cursor-pointer">
        <input
          type="checkbox"
          checked={consentChecked}
          onChange={(e) => setConsentChecked(e.target.checked)}
          className="mt-0.5 accent-primary"
        />
        <span>
          I confirm the information provided is accurate and consent to Properties Maid Clean
          reviewing my application in accordance with the{" "}
          <Link href="/privacy" className="text-primary underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-white hover:bg-primary-hover shadow-sm transition-colors"
      >
        Submit Staff Application for Approval
      </button>
    </form>
  );
}
