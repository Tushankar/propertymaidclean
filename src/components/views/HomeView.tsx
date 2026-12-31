"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { COUNTY_LINKS } from "@/data/site";
import { publicHref } from "@/lib/content/href";
import { BeforeAfterSection } from "../BeforeAfterSection";
import { ImageButton, Section, T } from "../cms/Editable";
import { useCms } from "../CmsProvider";
import { PageMotion } from "../PageMotion";
import { LiveFaqs, LiveHomePricingStrip, LiveReviewsSection } from "../CmsSyncedSections";
import { QuoteBookingForm } from "../QuoteBookingForm";
import { ServiceIcon } from "../ServiceIcon";
import { ShareBar } from "../ShareBar";
import { useSite } from "../Site";
import { TrustBadges } from "../TrustBadges";
import { WhatsAppIcon } from "@/components/BrandIcons";

export function HomeView() {
  const { data } = useCms();
  const site = useSite();
  const { home } = data;
  const featuredServices = data.services.filter((s) => s.featuredOnHome);
  const additionalServices = data.services.filter((s) => !s.featuredOnHome);
  const regular = data.services.find((s) => s.slug === "regular-cleaning");
  const tenancy = data.services.find((s) => s.slug === "end-of-tenancy-cleaning");

  return (
    <PageMotion>
      {/* Hero — bright, crisp, high-contrast light editorial split */}
      <Section cms="home.hero" className="hero-glow relative overflow-hidden bg-gradient-to-br from-surface-blush via-white to-surface-teal/65 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Link
              href="/reviews"
              className="enter inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-4 py-1.5 shadow-xs hover:border-amber-300 transition-colors"
            >
              <span className="star-pop flex gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i <= 4
                        ? "text-amber-400 fill-amber-400"
                        : "text-amber-400 fill-amber-400/50"
                    }`}
                  />
                ))}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-foreground">
                {site.rating.value} stars · {site.rating.count} Google reviews
              </span>
            </Link>

            <div className="enter-children space-y-3 [--delay:90ms]">
              <p className="text-sm font-semibold uppercase tracking-widest text-teal"><T path="home.welcome" /></p>
              <h1 className="text-3xl sm:text-5xl xl:text-[3.35rem] font-bold text-foreground tracking-tight leading-[1.08]">
                <T path="home.headline" /> <span className="accent-underline text-primary"><T path="home.headlineAccent" /></span>
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl pt-2"><T path="home.subheading" /></p>
            </div>

            <div className="enter flex flex-col sm:flex-row flex-wrap gap-3 pt-1 [--delay:340ms]">
              <Link
                href="/book"
                className="btn-shine inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-primary-hover transition-all"
              >
                <T path="copy.home.hero.primary" />
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/professionals"
                className="inline-flex items-center justify-center rounded-full border border-border bg-white px-7 py-3.5 text-base font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <T path="copy.home.hero.secondary" />
              </Link>
              <a
                href={site.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3.5 text-base font-semibold text-white hover:opacity-95 transition-opacity sm:hidden md:inline-flex"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <T path="copy.home.hero.whatsapp" />
              </a>
            </div>

            <ul className="enter-children flex flex-wrap gap-2.5 pt-2 [--delay:440ms]">
              {home.badges.map((badge, i) => (
                <li
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <T path={`home.badges.${i}`} />
                </li>
              ))}
            </ul>
          </div>

          <div className="enter lg:col-span-5 relative [--delay:150ms]">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/4.3] w-full overflow-hidden rounded-3xl shadow-2xl border border-white">
              <Image
                src={home.heroImage || "/images/home-hero.jpg"}
                alt="Sunlit spotless living room cleaned by Properties Maid Clean"
                fill
                priority
                data-parallax="hero"
                unoptimized={!home.heroImage.startsWith("/")}
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="hero-zoom object-cover"
              />
              <ImageButton path="home.heroImage" />
            </div>

            <div className="enter float-soft mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-5 rounded-2xl border border-border bg-white p-4 shadow-lg flex items-center gap-3.5 max-w-[260px] [--delay:600ms]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-blush text-primary">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground leading-tight">
                  From {regular?.priceFrom ?? "£25"} / hour
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Regular, office &amp; Airbnb{tenancy && ` · EOT from ${tenancy.priceFrom}`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <TrustBadges />

      {/* Team + Review Highlights */}
      <Section cms="home.highlights" className="py-16 bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5" data-reveal="left">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-lg border border-border bg-white">
              <Image
                src={home.teamImage || "/images/home-team.jpg"}
                alt="Friendly Properties Maid Clean team of DBS-checked professional cleaners"
                fill
                data-parallax
                unoptimized={!home.teamImage.startsWith("/")}
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-top"
              />
              <ImageButton path="home.teamImage" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 data-reveal className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              <T path="home.highlightsHeading" />
            </h2>
            <p data-reveal className="text-muted mb-6"><T path="home.highlightsSubheading" /></p>

            <div data-stagger="scale" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.highlights.map((item) => (
                <figure
                  key={item.id}
                  className="lift rounded-2xl border border-border bg-white p-5 shadow-xs hover:shadow-md flex flex-col gap-2"
                >
                  <div
                    className="flex gap-0.5"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < item.rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-200"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="text-sm text-foreground/90 leading-relaxed">
                    &ldquo;<T path={`highlights.${item.id}.quote`} />&rdquo;
                  </blockquote>
                  <figcaption className="mt-auto text-xs font-medium text-muted-light">
                    — <T path={`highlights.${item.id}.name`} />, verified Google review
                  </figcaption>
                </figure>
              ))}
            </div>

            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary mt-6 hover:text-primary-hover transition-colors"
            >
              <T path="home.highlightsCta" />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      {/* Awards */}
      <Section cms="home.awards" className="py-10 bg-white border-b border-border" aria-label="Awards and accreditations">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p data-reveal className="text-xs font-semibold uppercase tracking-widest text-muted-light mb-6">
            <T path="copy.home.awards.kicker" />
          </p>
          <div data-stagger="pop" className="flex flex-wrap items-center justify-center gap-10 sm:gap-16">
            {site.awards.map((award) => {
              const img = (
                <Image
                  src={award.image}
                  alt={award.title}
                  width={award.width}
                  height={award.height}
                  unoptimized={award.image.endsWith(".svg")}
                  className="h-24 w-auto object-contain"
                />
              );
              return award.href ? (
                <a
                  key={award.id}
                  href={award.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={award.title}
                  className="hover:opacity-90 transition-opacity"
                >
                  {img}
                </a>
              ) : (
                <div key={award.id}>{img}</div>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Services Bento (Featured 5 + remaining 4 so all 9 are discoverable from Home!) */}
      <Section cms="home.services" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
              <T path="copy.home.services.kicker" />
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
              <T path="home.servicesHeading" />
            </h2>
            <p className="text-muted text-base sm:text-lg">
              <T path="home.servicesSubheading" />
            </p>
          </div>

          <div data-stagger="scale" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredServices.map((service, idx) => (
              <Link
                key={service.slug}
                href={publicHref("services", service.slug)}
                className={`lift group relative overflow-hidden rounded-3xl min-h-[280px] flex flex-col justify-end border border-border shadow-xs hover:shadow-xl transition-all ${
                  idx === 0 ? "md:col-span-2" : ""
                }`}
              >
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  unoptimized={service.image.startsWith("data:")}
                  sizes={
                    idx === 0
                      ? "(max-width: 768px) 100vw, 66vw"
                      : "(max-width: 768px) 100vw, 33vw"
                  }
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"
                  aria-hidden="true"
                />
                <div className="relative p-6 sm:p-7">
                  <span className="inline-block rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-primary mb-3 shadow-xs">
                    {service.isCustomQuoteOnly ? "Custom quote" : `From ${service.priceFrom} ${service.priceUnit}`}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-1.5">
                    {service.title}
                  </h3>
                  <p className="text-slate-200 text-sm leading-relaxed max-w-xl">
                    {service.homeSummary ?? service.locationSummary}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Remaining 4 services row */}
          <div data-stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
            {additionalServices.map((service) => (
              <Link
                key={service.slug}
                href={publicHref("services", service.slug)}
                className="lift icon-wiggle group rounded-2xl border border-border bg-surface p-5 hover:bg-white hover:border-primary/40 hover:shadow-md flex flex-col"
              >
                <span className="wiggle flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary mb-3.5 group-hover:bg-primary group-hover:text-white transition-colors">
                  <ServiceIcon icon={service.icon} className="w-5 h-5" />
                </span>
                <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-xs text-muted leading-relaxed mb-3">
                  {service.locationSummary}
                </p>
                <span className="mt-auto text-xs font-semibold text-teal">
                  {service.isCustomQuoteOnly
                    ? "Custom quote →"
                    : `From ${service.priceFrom} ${service.priceUnit} →`}
                </span>
              </Link>
            ))}
          </div>

          <div data-stagger className="flex flex-wrap justify-center gap-4 mt-10">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-7 py-3 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <T path="copy.home.services.all" tokens={{ services: data.services.length }} />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full bg-surface-blush px-7 py-3 text-sm font-semibold text-primary hover:bg-primary-light transition-colors"
            >
              <T path="copy.home.services.pricing" />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      {/* Why Choose Us */}
      <Section cms="home.whyus" className="py-20 bg-surface border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <p data-reveal className="text-xs font-semibold uppercase tracking-widest text-teal mb-2">
              <T path="copy.home.whyus.kicker" />
            </p>
            <h2 data-reveal className="text-3xl sm:text-4xl font-bold text-foreground mb-3 leading-tight"><T path="home.whyUsHeading" /></h2>
            <p data-reveal className="text-muted text-base sm:text-lg mb-8"><T path="home.whyUsSubheading" /></p>

            <div data-stagger className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {home.whyUsPoints.map((point) => (
                <div key={point.id} className="icon-wiggle flex gap-3.5">
                  <span className="wiggle flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary mt-0.5">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold text-foreground text-base mb-1 leading-snug">
                      <T path={`home.whyUsPoints.${point.id}.title`} />
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      <T path={`home.whyUsPoints.${point.id}.description`} />
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              <T path="copy.home.whyus.link" />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="relative" data-reveal="right">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl border border-border bg-white">
              <Image
                src={home.whyUsImage || "/images/blog-choose.jpg"}
                unoptimized={!home.whyUsImage.startsWith("/")}
                alt="Properties Maid Clean team member managing a cleaning checklist online with a tablet"
                fill
                data-parallax
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              <ImageButton path="home.whyUsImage" />
            </div>
            <div className="float-soft mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-5 rounded-2xl border border-border bg-white p-4 shadow-lg flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                <Star className="w-6 h-6 fill-amber-400" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xl font-bold text-foreground leading-none">
                  {site.rating.value}★
                </p>
                <p className="text-xs text-muted mt-1">
                  <span data-count>{site.rating.count}</span> Google reviews
                </p>
              </div>
            </div>
            <div className="float-soft [animation-delay:-2.5s] hidden sm:flex absolute -top-5 -right-5 rounded-2xl bg-teal text-white p-4 shadow-lg items-center gap-3">
              <MapPin className="w-5 h-5" aria-hidden="true" />
              <div>
                <p data-count className="text-xl font-bold leading-none">{data.counties.length}</p>
                <p className="text-xs text-teal-light mt-1"><T path="copy.home.whyus.counties" /></p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Before / After Results */}
      <BeforeAfterSection />

      {/* Published Pricing Snapshot */}
      <Section cms="home.pricing" className="py-16 bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
                <T path="copy.home.pricing.kicker" />
              </p>
              <h2 className="text-3xl font-bold text-foreground">
                <T path="copy.home.pricing.heading" />
              </h2>
              <p className="text-muted text-sm sm:text-base mt-1">
                <T path="copy.home.pricing.subheading" />
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover shrink-0"
            >
              <T path="copy.home.pricing.link" />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <LiveHomePricingStrip />
        </div>
      </Section>

      <Section as="div" cms="home.reviews">
        <LiveReviewsSection
          title={<T path="copy.home.reviews.heading" />}
          subtitle={<T path="copy.home.reviews.subheading" />}
          maxVisible={6}
          className="bg-white"
        />
      </Section>

      {/* FAQ */}
      <Section cms="home.faq" className="py-20 bg-surface border-t border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
              <T path="home.faqHeading" />
            </h2>
            <p className="text-muted text-base sm:text-lg">
              <T path="home.faqSubheading" />
            </p>
          </div>
          <div data-reveal="scale">
            <LiveFaqs />
          </div>
        </div>
      </Section>

      {/* Primary CTA Band */}
      <Section cms="home.cta" className="cta-glow relative overflow-hidden py-16 bg-primary text-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left">
          <div data-reveal="left">
            <h2 className="text-3xl sm:text-4xl font-bold mb-2"><T path="home.ctaHeading" /></h2>
            <p className="text-white/90 text-base sm:text-lg max-w-xl"><T path="home.ctaSubheading" /></p>
          </div>
          <div data-stagger="pop" className="flex flex-wrap justify-center gap-3 shrink-0">
            <Link
              href="/get-quote"
              className="btn-shine inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm sm:text-base font-bold text-primary shadow-md hover:bg-surface-blush transition-colors"
            >
              <T path="home.ctaButtonText" />
            </Link>
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-white/10 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <T path="copy.home.cta.whatsapp" />
            </a>
            <a
              href={site.phoneHref}
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-6 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              {site.phone}
            </a>
          </div>
        </div>
      </Section>

      {/* Areas We Serve */}
      <Section cms="home.areas" className="py-16 bg-white border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p data-reveal className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-teal mb-2">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            <T path="copy.home.areas.kicker" />
          </p>
          <h2 data-reveal className="text-3xl font-bold text-foreground mb-3"><T path="copy.home.areas.heading" /></h2>
          <p data-reveal className="text-muted mb-8 max-w-xl mx-auto">
            <T path="copy.home.areas.subheading" />
          </p>

          <div data-stagger="pop" className="flex flex-wrap justify-center gap-2.5 mb-8">
            {COUNTY_LINKS.map((county) => (
              <Link
                key={county.slug}
                href={county.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary hover:bg-primary hover:text-white transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {county.name}
              </Link>
            ))}
          </div>

          <p className="text-xs font-semibold uppercase tracking-wider text-muted-light mb-3">
            <T path="copy.home.areas.towns" />
          </p>
          <div data-stagger="pop" className="flex flex-wrap justify-center gap-2">
            {data.towns.map((town) => (
              <Link
                key={town.slug}
                href={publicHref("area", town.slug)}
                className="rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-muted hover:bg-teal-light hover:text-teal transition-colors"
              >
                {town.name}
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* Inline Quote / Booking */}
      <Section cms="home.booking" className="py-20 bg-surface" id="book-online">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
              <T path="copy.home.booking.heading" />
            </h2>
            <p className="text-muted text-base sm:text-lg">
              <T path="copy.home.booking.subheading" />
            </p>
          </div>
          <div data-reveal="scale" className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-sm">
            <QuoteBookingForm idPrefix="home-quote" />
          </div>
        </div>
      </Section>

      <div data-reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ShareBar
          url={site.url}
          title={`${site.shortName} — Professional Cleaning Services`}
          description="Trusted cleaning services across London, Essex, Hertfordshire and the Home Counties."
        />
      </div>
    </PageMotion>
  );
}
