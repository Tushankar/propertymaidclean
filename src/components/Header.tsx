"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, MapPin, Menu, Phone, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { COUNTY_LINKS, MAIN_NAV } from "@/data/site";
import { BrandLogo } from "./BrandLogo";
import { useCms } from "./CmsProvider";
import { T } from "./cms/Editable";

const FEATURED_TOWNS = [
  { name: "Luton", href: "/cleaning-luton" },
  { name: "Dunstable", href: "/cleaning-dunstable" },
  { name: "Bedford", href: "/cleaning-bedford" },
  { name: "Canary Wharf", href: "/cleaning-canary-wharf" },
  { name: "Islington", href: "/cleaning-islington" },
  { name: "Clapham", href: "/cleaning-clapham" },
];

export function Header() {
  const { data } = useCms();
  const pathname = usePathname();
  const phoneHref = `tel:${data.site.phone.replace(/\s+/g, "")}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [areasOpen, setAreasOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAreasOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAreasOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const isAreaActive = pathname.startsWith("/cleaning-");

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <header
        data-cms-section="global.header"
        className={`sticky top-0 z-50 w-full transition-all duration-200 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md border-b border-border shadow-xs"
            : "bg-white border-b border-border/70"
        }`}
      >
        {/* Top utility bar on md+ */}
        <div className="hidden md:block bg-foreground text-slate-200 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
            <p className="flex items-center gap-4">
              <span><T path="copy.global.header.promise" /></span>
              <span aria-hidden="true" className="text-slate-600">
                |
              </span>
              <span>Rated {data.site.ratingValue}★ on Google ({data.site.ratingCount} reviews)</span>
              <span aria-hidden="true" className="text-slate-600">
                |
              </span>
              <span>Open {data.site.serviceDays}, {data.site.serviceTime}</span>
            </p>
            <div className="flex items-center gap-4">
              <Link href="/join-our-team" className="hover:text-white transition-colors">
                Join as Cleaner
              </Link>
              <a
                href={`https://wa.me/${data.site.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors inline-flex items-center gap-1.5"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                WhatsApp: {data.site.mobile}
              </a>
              <a
                href={phoneHref}
                className="font-semibold text-white hover:text-primary-bright transition-colors inline-flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                {data.site.phone}
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-[70px] items-center justify-between gap-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="shrink-0 focus-visible:rounded-lg"
              aria-label="Properties Maid Clean Ltd — Home"
            >
              <BrandLogo theme="light" />
            </Link>

            {/* Desktop navigation */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
              {MAIN_NAV.slice(0, 2).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive(item.href)
                      ? "text-primary bg-surface-blush"
                      : "text-foreground/80 hover:text-primary hover:bg-surface"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

              {/* Areas dropdown */}
              <div ref={dropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAreasOpen((prev) => !prev)}
                  aria-expanded={areasOpen}
                  aria-haspopup="true"
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isAreaActive
                      ? "text-primary bg-surface-blush"
                      : "text-foreground/80 hover:text-primary hover:bg-surface"
                  }`}
                >
                  Areas
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-150 ${
                      areasOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {areasOpen && (
                  <div className="panel-in absolute left-0 top-full mt-2 w-[380px] rounded-2xl border border-border bg-white p-4 shadow-xl">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-light px-2 mb-2">
                      Counties Covered (9)
                    </p>
                    <div className="grid grid-cols-2 gap-1 mb-3">
                      {COUNTY_LINKS.map((county) => (
                        <Link
                          key={county.slug}
                          href={county.href}
                          onClick={() => setAreasOpen(false)}
                          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                            pathname === county.href
                              ? "bg-surface-blush text-primary"
                              : "text-foreground hover:bg-surface hover:text-primary"
                          }`}
                        >
                          <MapPin className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                          {county.name}
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-border pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-light px-2 mb-2">
                        Popular Town &amp; London Pages
                      </p>
                      <div className="flex flex-wrap gap-1.5 px-1">
                        {FEATURED_TOWNS.filter((t) => data.towns.some((x) => t.href === `/cleaning-${x.slug}`)).map((town) => (
                          <Link
                            key={town.href}
                            href={town.href}
                            onClick={() => setAreasOpen(false)}
                            className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted hover:border-primary hover:bg-surface-blush hover:text-primary transition-colors"
                          >
                            {town.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {MAIN_NAV.slice(2).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive(item.href)
                      ? "text-primary bg-surface-blush"
                      : "text-foreground/80 hover:text-primary hover:bg-surface"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/professionals"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive("/professionals")
                    ? "text-primary bg-surface-blush"
                    : "text-foreground/80 hover:text-primary hover:bg-surface"
                }`}
              >
                Cleaners
              </Link>
            </nav>

            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={phoneHref}
                className="hidden sm:inline-flex lg:hidden items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
                Call
              </a>
              <Link
                href="/book"
                className="hidden sm:inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-hover transition-colors whitespace-nowrap"
              >
                <T path="copy.global.header.button" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-foreground hover:bg-surface transition-colors"
              >
                {mobileOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="panel-in lg:hidden border-t border-border bg-white shadow-lg max-h-[calc(100vh-70px)] overflow-y-auto"
          >
            <div className="px-4 py-5 space-y-5">
              <div className="grid grid-cols-1 gap-1">
                {MAIN_NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                      isActive(item.href)
                        ? "bg-surface-blush text-primary"
                        : "text-foreground hover:bg-surface"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/professionals"
                  onClick={() => setMobileOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    isActive("/professionals")
                      ? "bg-surface-blush text-primary"
                      : "text-foreground hover:bg-surface"
                  }`}
                >
                  Cleaners / Professionals
                </Link>
                <Link
                  href="/join-our-team"
                  onClick={() => setMobileOpen(false)}
                  className={`px-3.5 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    isActive("/join-our-team")
                      ? "bg-surface-blush text-primary"
                      : "text-foreground hover:bg-surface"
                  }`}
                >
                  Join as a Cleaner
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-surface"
                >
                  Owner Admin (Demo)
                </Link>
              </div>

              <div className="border-t border-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-light px-2 mb-2.5">
                  Service Areas
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {COUNTY_LINKS.map((county) => (
                    <Link
                      key={county.slug}
                      href={county.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-border/80 px-3 py-2 text-sm font-medium text-foreground hover:border-primary hover:bg-surface-blush hover:text-primary transition-colors"
                    >
                      {county.name}
                    </Link>
                  ))}
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-light px-2 mt-4 mb-2">
                  Towns &amp; London Areas
                </p>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {FEATURED_TOWNS.filter((t) => data.towns.some((x) => t.href === `/cleaning-${x.slug}`)).map((town) => (
                    <Link
                      key={town.href}
                      href={town.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-blush hover:text-primary"
                    >
                      {town.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-4 flex flex-col gap-2.5">
                <Link
                  href="/book"
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover transition-colors"
                >
                  Book a Clean Online
                </Link>
                <a
                  href={phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold text-foreground hover:border-primary transition-colors"
                >
                  <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
                  Call {data.site.phone}
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
