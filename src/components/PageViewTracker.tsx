"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isCanvas } from "@/lib/cms/draft";
import { DEMO } from "@/lib/demo/flag";

/** Sends one cookie-free page view per page opened. */
export function PageViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (DEMO || pathname.startsWith("/admin") || isCanvas()) return;
    let referrer = "";
    try {
      const from = new URL(document.referrer);
      if (from.host !== window.location.host) referrer = from.hostname;
    } catch {
      // No referrer: typed address, bookmark or app.
    }
    fetch("/api/track", {
      method: "POST",
      keepalive: true,
      body: JSON.stringify({ path: pathname, referrer }),
    }).catch(() => {});
  }, [pathname]);
  return null;
}
