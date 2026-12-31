"use client";

import Link from "next/link";
import { useHydrated } from "./Site";

/** Shown when the content store has no public version of the requested item. */
export function Unavailable() {
  const hydrated = useHydrated();
  if (!hydrated) return <div className="min-h-[50vh]" aria-busy="true" />;
  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center">
      <meta name="robots" content="noindex" />
      <h1 className="text-3xl font-bold text-foreground mb-3">This page isn&apos;t available</h1>
      <p className="text-muted mb-8">It may have been unpublished or removed.</p>
      <Link href="/" className="inline-flex rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white hover:bg-primary-hover">
        Back to the home page
      </Link>
    </section>
  );
}
