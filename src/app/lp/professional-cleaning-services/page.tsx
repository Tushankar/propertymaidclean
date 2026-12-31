import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Clock, MapPin, Phone, Shield, Star, UserCheck } from "lucide-react";
import { COUNTY_LINKS } from "@/data/site";
import { SiteLink, SiteValue } from "@/components/Site";
import { PageMotion } from "@/components/PageMotion";
import { LiveLandingServiceCards } from "@/components/CmsSyncedSections";
import { pageMetadata } from "@/lib/content/metadata";

export const generateMetadata = () => pageMetadata("/lp/professional-cleaning-services");

export default function ProfessionalCleaningLpPage() {
  return (
    <PageMotion>
      <section className="relative overflow-hidden bg-foreground text-white">
        <Image
          src="/images/lp-pro-hero.jpg"
          alt="Professionally cleaned bright modern living room"
          fill
          priority
          data-parallax="hero"
          sizes="100vw"
          className="hero-zoom object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20"
          aria-hidden="true"
        />
        <div className="enter-children relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-4 py-1.5 mb-5">
            <span className="star-pop flex gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i <= 4
                      ? "fill-amber-400 text-amber-400"
                      : "fill-amber-400/50 text-amber-400/50"
                  }`}
                />
              ))}
            </span>
            <span className="text-xs sm:text-sm font-medium text-white">
              <SiteValue field="ratingValue" /> stars · <SiteValue field="ratingCount" /> Google reviews
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold mb-5 leading-tight max-w-2xl">
            Professional Cleaning Services Across London &amp; the Home Counties
          </h1>
          <p className="text-slate-200 text-base sm:text-lg mb-8 max-w-xl leading-relaxed">
            Reliable, fully insured, DBS-checked cleaners covering 9 areas. From regular home
            cleans to end of tenancy and Airbnb turnarounds.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/get-quote"
              className="btn-shine rounded-full bg-primary px-8 py-3.5 text-base font-bold text-white shadow-lg hover:bg-primary-hover transition-colors"
            >
              Get a Free Quote
            </Link>
            <SiteLink to="phone"
              
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/80 px-7 py-3.5 text-base font-bold text-white hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <SiteValue field="phone" />
            </SiteLink>
          </div>
        </div>
      </section>

      <div className="bg-teal text-white py-4">
        <div data-stagger="pop" className="max-w-5xl mx-auto px-4 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm font-medium">
          {[
            "Fully Insured",
            "DBS Checked",
            "Personal Allocated Cleaner",
            "Mon–Sun 8am–8pm",
            "9 Areas Covered",
          ].map((label) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
      </div>

      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div data-reveal className="text-center mb-10">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest mb-2">
              What We Offer
            </p>
            <h2 className="text-3xl font-bold text-foreground">
              All 9 Professional Cleaning Services
            </h2>
          </div>
          <div data-stagger="scale" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <LiveLandingServiceCards />
          </div>
        </div>
      </section>

      <section className="py-16 bg-surface border-y border-border">
        <div data-stagger className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            { icon: Shield, title: "Fully Insured", desc: "Complete peace of mind on every visit." },
            { icon: UserCheck, title: "DBS Checked", desc: "All staff are background-checked and vetted." },
            {
              icon: Star,
              title: <><SiteValue field="ratingValue" />★ on Google</>,
              desc: <>Rated by <SiteValue field="ratingCount" /> verified customers.</>,
            },
            { icon: Clock, title: "Mon–Sun 8am–8pm", desc: "Flexible scheduling around your life." },
          ].map(({ icon: Icon, title, desc }, idx) => (
            <div key={idx} className="lift icon-wiggle rounded-2xl border border-border bg-white p-6 hover:shadow-md">
              <span className="wiggle mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary-light text-primary">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-bold text-foreground mb-1">{title}</h3>
              <p className="text-sm text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-white text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 data-reveal className="text-3xl font-bold text-foreground mb-3">
            9 Areas Across London &amp; the Home Counties
          </h2>
          <p className="text-muted mb-7">
            Find your area below and get a free, no-obligation quote today.
          </p>
          <div data-stagger="pop" className="flex flex-wrap justify-center gap-2.5 mb-8">
            {COUNTY_LINKS.map((c) => (
              <Link
                key={c.slug}
                href={c.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:border-primary hover:bg-primary hover:text-white transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {c.name}
              </Link>
            ))}
          </div>
          <Link
            href="/get-quote"
            className="inline-flex items-center rounded-full bg-primary px-8 py-3.5 text-base font-bold text-white hover:bg-primary-hover shadow-sm"
          >
            Get a Free Quote
          </Link>
        </div>
      </section>
    </PageMotion>
  );
}
