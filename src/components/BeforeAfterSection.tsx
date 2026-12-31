"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Quote, Sparkles, Star } from "lucide-react";
import { CASE_STUDIES } from "@/data/services";
import { Section, T, useCopy } from "./cms/Editable";

export function BeforeAfterSection({
  heading = <T path="copy.beforeafter.heading" />,
  subheading = <T path="copy.beforeafter.subheading" />,
  showCta = true,
}: {
  heading?: React.ReactNode;
  subheading?: React.ReactNode;
  showCta?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<Record<string, "before" | "after">>({});

  const getView = (id: string) => activeTab[id] ?? "after";
  const copy = useCopy();

  return (
    <Section cms="global.beforeafter" className="py-20 bg-surface border-y border-border" aria-labelledby="before-after-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-reveal className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
            <T path="copy.beforeafter.kicker" />
          </p>
          <h2
            id="before-after-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground mb-3"
          >
            {heading}
          </h2>
          <p className="text-muted text-base sm:text-lg">{subheading}</p>
        </div>

        <div data-stagger="scale" className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {CASE_STUDIES.map((cs, index) => {
            const view = getView(cs.id);
            return (
              <article
                key={cs.id}
                className="lift bg-white border border-border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="bg-foreground px-6 py-4 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-white font-semibold text-base leading-snug">
                      <T path={`copy.beforeafter.${index + 1}.service`} />
                    </h3>
                    <p className="text-slate-300 text-xs mt-0.5"><T path={`copy.beforeafter.${index + 1}.location`} /></p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/90 px-3 py-1 text-[11px] font-semibold text-white whitespace-nowrap">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <T path={`copy.beforeafter.${index + 1}.result`} />
                  </span>
                </div>

                {/* Mobile-friendly toggle while keeping both before & after visible on comparison */}
                <div className="p-6 flex-1 flex flex-col gap-4">
                  <div
                    className="inline-flex rounded-xl bg-surface p-1 border border-border self-start sm:hidden"
                    role="tablist"
                    aria-label={`${copy(`beforeafter.${index + 1}.service`)} comparison`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={view === "before"}
                      onClick={() =>
                        setActiveTab((prev) => ({ ...prev, [cs.id]: "before" }))
                      }
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        view === "before"
                          ? "bg-white text-foreground shadow-xs"
                          : "text-muted"
                      }`}
                    >
                      Before
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={view === "after"}
                      onClick={() =>
                        setActiveTab((prev) => ({ ...prev, [cs.id]: "after" }))
                      }
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        view === "after"
                          ? "bg-white text-primary shadow-xs"
                          : "text-muted"
                      }`}
                    >
                      After
                    </button>
                  </div>

                  {/* Mobile single panel */}
                  <div key={view} className="panel-in sm:hidden">
                    {view === "before" ? (
                      <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-4">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-1.5">
                          Before
                        </p>
                        <p className="text-sm text-foreground/85 leading-relaxed"><T path={`copy.beforeafter.${index + 1}.before`} /></p>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-surface-blush border border-primary/20 p-4">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary mb-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          After
                        </p>
                        <p className="text-sm text-foreground/90 leading-relaxed"><T path={`copy.beforeafter.${index + 1}.after`} /></p>
                      </div>
                    )}
                  </div>

                  {/* Tablet/Desktop stacked Before -> After */}
                  <div className="hidden sm:flex flex-col gap-3">
                    <div className="rounded-xl bg-amber-50/60 border border-amber-200/80 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-900 mb-1.5">
                        Before
                      </p>
                      <p className="text-sm text-foreground/85 leading-relaxed"><T path={`copy.beforeafter.${index + 1}.before`} /></p>
                    </div>
                    <div className="rounded-xl bg-surface-blush border border-primary/20 p-4">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary mb-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        After
                      </p>
                      <p className="text-sm text-foreground/90 leading-relaxed"><T path={`copy.beforeafter.${index + 1}.after`} /></p>
                    </div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-border">
                    <Quote className="w-5 h-5 text-primary/35 mb-2" aria-hidden="true" />
                    <blockquote className="text-sm text-foreground italic leading-relaxed mb-3">
                      &ldquo;<T path={`copy.beforeafter.${index + 1}.quote`} />&rdquo;
                    </blockquote>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground"><T path={`copy.beforeafter.${index + 1}.author`} /></p>
                      <div
                        className="flex gap-0.5"
                        aria-label={`${cs.rating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < cs.rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-200"
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {showCta && (
          <div data-reveal="pop" className="text-center mt-10">
            <Link
              href="/get-quote"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white hover:bg-primary-hover transition-colors shadow-sm"
            >
              <T path="copy.beforeafter.button" />
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </Section>
  );
}
