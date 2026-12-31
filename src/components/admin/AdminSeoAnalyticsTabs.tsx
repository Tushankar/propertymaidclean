"use client";

import { useMemo, useState } from "react";
import { BarChart3, Check, Copy, Download, Globe, Info, Sparkles } from "lucide-react";
import { useCms } from "../CmsProvider";
import type { SeoPageConfig } from "@/data/cms-schema";
import { SITE } from "@/data/site";
import { downloadTextFile } from "@/lib/browser-utils";
import { buildSitemap } from "@/lib/content/sitemap";
import { buildOrganizationNode } from "@/lib/seo";
import { toast } from "@/lib/toast";
import { ConversionFunnel, LeadsChart } from "./AdminCharts";
import { useSampleData } from "./sample-data";
import { Empty, Panel } from "./kit";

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
          <div className="lg:col-span-4 space-y-1.5">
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
          <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-emerald-300 font-mono leading-relaxed">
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
          <pre className="max-h-[420px] overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-sky-200 font-mono leading-relaxed">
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
            <label className="adm-label">GA4 Measurement ID (stub config)</label>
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
  const { loaded: hasSampleData } = useSampleData();

  const bookingsByService = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of data.services) counts.set(s.shortTitle, 0);
    for (const b of data.bookings) {
      const svc = data.services.find((s) => s.slug === b.serviceSlug);
      const label = svc?.shortTitle ?? b.serviceTitle;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [data.bookings, data.services]);

  const bookingsByStatus = useMemo(() => {
    const statuses = ["new", "quoted", "confirmed", "assigned", "completed", "cancelled"] as const;
    return statuses.map((st) => ({
      status: st,
      count: data.bookings.filter((b) => b.status === st).length,
    }));
  }, [data.bookings]);

  const maxSvc = Math.max(1, ...bookingsByService.map(([, c]) => c));
  const maxSt = Math.max(1, ...bookingsByStatus.map((s) => s.count));

  const publishedBlogs = data.blogPosts.filter((b) => b.published).length;
  const draftBlogs = data.blogPosts.length - publishedBlogs;
  const migratedBlogs = data.blogPosts.filter((b) => b.migratedFrom === "grandranker").length;
  const placeholderCleaners = data.cleaners.filter((c) => c.isPlaceholder).length;
  const pricedServices = data.services.filter((s) => !s.isCustomQuoteOnly).length;

  const totalLeads = data.enquiries.length + data.bookings.length;
  const bookingSharePct =
    totalLeads > 0 ? Math.round((data.bookings.length / totalLeads) * 100) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="adm-title">Analytics &amp; Operational Metrics</h1>
        <p className="adm-sub">
          Strictly live browser-store metrics only — no invented visitor counts or fake charts.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-teal-light bg-surface-teal/70 px-4 py-3 text-xs text-teal">
        <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Traffic analytics not connected yet:</strong> Wire GA4 Data API (ID{" "}
          <code>{data.aiVisibility.ga4MeasurementId || "G-XXXXXXXX"}</code> discovered on the live
          blog subdomain), Plausible, or Vercel Analytics into{" "}
          <code>fetchAnalyticsOverviewStub()</code> in <code>src/lib/api-stubs.ts</code> to
          show real visitor numbers. The enquiry and booking charts below already work.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-dashed border-border bg-white p-5">
          <p className="adm-label">Visitors (30d)</p>
          <p className="text-2xl font-bold text-muted-light mt-1">Not connected</p>
          <p className="text-[11px] text-muted-light mt-0.5">Connect GA4 / Plausible</p>
        </div>
        <div className="adm-card">
          <p className="adm-label">Contact Enquiries</p>
          <p className="text-3xl font-bold text-foreground mt-1">{data.enquiries.length}</p>
          <p className="text-[11px] text-primary mt-0.5">
            {data.enquiries.filter((e) => e.status === "new").length} awaiting reply
          </p>
        </div>
        <div className="adm-card">
          <p className="adm-label">Bookings / Quotes</p>
          <p className="text-3xl font-bold text-foreground mt-1">{data.bookings.length}</p>
          <p className="text-[11px] text-teal mt-0.5">
            {data.bookings.filter((b) => b.status === "confirmed" || b.status === "assigned" || b.status === "completed").length} confirmed/active
          </p>
        </div>
        <div className="adm-card">
          <p className="adm-label">Booking Share of Leads</p>
          <p className="text-3xl font-bold text-foreground mt-1">
            {bookingSharePct !== null ? `${bookingSharePct}%` : "—"}
          </p>
          <p className="text-[11px] text-muted-light mt-0.5">
            {totalLeads > 0 ? `${data.bookings.length} of ${totalLeads} local leads` : "Submit a test lead to compute"}
          </p>
        </div>
      </div>

      {hasSampleData && (
        <p className="rounded-xl bg-surface-blush px-4 py-3 text-sm text-muted">
          These figures include sample data. Remove it from the Dashboard to see your own records only.
        </p>
      )}

      <LeadsChart />
      <ConversionFunnel />

      {/* Live Bar Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="adm-card space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" aria-hidden="true" />
            <h3 className="font-bold text-foreground">Bookings by Service</h3>
          </div>
          {data.bookings.length === 0 ? (
            <p className="text-xs text-muted py-8 text-center rounded-xl bg-surface border border-dashed border-border">
              No bookings submitted yet. Submit a test booking on <code>/book</code> to see live bars.
            </p>
          ) : (
            <div className="space-y-3">
              {bookingsByService.map(([label, count]) => (
                <div key={label} className="adm-field">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-foreground">{label}</span>
                    <span className="font-bold text-primary">{count}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-surface overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${(count / maxSvc) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="adm-card space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal" aria-hidden="true" />
            <h3 className="font-bold text-foreground">Bookings by Status</h3>
          </div>
          <div className="space-y-3">
            {bookingsByStatus.map((item) => (
              <div key={item.status} className="adm-field">
                <div className="flex justify-between text-xs">
                  <span className="font-medium capitalize text-foreground">{item.status}</span>
                  <span className="font-bold text-teal">{item.count}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-surface overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal transition-all"
                    style={{ width: `${(item.count / maxSt) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Panel title="Visitors over time">
        <Empty
          title="Visitor tracking is not connected"
          text="Visitor numbers and visit-to-enquiry rates appear once an analytics service such as Plausible or GA4 is connected. None are estimated here."
        />
      </Panel>

      {/* Content & Readiness metrics */}
      <div className="adm-card">
        <h3 className="font-bold text-foreground mb-4">CMS Content Readiness (Live Counts)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
          <div className="rounded-xl bg-surface p-4">
            <p className="text-2xl font-bold text-primary">{pricedServices}/{data.services.length}</p>
            <p className="text-xs text-muted mt-1">Services w/ Published Price</p>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <p className="text-2xl font-bold text-teal">{data.counties.length + data.towns.length}</p>
            <p className="text-xs text-muted mt-1">County &amp; Town Pages</p>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <p className="adm-title">{publishedBlogs}</p>
            <p className="text-xs text-muted mt-1">Published Blogs ({draftBlogs} drafts)</p>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <p className="adm-title">{migratedBlogs}/33</p>
            <p className="text-xs text-muted mt-1">GrandRanker Migrated</p>
          </div>
          <div className="rounded-xl bg-surface p-4">
            <p className="text-2xl font-bold text-amber-700">{placeholderCleaners}</p>
            <p className="text-xs text-muted mt-1">Placeholder Cleaner Profiles</p>
          </div>
        </div>
      </div>
    </div>
  );
}
