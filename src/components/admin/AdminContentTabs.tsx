"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UploadCloud,
} from "lucide-react";
import { useCms } from "../CmsProvider";
import { ConfirmDelete, PageHead, PickList } from "./kit";
import { ListInput, ServiceSeoFields } from "./ContentFields";
import { publicHref } from "@/lib/content/href";
import { blogPostSchema, firstError, slugify } from "@/lib/content/validation";
import type { ServiceItem } from "@/data/services";
import { COMPANION_BLOG_ARTICLES, type BlogPost } from "@/data/blog";
import type { TownLocation } from "@/data/locations";
import {
  createId,
  downloadCmsJson,
  readImagePreviewCompressed,
} from "@/lib/browser-utils";
import { backend } from "@/lib/backend";
import { toast } from "@/lib/toast";

function ImagePickerField({
  label,
  value,
  onChange,
  onToast,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onToast: (msg: string) => void;
}) {
  const { data, addMediaItem } = useCms();
  const [showGallery, setShowGallery] = useState(false);

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const preview = await readImagePreviewCompressed(file, 1080, 0.8);
      addMediaItem({
        id: createId("media"),
        label: file.name,
        url: preview,
        source: "uploaded-preview",
        addedAt: new Date().toISOString().slice(0, 10),
      });
      onChange(preview);
      onToast(`Uploaded ${file.name}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload image.");
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-muted block">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt={label}
            className="h-14 w-20 rounded-xl object-cover border border-border shrink-0 bg-surface"
          />
        ) : (
          <div className="h-14 w-20 rounded-xl border border-dashed border-border bg-surface flex items-center justify-center text-[10px] text-muted">
            No image
          </div>
        )}
        <div className="flex-1 min-w-[200px] space-y-2">
          <input
            type="text"
            value={value.startsWith("data:") ? "[Uploading photo]" : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/home-hero.jpg"
            className="adm-input font-mono"
          />
          <div className="flex flex-wrap gap-2">
            <label className="adm-btn">
              <UploadCloud className="w-3.5 h-3.5 text-primary" />
              Upload photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUpload}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => setShowGallery((prev) => !prev)}
              className="adm-btn"
            >
              {showGallery ? "Hide Library" : "Pick from Library"}
            </button>
          </div>
        </div>
      </div>

      {showGallery && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-2">
          {data.mediaLibrary.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onChange(m.url);
                setShowGallery(false);
                onToast(`Selected ${m.label}.`);
              }}
              className={`rounded-lg overflow-hidden border text-left transition-all ${
                value === m.url ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.label} className="h-12 w-full object-cover" />
              <p className="text-[10px] px-1.5 py-1 truncate">{m.label}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminServicesTab({ onToast }: { onToast: (msg: string) => void }) {
  const { data, upsertService, deleteService } = useCms();
  const [selectedSlug, setSelectedSlug] = useState<string>(data.services[0]?.slug ?? "");
  const [search, setSearch] = useState("");

  const filtered = data.services.filter((s) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return `${s.title} ${s.shortTitle} ${s.description} ${s.priceFrom}`.toLowerCase().includes(q);
  });

  const active =
    filtered.find((s) => s.slug === selectedSlug) ??
    data.services.find((s) => s.slug === selectedSlug) ??
    filtered[0];

  function patch(partial: Partial<ServiceItem>) {
    if (!active) return;
    upsertService({ ...active, ...partial });
  }

  return (
    <div className="space-y-6">
      <div className="adm-pagehead">
        <div>
          <h1 className="adm-title">Services &amp; Prices</h1>
          <p className="adm-sub">
            Updates flow live to <code>/services</code>, <code>/pricing</code>,{" "}
            <code>/book</code> instant estimate, and area pages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const slug = `custom-service-${Date.now().toString(36)}`;
            upsertService({
              id: createId("svc"),
              slug,
              anchorId: slug,
              title: "New Cleaning Service",
              shortTitle: "New Service",
              locationSummary: "Describe this service here.",
              description: "Full description of your new cleaning service.",
              features: ["DBS-checked staff", "Fully insured"],
              icon: "sparkles",
              priceFrom: "Custom quote",
              priceUnit: "by site",
              isCustomQuoteOnly: true,
              image: "/images/home-hero.jpg",
              imageAlt: "Cleaning service",
              serviceType: "Cleaning service",
              featuredOnHome: false,
              guaranteeNote: "Satisfaction guaranteed.",
            });
            setSearch("");
            setSelectedSlug(slug);
            onToast("Added new service.");
          }}
          className="adm-btn adm-btn--primary"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search services or prices…"
          aria-label="Search services"
          className="adm-input !pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="adm-card adm-empty">
          <p className="text-sm font-semibold text-foreground">No matching services</p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="adm-btn"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="min-w-0 lg:col-span-4">
            <PickList
              label="Service to edit"
              value={active?.slug ?? ""}
              onChange={setSelectedSlug}
              options={filtered.map((s) => ({
                value: s.slug,
                label: `${s.title} (${s.isCustomQuoteOnly ? "custom quote" : `${s.priceFrom} ${s.priceUnit}`})`,
              }))}
            />
            <div className="hidden space-y-1.5 lg:block">
            {filtered.map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => setSelectedSlug(s.slug)}
                className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                  active?.slug === s.slug
                    ? "border-primary bg-surface-blush text-primary font-semibold"
                    : "border-border bg-white text-foreground hover:border-primary/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm truncate">{s.title}</p>
                  {s.featuredOnHome && (
                    <span className="rounded-full bg-teal-light px-1.5 py-0.5 text-[10px] font-semibold text-teal shrink-0">
                      Home
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted mt-0.5">
                  {s.isCustomQuoteOnly ? "Custom quote" : `${s.priceFrom} ${s.priceUnit}`}
                </p>
              </button>
            ))}
            </div>
          </div>

          {active && (
            <div className="lg:col-span-8 rounded-2xl border border-border bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                <h3 className="adm-h2">{active.title}</h3>
                <Link
                  href={publicHref("services", active.slug)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  View /services/{active.slug}
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="adm-field">
                  <label className="adm-label">Service Title</label>
                  <input
                    type="text"
                    value={active.title}
                    onChange={(e) => patch({ title: e.target.value })}
                    className="adm-input"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Short Title</label>
                  <input
                    type="text"
                    value={active.shortTitle}
                    onChange={(e) => patch({ shortTitle: e.target.value })}
                    className="adm-input"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">
                    Published Price (e.g. £25 or £149)
                  </label>
                  <input
                    type="text"
                    value={active.priceFrom}
                    disabled={!!active.isCustomQuoteOnly}
                    onChange={(e) => patch({ priceFrom: e.target.value })}
                    className="adm-input disabled:bg-surface"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">
                    Unit (e.g. per hour / from)
                  </label>
                  <input
                    type="text"
                    value={active.priceUnit}
                    disabled={!!active.isCustomQuoteOnly}
                    onChange={(e) => patch({ priceUnit: e.target.value })}
                    className="adm-input disabled:bg-surface"
                  />
                </div>
                <div className="adm-field sm:col-span-2">
                  <label className="adm-label">
                    Schema Service Type
                  </label>
                  <input
                    type="text"
                    value={active.serviceType}
                    onChange={(e) => patch({ serviceType: e.target.value })}
                    className="adm-input"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 text-xs font-medium text-foreground">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!active.isCustomQuoteOnly}
                    onChange={(e) =>
                      patch({
                        isCustomQuoteOnly: e.target.checked,
                        priceFrom: e.target.checked ? "Custom quote" : "£25",
                        priceUnit: e.target.checked ? "by project" : "per hour",
                      })
                    }
                  />
                  Custom quote only (no fixed rate published)
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!active.featuredOnHome}
                    onChange={(e) => patch({ featuredOnHome: e.target.checked })}
                  />
                  Featured on homepage bento
                </label>
              </div>

              <ImagePickerField
                label="Service Card Image"
                value={active.image}
                onChange={(url) => patch({ image: url })}
                onToast={onToast}
              />

              <div className="adm-field">
                <label className="adm-label">Short Location Summary</label>
                <input
                  type="text"
                  value={active.locationSummary}
                  onChange={(e) => patch({ locationSummary: e.target.value })}
                  className="adm-input"
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">Full Description</label>
                <textarea
                  rows={3}
                  value={active.description}
                  onChange={(e) => patch({ description: e.target.value })}
                  className="adm-input"
                />
              </div>

              <div className="adm-field">
                <label className="adm-label">
                  Bullet Features (one per line)
                </label>
                <ListInput label="Service features" by="line" rows={4} value={active.features} onChange={(features) => patch({ features })} />
              </div>

              <div className="adm-field">
                <label className="adm-label">Guarantee Note</label>
                <input
                  type="text"
                  value={active.guaranteeNote}
                  onChange={(e) => patch({ guaranteeNote: e.target.value })}
                  className="adm-input"
                />
              </div>

              <ServiceSeoFields service={active} onChange={patch} />

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => onToast(`Saved updates to ${active.title} (auto-synced).`)}
                  className="adm-btn adm-btn--primary"
                >
                  Save Service
                </button>
                {data.services.length > 1 && (
                  <ConfirmDelete
                    key={active.slug}
                    onConfirm={() => {
                      deleteService(active.slug);
                      setSelectedSlug(data.services[0]?.slug ?? "");
                      onToast(`Deleted ${active.title}.`);
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function AdminAreasTab({ onToast }: { onToast: (msg: string) => void }) {
  const { data, upsertCounty, upsertTown, deleteTown } = useCms();
  const [tab, setTab] = useState<"counties" | "towns">("counties");
  const [selectedSlug, setSelectedSlug] = useState(data.counties[0]?.slug ?? "london");
  const [search, setSearch] = useState("");

  const list = tab === "counties" ? data.counties : data.towns;
  const filtered = list.filter((item) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return `${item.name} ${item.description} ${item.nearbyAreas.join(" ")}`.toLowerCase().includes(q);
  });

  const county =
    tab === "counties"
      ? data.counties.find((c) => c.slug === selectedSlug) ??
        data.counties.find((c) => c.slug === filtered[0]?.slug)
      : undefined;
  const town =
    tab === "towns"
      ? data.towns.find((t) => t.slug === selectedSlug) ??
        data.towns.find((t) => t.slug === filtered[0]?.slug)
      : undefined;

  return (
    <div className="space-y-6">
      <div className="adm-pagehead">
        <div>
          <h1 className="adm-title">
            Area Pages ({data.counties.length} Counties &amp; {data.towns.length} Towns)
          </h1>
          <p className="adm-sub">
            Edit local copy, nearby areas, and SEO metadata. Live edits sync to{" "}
            <code>/cleaning-*</code> pages and booking filters.
          </p>
        </div>
        <div className="adm-switchrow">
          <div className="adm-seg">
          <button
            type="button"
            onClick={() => {
              setTab("counties");
              setSearch("");
              setSelectedSlug(data.counties[0]?.slug ?? "");
            }}
            className="adm-seg-btn"
            aria-pressed={tab === "counties"}
          >
            Counties ({data.counties.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("towns");
              setSearch("");
              setSelectedSlug(data.towns[0]?.slug ?? "");
            }}
            className="adm-seg-btn"
            aria-pressed={tab === "towns"}
          >
            Towns ({data.towns.length})
          </button>
          </div>
          <button
            type="button"
            onClick={() => {
              const slug = `new-town-${Date.now().toString(36)}`;
              const newTown: TownLocation = {
                slug,
                name: "New Town",
                parentCountySlug: "bedfordshire",
                parentCountyName: "Bedfordshire",
                regionLabel: "Bedfordshire · New Town",
                description: "Add verified local cleaning description here.",
                intro: ["Add local intro paragraph here."],
                localContextNote: "Added via Admin panel.",
                closing: "Call 01582 283168 for a free quote.",
                nearbyAreas: ["Luton"],
                metaTitle: "Cleaning Services | Properties Maid Clean",
                metaDescription: "DBS-checked cleaners. Free quote.",
                isNew: true,
              };
              upsertTown(newTown);
              setTab("towns");
              setSearch("");
              setSelectedSlug(slug);
              onToast("Added town entry (new URLs require rebuild/ISR in production).");
            }}
            className="adm-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Town
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${tab} or nearby areas…`}
          aria-label={`Search ${tab}`}
          className="adm-input !pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="adm-card adm-empty">
          <p className="text-sm font-semibold text-foreground">No matching {tab}</p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="adm-btn"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="min-w-0 lg:col-span-4">
            <PickList
              label={tab === "counties" ? "County to edit" : "Town to edit"}
              value={county?.slug ?? town?.slug ?? ""}
              onChange={setSelectedSlug}
              options={filtered.map((item) => ({ value: item.slug, label: item.name }))}
            />
            <div className="hidden space-y-1.5 lg:block">
            {filtered.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setSelectedSlug(item.slug)}
                className={`w-full rounded-xl border px-4 py-2.5 text-left text-sm ${
                  (county?.slug ?? town?.slug) === item.slug
                    ? "border-primary bg-surface-blush text-primary font-semibold"
                    : "border-border bg-white text-foreground"
                }`}
              >
                {item.name}
              </button>
            ))}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-border bg-white p-6 space-y-4">
            {tab === "counties" && county && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                  <h3 className="adm-h2">{county.name}</h3>
                  <Link
                    href={publicHref("area", county.slug)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Preview /cleaning-{county.slug}
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Hero Description</label>
                  <textarea
                    rows={2}
                    value={county.description}
                    onChange={(e) => upsertCounty({ ...county, description: e.target.value })}
                    className="adm-input"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Local Coverage Detail</label>
                  <textarea
                    rows={2}
                    value={county.localDetail}
                    onChange={(e) => upsertCounty({ ...county, localDetail: e.target.value })}
                    className="adm-input"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">
                    Intro Paragraphs (blank line between paragraphs)
                  </label>
                  <ListInput label="County intro" by="paragraph" rows={4} value={county.intro} onChange={(intro) => upsertCounty({ ...county, intro })} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">
                    Nearby Areas (comma separated)
                  </label>
                  <ListInput label="County nearby areas" by="comma" value={county.nearbyAreas} onChange={(nearbyAreas) => upsertCounty({ ...county, nearbyAreas })} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Closing CTA Copy</label>
                  <textarea
                    rows={2}
                    value={county.closing}
                    onChange={(e) => upsertCounty({ ...county, closing: e.target.value })}
                    className="adm-input"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div className="adm-field">
                    <label className="adm-label">SEO Meta Title</label>
                    <input
                      type="text"
                      value={county.metaTitle}
                      onChange={(e) => upsertCounty({ ...county, metaTitle: e.target.value })}
                      className="adm-input"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">
                      SEO Meta Description
                    </label>
                    <input
                      type="text"
                      value={county.metaDescription}
                      onChange={(e) =>
                        upsertCounty({ ...county, metaDescription: e.target.value })
                      }
                      className="adm-input"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToast(`Saved ${county.name} county content.`)}
                  className="adm-btn adm-btn--primary"
                >
                  Save County
                </button>
              </>
            )}

            {tab === "towns" && town && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                  <h3 className="adm-h2">{town.name}</h3>
                  <Link
                    href={publicHref("area", town.slug)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Preview /cleaning-{town.slug}
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="adm-field">
                    <label className="adm-label">Town Name</label>
                    <input
                      type="text"
                      value={town.name}
                      onChange={(e) => upsertTown({ ...town, name: e.target.value })}
                      className="adm-input"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">Parent County</label>
                    <input
                      type="text"
                      value={town.parentCountyName}
                      onChange={(e) =>
                        upsertTown({ ...town, parentCountyName: e.target.value })
                      }
                      className="adm-input"
                    />
                  </div>
                  <div className="adm-field sm:col-span-2">
                    <label className="adm-label">Region Badge Label</label>
                    <input
                      type="text"
                      value={town.regionLabel}
                      onChange={(e) => upsertTown({ ...town, regionLabel: e.target.value })}
                      className="adm-input"
                    />
                  </div>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Hero Description</label>
                  <textarea
                    rows={2}
                    value={town.description}
                    onChange={(e) => upsertTown({ ...town, description: e.target.value })}
                    className="adm-input"
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">
                    Intro Paragraphs (blank line between paragraphs)
                  </label>
                  <ListInput label="Town intro" by="paragraph" rows={4} value={town.intro} onChange={(intro) => upsertTown({ ...town, intro })} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">
                    Nearby Areas (comma separated)
                  </label>
                  <ListInput label="Town nearby areas" by="comma" value={town.nearbyAreas} onChange={(nearbyAreas) => upsertTown({ ...town, nearbyAreas })} />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Closing CTA Copy</label>
                  <textarea
                    rows={2}
                    value={town.closing}
                    onChange={(e) => upsertTown({ ...town, closing: e.target.value })}
                    className="adm-input"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div className="adm-field">
                    <label className="adm-label">SEO Meta Title</label>
                    <input
                      type="text"
                      value={town.metaTitle}
                      onChange={(e) => upsertTown({ ...town, metaTitle: e.target.value })}
                      className="adm-input"
                    />
                  </div>
                  <div className="adm-field">
                    <label className="adm-label">
                      SEO Meta Description
                    </label>
                    <input
                      type="text"
                      value={town.metaDescription}
                      onChange={(e) =>
                        upsertTown({ ...town, metaDescription: e.target.value })
                      }
                      className="adm-input"
                    />
                  </div>
                </div>
                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => onToast(`Saved ${town.name} town content.`)}
                    className="adm-btn adm-btn--primary"
                  >
                    Save Town
                  </button>
                  <ConfirmDelete
                    key={town.slug}
                    onConfirm={() => {
                      deleteTown(town.slug);
                      setSelectedSlug(data.towns[0]?.slug ?? "");
                      onToast(`Removed ${town.name}.`);
                    }}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminBlogMediaTab({ onToast }: { onToast: (msg: string) => void }) {
  const {
    data,
    upsertBlogPost,
    deleteBlogPost,
    migrateGrandRankerPosts,
    addMediaItem,
    deleteMediaItem,
  } = useCms();
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft" | "migrated">(
    "all"
  );
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [grSearch, setGrSearch] = useState("");

  const categories = useMemo(
    () => Array.from(new Set(data.blogPosts.map((p) => p.category))).sort(),
    [data.blogPosts]
  );

  const filteredPosts = data.blogPosts.filter((p) => {
    if (statusFilter === "published" && !p.published) return false;
    if (statusFilter === "draft" && p.published) return false;
    if (statusFilter === "migrated" && p.migratedFrom !== "grandranker") return false;
    if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return `${p.title} ${p.slug} ${p.category} ${p.excerpt} ${p.tags.join(" ")}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  const existingSlugs = useMemo(
    () => new Set(data.blogPosts.map((p) => p.slug)),
    [data.blogPosts]
  );

  const migratedCount = COMPANION_BLOG_ARTICLES.filter((a) =>
    existingSlugs.has(a.slug)
  ).length;

  const filteredGrandRanker = COMPANION_BLOG_ARTICLES.filter((a) => {
    if (!grSearch.trim()) return true;
    const q = grSearch.trim().toLowerCase();
    return `${a.title} ${a.slug}`.toLowerCase().includes(q);
  });

  async function handleMediaUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const preview = await readImagePreviewCompressed(file, 960, 0.8);
      addMediaItem({
        id: createId("media"),
        label: file.name,
        url: preview,
        source: "uploaded-preview",
        addedAt: new Date().toISOString().slice(0, 10),
      });
      if (editing) setEditing({ ...editing, featuredImage: preview });
      onToast(`Uploaded ${file.name} to local media preview library.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="adm-pagehead">
        <div>
          <h1 className="adm-title">Blog &amp; Media CMS</h1>
          <p className="adm-sub">
            Create/edit articles, configure SEO metadata, migrate GrandRanker draft stubs, and
            preview uploaded images.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: createId("post"),
              slug: `new-article-${Date.now().toString(36)}`,
              title: "",
              excerpt: "",
              author: data.site.shortName,
              publishedAt: new Date().toISOString(),
              category: "Cleaning Tips",
              tags: ["cleaning tips"],
              featuredImage: "/images/blog-weekly.jpg",
              seoTitle: "",
              seoDescription: "",
              published: false,
              content: "## Heading\n\nWrite your article here…",
            })
          }
          className="adm-btn adm-btn--primary"
        >
          <Plus className="w-4 h-4" />
          New Blog Post
        </button>
      </div>

      {editing && (
        <div className="adm-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
            <h3 className="adm-h2">
              {data.blogPosts.some((p) => p.id === editing.id)
                ? "Edit Blog Post"
                : "New Blog Post"}
            </h3>
            {editing.sourceUrl && (
              <a
                href={editing.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="adm-btn"
              >
                Open GrandRanker Source
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="adm-field">
              <label className="adm-label">Title</label>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Slug</label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                className="adm-input font-mono"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Category</label>
              <input
                type="text"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Author</label>
              <input
                type="text"
                value={editing.author}
                onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Published Date</label>
              <input
                type="date"
                value={editing.publishedAt.slice(0, 10)}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    publishedAt: e.target.value
                      ? `${e.target.value}T09:00:00Z`
                      : editing.publishedAt,
                  })
                }
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Tags (comma separated)</label>
              <ListInput label="Tags" by="comma" value={editing.tags} onChange={(tags) => setEditing({ ...editing, tags })} />
            </div>
          </div>

          <ImagePickerField
            label="Featured Image"
            value={editing.featuredImage}
            onChange={(url) => setEditing({ ...editing, featuredImage: url })}
            onToast={onToast}
          />

          <div className="adm-field">
            <label className="adm-label">Excerpt</label>
            <textarea
              rows={2}
              value={editing.excerpt}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              className="adm-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border">
            <div className="adm-field">
              <label className="adm-label">SEO Title</label>
              <input
                type="text"
                value={editing.seoTitle}
                placeholder="Defaults to post title"
                onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                className="adm-input"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">SEO Description</label>
              <input
                type="text"
                value={editing.seoDescription}
                placeholder="Defaults to excerpt"
                onChange={(e) =>
                  setEditing({ ...editing, seoDescription: e.target.value })
                }
                className="adm-input"
              />
            </div>
          </div>

          <div className="adm-field">
            <label className="adm-label">Markdown Body</label>
            <textarea
              rows={8}
              value={editing.content}
              onChange={(e) => setEditing({ ...editing, content: e.target.value })}
              className="adm-input font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              />
              Published
            </label>
            <button
              type="button"
              onClick={() => {
                const post = {
                  ...editing,
                  slug: slugify(editing.slug),
                  seoTitle: editing.seoTitle || editing.title,
                  seoDescription: editing.seoDescription || editing.excerpt,
                };
                const problem = firstError(blogPostSchema, post);
                if (problem) return toast.error(problem);
                if (data.blogPosts.some((p) => p.id !== post.id && p.slug === post.slug)) {
                  return toast.error("Another article already uses that URL slug.");
                }
                upsertBlogPost(post);
                onToast(`Saved blog post: ${editing.title}`);
                setEditing(null);
              }}
              className="adm-btn adm-btn--primary"
            >
              Save Post
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="adm-btn"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="adm-filters flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search blog posts by title, slug, tag…"
            aria-label="Search blog posts"
            className="adm-input !pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | "published" | "draft" | "migrated")
          }
          aria-label="Filter posts by status"
          className="adm-input !w-auto"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="migrated">GrandRanker Migrated</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter posts by category"
          className="adm-input !w-auto"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <span className="text-xs text-muted whitespace-nowrap">
          {filteredPosts.length} of {data.blogPosts.length}
        </span>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="adm-card adm-empty">
          <p className="text-sm font-semibold text-foreground">No matching blog posts</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setCategoryFilter("all");
            }}
            className="adm-btn"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPosts.map((post) => (
            <div
              key={post.slug}
              className="adm-card flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-sm text-foreground">{post.title}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      post.published
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {post.published ? "Published" : "Draft"}
                  </span>
                  {post.migratedFrom === "grandranker" && (
                    <span className="rounded-full bg-teal-light px-2 py-0.5 text-[10px] font-semibold text-teal">
                      GrandRanker stub
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted mt-0.5">
                  /blog/{post.slug} · {post.category} · {post.publishedAt.slice(0, 10)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing({ ...post, tags: [...post.tags] })}
                  className="adm-input"
                >
                  Edit
                </button>
                <ConfirmDelete
                  onConfirm={() => {
                    deleteBlogPost(post.slug);
                    onToast(`Deleted ${post.title}`);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* GrandRanker Companion Blog Migration Panel */}
      <div className="rounded-2xl border border-teal/30 bg-surface-teal/30 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="adm-h2">
              GrandRanker Companion Blog Migration ({migratedCount} /{" "}
              {COMPANION_BLOG_ARTICLES.length})
            </h3>
            <p className="text-xs text-muted mt-1 max-w-2xl">
              Imports real article titles, URLs, and dates from{" "}
              <code>blog.propertiesmaidclean.co.uk</code> as <strong>unpublished draft stubs</strong>{" "}
              so you can paste verified full text before publishing. No article bodies are invented.
            </p>
          </div>
          <button
            type="button"
            disabled={migratedCount === COMPANION_BLOG_ARTICLES.length}
            onClick={() => {
              const count = migrateGrandRankerPosts();
              onToast(
                count > 0
                  ? `Imported ${count} GrandRanker draft stubs (unpublished).`
                  : "All 33 GrandRanker articles are already imported."
              );
            }}
            className="adm-btn"
          >
            {migratedCount === COMPANION_BLOG_ARTICLES.length
              ? "All 33 Migrated"
              : `Migrate All Missing (${COMPANION_BLOG_ARTICLES.length - migratedCount})`}
          </button>
        </div>

        <div className="h-2 rounded-full bg-white border border-border overflow-hidden">
          <div
            className="h-full bg-teal transition-all"
            style={{
              width: `${Math.round((migratedCount / COMPANION_BLOG_ARTICLES.length) * 100)}%`,
            }}
          />
        </div>

        <div className="relative max-w-sm">
          <Search
            className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={grSearch}
            onChange={(e) => setGrSearch(e.target.value)}
            placeholder="Filter companion articles…"
            aria-label="Filter GrandRanker articles"
            className="adm-input !pl-9"
          />
        </div>

        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {filteredGrandRanker.map((item) => {
            const already = existingSlugs.has(item.slug);
            return (
              <div
                key={item.slug}
                className="adm-input"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-foreground truncate">{item.title}</p>
                  <p className="text-[11px] text-muted truncate">
                    {item.slug}
                    {item.lastmod ? ` · updated ${item.lastmod}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium hover:border-teal"
                  >
                    Live
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {already ? (
                    <button
                      type="button"
                      onClick={() => {
                        const found = data.blogPosts.find((p) => p.slug === item.slug);
                        if (found) setEditing({ ...found, tags: [...found.tags] });
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold text-emerald-900"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Edit Draft
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const count = migrateGrandRankerPosts([item.slug]);
                        if (count > 0) {
                          onToast(`Migrated draft stub: ${item.title}`);
                        }
                      }}
                      className="adm-btn adm-btn--primary"
                    >
                      Migrate Stub
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Media Library */}
      <div className="adm-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="adm-h2">Media Library Preview</h3>
          <label className="adm-btn">
            <UploadCloud className="w-4 h-4" />
            Upload Image (Preview)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleMediaUpload}
              className="sr-only"
            />
          </label>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {data.mediaLibrary.map((m) => (
            <div key={m.id} className="rounded-xl border border-border overflow-hidden bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.label} className="h-24 w-full object-cover" />
              <div className="p-2 flex items-center justify-between gap-1">
                <p className="text-[11px] font-medium truncate">{m.label}</p>
                {m.source === "uploaded-preview" && (
                  <button
                    type="button"
                    onClick={() => window.confirm(`Delete the image "${m.label}"?`) && deleteMediaItem(m.id)}
                    aria-label="Delete uploaded image"
                    className="text-red-700 shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminReviewsFaqsTab({ onToast }: { onToast: (msg: string) => void }) {
  const { data, updateSite, upsertReview, deleteReview, upsertFaq, deleteFaq } = useCms();
  const [revSearch, setRevSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState<"all" | "5" | "4" | "3" | "2" | "1">("all");
  const [faqSearch, setFaqSearch] = useState("");

  const filteredReviews = data.reviews.filter((r) => {
    if (ratingFilter !== "all" && String(r.starRating) !== ratingFilter) return false;
    if (revSearch.trim()) {
      const q = revSearch.trim().toLowerCase();
      return `${r.author} ${r.comment} ${r.area ?? ""} ${r.service ?? ""}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  const filteredFaqs = data.faqs.filter((f) => {
    if (!faqSearch.trim()) return true;
    const q = faqSearch.trim().toLowerCase();
    return `${f.question} ${f.answer}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8">
      <PageHead
        title="Reviews and FAQs"
        description="Rating figures, customer reviews and homepage questions."
      />
      {/* Aggregate Google Rating Summary */}
      <div className="adm-card space-y-4">
        <div>
          <h2 className="adm-h2">
            Google Aggregate Rating Stats
          </h2>
          <p className="text-xs text-muted">
            Keep aligned with your live Google Business Profile (currently 4.5★ / 156 reviews /
            150 five-star ratings).
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="adm-field">
            <label className="adm-label">Average Rating</label>
            <input
              type="text"
              value={data.site.ratingValue}
              onChange={(e) => updateSite({ ratingValue: e.target.value })}
              className="adm-input font-bold"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">Total Review Count</label>
            <input
              type="text"
              value={data.site.ratingCount}
              onChange={(e) => updateSite({ ratingCount: e.target.value })}
              className="adm-input font-bold"
            />
          </div>
          <div className="adm-field">
            <label className="adm-label">5-Star Ratings Count</label>
            <input
              type="text"
              value={data.site.fiveStarCount}
              onChange={(e) => updateSite({ fiveStarCount: e.target.value })}
              className="adm-input font-bold"
            />
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="adm-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="adm-h2">
              Testimonials &amp; Embedded Reviews ({data.reviews.length})
            </h2>
            <p className="text-xs text-muted">
              Only add real, verified customer reviews. Tag optional Area &amp; Service pills
              displayed on <code>/reviews</code> and homepage cards.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              upsertReview({
                reviewId: createId("rev"),
                author: "[Verified Customer Name]",
                profilePhotoUrl: "",
                starRating: 5,
                comment: "[Paste verified Google review text here]",
                area: "",
                service: "",
                createTime: new Date().toISOString(),
                updateTime: new Date().toISOString(),
              });
              onToast("Added review placeholder — edit with verified Google text.");
            }}
            className="adm-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Verified Review
          </button>
        </div>

        <div className="adm-filters flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={revSearch}
              onChange={(e) => setRevSearch(e.target.value)}
              placeholder="Search author, quote, area, or service…"
              aria-label="Search reviews"
              className="adm-input !pl-9"
            />
          </div>
          <select
            value={ratingFilter}
            onChange={(e) =>
              setRatingFilter(e.target.value as "all" | "5" | "4" | "3" | "2" | "1")
            }
            aria-label="Filter reviews by rating"
            className="adm-input !w-auto"
          >
            <option value="all">All star ratings</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={String(n)}>
                {n} stars
              </option>
            ))}
          </select>
        </div>

        {filteredReviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-foreground">No matching reviews</p>
            <button
              type="button"
              onClick={() => {
                setRevSearch("");
                setRatingFilter("all");
              }}
              className="adm-btn"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReviews.map((r) => (
              <div key={r.reviewId} className="rounded-xl border border-border p-4 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={r.author}
                    onChange={(e) => upsertReview({ ...r, author: e.target.value })}
                    aria-label="Reviewer name"
                    className="w-full min-w-0 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold sm:w-auto sm:min-w-[160px] sm:flex-1"
                  />
                  <select
                    value={r.starRating}
                    onChange={(e) =>
                      upsertReview({
                        ...r,
                        starRating: Number(e.target.value) as 1 | 2 | 3 | 4 | 5,
                      })
                    }
                    aria-label="Star rating"
                    className="adm-input !w-auto flex-1 sm:flex-none"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} stars
                      </option>
                    ))}
                  </select>
                  <ConfirmDelete
                    onConfirm={() => {
                      deleteReview(r.reviewId);
                      onToast("Removed review.");
                    }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={r.area ?? ""}
                    placeholder="Area tag (optional, e.g. Luton, London)"
                    onChange={(e) => upsertReview({ ...r, area: e.target.value })}
                    aria-label="Review area"
                    className="adm-input"
                  />
                  <input
                    type="text"
                    value={r.service ?? ""}
                    placeholder="Service tag (optional, e.g. End of Tenancy)"
                    onChange={(e) => upsertReview({ ...r, service: e.target.value })}
                    aria-label="Review service"
                    className="adm-input"
                  />
                </div>
                <textarea
                  rows={2}
                  value={r.comment}
                  onChange={(e) => upsertReview({ ...r, comment: e.target.value })}
                  aria-label="Review text"
                  className="adm-input"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAQs */}
      <div className="adm-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="adm-h2">
            Homepage FAQs ({data.faqs.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              upsertFaq({
                id: createId("faq"),
                question: "New FAQ question?",
                answer: "Add verified answer here.",
              });
              onToast("Added FAQ item.");
            }}
            className="adm-btn adm-btn--primary"
          >
            <Plus className="w-3.5 h-3.5" />
            Add FAQ
          </button>
        </div>

        <div className="relative max-w-md">
          <Search
            className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={faqSearch}
            onChange={(e) => setFaqSearch(e.target.value)}
            placeholder="Search FAQs…"
            aria-label="Search FAQs"
            className="adm-input !pl-9"
          />
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm font-semibold text-foreground">No matching FAQs</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <div key={faq.id} className="rounded-xl border border-border p-4 space-y-2">
                <input
                  type="text"
                  value={faq.question}
                  onChange={(e) => upsertFaq({ ...faq, question: e.target.value })}
                  className="adm-input"
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => upsertFaq({ ...faq, answer: e.target.value })}
                  className="adm-input"
                />
                <ConfirmDelete
                  label="Remove FAQ"
                  onConfirm={() => {
                    deleteFaq(faq.id);
                    onToast("Deleted FAQ.");
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminSettingsTab({ onToast }: { onToast: (msg: string) => void }) {
  const { data, adminSession, importDataJson, resetAllData } = useCms();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);

  function handleImport(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importDataJson(String(reader.result ?? ""));
      if (res.ok) toast.success("Restoring website content from the backup.");
      else toast.error(`Import failed: ${res.error}`);
    };
    reader.readAsText(file);
  }

  async function handlePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const { error } = await backend.changePassword(current, next).catch(() => ({
      error: "Could not reach the server.",
    }));
    setBusy(false);
    if (error) return toast.error(error);
    setCurrent("");
    setNext("");
    onToast("Password changed. Other devices have been signed out.");
  }

  return (
    <div className="space-y-6">
      <PageHead title="Settings" description="Your password and content backups." />

      <form onSubmit={handlePassword} className="adm-card space-y-4">
        <h2 className="adm-h2">Change password</h2>
        <p className="text-sm text-muted">Signed in as {adminSession?.email}.</p>
        <input type="email" autoComplete="username" value={adminSession?.email ?? ""} readOnly hidden />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div className="adm-field">
            <label htmlFor="pw-current" className="adm-label">Current password</label>
            <input id="pw-current" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} className="adm-input" />
          </div>
          <div className="adm-field">
            <label htmlFor="pw-next" className="adm-label">New password (10 characters or more)</label>
            <input id="pw-next" type="password" autoComplete="new-password" required minLength={10} value={next} onChange={(e) => setNext(e.target.value)} className="adm-input" />
          </div>
        </div>
        <button type="submit" disabled={busy} className="adm-btn adm-btn--primary disabled:opacity-60">
          {busy ? "Saving…" : "Change password"}
        </button>
      </form>

      <div className="adm-card space-y-4">
        <h2 className="adm-h2">Backup and restore</h2>
        <p className="text-sm text-muted">
          The download holds your website content and your customer records, so keep it somewhere
          private. Restoring puts back website content only; customer records are left as they are.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              downloadCmsJson(data);
              onToast("Backup downloaded.");
            }}
            className="adm-btn adm-btn--primary"
          >
            <Download className="w-4 h-4" />
            Download backup
          </button>
          <label className="adm-btn">
            <Upload className="w-4 h-4 text-teal" />
            Restore from backup
            <input
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={async () => {
              if (!window.confirm("Reset all website text, prices, blog posts, reviews and cleaners to the original versions? Bookings, enquiries and applications are kept.")) return;
              try {
                await resetAllData();
                onToast("Website content reset to the original versions.");
              } catch {
                toast.error("Could not reset. Check the connection and try again.");
              }
            }}
            className="adm-btn adm-btn--danger"
          >
            <RotateCcw className="w-4 h-4" />
            Reset website content
          </button>
        </div>
      </div>
    </div>
  );
}
