import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, Star } from "lucide-react";
import { REVIEWS_PAGE_CONTENT } from "@/data/pages";
import { LiveReviewsSection } from "@/components/CmsSyncedSections";
import { COUNTY_LINKS, SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Section, T } from "@/components/cms/Editable";
import { SiteValue } from "@/components/Site";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/reviews");

export default async function ReviewsPage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/reviews`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Customer Reviews | ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "Reviews", path: "/reviews" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <Section cms="reviews.hero" className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-14 pb-16 border-b border-border text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
            <T path="copy.reviews.hero.kicker" />
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4">
            <T path="copy.reviews.hero.heading" />
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto mb-10">
            <T path="copy.reviews.hero.subheading" />
          </p>

          <div className="inline-flex flex-wrap items-center justify-center gap-6 sm:gap-10 rounded-3xl border border-border bg-white px-8 py-6 shadow-sm">
            {REVIEWS_PAGE_CONTENT.stats.map((stat, idx) => (
              <div key={stat.id} className="flex items-center gap-6 sm:gap-10">
                {idx > 0 && (
                  <span className="hidden sm:block h-12 w-px bg-border" aria-hidden="true" />
                )}
                <div className="text-center">
                  <p
                    className={`text-4xl sm:text-5xl font-bold ${
                      idx === 2 ? "text-primary" : "text-foreground"
                    }`}
                  >
                    <SiteValue field={idx === 0 ? "ratingValue" : idx === 1 ? "ratingCount" : "fiveStarCount"} />
                  </p>
                  {idx === 0 && (
                    <div className="flex justify-center gap-0.5 mt-1" aria-label="4.5 out of 5 stars">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= 4
                              ? "text-amber-400 fill-amber-400"
                              : "text-amber-400 fill-amber-400/50"
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  )}
                  <p className="text-xs sm:text-sm text-muted mt-1"><T path={`copy.reviews.hero.stat.${idx + 1}`} /></p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section cms="reviews.intro" className="py-12 bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-base text-foreground/85 leading-relaxed">
          {REVIEWS_PAGE_CONTENT.prose.map((_, i) => (
            <p key={i}><T path={`copy.reviews.intro.${i + 1}`} /></p>
          ))}
        </div>
      </Section>

      <Section as="div" cms="reviews.list">
      <LiveReviewsSection
        title={<T path="copy.reviews.list.heading" />}
        subtitle={<T path="copy.reviews.list.subheading" />}
        maxVisible={20}
        showAllLink={false}
        className="bg-white"
      />

      <div className="text-center pb-10">
        <a
          href={SITE.googlePlaceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
        >
          <T path="copy.reviews.list.button" />
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
      </Section>

      {/* Review request card with real QR code */}
      <Section cms="reviews.request" className="py-14 bg-surface border-y border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-white p-8 sm:p-10 shadow-xs flex flex-col md:flex-row items-center gap-8">
            <figure className="shrink-0 text-center">
              <Image
                src="/images/review-qr.png"
                alt="QR code linking to the Properties Maid Clean Google review profile"
                width={176}
                height={176}
                className="w-40 h-40 sm:w-44 sm:h-44 rounded-2xl border border-border bg-white p-2 object-contain"
              />
              <figcaption className="mt-2 text-xs text-muted max-w-[180px] mx-auto">
                <T path="copy.reviews.request.caption" />
              </figcaption>
            </figure>
            <div className="text-center md:text-left">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
                <T path="copy.reviews.request.heading" />
              </h2>
              <p className="text-muted leading-relaxed mb-6">
                <T path="copy.reviews.request.subheading" />
              </p>
              <a
                href={SITE.googlePlaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover transition-colors"
              >
                <T path="copy.reviews.request.button" />
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </Section>

      <Section cms="reviews.cta" className="py-16 bg-primary text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-3"><T path="copy.reviews.cta.heading" /></h2>
          <p className="text-white/90 mb-8"><T path="copy.reviews.cta.subheading" /></p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/get-quote"
              className="inline-flex items-center rounded-full bg-white px-7 py-3.5 text-sm font-bold text-primary hover:bg-surface-blush transition-colors"
            >
              <T path="copy.reviews.cta.primary" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center rounded-full border-2 border-white/80 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition-colors"
            >
              <T path="copy.reviews.cta.secondary" />
            </Link>
          </div>
        </div>
      </Section>

      <Section cms="reviews.areas" className="py-12 bg-surface text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-foreground mb-4">
            <T path="copy.reviews.areas.heading" />
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {COUNTY_LINKS.map((c) => (
              <Link
                key={c.slug}
                href={c.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs sm:text-sm font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
