"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { GoogleReview } from "@/data/reviews";
import { useSite } from "./Site";

function ReviewerAvatar({
  name,
  photoUrl,
}: {
  name: string;
  photoUrl: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (!photoUrl || imgError) {
    return (
      <div
        aria-hidden="true"
        className="h-10 w-10 rounded-full bg-primary-light text-primary flex items-center justify-center font-bold text-sm shrink-0"
      >
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    // Using standard img for external Google profile avatars so build/runtime never fails if Google blocks optimizer fetch
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl}
      alt={name}
      width={40}
      height={40}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className="h-10 w-10 rounded-full object-cover shrink-0 border border-border"
    />
  );
}

function formatReviewDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function ReviewsGrid({
  reviews,
  title = "What Our Clients Say",
  subtitle,
  maxVisible = 6,
  showAllLink = true,
  className = "",
}: {
  reviews: GoogleReview[];
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  maxVisible?: number;
  showAllLink?: boolean;
  className?: string;
}) {
  const site = useSite();
  const visible = reviews.slice(0, maxVisible);
  if (visible.length === 0) return null;

  return (
    <section className={`py-16 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <div data-reveal className="text-center max-w-2xl mx-auto mb-10">
            {title && (
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
                {title}
              </h2>
            )}
            {subtitle && <p className="text-muted text-base sm:text-lg">{subtitle}</p>}
          </div>
        )}

        <div data-stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((review) => (
            <article
              key={review.reviewId}
              className="lift rounded-2xl border border-border p-6 shadow-xs bg-white flex flex-col gap-3.5 hover:border-primary/30 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <ReviewerAvatar
                  name={review.author}
                  photoUrl={review.profilePhotoUrl}
                />
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {review.author}
                  </p>
                  <time
                    dateTime={review.createTime}
                    className="text-xs text-muted-light"
                  >
                    {formatReviewDate(review.createTime)}
                  </time>
                </div>
              </div>

              <div
                className="flex gap-0.5"
                aria-label={`${review.starRating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < review.starRating
                        ? "text-amber-400 fill-amber-400"
                        : "text-slate-200"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>

              {review.comment ? (
                <p className="text-sm text-foreground/85 leading-relaxed">
                  {review.comment}
                </p>
              ) : (
                <p className="text-sm text-muted-light italic">
                  Verified {review.starRating}-star Google rating (no written comment).
                </p>
              )}

              {(review.area || review.service) && (
                <div className="flex flex-wrap gap-1.5">
                  {review.area && (
                    <span className="inline-flex items-center rounded-full bg-surface-teal px-2.5 py-0.5 text-[11px] font-medium text-teal">
                      {review.area}
                    </span>
                  )}
                  {review.service && (
                    <span className="inline-flex items-center rounded-full bg-surface-blush px-2.5 py-0.5 text-[11px] font-medium text-primary">
                      {review.service}
                    </span>
                  )}
                </div>
              )}

              <div className="mt-auto pt-2 flex items-center gap-1.5 text-xs text-muted-light">
                <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                <span>Verified Google Review</span>
              </div>
            </article>
          ))}
        </div>

        {showAllLink && (
          <div data-reveal className="text-center mt-8">
            <Link
              href="/reviews"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              Read all {site.rating.count} Google reviews ({site.rating.value}★ average)
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
