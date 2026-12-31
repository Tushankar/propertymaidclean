import { Suspense } from "react";
import { Clock, Mail, Phone, ShieldCheck } from "lucide-react";
import { SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Section, T } from "@/components/cms/Editable";
import { QuoteFormWithQuery } from "@/components/QuoteFormWithQuery";
import { LiveQuoteHero, LiveQuoteProse } from "@/components/CmsSyncedSections";
import { SiteLink, SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";
import { WhatsAppIcon } from "@/components/BrandIcons";

export const generateMetadata = () => pageMetadata("/get-quote");

export default async function GetQuotePage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/get-quote`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Get a Free Quote | ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Get a Free Quote", path: "/get-quote" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <Section cms="quote.hero" className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-14 pb-12 border-b border-border text-center">
        <LiveQuoteHero />
      </Section>

      <Section cms="quote.intro" className="py-8 bg-white border-b border-border">
        <LiveQuoteProse />
      </Section>

      <Section cms="quote.form" className="py-14 bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-sm">
              <Suspense fallback={<div className="py-12 text-center text-sm text-muted">Loading quote form…</div>}>
                <QuoteFormWithQuery />
              </Suspense>
            </div>
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="rounded-3xl border border-primary/15 bg-surface-blush p-6">
              <h2 className="text-lg font-bold text-foreground mb-4">
                <T path="copy.quote.sidebar.heading" />
              </h2>
              <ul className="space-y-4">
                <li>
                  <SiteLink to="phone"  className="flex items-start gap-3 group">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-xs group-hover:bg-primary group-hover:text-white transition-colors">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-foreground group-hover:text-primary">
                        <SiteValue field="phone" />
                      </span>
                      <span className="block text-xs text-muted">Main line</span>
                    </span>
                  </SiteLink>
                </li>
                <li>
                  <SiteLink to="mobile"  className="flex items-start gap-3 group">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-xs group-hover:bg-primary group-hover:text-white transition-colors">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-foreground group-hover:text-primary">
                        <SiteValue field="mobile" />
                      </span>
                      <span className="block text-xs text-muted">Mobile</span>
                    </span>
                  </SiteLink>
                </li>
                <li>
                  <SiteLink to="whatsapp"
                    
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 group"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-whatsapp text-white shadow-xs">
                      <WhatsAppIcon className="w-4 h-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-foreground group-hover:text-whatsapp">
                        WhatsApp Us
                      </span>
                      <span className="block text-xs text-muted"><SiteValue field="mobile" /></span>
                    </span>
                  </SiteLink>
                </li>
                <li>
                  <SiteLink to="email"  className="flex items-start gap-3 group">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-xs group-hover:bg-primary group-hover:text-white transition-colors">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-foreground group-hover:text-primary">
                        Email Us
                      </span>
                      <span className="block text-xs text-muted break-all"><SiteValue field="email" /></span>
                    </span>
                  </SiteLink>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-teal-light bg-surface-teal p-6">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-teal" aria-hidden="true" />
                <h3 className="text-sm font-bold text-foreground"><T path="copy.quote.sidebar.hours" /></h3>
              </div>
              <p className="text-sm text-muted"><SiteValue field="serviceDays" /></p>
              <p className="text-sm font-semibold text-foreground"><SiteValue field="serviceTime" /></p>
            </div>

            <div className="rounded-3xl border border-border bg-white p-6 space-y-2.5">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
                <ShieldCheck className="w-4 h-4 text-teal" aria-hidden="true" />
                <T path="copy.quote.guarantees.heading" />
              </p>
              <ul className="text-xs text-muted space-y-1.5 list-disc pl-4">
                {[1, 2, 3, 4].map((n) => (
                  <li key={n}><T path={`copy.quote.guarantees.point.${n}`} /></li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
