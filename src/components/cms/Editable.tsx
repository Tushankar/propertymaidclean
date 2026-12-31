"use client";

/** The pieces public pages are built from so their content can be edited in place. */
import { useLayoutEffect, useRef, type HTMLAttributes } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import { getAt } from "@/lib/cms/draft";
import { toast } from "@/lib/toast";
import { useCms } from "../CmsProvider";
import { useSite } from "../Site";
import { toEditor, useCanvasMode } from "./Canvas";

/** The current value at a content path, such as `home.headline` or `copy.about.hero.kicker`. */
export function useContent(path: string): string {
  const { data } = useCms();
  return String(getAt(data, path) ?? "");
}

export function useCopy() {
  const { data } = useCms();
  return (key: string) => String(getAt(data, `copy.${key}`));
}

/** Fills `{rating}`, `{phone}` and the like. */
export function useFill() {
  const site = useSite();
  return (text: string, extra: Record<string, string | number> = {}) => {
    const tokens: Record<string, string | number> = {
      rating: site.rating.value,
      count: site.rating.count,
      phone: site.phone,
      mobile: site.mobile,
      shortName: site.shortName,
      ...extra,
    };
    return text.replace(/\{(\w+)\}/g, (match, name) => String(tokens[name] ?? match));
  };
}

/**
 * Text being typed into the page. React does not own the content while it has
 * focus, so the caret stays where the person put it.
 */
function InlineText({ path, value }: { path: string; value: string }) {
  const { editDraft } = useCms();
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.textContent !== value) el.textContent = value;
  }, [value]);

  return (
    <span
      ref={ref}
      data-cms-field={path}
      data-placeholder="Type here"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck
      onInput={(e) => {
        if (!editDraft(path, e.currentTarget.textContent ?? "")) {
          toast.error("The browser is out of space. Publish or discard your changes.");
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === "Escape") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onBlur={(e) => {
        if (e.currentTarget.textContent !== value) e.currentTarget.textContent = value;
      }}
    />
  );
}

/** A piece of text from the site content. */
export function T({ path, tokens }: { path: string; tokens?: Record<string, string | number> }) {
  const value = useContent(path);
  const fill = useFill();
  const mode = useCanvasMode();
  const shown = fill(value, tokens);
  if (mode !== "edit") return <>{shown}</>;
  // Text with filled-in values is edited in the side panel, where the {names} are visible.
  if (shown !== value) return <span data-cms-field={path}>{shown}</span>;
  return <InlineText key={path} path={path} value={value} />;
}

/** A page section that can be selected in the editor and switched off. */
export function Section({
  cms,
  as: Tag = "section",
  ...props
}: { cms: string; as?: "section" | "div" | "nav" } & HTMLAttributes<HTMLElement>) {
  const { data } = useCms();
  const mode = useCanvasMode();
  const hidden = data.hiddenSections.includes(cms);
  if (hidden && mode !== "edit") return null;
  return <Tag {...props} data-cms-section={cms} data-cms-hidden={hidden || undefined} />;
}

/** "Change photo", laid over an image. Only shown while editing. */
export function ImageButton({ path, className = "top-3 right-3" }: { path: string; className?: string }) {
  const mode = useCanvasMode();
  if (mode !== "edit") return null;
  return (
    <button
      type="button"
      data-cms-control
      className={`absolute z-20 inline-flex items-center gap-1.5 rounded-full bg-foreground/90 px-3.5 py-2 text-xs font-semibold text-white shadow-lg hover:bg-primary ${className}`}
      onClick={(e) => {
        e.preventDefault();
        const section = e.currentTarget.closest<HTMLElement>("[data-cms-section]");
        if (section) toEditor({ type: "select", section: section.dataset.cmsSection!, field: path });
      }}
    >
      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
      Change photo
    </button>
  );
}

/** A photo that fills its frame and can be swapped in the editor. */
export function CmsImage({
  path,
  alt,
  sizes,
  className,
}: {
  path: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const src = useContent(path) || "/images/home-hero.jpg";
  return (
    <>
      <Image src={src} alt={alt} fill sizes={sizes} unoptimized={!src.startsWith("/")} className={className} />
      <ImageButton path={path} />
    </>
  );
}
