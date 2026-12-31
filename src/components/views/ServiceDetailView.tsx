"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  MapPin,
  Phone,
} from "lucide-react";
import { COUNTY_LINKS } from "@/data/site";
import { publicHref } from "@/lib/content/href";
import { serviceFaqs } from "@/lib/content/service-faqs";
import { useCms } from "../CmsProvider";
import { FaqAccordion } from "../FaqAccordion";
import { QuoteBookingForm } from "../QuoteBookingForm";
import { ServiceIcon } from "../ServiceIcon";
import { ShareBar } from "../ShareBar";
import { useSite } from "../Site";
import { TrustBadges } from "../TrustBadges";
import { Unavailable } from "../Unavailable";
import { WhatsAppIcon } from "@/components/BrandIcons";

export function ServiceDetailView({ slug }: { slug: string }) {
  const { data } = useCms();
  const site = useSite();
  const service = data.services.find((s) => s.slug === slug);
  if (!service) return <Unavailable />;

  const url = `${site.url}/services/${service.slug}`;
  const otherServices = data.services.filter((s) => s.slug !== service.slug);
  const faqs = serviceFaqs(service);

  return (
    <>
      <section className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/60 pt-8 pb-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-muted">
              <li>
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 text-muted-light" aria-hidden="true" />
                <Link href="/services" className="hover:text-primary">
                  Services
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 text-muted-light" aria-hidden="true" />
                <span className="font-semibold text-foreground">{service.title}</span>
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary-light px-4 py-1.5 text-xs font-semibold text-primary">
                  <ServiceIcon icon={service.icon} className="w-3.5 h-3.5" />
                  {service.serviceType}
                </span>
                <span className="inline-flex items-center rounded-full bg-white border border-border px-3.5 py-1.5 text-xs font-bold text-foreground">
                  {service.isCustomQuoteOnly
                    ? "Custom quote"
                    : `From ${service.priceFrom} ${service.priceUnit}`}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold text-foreground tracking-tight leading-tight">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-muted leading-relaxed">
                {service.description}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {service.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-center gap-2.5 rounded-xl bg-white border border-border px-4 py-3 text-sm font-medium text-foreground shadow-xs"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-teal shrink-0"
                      aria-hidden="true"
                    />
                    {feat}
                  </li>
                ))}
              </ul>

              <p className="text-sm text-teal font-medium">{service.guaranteeNote}</p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#service-quote"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-primary-hover transition-colors shadow-sm"
                >
                  Request a Free Quote
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={site.phoneHref}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3.5 text-sm sm:text-base font-semibold text-foreground hover:border-primary"
                >
                  <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
                  {site.phone}
                </a>
                <a
                  href={site.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:opacity-95"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl border border-white">
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  priority
                  unoptimized={service.image.startsWith("data:")}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <TrustBadges />

      {/* Coverage */}
      <section className="py-14 bg-white border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Available Across London &amp; the Home Counties
          </h2>
          <p className="text-muted text-sm mb-6">
            Select your county or town for local availability and published rates.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 mb-5">
            {COUNTY_LINKS.map((c) => (
              <Link
                key={c.slug}
                href={c.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-foreground hover:border-primary hover:bg-surface-blush hover:text-primary transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                {c.name}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {data.towns.slice(0, 6).map((t) => (
              <Link
                key={t.slug}
                href={publicHref("area", t.slug)}
                className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted hover:text-teal hover:bg-teal-light"
              >
                {t.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-selected Quote Form */}
      <section id="service-quote" className="py-16 bg-surface scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Get a Free {service.shortTitle} Quote
            </h2>
            <p className="text-muted">
              Free, no-obligation quote — we typically respond within a few hours.
            </p>
          </div>
          <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
            <QuoteBookingForm
              defaultService={service.slug}
              idPrefix={`svc-${service.slug}`}
            />
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-16 bg-white border-t border-border">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-foreground text-center mb-8">
            {service.shortTitle} FAQs
          </h2>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* Related Services */}
      <section className="py-14 bg-surface border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Other Cleaning Services
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherServices.slice(0, 4).map((s) => (
              <Link
                key={s.slug}
                href={publicHref("services", s.slug)}
                className="rounded-2xl border border-border bg-white p-5 hover:border-primary/40 hover:shadow-sm transition-all"
              >
                <p className="font-bold text-foreground mb-1">{s.title}</p>
                <p className="text-xs text-primary font-semibold">
                  {s.isCustomQuoteOnly
                    ? "Custom quote →"
                    : `From ${s.priceFrom} ${s.priceUnit} →`}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ShareBar
          url={url}
          title={`${service.title} | ${site.shortName}`}
          description={service.description}
        />
      </div>
    </>
  );
}
