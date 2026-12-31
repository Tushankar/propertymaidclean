"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DEMO } from "@/lib/demo/flag";
import { PreviewNotice } from "./PreviewNotice";

/** The public header, footer and banners. The admin has its own frame, so it gets none of them. */
export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  if (usePathname().startsWith("/admin")) return children;
  return (
    <>
      {DEMO && <PreviewNotice />}
      {header}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
