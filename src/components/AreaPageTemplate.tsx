"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BadgePoundSterling,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import {
  buildAreaFaqs,
  type CountyLocation,
  type TownLocation,
} from "@/data/locations";
import { COUNTY_LINKS, PUBLISHED_PRICES } from "@/data/site";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationNode,
  buildWebsiteNode,
} from "@/lib/seo";
import { JsonLd } from "./JsonLd";
import { TrustBadges } from "./TrustBadges";
import { ReviewsGrid } from "./ReviewsGrid";
import { FaqAccordion } from "./FaqAccordion";
import { QuoteBookingForm } from "./QuoteBookingForm";
import { ServiceIcon } from "./ServiceIcon";
import { ShareBar } from "./ShareBar";
import { publicHref } from "@/lib/content/href";
import { useCms } from "./CmsProvider";
import { useSite } from "./Site";
import { Unavailable } from "./Unavailable";
import { WhatsAppIcon } from "@/components/BrandIcons";

export function AreaPageTemplate({
  type,
  county: initialCounty,
  town: initialTown,
}: {
  type: "county" | "town";
  county?: CountyLocation;
  town?: TownLocation;
}) {
  const { data } = useCms();
  const site = useSite();
  // The page passes what the server knows; the store holds the owner's latest edits.
  const county = type === "county" ? data.counties.find((c) => c.slug === initialCounty?.slug) : undefined;
  const town = type === "town" ? data.towns.find((t) => t.slug === initialTown?.slug) : undefined;
  if (!county && !town) return <Unavailable />;

  const isCounty = county !== undefined;
  const name = isCounty ? county.name : town!.name;
  const countyLabel = isCounty ? county.county : town!.parentCountyName;
  const slug = isCounty ? county.slug : town!.slug;
  const path = `/cleaning-${slug}`;
  const canonicalUrl = `${site.url}${path}`;
  const description = isCounty ? county.description : town!.description;
  const localDetail = isCounty
    ? county.localDetail
    : `Serving ${town!.name} and surrounding ${town!.parentCountyName} areas including ${town!.nearbyAreas.join(", ")}. Available ${site.hours.serviceDays}, ${site.hours.serviceTime}.`;
  const intro = isCounty ? county.intro : town!.intro;
  const closing = isCounty ? county.closing : town!.closing;
  const nearbyAreas = isCounty ? county.nearbyAreas : town!.nearbyAreas;

  const faqs = buildAreaFaqs(name, countyLabel);
  const crumbs = isCounty
    ? [
        { name: "Home", path: "/" },
        { name: name, path },
      ]
    : [
        { name: "Home", path: "/" },
        { name: town!.parentCountyName.replace("Greater ", ""), path: `/cleaning-${town!.parentCountySlug}` },
        { name: name, path },
      ];

  const townChildren = isCounty && county.featuredTownSlugs
    ? data.towns.filter((t) => county.featuredTownSlugs?.includes(t.slug))
    : [];

  // Card wording comes from the published list; the figures come from the store.
  const publishedPriceCards = data.services
    .filter((svc) => !svc.isCustomQuoteOnly)
    .map((svc) => {
      const listed = PUBLISHED_PRICES.find((p) => p.serviceSlug === svc.slug);
      return {
        id: svc.slug,
        label: listed?.label ?? svc.shortTitle,
        from: svc.priceFrom,
        unit: svc.priceUnit,
        desc: listed?.desc ?? svc.locationSummary,
      };
    });

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationNode(site, data.services),
      buildWebsiteNode(),
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: `Cleaning Services in ${name} | ${site.shortName}`,
        description,
        isPartOf: { "@id": `${site.url}/#website` },
        about: { "@id": `${site.url}/#organization` },
      },
      {
        "@type": "Service",
        "@id": `${canonicalUrl}#service`,
        name: `Professional Cleaning Services in ${name}`,
        provider: { "@id": `${site.url}/#organization` },
        areaServed: {
          "@type": isCounty ? "AdministrativeArea" : "City",
          name: isCounty ? countyLabel : name,
        },
        description,
      },
      buildFaqSchema(
        faqs.map((f) => ({ question: f.q, answer: f.a })),
        canonicalUrl
      ),
      buildBreadcrumbSchema(crumbs, canonicalUrl),
    ],
  };

  return (
    <>
      <JsonLd data={schemaData} />

      {/* Breadcrumbs + Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-8 pb-16 sm:pt-10 sm:pb-20 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-muted">
              {crumbs.map((crumb, idx) => (
                <li key={crumb.path} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-muted-light" aria-hidden="true" />}
                  {idx === crumbs.length - 1 ? (
                    <span className="font-semibold text-foreground">{crumb.name}</span>
                  ) : (
                    <Link href={crumb.path} className="hover:text-primary transition-colors">
                      {crumb.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-4 py-1.5 text-xs sm:text-sm font-semibold text-primary">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {isCounty ? `Serving ${countyLabel}` : town!.regionLabel}
              </span>
              {!isCounty && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-light px-3 py-1.5 text-xs font-semibold text-teal">
                  Dedicated Local Area Guide
                </span>
              )}
              {town?.highlightAward && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  Three Best Rated Luton 2026
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight leading-[1.1] mb-5">
              Professional Cleaning Services in{" "}
              <span className="text-primary">{name}</span>
            </h1>

            <p className="text-base sm:text-xl text-muted leading-relaxed max-w-3xl mx-auto mb-3">
              {description}
            </p>
            <p className="text-sm sm:text-base text-muted-light max-w-2xl mx-auto mb-8">
              {localDetail}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="#location-quote"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-primary-hover transition-colors"
              >
                Get a Free Quote in {name}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={site.phoneHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-border bg-white px-7 py-3.5 text-sm sm:text-base font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
                {site.phone}
              </a>
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-whatsapp px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:opacity-95 transition-opacity"
              >
                <WhatsAppIcon className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <TrustBadges />

      {/* Luton award spotlight when applicable */}
      {town?.highlightAward && (
        <section className="py-10 bg-white border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-center gap-6 text-center sm:text-left">
            <a
              href={site.awards[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0"
            >
              <Image
                src={site.awards[0].image}
                alt={site.awards[0].title}
                width={110}
                height={110}
                unoptimized
                className="h-24 w-24 object-contain"
              />
            </a>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-800 mb-1">
                Award-Winning Local Service
              </p>
              <h2 className="text-xl font-bold text-foreground mb-1">
                Three Best Rated — Best Cleaning Services in Luton 2026
              </h2>
              <p className="text-sm text-muted">
                Also winner of Quality Business Awards 2025, with {site.rating.value}★ across{" "}
                {site.rating.count} verified Google reviews.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Review highlights */}
      <section className="py-12 bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" aria-hidden="true" />
            <h2 className="text-xl sm:text-2xl font-bold text-foreground text-center">
              Rated {site.rating.value}★ on Google by {site.rating.count} Customers
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.highlights.map((r) => (
              <figure
                key={r.id}
                className="rounded-2xl border border-border bg-white p-5 shadow-xs flex flex-col gap-2"
              >
                <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < r.rating ? "text-amber-400 fill-amber-400" : "text-slate-200"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="text-sm text-foreground/90 leading-relaxed">
                  &ldquo;{r.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-auto text-xs font-medium text-muted-light">
                  — {r.name}, verified Google review
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="text-center mt-6">
            <Link
              href="/reviews"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover"
            >
              Read all our Google reviews
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      {/* Local prose */}
      <section className="py-14 bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-base text-foreground/85 leading-relaxed">
          {intro.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
          <p>
            Properties Maid Clean is a professional, fully insured cleaning company serving{" "}
            {countyLabel} and the surrounding areas. Our DBS-checked team delivers a
            consistently high standard of cleaning for homeowners, landlords, letting agents,
            and businesses — with flexible scheduling available Monday to Sunday, 8am to 8pm.
          </p>
          <p>
            We offer a full range of cleaning services in {name}, including regular weekly
            and fortnightly home cleaning, one-off deep cleans, end of tenancy cleaning,
            post-construction cleaning, office and commercial cleaning, Airbnb and short-let
            turnaround cleans, carpet and upholstery cleaning, window cleaning, and gardening
            services.
          </p>
          <p>
            Every client is personally allocated a dedicated cleaner, so you always have the
            same trusted face in your home. Our satisfaction guarantee means that if you are
            not completely happy with the result, we will return and put it right at no extra
            charge.
          </p>
          <p className="font-medium text-foreground">{closing}</p>
          {town && (
            <p className="text-xs text-muted-light border-t border-border pt-4">
              {town.localContextNote}
            </p>
          )}
        </div>
      </section>

      {/* Featured towns on London & Bedfordshire */}
      {townChildren.length > 0 && (
        <section className="py-12 bg-surface-blush/60 border-b border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-foreground text-center mb-2">
              Dedicated Local Area Pages in {name}
            </h2>
            <p className="text-sm text-muted text-center mb-6">
              Explore cleaning services, published rates, and FAQs for key towns and districts.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {townChildren.map((t) => (
                <Link
                  key={t.slug}
                  href={publicHref("area", t.slug)}
                  className="group rounded-2xl border border-border bg-white p-5 hover:border-primary hover:shadow-sm transition-all flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-foreground group-hover:text-primary transition-colors">
                      Cleaning in {t.name}
                    </p>
                    <p className="text-xs text-muted mt-0.5 line-clamp-1">
                      {t.highlightAward
                        ? "Three Best Rated Luton 2026"
                        : `${t.parentCountyName} · Mon–Sun 8am–8pm`}
                    </p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-primary shrink-0 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Transparent Pricing */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Transparent Pricing in {name}
            </h2>
            <p className="text-muted">
              No hidden fees. No long-term contracts. Just honest, competitive rates.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {publishedPriceCards.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-border bg-white p-6 text-center hover:border-primary/40 hover:shadow-sm transition-all"
              >
                <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                  <BadgePoundSterling className="w-5 h-5" aria-hidden="true" />
                </span>
                <p className="text-sm font-medium text-muted mb-1">{item.label}</p>
                <p className="text-3xl font-bold text-foreground">{item.from}</p>
                <p className="text-xs font-medium text-primary mb-2.5">{item.unit}</p>
                <p className="text-sm text-muted">{item.desc}</p>
              </div>
            ))}
            <div className="rounded-2xl border border-dashed border-primary/40 bg-surface-blush/50 p-6 text-center flex flex-col items-center justify-center">
              <p className="text-sm font-semibold text-foreground mb-1">
                Post-Construction &amp; Windows
              </p>
              <p className="text-xs text-muted mb-3">
                Custom quoted based on property size and scope of work.
              </p>
              <a
                href="#location-quote"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Request your exact quote →
              </a>
            </div>
          </div>
          <p className="text-center text-sm text-muted mt-6">
            Prices vary by property size and frequency.{" "}
            <Link href="/pricing" className="font-semibold text-primary hover:underline">
              View full pricing guide →
            </Link>
          </p>
        </div>
      </section>

      {/* 9 Services */}
      <section className="py-16 bg-surface border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">
              Our Cleaning Services in {name}
            </h2>
            <p className="text-muted">
              From regular weekly cleans to specialist deep cleans, we cover every cleaning need
              across {countyLabel}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.services.map((service) => (
              <Link
                key={service.slug}
                href={publicHref("services", service.slug)}
                className="group rounded-2xl border border-border bg-white p-6 hover:border-primary/40 hover:shadow-md transition-all flex flex-col"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                  <ServiceIcon icon={service.icon} className="w-5 h-5" />
                </span>
                <h3 className="font-bold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed mb-4">
                  {service.locationSummary}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  {service.isCustomQuoteOnly
                    ? "Custom quote"
                    : `From ${service.priceFrom} ${service.priceUnit}`}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-6">
              Why {name} Chooses {site.shortName}
            </h2>
            <ul className="space-y-4">
              {[
                "Your own personally allocated cleaner — the same face every visit",
                "Fully insured and 100% DBS-checked staff for your peace of mind",
                "Your own client hub to manage bookings, communicate, and pay online",
                "Available Monday to Sunday, 8am–8pm — we work around your schedule",
                `${site.rating.value}-star Google rating from ${site.rating.count} verified customers across the region`,
                "No long-term contracts — flexible arrangements to suit you",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-teal shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="text-foreground/90">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-border bg-surface-blush/50 p-8 shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5" aria-label="4.5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-5 h-5 ${
                      n <= 4
                        ? "text-amber-400 fill-amber-400"
                        : "text-amber-400 fill-amber-400/50"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-bold text-foreground">
                {site.rating.value} / 5 ({site.rating.count} Google reviews)
              </span>
            </div>
            <blockquote className="text-foreground/90 italic text-base leading-relaxed mb-4">
              &ldquo;Been using Properties Maid Clean for a few months now and wanted to wait
              before leaving a review. I must say I&apos;ve been very happy with the service.
              Always professional, timely and the quality of cleaning is top notch. Would
              definitely recommend!&rdquo;
            </blockquote>
            <p className="text-sm font-semibold text-foreground">— Diamond D, Verified Google Review</p>
            <Link
              href="/reviews"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Read all verified reviews →
            </Link>
          </div>
        </div>
      </section>

      {/* Nearby Areas */}
      <section className="py-12 bg-surface border-y border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-xl font-bold text-foreground mb-4">
            Also Serving Areas Near {name}
          </h2>
          <div className="flex flex-wrap gap-2.5 justify-center mb-8">
            {nearbyAreas.map((areaName) => {
              const matchingTown = data.towns.find(
                (t) => t.name.toLowerCase() === areaName.toLowerCase()
              );
              const matchingCounty = data.counties.find(
                (c) => c.name.toLowerCase() === areaName.toLowerCase()
              );
              const match = matchingTown ?? matchingCounty;
              const targetHref = match ? publicHref("area", match.slug) : null;

              if (targetHref) {
                return (
                  <Link
                    key={areaName}
                    href={targetHref}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-teal-light px-4 py-1.5 text-sm font-medium text-teal hover:bg-teal hover:text-white transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {areaName}
                  </Link>
                );
              }
              return (
                <span
                  key={areaName}
                  className="inline-flex items-center gap-1.5 rounded-full bg-teal-light px-4 py-1.5 text-sm font-medium text-teal"
                >
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  {areaName}
                </span>
              );
            })}
          </div>

          <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">
            All Counties Covered
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {COUNTY_LINKS.filter((c) => c.href !== path).map((c) => (
              <Link
                key={c.slug}
                href={c.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-1.5 text-xs sm:text-sm font-medium text-foreground hover:border-primary hover:bg-surface-blush hover:text-primary transition-colors"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ReviewsGrid
        reviews={data.reviews}
        title={`Trusted by Clients Across ${countyLabel}`}
        subtitle="Real verified Google reviews from homeowners, landlords, and businesses."
        maxVisible={6}
        className="bg-white"
      />

      {/* FAQs */}
      <section className="py-16 bg-surface border-t border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Frequently Asked Questions
            </h2>
            <p className="text-muted">
              Everything you need to know about our cleaning services in {name}.
            </p>
          </div>
          <FaqAccordion items={faqs.map((f) => ({ question: f.q, answer: f.a }))} />
        </div>
      </section>

      {/* Quote form anchor */}
      <section id="location-quote" className="py-20 bg-foreground text-white scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">
              Get Your Free Quote in {name}
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mb-6">
              No obligation. No long-term contracts. Just reliable, insured cleaning.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-sm font-semibold text-white hover:opacity-95"
              >
                <WhatsAppIcon className="w-4 h-4" />
                WhatsApp Us
              </a>
              <a
                href={site.phoneHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                {site.phone}
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 sm:p-8 text-foreground shadow-xl">
            <QuoteBookingForm defaultPostcode={name} idPrefix={`area-${slug}`} compact />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ShareBar
          url={canonicalUrl}
          title={`Professional Cleaning Services in ${name} | ${site.shortName}`}
          description={description}
        />
      </div>
    </>
  );
}
