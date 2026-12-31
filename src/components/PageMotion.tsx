"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useCanvasMode } from "./cms/Canvas";

/** Wraps a marketing page in its animations. GSAP is downloaded after the page is interactive. */
export function PageMotion({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Scroll effects hide and rewrite content, which would get in the way of editing it.
  const editing = useCanvasMode() === "edit";

  useEffect(() => {
    const root = rootRef.current;
    if (!root || editing) return;
    let cancelled = false;
    let stop: (() => void) | undefined;

    import("@/lib/motion").then(({ startPageMotion }) => {
      if (!cancelled) stop = startPageMotion(root);
    });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, [editing]);

  return (
    <div ref={rootRef} className="motion-page">
      <div data-progress className="scroll-progress" aria-hidden="true" />
      {children}
    </div>
  );
}
