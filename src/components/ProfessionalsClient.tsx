"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  MapPin,
  Search,
  Shield,
  ShieldCheck,
  Star,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useCms } from "./CmsProvider";

export function ProfessionalsClient() {
  const { data } = useCms();
  const [selectedArea, setSelectedArea] = useState("All");
  const [selectedService, setSelectedService] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const activeCleaners = useMemo(
    () => data.cleaners.filter((c) => c.status === "active"),
    [data.cleaners]
  );

  const areaOptions = useMemo(() => {
    const set = new Set<string>();
    data.counties.forEach((c) => set.add(c.name));
    data.towns.forEach((t) => set.add(t.name));
    activeCleaners.forEach((cl) => cl.areas.forEach((a) => set.add(a)));
    return ["All", ...Array.from(set)];
  }, [activeCleaners, data.counties, data.towns]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCleaners.filter((cleaner) => {
      if (selectedArea !== "All" && !cleaner.areas.includes(selectedArea)) {
        return false;
      }
      if (selectedService !== "All" && !cleaner.services.includes(selectedService)) {
        return false;
      }
      if (q) {
        const hay = [
          cleaner.name,
          cleaner.bio,
          ...cleaner.areas,
          ...cleaner.services.map(
            (slug) => data.services.find((s) => s.slug === slug)?.title ?? slug
          ),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [activeCleaners, data.services, searchQuery, selectedArea, selectedService]);

  const serviceTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    data.services.forEach((s) => map.set(s.slug, s.shortTitle || s.title));
    return map;
  }, [data.services]);

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-surface-blush via-white to-surface-teal/65 pt-14 pb-16 border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-teal-light px-4 py-1.5 text-xs font-semibold text-teal mb-4">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Vetted · DBS Checked · Fully Insured
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-5">
            Meet Our Cleaning <span className="text-primary">Professionals</span>
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto leading-relaxed mb-8">
            Every Properties Maid Clean cleaner is personally allocated so you get the same
            trusted face each visit — backed by DBS checks, full insurance, and our
            satisfaction guarantee across London and the Home Counties.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 text-sm sm:text-base font-semibold text-white shadow-sm hover:bg-primary-hover transition-colors"
            >
              Book a Clean Online
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/join-our-team"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-7 py-3.5 text-sm sm:text-base font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <UserPlus className="w-4 h-4 text-primary" aria-hidden="true" />
              Join as a Cleaner
            </Link>
          </div>
        </div>
      </section>

      {/* Vetting Trust Pillars */}
      <section className="py-12 bg-white border-b border-border" aria-labelledby="vetting-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 id="vetting-heading" className="text-2xl sm:text-3xl font-bold text-foreground">
              How Every Cleaner Is Vetted
            </h2>
            <p className="text-sm text-muted mt-1">
              Safety, consistency, and reliability before anyone steps through your front door.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: "DBS Checked",
                desc: "Every cleaner undergoes Disclosure and Barring Service background checks before starting work.",
              },
              {
                icon: BadgeCheck,
                title: "Right-to-Work & ID Vetted",
                desc: "Identity, UK right-to-work status, and references verified during onboarding.",
              },
              {
                icon: Shield,
                title: "Fully Insured",
                desc: "Covered by public liability insurance for complete peace of mind on every visit.",
              },
              {
                icon: UserCheck,
                title: "Same Allocated Cleaner",
                desc: "We match you with a dedicated cleaner who learns your home and preferences.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-border bg-surface p-6 flex flex-col gap-2.5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-teal-light text-teal shadow-xs">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-bold text-foreground">{title}</h3>
                <p className="text-sm text-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Bar & Cleaner Cards */}
      <section className="py-16 bg-surface" aria-labelledby="directory-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h2 id="directory-heading" className="text-2xl sm:text-3xl font-bold text-foreground">
                Cleaner Directory
              </h2>
              <p className="text-sm text-muted mt-1">
                Filter by area or service.{" "}
                <Link href="/admin" className="font-semibold text-primary hover:underline">
                  Owner? Add or edit real cleaner profiles in /admin →
                </Link>
              </p>
            </div>
            <p className="text-xs font-semibold text-muted-light">
              Showing {filtered.length} of {activeCleaners.length} active profiles
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-white p-4 sm:p-5 shadow-xs mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label htmlFor="prof-search" className="block text-xs font-semibold text-muted">
                Search
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-muted-light absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="prof-search"
                  type="search"
                  placeholder="Area, service or name…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-border bg-white pl-9 pr-3 py-2 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="prof-area" className="block text-xs font-semibold text-muted">
                Area covered
              </label>
              <select
                id="prof-area"
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              >
                {areaOptions.map((area) => (
                  <option key={area} value={area}>
                    {area === "All" ? "All areas (London & Home Counties)" : area}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="prof-service" className="block text-xs font-semibold text-muted">
                Service type
              </label>
              <select
                id="prof-service"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
              >
                <option value="All">All cleaning services</option>
                {data.services.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-border bg-white p-12 text-center">
              <p className="text-lg font-bold text-foreground mb-1">
                No matching cleaner profiles found
              </p>
              <p className="text-sm text-muted mb-5">
                Try broadening your area or service filter, or submit a booking request and
                we will allocate a vetted local cleaner.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedArea("All");
                  setSelectedService("All");
                  setSearchQuery("");
                }}
                className="rounded-full border border-border px-5 py-2 text-xs font-semibold text-foreground hover:border-primary mr-2"
              >
                Reset filters
              </button>
              <Link
                href="/book"
                className="inline-flex rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
              >
                Book a Clean
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((cleaner) => (
                <article
                  key={cleaner.id}
                  className="rounded-3xl border border-border bg-white p-6 shadow-xs hover:border-primary/40 hover:shadow-md transition-all flex flex-col gap-4"
                >
                  {cleaner.isPlaceholder && (
                    <span className="self-start rounded-full bg-amber-100 border border-amber-200 px-3 py-1 text-[11px] font-semibold text-amber-900">
                      Owner Placeholder — Edit or Replace in /admin
                    </span>
                  )}

                  <div className="flex items-start gap-4">
                    {cleaner.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cleaner.photoUrl}
                        alt={cleaner.name}
                        className="h-16 w-16 rounded-2xl object-cover shrink-0 border border-border"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="h-16 w-16 rounded-2xl bg-gradient-to-br from-surface-blush to-surface-teal border border-border flex items-center justify-center shrink-0 text-teal"
                      >
                        <UserCheck className="w-7 h-7" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-foreground leading-snug">
                        {cleaner.name}
                      </h3>
                      <p className="text-xs text-muted mt-0.5">{cleaner.roleTitle}</p>
                      <div className="mt-2 inline-flex items-center gap-1.5 text-xs">
                        {cleaner.rating !== null ? (
                          <>
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" aria-hidden="true" />
                            <span className="font-bold text-foreground">
                              {cleaner.rating.toFixed(1)}
                            </span>
                            <span className="text-muted-light">
                              ({cleaner.reviewCount ?? 0} verified reviews)
                            </span>
                          </>
                        ) : (
                          <span className="text-muted-light italic">
                            Rating &amp; reviews pending owner data
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Trust badges */}
                  <div className="flex flex-wrap gap-1.5">
                    {cleaner.dbsChecked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-light px-2.5 py-1 text-[11px] font-semibold text-teal">
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        DBS Checked
                      </span>
                    )}
                    {cleaner.insured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        Insured
                      </span>
                    )}
                    {cleaner.vetted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-blush px-2.5 py-1 text-[11px] font-semibold text-primary">
                        <BadgeCheck className="w-3 h-3" aria-hidden="true" />
                        Vetted
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-muted leading-relaxed">{cleaner.bio}</p>

                  {/* Areas */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-light mb-1.5">
                      Areas covered
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cleaner.areas.map((area) => (
                        <span
                          key={area}
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                          <MapPin className="w-3 h-3 text-primary" aria-hidden="true" />
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Services */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-light mb-1.5">
                      Services
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cleaner.services.map((slug) => (
                        <span
                          key={slug}
                          className="rounded-lg bg-primary-light/70 px-2.5 py-1 text-xs font-medium text-primary"
                        >
                          {serviceTitleMap.get(slug) ?? slug}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-border flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <CalendarCheck2 className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
                      {cleaner.availability}
                    </span>
                    <Link
                      href={`/book?cleaner=${encodeURIComponent(cleaner.id)}${
                        cleaner.areas[0] ? `&area=${encodeURIComponent(cleaner.areas[0])}` : ""
                      }`}
                      className="inline-flex items-center gap-1 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover transition-colors shrink-0"
                    >
                      Request Clean
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-dashed border-border bg-white p-5 text-xs text-muted leading-relaxed">
            <strong>Data integrity note:</strong> Placeholder cleaner profiles are clearly
            marked above so no cleaner names, photos, ratings, or review counts are invented.
            Once the owner adds real staff in{" "}
            <Link href="/admin" className="font-semibold text-primary underline">
              /admin → Cleaner Profiles
            </Link>{" "}
            or approves applications from{" "}
            <Link href="/join-our-team" className="font-semibold text-primary underline">
              /join-our-team
            </Link>
            , real profiles appear here immediately.
          </div>
        </div>
      </section>

      {/* Join as a Cleaner CTA */}
      <section className="py-16 bg-foreground text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary-bright mb-2">
              Careers &amp; Onboarding
            </p>
            <h2 className="text-3xl font-bold mb-2">
              Want to join {data.site.shortName} as a cleaner?
            </h2>
            <p className="text-slate-300 max-w-xl text-sm sm:text-base">
              We welcome reliable, friendly, detail-focused cleaners across London and the
              Home Counties. Apply online in minutes — our team reviews every application
              personally.
            </p>
          </div>
          <Link
            href="/join-our-team"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-sm sm:text-base font-bold text-white shadow-lg hover:bg-primary-hover transition-colors shrink-0"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            Apply to Join Our Team
          </Link>
        </div>
      </section>
    </>
  );
}
