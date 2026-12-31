"use client";

import Link from "next/link";
import { Phone, Sparkles } from "lucide-react";
import { useSite } from "./Site";
import { WhatsAppIcon } from "@/components/BrandIcons";

export function MobileStickyBar() {
  const site = useSite();
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-border bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.08)]"
      role="region"
      aria-label="Quick contact and quote actions"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="grid grid-cols-3 gap-2 px-3 py-2.5">
        <a
          href={site.phoneHref}
          className="inline-flex flex-col items-center justify-center gap-0.5 rounded-xl border border-border bg-surface py-2 px-2 text-xs font-semibold text-foreground active:scale-[0.98] transition-transform"
        >
          <Phone className="w-4 h-4 text-primary" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={site.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-col items-center justify-center gap-0.5 rounded-xl bg-whatsapp py-2 px-2 text-xs font-semibold text-white active:scale-[0.98] transition-transform"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>
        <Link
          href="/book"
          className="inline-flex flex-col items-center justify-center gap-0.5 rounded-xl bg-primary py-2 px-2 text-xs font-semibold text-white active:scale-[0.98] transition-transform"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Book Now</span>
        </Link>
      </div>
    </div>
  );
}
