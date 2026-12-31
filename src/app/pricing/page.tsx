import { ArrowRight, Info, Phone } from "lucide-react";
import { PRICING_FACTORS } from "@/data/pages";
import { PRICING_FAQS } from "@/data/copy";
import { SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Section, T } from "@/components/cms/Editable";
import { TrustBadges } from "@/components/TrustBadges";
import { QuoteBookingForm } from "@/components/QuoteBookingForm";
import { LivePricingFaqs, LivePricingGrid } from "@/components/CmsSyncedSections";
import { SiteLink, SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/pricing");

export default async function PricingPage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/pricing`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Cleaning Prices | ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildFaqSchema(PRICING_FAQS, pageUrl),
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <Section cms="pricing.hero" className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-14 pb-16 border-b border-border text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            <T path="copy.pricing.hero.kicker" />
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4">
            <T path="copy.pricing.hero.heading" />
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed mb-7">
            <T path="copy.pricing.hero.subheading" />
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="#pricing-quote"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-primary-hover transition-colors shadow-sm"
            >
              <T path="copy.pricing.hero.button" />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <SiteLink to="phone"
              
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3.5 text-sm sm:text-base font-semibold text-foreground hover:border-primary"
            >
              <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
              <SiteValue field="phone" />
            </SiteLink>
          </div>
        </div>
      </Section>

      <TrustBadges />

      <Section cms="pricing.grid" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-2.5 rounded-2xl border border-teal-light bg-surface-teal/60 p-4 mb-10 text-sm text-teal">
            <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong><T path="copy.pricing.grid.noteTitle" /></strong> <T path="copy.pricing.grid.note" />
            </p>
          </div>

          <LivePricingGrid />
        </div>
      </Section>

      <Section cms="pricing.factors" className="py-16 bg-surface border-y border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              <T path="copy.pricing.factors.heading" />
            </h2>
            <p className="text-muted">
              <T path="copy.pricing.factors.subheading" />
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRICING_FACTORS.map((factor, i) => (
              <div
                key={factor.title}
                className="rounded-2xl border border-border bg-white p-6"
              >
                <h3 className="font-bold text-foreground mb-2"><T path={`copy.pricing.factors.title.${i + 1}`} /></h3>
                <p className="text-sm text-muted leading-relaxed"><T path={`copy.pricing.factors.text.${i + 1}`} /></p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section cms="pricing.faq" className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-foreground text-center mb-8">
            <T path="copy.pricing.faq.heading" />
          </h2>
          <LivePricingFaqs />
        </div>
      </Section>

      <Section cms="pricing.quote" id="pricing-quote" className="py-16 bg-surface border-t border-border scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              <T path="copy.pricing.quote.heading" />
            </h2>
            <p className="text-muted">
              <T path="copy.pricing.quote.subheading" />
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
            <QuoteBookingForm idPrefix="pricing-quote" />
          </div>
        </div>
      </Section>
    </>
  );
}
