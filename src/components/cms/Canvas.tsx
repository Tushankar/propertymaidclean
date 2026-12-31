"use client";

/**
 * Runs inside the page preview of the website editor. On the public site it does
 * nothing: the mode is "off" and no listeners are attached.
 */
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isCanvas } from "@/lib/cms/draft";

export type CanvasMode = "off" | "edit" | "preview";

/** Preview to editor. */
export type CanvasMessage =
  | { source: "pmc-canvas"; type: "ready"; path: string }
  | { source: "pmc-canvas"; type: "select"; section: string; field?: string };

/** Editor to preview. */
export type EditorMessage =
  | { source: "pmc-editor"; type: "mode"; mode: "edit" | "preview" }
  | { source: "pmc-editor"; type: "reveal"; section: string | null; scroll: boolean };

const CanvasContext = createContext<CanvasMode>("off");
export const useCanvasMode = () => useContext(CanvasContext);

export function toEditor(message: Omit<Extract<CanvasMessage, { type: "select" }>, "source">) {
  window.parent.postMessage({ source: "pmc-canvas", ...message }, window.location.origin);
}

const noSubscribe = () => () => {};

export function CanvasProvider({ children }: { children: ReactNode }) {
  const inCanvas = useSyncExternalStore(noSubscribe, isCanvas, () => false);
  const [chosen, setChosen] = useState<"edit" | "preview">("edit");
  const mode: CanvasMode = inCanvas ? chosen : "off";
  const pathname = usePathname();

  useEffect(() => {
    if (!inCanvas) return;
    function onMessage(e: MessageEvent<EditorMessage>) {
      if (e.origin !== window.location.origin || e.data?.source !== "pmc-editor") return;
      if (e.data.type === "mode") return setChosen(e.data.mode);
      document.querySelectorAll("[data-cms-selected]").forEach((el) => el.removeAttribute("data-cms-selected"));
      const target = e.data.section && document.querySelector(`[data-cms-section="${e.data.section}"]`);
      if (!target) return;
      target.setAttribute("data-cms-selected", "");
      if (e.data.scroll) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [inCanvas]);

  useEffect(() => {
    if (!inCanvas) return;
    window.parent.postMessage({ source: "pmc-canvas", type: "ready", path: pathname }, window.location.origin);
  }, [inCanvas, pathname]);

  useEffect(() => {
    if (mode === "off") return;
    document.documentElement.dataset.cms = mode;

    // Capture on window, so this runs before links and buttons react.
    function onClick(e: MouseEvent) {
      const at = e.target as Element;
      const link = at.closest("a[href]");
      if (mode === "preview") {
        const href = link?.getAttribute("href") ?? "";
        if (link && (href.startsWith("/admin") || link.getAttribute("target") === "_blank")) e.preventDefault();
        return;
      }
      if (at.closest("[data-cms-control]")) return;
      const field = at.closest<HTMLElement>("[data-cms-field]");
      if (field || link) e.preventDefault();
      // Typing over a button label must not press the button.
      if (field) e.stopPropagation();
      const section = at.closest<HTMLElement>("[data-cms-section]");
      if (!section) return;
      document.querySelectorAll("[data-cms-selected]").forEach((el) => el.removeAttribute("data-cms-selected"));
      section.setAttribute("data-cms-selected", "");
      toEditor({ type: "select", section: section.dataset.cmsSection!, field: field?.dataset.cmsField });
    }
    // Nothing tried out in the editor should create a booking or an enquiry.
    function onSubmit(e: Event) {
      e.preventDefault();
      e.stopPropagation();
    }
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
      delete document.documentElement.dataset.cms;
    };
  }, [mode]);

  return <CanvasContext.Provider value={mode}>{children}</CanvasContext.Provider>;
}
