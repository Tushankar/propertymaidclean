import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Phone } from "lucide-react";
import { SERVICE_PROSE, SERVICE_WHY_US } from "@/data/services";
import { COUNTY_LINKS, SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Section, T } from "@/components/cms/Editable";
import { TrustBadges } from "@/components/TrustBadges";
import { BeforeAfterSection } from "@/components/BeforeAfterSection";
import { ShareBar } from "@/components/ShareBar";
import { LiveServiceJumpLinks, LiveServicesGrid } from "@/components/CmsSyncedSections";
import { SiteLink, SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/services");

export default async function ServicesPage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/services`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Cleaning Services London & Home Counties | ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#services`,
        name: `Cleaning Services by ${SITE.shortName}`,
        itemListElement: content.services.map((s, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Service",
            name: s.title,
            serviceType: s.serviceType,
            url: `${SITE.url}/services/${s.slug}`,
            provider: { "@id": `${SITE.url}/#organization` },
          },
        })),
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <Section cms="services.hero" className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-14 pb-16 sm:pt-20 sm:pb-20 border-b border-border text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            <T path="copy.services.hero.kicker" />
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-5">
            <T path="copy.services.hero.heading" />
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto leading-relaxed mb-8">
            <T path="copy.services.hero.subheading" />
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/get-quote"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-primary-hover transition-colors"
            >
              <T path="copy.services.hero.primary" />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center rounded-full border border-border bg-white px-7 py-3.5 text-base font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <T path="copy.services.hero.secondary" />
            </Link>
          </div>
        </div>
      </Section>

      <TrustBadges />

      <Section cms="services.intro" className="py-12 bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-base text-foreground/85 leading-relaxed">
          {SERVICE_PROSE.map((_, i) => (
            <p key={i}><T path={`copy.services.intro.${i + 1}`} /></p>
          ))}
        </div>
      </Section>

      {/* Jump links */}
      <nav
        aria-label="Jump to cleaning service"
        className="bg-surface border-b border-border py-4"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-center gap-2">
          <LiveServiceJumpLinks />
        </div>
      </nav>

      {/* All 9 Services Grid (live-synced with /admin CMS edits) */}
      <Section cms="services.grid" className="py-20 bg-white">
        <LiveServicesGrid />
      </Section>

      <BeforeAfterSection />

      {/* Why choose us */}
      <Section cms="services.why" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-foreground text-center mb-10">
            <T path="copy.services.why.heading" />
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICE_WHY_US.map((item, i) => (
              <div
                key={item.id}
                className="rounded-2xl border border-border bg-surface p-6 text-center"
              >
                <span className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary-light text-primary">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-bold text-foreground mb-1.5"><T path={`copy.services.why.title.${i + 1}`} /></h3>
                <p className="text-sm text-muted leading-relaxed"><T path={`copy.services.why.text.${i + 1}`} /></p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section cms="services.cta" className="py-16 bg-primary text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">
            <T path="copy.services.cta.heading" />
          </h2>
          <p className="text-white/90 text-base sm:text-lg mb-8">
            <T path="copy.services.cta.subheading" />
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/get-quote"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm sm:text-base font-bold text-primary hover:bg-surface-blush transition-colors"
            >
              <T path="copy.services.cta.button" />
            </Link>
            <SiteLink to="phone"
              
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <SiteValue field="phone" />
            </SiteLink>
            <SiteLink to="mobile"
              
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-white/10 transition-colors"
            >
              <SiteValue field="mobile" />
            </SiteLink>
          </div>
        </div>
      </Section>

      {/* Service areas */}
      <Section cms="services.areas" className="py-12 bg-surface border-t border-border text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground mb-2"><T path="copy.services.areas.heading" /></h2>
          <p className="text-muted text-sm mb-6">
            <T path="copy.services.areas.subheading" />
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {COUNTY_LINKS.map((c) => (
              <Link
                key={c.slug}
                href={c.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ShareBar
          url={pageUrl}
          title={`Professional Cleaning Services — ${SITE.shortName}`}
          description="Regular, deep, end of tenancy, Airbnb and commercial cleaning across London and the Home Counties."
        />
      </div>
    </>
  );
}
