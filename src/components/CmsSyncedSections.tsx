"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgePoundSterling, CheckCircle2 } from "lucide-react";
import { useCms } from "./CmsProvider";
import { T, useCopy } from "./cms/Editable";
import { PRICING_FAQS } from "@/data/copy";
import { ServiceIcon } from "./ServiceIcon";
import { publicHref } from "@/lib/content/href";
import { FaqAccordion } from "./FaqAccordion";
import { ReviewsGrid } from "./ReviewsGrid";

export function LivePricingGrid() {
  const { data } = useCms();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {data.services.map((svc) => (
        <article
          key={svc.slug}
          className={`rounded-2xl border p-6 flex flex-col ${
            svc.isCustomQuoteOnly
              ? "border-dashed border-primary/40 bg-surface-blush/40"
              : "border-border bg-white shadow-xs hover:border-primary/40 hover:shadow-md transition-all"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
              <BadgePoundSterling className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-medium text-muted-light">
              {svc.isCustomQuoteOnly ? "Tailored quote" : "Starting rate"}
            </span>
          </div>
          <h2 className="text-lg font-bold text-foreground mb-1">{svc.shortTitle}</h2>
          <p className="text-3xl font-bold text-primary mb-0.5">{svc.priceFrom}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-light mb-3">
            {svc.priceUnit}
          </p>
          <p className="text-sm text-muted mb-5">{svc.locationSummary}</p>
          <div className="mt-auto pt-4 border-t border-border flex items-center justify-between gap-2">
            <Link
              href={publicHref("services", svc.slug)}
              className="text-xs font-semibold text-teal hover:underline"
            >
              Service details →
            </Link>
            <Link
              href={`/book?service=${svc.slug}`}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              Book
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export function LiveHomePricingStrip() {
  const { data } = useCms();
  const priced = data.services.filter((s) => !s.isCustomQuoteOnly);

  return (
    <div data-stagger="pop" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
      {priced.map((item) => (
        <Link
          key={item.slug}
          href={publicHref("services", item.slug)}
          className="lift rounded-2xl border border-border bg-surface p-4 text-center hover:border-primary hover:bg-white hover:shadow-md transition-all"
        >
          <p className="text-xs font-medium text-muted mb-1 line-clamp-1">
            {item.shortTitle}
          </p>
          <p className="text-2xl font-bold text-foreground">{item.priceFrom}</p>
          <p className="text-[11px] font-semibold text-primary mt-0.5">
            {item.priceUnit}
          </p>
        </Link>
      ))}
    </div>
  );
}

export function LiveServicesGrid() {
  const { data } = useCms();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
      {data.services.map((service) => (
        <article
          key={service.slug}
          id={service.anchorId}
          className="group scroll-mt-28 rounded-3xl border border-border bg-white overflow-hidden shadow-xs hover:border-primary/40 hover:shadow-lg transition-all flex flex-col"
        >
          {service.slug !== service.anchorId && (
            <span id={service.slug} className="sr-only" aria-hidden="true" />
          )}
          <div className="relative aspect-[16/10] overflow-hidden bg-surface">
            <Image
              src={service.image}
              alt={service.imageAlt}
              fill
              unoptimized={service.image.startsWith("data:")}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-primary shadow-xs">
              {service.isCustomQuoteOnly
                ? "Custom quote"
                : `From ${service.priceFrom} ${service.priceUnit}`}
            </span>
          </div>

          <div className="p-6 flex-1 flex flex-col">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary mb-4">
              <ServiceIcon icon={service.icon} className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-foreground mb-2">{service.title}</h2>
            <p className="text-sm text-muted leading-relaxed mb-5">
              {service.description}
            </p>
            <ul className="space-y-2 mb-6">
              {service.features.map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle2
                    className="w-4 h-4 text-teal shrink-0"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-4 border-t border-border">
              <Link
                href={publicHref("services", service.slug)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover transition-colors"
              >
                Service Details
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <Link
                href={`/book?service=${service.slug}`}
                className="inline-flex items-center rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                Book Now
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function LivePricingFaqs() {
  const copy = useCopy();
  return (
    <FaqAccordion
      items={PRICING_FAQS.map((_, i) => ({
        question: copy(`pricing.faq.question.${i + 1}`),
        answer: copy(`pricing.faq.answer.${i + 1}`),
      }))}
    />
  );
}

export function LiveFaqs() {
  const { data } = useCms();
  return (
    <FaqAccordion
      items={data.faqs.map((f) => ({ question: f.question, answer: f.answer }))}
    />
  );
}

export function LiveAboutHero() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
        <T path="copy.about.hero.kicker" />
      </p>
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-5">
        <T path="about.headline" />{" "}
        <span className="text-primary"><T path="about.headlineAccent" /></span>
      </h1>
      <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto leading-relaxed">
        <T path="about.subheading" />
      </p>
    </div>
  );
}

export function LiveAboutStats() {
  const { data } = useCms();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
      {data.about.stats.map((stat) => (
        <div key={stat.id}>
          <p className="text-3xl sm:text-4xl font-bold mb-1"><T path={`about.stats.${stat.id}.value`} /></p>
          <p className="text-xs sm:text-sm font-medium text-white/85"><T path={`about.stats.${stat.id}.label`} /></p>
        </div>
      ))}
    </div>
  );
}

export function LiveAboutStory() {
  const { data } = useCms();
  return (
    <>
      <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-5">
        <T path="about.storyHeading" />
      </h2>
      <div className="space-y-4 text-muted text-base leading-relaxed">
        {data.about.storyBody.map((_, idx) => (
          <p key={idx}><T path={`about.storyBody.${idx}`} /></p>
        ))}
      </div>
    </>
  );
}

export function LiveAboutTeam() {
  const { data } = useCms();
  return (
    <>
      <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6">
        <T path="about.teamHeading" />
      </h2>
      <div className="space-y-4 text-muted text-base sm:text-lg leading-relaxed mb-8">
        {data.about.teamBody.map((_, idx) => (
          <p key={idx}><T path={`about.teamBody.${idx}`} /></p>
        ))}
      </div>
    </>
  );
}

export function LiveContactHero() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
        <T path="contactPages.contactKicker" />
      </p>
      <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4">
        <T path="contactPages.contactHeading" />
      </h1>
      <p className="text-base sm:text-lg text-muted">
        <T path="contactPages.contactSubheading" />
      </p>
    </div>
  );
}

export function LiveContactProse() {
  const { data } = useCms();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-base text-foreground/85 leading-relaxed">
      {data.contactPages.contactProse.map((_, i) => (
        <p key={i}><T path={`contactPages.contactProse.${i}`} /></p>
      ))}
    </div>
  );
}

export function LiveQuoteHero() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
        <T path="copy.quote.hero.kicker" />
      </p>
      <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-4">
        <T path="contactPages.quoteHeading" />
      </h1>
      <p className="text-base sm:text-lg text-muted"><T path="contactPages.quoteIntro" /></p>
    </div>
  );
}

export function LiveQuoteProse() {
  const { data } = useCms();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 text-center text-sm sm:text-base text-foreground/80 leading-relaxed">
      {data.contactPages.quoteProse.map((_, i) => (
        <p key={i}><T path={`contactPages.quoteProse.${i}`} /></p>
      ))}
    </div>
  );
}

export function LiveReviewsSection({
  title,
  subtitle,
  maxVisible = 6,
  showAllLink = true,
  className = "",
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  maxVisible?: number;
  showAllLink?: boolean;
  className?: string;
}) {
  const { data } = useCms();
  return (
    <ReviewsGrid
      reviews={data.reviews}
      title={title}
      subtitle={subtitle}
      maxVisible={maxVisible}
      showAllLink={showAllLink}
      className={className}
    />
  );
}

export function LiveServiceJumpLinks() {
  const { data } = useCms();
  return (
    <>
      {data.services.map((s) => (
        <a
          key={s.slug}
          href={`#${s.anchorId}`}
          className="rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
        >
          {s.shortTitle}
        </a>
      ))}
    </>
  );
}

export function LiveLandingServiceCards() {
  const { data } = useCms();
  return (
    <>
      {data.services.map((s) => (
        <Link
          key={s.slug}
          href={publicHref("services", s.slug)}
          className="lift rounded-2xl border border-border bg-white p-6 hover:border-primary/40 hover:shadow-md transition-all"
        >
          <CheckCircle2 className="w-5 h-5 text-primary mb-3" aria-hidden="true" />
          <h3 className="font-bold text-foreground mb-1">{s.title}</h3>
          <p className="text-sm text-muted">{s.locationSummary}</p>
        </Link>
      ))}
    </>
  );
}
