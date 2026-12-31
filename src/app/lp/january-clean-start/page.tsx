import Image from "next/image";
import Link from "next/link";
import { Building2, CheckCircle2, Phone, ShieldCheck, Sparkles, Star } from "lucide-react";
import { COUNTY_LINKS } from "@/data/site";
import { SiteLink, SiteValue } from "@/components/Site";
import { PageMotion } from "@/components/PageMotion";
import { pageMetadata } from "@/lib/content/metadata";

export const generateMetadata = () => pageMetadata("/lp/january-clean-start");

const WEEKLY_FEATURES = [
  "The same friendly, DBS-checked cleaner each visit",
  "Kitchen, bathrooms, bedrooms and living areas covered",
  "Flexible scheduling that fits around your week",
  "Managed online — no chasing, no phone tag",
];

const OFFICE_FEATURES = [
  "DBS-checked, fully insured cleaning teams",
  "Early morning, evening and weekend slots",
  "Out-of-hours access arranged around your security",
  "One dedicated point of contact for your site",
];

const STEPS = [
  {
    title: "Request a quote",
    text: "Tell us about your home or workplace. It takes two minutes and costs nothing.",
  },
  {
    title: "Meet your cleaner",
    text: "We match you with a DBS-checked, fully insured cleaner and agree a schedule that suits you.",
  },
  {
    title: "Enjoy the results",
    text: "Consistent, managed cleans every visit — you just walk into a spotless space.",
  },
];

export default function JanuaryCleanStartLpPage() {
  return (
    <PageMotion>
      <section className="relative overflow-hidden bg-foreground text-white">
        <Image
          src="/images/lp-jan-hero.jpg"
          alt="A bright, spotless modern living room after a professional clean"
          fill
          priority
          data-parallax="hero"
          sizes="100vw"
          className="hero-zoom object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/25"
          aria-hidden="true"
        />
        <div className="enter-children relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary-bright mb-3">
            January 2027 · Campaign Window: 4–31 January 2027
          </p>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold mb-5 max-w-2xl leading-tight">
            Start 2027 with a home and office that stay spotless
          </h1>
          <p className="text-base sm:text-xl text-slate-200 mb-8 max-w-xl leading-relaxed">
            Weekly home cleaning plans and reliable commercial cleaning contracts from
            DBS-checked, fully insured cleaners — managed online, rated{" "}
            <SiteValue field="ratingValue" />★ on Google by <SiteValue field="ratingCount" /> customers.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/get-quote"
              className="btn-shine rounded-full bg-primary px-8 py-3.5 text-base font-bold text-white hover:bg-primary-hover shadow-lg transition-colors"
            >
              Get my free quote
            </Link>
            <SiteLink to="phone"
              
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-bold text-foreground hover:bg-surface-blush transition-colors"
            >
              <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
              <SiteValue field="phone" />
            </SiteLink>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-white py-5">
        <div data-stagger="pop" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm font-medium">
          <span className="inline-flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" aria-hidden="true" />
            <SiteValue field="ratingValue" />★ on Google — <SiteValue field="ratingCount" /> reviews
          </span>
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            Fully insured &amp; DBS-checked
          </span>
          <span className="inline-flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            Consistent results, managed online
          </span>
          <span className="inline-flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal shrink-0" aria-hidden="true" />
            Homes &amp; commercial contracts
          </span>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 data-reveal className="text-3xl sm:text-4xl font-bold text-foreground text-center mb-10">
          Choose your clean start
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          <div data-reveal="left" className="lift rounded-3xl border border-border bg-white p-8 shadow-xs hover:shadow-lg flex flex-col">
            <Sparkles className="w-8 h-8 text-primary mb-4" aria-hidden="true" />
            <h3 className="text-2xl font-bold text-foreground mb-2">Weekly Home Cleans</h3>
            <p className="text-muted mb-5">
              Walk into a home that is ready for the week ahead — every week.
            </p>
            <ul className="space-y-3 mb-7">
              {WEEKLY_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-foreground/90">
                  <CheckCircle2 className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/get-quote?service=regular-cleaning"
              className="mt-auto self-start rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Quote my weekly clean
            </Link>
          </div>

          <div data-reveal="right" className="lift rounded-3xl border border-border bg-white p-8 shadow-xs hover:shadow-lg flex flex-col">
            <Building2 className="w-8 h-8 text-teal mb-4" aria-hidden="true" />
            <h3 className="text-2xl font-bold text-foreground mb-2">
              Offices &amp; Commercial Contracts
            </h3>
            <p className="text-muted mb-5">
              First impressions start at the front door. Reliable contract cleaning for
              workplaces.
            </p>
            <ul className="space-y-3 mb-7">
              {OFFICE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-foreground/90">
                  <CheckCircle2 className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/get-quote?service=office-cleaning"
              className="mt-auto self-start rounded-full bg-teal px-6 py-3 text-sm font-semibold text-white hover:bg-teal-hover"
            >
              Quote my office clean
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-surface border-y border-border py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 data-reveal className="text-3xl font-bold text-foreground text-center mb-10">
            How it works
          </h2>
          <div data-stagger="scale" className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step, idx) => (
              <div key={step.title} className="lift rounded-2xl border border-border bg-white p-6 hover:shadow-md">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white font-bold mb-4">
                  {idx + 1}
                </span>
                <h3 className="text-lg font-bold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-stagger className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
          Serving London &amp; the Home Counties
        </h2>
        <p className="text-muted max-w-2xl mx-auto mb-6">
          {COUNTY_LINKS.map((c) => c.name).join(", ")}.
        </p>
        <Link
          href="/get-quote"
          className="inline-flex rounded-full bg-primary px-8 py-3.5 text-base font-bold text-white hover:bg-primary-hover shadow-sm"
        >
          Get my free quote
        </Link>
      </section>
    </PageMotion>
  );
}
