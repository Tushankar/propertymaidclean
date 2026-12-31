import Link from "next/link";
import { MapPin, Phone, ShieldCheck } from "lucide-react";
import { COUNTY_LINKS, SITE } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { CmsImage, Section, T } from "@/components/cms/Editable";
import {
  LiveAboutHero,
  LiveAboutStats,
  LiveAboutStory,
  LiveAboutTeam,
} from "@/components/CmsSyncedSections";
import { SiteLink, SiteValue } from "@/components/Site";
import { LiveAboutValues } from "@/components/AboutValues";
import { pageMetadata } from "@/lib/content/metadata";
import { getPublicContent } from "@/lib/content/repository";
import { toSiteConfig } from "@/lib/content/site-config";

export const generateMetadata = () => pageMetadata("/about");


export default async function AboutPage() {
  const content = await getPublicContent();
  const pageUrl = `${SITE.url}/about`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(toSiteConfig(content.site), content.services),
      buildWebsiteNode(),
      {
        "@type": "AboutPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `About ${SITE.shortName}`,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema(
        [
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ],
        pageUrl
      ),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />

      <Section cms="about.hero" className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-14 pb-16 border-b border-border text-center">
        <LiveAboutHero />
      </Section>

      <Section cms="about.stats" className="bg-primary text-white py-12">
        <LiveAboutStats />
      </Section>

      <Section cms="about.story" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal mb-2">
              <T path="copy.about.story.kicker" />
            </p>
            <LiveAboutStory />
            <Link
              href="/contact"
              className="mt-8 inline-flex items-center rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white hover:bg-primary-hover transition-colors shadow-sm"
            >
              <T path="copy.about.story.button" />
            </Link>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl border border-border">
              <CmsImage
                path="copy.about.story.image"
                alt="Bright clean interior prepared by Properties Maid Clean"
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-5 rounded-2xl border border-border bg-white p-4 shadow-lg flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground"><T path="copy.about.story.badgeTitle" /></p>
                <p className="text-xs text-muted"><T path="copy.about.story.badgeText" /></p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section cms="about.values" className="py-20 bg-surface border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
              <T path="copy.about.values.kicker" />
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              <T path="copy.about.values.heading" />
            </h2>
          </div>
          <LiveAboutValues />
        </div>
      </Section>

      <Section cms="about.team" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal mb-2">
            <T path="copy.about.team.kicker" />
          </p>
          <LiveAboutTeam />
          <div className="flex flex-wrap justify-center gap-3">
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className="inline-flex items-center gap-2 rounded-full bg-surface-blush px-5 py-2 text-sm font-semibold text-primary"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <T path={`copy.about.team.badge.${n}`} />
              </span>
            ))}
          </div>
        </div>
      </Section>

      <Section cms="about.areas" className="py-12 bg-surface border-t border-border text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            <T path="copy.about.areas.heading" />
          </h2>
          <p className="text-muted text-sm mb-6">
            <T path="copy.about.areas.subheading" />
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-6">
            <Link
              href="/services"
              className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <T path="copy.about.areas.services" />
            </Link>
            <Link
              href="/reviews"
              className="rounded-full border border-border bg-white px-5 py-2 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
            >
              <T path="copy.about.areas.reviews" />
            </Link>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {COUNTY_LINKS.map((c) => (
              <Link
                key={c.slug}
                href={c.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-1.5 text-xs sm:text-sm font-medium text-foreground hover:border-primary hover:text-primary"
              >
                <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </Section>

      <Section cms="about.cta" className="py-16 bg-primary text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">
            <T path="copy.about.cta.heading" />
          </h2>
          <p className="text-white/90 text-base sm:text-lg mb-8">
            <T path="copy.about.cta.subheading" />
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/get-quote"
              className="rounded-full bg-white px-7 py-3.5 text-sm sm:text-base font-bold text-primary hover:bg-surface-blush"
            >
              <T path="copy.about.cta.button" />
            </Link>
            <SiteLink to="phone"
              
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-white/10"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              Call <SiteValue field="phone" />
            </SiteLink>
          </div>
        </div>
      </Section>
    </>
  );
}
