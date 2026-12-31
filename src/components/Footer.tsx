"use client";

import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { COUNTY_LINKS } from "@/data/site";
import { publicHref } from "@/lib/content/href";
import { useCms } from "./CmsProvider";
import { useSite } from "./Site";
import { T } from "./cms/Editable";
import { BrandLogo } from "./BrandLogo";
import { CookieSettingsButton } from "./CookieBanner";
import { FacebookIcon, InstagramIcon } from "./BrandIcons";

const COMPANY_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Cleaners / Professionals", href: "/professionals" },
  { label: "Book Online", href: "/book" },
  { label: "Join as a Cleaner", href: "/join-our-team" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Reviews", href: "/reviews" },
  { label: "Blog", href: "/blog" },
  { label: "Get a Free Quote", href: "/get-quote" },
  { label: "Contact", href: "/contact" },
  { label: "Owner Admin", href: "/admin" },
];

const TOWN_LINKS = [
  { label: "Luton", href: "/cleaning-luton" },
  { label: "Dunstable", href: "/cleaning-dunstable" },
  { label: "Bedford", href: "/cleaning-bedford" },
  { label: "Canary Wharf", href: "/cleaning-canary-wharf" },
  { label: "Islington", href: "/cleaning-islington" },
  { label: "Clapham", href: "/cleaning-clapham" },
];

export function Footer() {
  const { data } = useCms();
  const site = useSite();
  const year = new Date().getFullYear();

  return (
    <footer data-cms-section="global.footer" className="bg-foreground text-slate-200 pb-24 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block mb-4">
              <BrandLogo theme="dark" showSince={false} />
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed mb-5">
              <T path="copy.global.footer.about" />
            </p>
            <p className="text-xs text-slate-300 font-medium mb-4">
              Rated {site.rating.value}★ on Google ({site.rating.count} reviews)
            </p>
            <div className="flex gap-3">
              <a
                href={site.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Properties Maid Clean on Facebook"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary transition-colors flex items-center justify-center"
              >
                <FacebookIcon className="h-4 w-4 text-white" />
              </a>
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Properties Maid Clean on Instagram"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary transition-colors flex items-center justify-center"
              >
                <InstagramIcon className="h-4 w-4 text-white" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h2 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Services
            </h2>
            <ul className="space-y-2">
              {data.services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={publicHref("services", service.slug)}
                    className="text-slate-400 text-sm hover:text-primary-bright transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h2 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Company
            </h2>
            <ul className="space-y-2">
              {COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-400 text-sm hover:text-primary-bright transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h2 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Counties &amp; Areas
            </h2>
            <ul className="space-y-2">
              {COUNTY_LINKS.map((county) => (
                <li key={county.slug}>
                  <Link
                    href={county.href}
                    className="text-slate-400 text-sm hover:text-primary-bright transition-colors"
                  >
                    {county.name}
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="text-slate-300 font-semibold text-[11px] uppercase tracking-wider mt-5 mb-2">
              Featured Towns
            </h3>
            <ul className="flex flex-wrap gap-x-3 gap-y-1.5">
              {TOWN_LINKS.filter((t) => data.towns.some((x) => t.href === `/cleaning-${x.slug}`)).map((town) => (
                <li key={town.href}>
                  <Link
                    href={town.href}
                    className="text-slate-400 text-xs hover:text-primary-bright transition-colors"
                  >
                    {town.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Contact Us
            </h2>
            <ul className="space-y-3.5 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-primary-bright mt-0.5 shrink-0" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <a href={site.phoneHref} className="hover:text-primary-bright transition-colors">
                    {site.phone}
                  </a>
                  <a href={site.mobileHref} className="hover:text-primary-bright transition-colors">
                    {site.mobile}
                  </a>
                  <a
                    href={site.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 hover:text-emerald-300 transition-colors font-medium"
                  >
                    WhatsApp us
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-primary-bright mt-0.5 shrink-0" aria-hidden="true" />
                <a
                  href={site.emailHref}
                  className="hover:text-primary-bright transition-colors break-all"
                >
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary-bright mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  {site.address.street},
                  <br />
                  {site.address.locality} {site.address.postalCode}, {site.address.countryLabel}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-primary-bright mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  {site.hours.serviceDays}
                  <br />
                  {site.hours.serviceTime}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 text-xs">
            © {year} {site.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <CookieSettingsButton className="hover:text-white transition-colors" />
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white transition-colors">
              Sitemap
            </Link>
            <a href="/feed.xml" className="hover:text-white transition-colors">
              RSS Feed
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
