"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download, Globe, Sparkles } from "lucide-react";
import { useCms } from "../CmsProvider";
import type { SeoPageConfig } from "@/data/cms-schema";
import { SITE } from "@/data/site";
import { downloadTextFile } from "@/lib/browser-utils";
import { buildSitemap } from "@/lib/content/sitemap";
import { buildOrganizationNode } from "@/lib/seo";
import { toast } from "@/lib/toast";
import { DEMO } from "@/lib/demo/flag";
import { ConversionFunnel, LeadsChart } from "./AdminCharts";
import { TrafficPanels, useTraffic } from "./Traffic";
import { Empty, Panel, PickList } from "./kit";
import { BarList } from "./viz";

export function AdminSeoAiTab({ onToast }: { onToast: (msg: string) => void }) {
  const { data, upsertSeoPage, updateAiVisibility } = useCms();
  const [selectedId, setSelectedId] = useState(data.seoPages[0]?.id ?? "");
  const [subTab, setSubTab] = useState<"pages" | "schema" | "sitemap" | "llms">("pages");
  const [copiedSchema, setCopiedSchema] = useState(false);

  const active = data.seoPages.find((p) => p.id === selectedId) ?? data.seoPages[0];

  const sitemapXml = useMemo(() => {
    const entries = buildSitemap(data)
      .map((entry) => `  <url>\n    <loc>${entry.url}</loc>\n  </url>`)
      .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
  }, [data]);

  const liveSchemaJson = useMemo(() => {
    const org = {
      ...buildOrganizationNode(),
      name: data.site.name,
      telephone: data.site.phone,
      email: data.site.email,
      description: data.site.description,
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: data.site.ratingValue,
        reviewCount: data.site.ratingCount,
        bestRating: "5",
        worstRating: "1",
      },
    };
    return JSON.stringify({ "@context": "https://schema.org", ...org }, null, 2);
  }, [data.site]);

  return (
    <div className="space-y-6">
      <div className="adm-pagehead">
        <div>
          <h1 className="adm-title">SEO &amp; AI Visibility</h1>
          <p className="adm-sub">
            Manage page titles, meta descriptions, keywords, schema JSON-LD, sitemap.xml, and{" "}
            <code>llms.txt</code> AI summaries.
          </p>
        </div>
        <div className="adm-seg">
          {(
            [
              { id: "pages", label: "Meta & Keywords" },
              { id: "schema", label: "Schema JSON-LD" },
              { id: "sitemap", label: "Sitemap XML" },
              { id: "llms", label: "llms.txt / AI" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className="adm-seg-btn"
              aria-pressed={subTab === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === "pages" && active && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="min-w-0 lg:col-span-4">
            <PickList
              label="Page to edit"
              value={active.id}
              onChange={setSelectedId}
              options={data.seoPages.map((p) => ({ value: p.id, label: `${p.label} (${p.path})` }))}
            />
            <div className="hidden space-y-1.5 lg:block">
            {data.seoPages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full rounded-xl border px-4 py-2.5 text-left ${
                  p.id === active.id
                    ? "border-primary bg-surface-blush text-primary font-semibold"
                    : "border-border bg-white text-foreground"
                }`}
              >
                <p className="text-sm">{p.label}</p>
                <p className="text-[11px] font-mono text-muted">{p.path}</p>
              </button>
            ))}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-border bg-white p-6 space-y-5">
            {/* Live Google SERP preview */}
            <div className="rounded-xl border border-border bg-surface p-4 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-light inline-flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                Live Search Preview
              </p>
              <p className="text-xs text-emerald-700 font-mono truncate">
                {SITE.url}
                {active.path === "/" ? "" : active.path}
              </p>
              <p className="text-lg font-medium text-blue-700 leading-snug line-clamp-1">
                {active.title}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                {active.description}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="adm-field sm:col-span-2">
                <div className="flex justify-between">
                  <label className="adm-label">Meta Title</label>
                  <span className="text-[11px] text-muted-light">{active.title.length}/65 chars</span>
                </div>
                <input
                  type="text"
                  value={active.title}
                  onChange={(e) => upsertSeoPage({ ...active, title: e.target.value })}
                  className="adm-input"
                />
              </div>
              <div className="adm-field sm:col-span-2">
                <div className="flex justify-between">
                  <label className="adm-label">Meta Description</label>
                  <span className="text-[11px] text-muted-light">{active.description.length}/160 chars</span>
                </div>
                <textarea
                  rows={2}
                  value={active.description}
                  onChange={(e) => upsertSeoPage({ ...active, description: e.target.value })}
                  className="adm-input"
                />
              </div>
              <div className="adm-field sm:col-span-2">
                <label className="adm-label">Keywords (comma-separated)</label>
                <input
                  type="text"
                  value={active.keywords}
                  onChange={(e) => upsertSeoPage({ ...active, keywords: e.target.value })}
                  className="adm-input"
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">Schema Type</label>
                <select
                  value={active.schemaType}
                  onChange={(e) =>
                    upsertSeoPage({
                      ...active,
                      schemaType: e.target.value as SeoPageConfig["schemaType"],
                    })
                  }
                  className="adm-input"
                >
                  <option value="LocalBusiness">LocalBusiness / ProfessionalService</option>
                  <option value="WebPage">WebPage</option>
                  <option value="Service">Service</option>
                  <option value="FAQPage">FAQPage</option>
                  <option value="Blog">Blog</option>
                  <option value="AboutPage">AboutPage</option>
                  <option value="ContactPage">ContactPage</option>
                </select>
              </div>
              <div className="adm-field">
                <label className="adm-label">OG Image Path</label>
                <input
                  type="text"
                  value={active.ogImage}
                  onChange={(e) => upsertSeoPage({ ...active, ogImage: e.target.value })}
                  className="adm-input"
                />
              </div>
              <div className="adm-field sm:col-span-2">
                <label className="text-xs font-semibold text-muted inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  AI Visibility Summary (for LLMs / generative search)
                </label>
                <textarea
                  rows={2}
                  value={active.aiSummary}
                  onChange={(e) => upsertSeoPage({ ...active, aiSummary: e.target.value })}
                  className="adm-input"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={active.includeInSitemap}
                  onChange={(e) => upsertSeoPage({ ...active, includeInSitemap: e.target.checked })}
                />
                Include in sitemap.xml
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={active.noIndex}
                  onChange={(e) => upsertSeoPage({ ...active, noIndex: e.target.checked })}
                />
                Set noindex (hide from search engines)
              </label>
            </div>

            <button
              type="button"
              onClick={() => onToast(`Saved SEO config for ${active.path}.`)}
              className="adm-btn adm-btn--primary"
            >
              Save SEO Settings
            </button>
            <p className="text-[11px] text-muted-light">
              Note: SSR <code>&lt;meta&gt;</code> tags use static defaults until wired to a server
              CMS database + Next.js <code>generateMetadata()</code>. Export JSON to apply edits.
            </p>
          </div>
        </div>
      )}

      {subTab === "schema" && (
        <div className="adm-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="adm-h2">
                Live LocalBusiness JSON-LD Schema Preview
              </h3>
              <p className="text-xs text-muted">
                Generated directly from your current CMS contact details, hours, and ratings.
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(liveSchemaJson);
                  setCopiedSchema(true);
                  window.setTimeout(() => setCopiedSchema(false), 2000);
                  onToast("Copied JSON-LD schema.");
                } catch {
                  toast.error("Could not copy.");
                }
              }}
              className="adm-btn"
            >
              {copiedSchema ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSchema ? "Copied" : "Copy JSON-LD"}
            </button>
          </div>
          <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-300 font-mono leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
            {liveSchemaJson}
          </pre>
        </div>
      )}

      {subTab === "sitemap" && (
        <div className="adm-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="adm-h2">
                Generated sitemap.xml Preview
              </h3>
              <p className="text-xs text-muted">
                Includes enabled core pages, all services, counties, towns, and published blog posts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadTextFile("sitemap.xml", sitemapXml, "application/xml");
                onToast("Downloaded sitemap.xml.");
              }}
              className="adm-btn adm-btn--primary"
            >
              <Download className="w-3.5 h-3.5" />
              Download sitemap.xml
            </button>
          </div>
          <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-sky-200 font-mono leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
            {sitemapXml}
          </pre>
        </div>
      )}

      {subTab === "llms" && (
        <div className="adm-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="adm-h2">
                llms.txt &amp; Robots / Analytics IDs
              </h3>
              <p className="text-xs text-muted">
                Edit your AI-readable site summary (served live from <code>/llms.txt</code> once
                committed or wired via a Route Handler).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadTextFile("llms.txt", data.aiVisibility.llmsTxt, "text/plain");
                onToast("Downloaded llms.txt.");
              }}
              className="adm-btn adm-btn--primary"
            >
              <Download className="w-3.5 h-3.5" />
              Download llms.txt
            </button>
          </div>

          <div className="adm-field">
            <label className="adm-label">GA4 Measurement ID (not used for the visitor figures)</label>
            <input
              type="text"
              value={data.aiVisibility.ga4MeasurementId}
              onChange={(e) => updateAiVisibility({ ga4MeasurementId: e.target.value })}
              className="w-full max-w-xs rounded-xl border border-border px-3.5 py-2 text-sm font-mono"
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">llms.txt Content</label>
            <textarea
              rows={14}
              value={data.aiVisibility.llmsTxt}
              onChange={(e) => updateAiVisibility({ llmsTxt: e.target.value })}
              className="w-full rounded-xl border border-border p-3.5 text-xs font-mono leading-relaxed"
            />
          </div>

          <div className="adm-field">
            <label className="adm-label">robots.txt Draft</label>
            <textarea
              rows={5}
              value={data.aiVisibility.robotsTxt}
              onChange={(e) => updateAiVisibility({ robotsTxt: e.target.value })}
              className="w-full rounded-xl border border-border p-3.5 text-xs font-mono"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminAnalyticsTab() {
  const { data } = useCms();
  const traffic = useTraffic();

  const bookingsByService = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of data.services) counts.set(s.shortTitle, 0);
    for (const b of data.bookings) {
      const svc = data.services.find((s) => s.slug === b.serviceSlug);
      const label = svc?.shortTitle ?? b.serviceTitle;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [data.bookings, data.services]);

  const bookingsByStatus = useMemo(() => {
    const statuses = ["new", "quoted", "confirmed", "assigned", "completed", "cancelled"] as const;
    return statuses.map((st) => ({
      status: st,
      count: data.bookings.filter((b) => b.status === st).length,
    }));
  }, [data.bookings]);

  const publishedBlogs = data.blogPosts.filter((b) => b.published).length;
  const draftBlogs = data.blogPosts.length - publishedBlogs;
  const migratedBlogs = data.blogPosts.filter((b) => b.migratedFrom === "grandranker").length;
  const placeholderCleaners = data.cleaners.filter((c) => c.isPlaceholder).length;
  const pricedServices = data.services.filter((s) => !s.isCustomQuoteOnly).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="adm-title">Analytics</h1>
        <p className="adm-sub">
          {DEMO
            ? "Visitors, requests and bookings. This preview shows sample figures."
            : "Visitors, requests and bookings. Every figure is counted, none are estimated."}
        </p>
      </div>

      <TrafficPanels traffic={traffic} />

      <div className="adm-grid adm-grid--main">
        <LeadsChart />
        <ConversionFunnel />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Panel title="Bookings by service">
          {data.bookings.length === 0 ? (
            <Empty title="No bookings yet" text="Services are compared once bookings arrive." />
          ) : (
            <>
              <BarList
                head={["Service", "Bookings"]}
                rows={bookingsByService
                  .filter(([, count]) => count > 0)
                  .map(([label, count]) => ({ label, value: count, share: `${Math.round((count / data.bookings.length) * 100)}%` }))}
              />
              {bookingsByService.some(([, count]) => count === 0) && (
                <p className="viz-note">
                  No bookings yet: {bookingsByService.filter(([, count]) => count === 0).map(([label]) => label).join(", ")}.
                </p>
              )}
            </>
          )}
        </Panel>
        <Panel title="Bookings by status">
          {data.bookings.length === 0 ? (
            <Empty title="No bookings yet" text="Statuses are counted once bookings arrive." />
          ) : (
            <BarList
              head={["Status", "Bookings"]}
              rows={bookingsByStatus.map((item) => ({
                label: item.status[0].toUpperCase() + item.status.slice(1),
                value: item.count,
                share: `${Math.round((item.count / data.bookings.length) * 100)}%`,
              }))}
            />
          )}
        </Panel>
      </div>

      <Panel title="Website content" flush>
        <dl className="viz-facts">
          {(
            [
              ["Services with a published price", `${pricedServices} of ${data.services.length}`],
              ["County and town pages", data.counties.length + data.towns.length],
              ["Published blog posts", `${publishedBlogs} (${draftBlogs} draft${draftBlogs === 1 ? "" : "s"})`],
              ["GrandRanker posts moved over", `${migratedBlogs} of 33`],
              ["Placeholder cleaner profiles", placeholderCleaners],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
