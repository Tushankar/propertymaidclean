"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

/** Tells the client what they are looking at. Shown in preview mode only. */
export function PreviewNotice() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <aside data-cms-hide aria-label="About this preview" className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-2.5 text-sm sm:items-center">
        <p className="flex-1">
          <strong>Preview for your review.</strong> This is the design of your new website, shown with sample
          data. Forms do not send anything yet.{" "}
          <Link href="/admin" className="font-semibold underline underline-offset-2">
            See the admin dashboard
          </Link>
        </p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close this note" className="rounded p-1 hover:bg-white/10">
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
