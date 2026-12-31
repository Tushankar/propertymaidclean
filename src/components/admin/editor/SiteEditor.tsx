"use client";

/**
 * The website editor: the real page in a frame, its sections and fields beside
 * it. Edits are a draft until Publish. The frame talks to this screen with
 * `postMessage`; the content itself travels through the shared draft store.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  EyeOff,
  Monitor,
  Redo2,
  Smartphone,
  Tablet,
  Undo2,
} from "lucide-react";
import { EDITOR_PAGES, SITE_WIDE, type EditorSection } from "@/data/editor-pages";
import type { CmsData } from "@/data/cms-schema";
import { CANVAS_NAME, getAt, readDraftRaw, same, subscribeDraft } from "@/lib/cms/draft";
import { toast } from "@/lib/toast";
import { useCms } from "../../CmsProvider";
import type { CanvasMessage, EditorMessage } from "../../cms/Canvas";
import { FieldInput, type Screen } from "./Fields";

const DEVICES = [
  { id: "desktop", label: "Desktop view", icon: Monitor, width: 1280 },
  { id: "tablet", label: "Tablet view", icon: Tablet, width: 834 },
  { id: "mobile", label: "Phone view", icon: Smartphone, width: 390 },
] as const;

type History = { undo: (string | null)[]; redo: (string | null)[] };

function isEdited(section: EditorSection, draft: CmsData, published: CmsData) {
  return (
    draft.hiddenSections.includes(section.id) !== published.hiddenSections.includes(section.id) ||
    section.fields.some((f) => "path" in f && !same(getAt(draft, f.path), getAt(published, f.path)))
  );
}

export function SiteEditor({
  onExit,
  onOpenScreen,
}: {
  onExit: () => void;
  onOpenScreen: (screen: Screen) => void;
}) {
  const { published, draft, editDraft, publishDraft, replaceDraft } = useCms();
  const merged: CmsData = { ...published, ...draft };
  const dirty = Object.keys(draft).length > 0;

  const [frame, setFrame] = useState({ path: "/", load: 0 });
  const [path, setPath] = useState("/");
  const [ready, setReady] = useState(0);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [device, setDevice] = useState<(typeof DEVICES)[number]["id"]>(() =>
    // A phone shows the phone layout; a full desktop page shrunk onto it cannot be read.
    typeof window !== "undefined" && window.innerWidth <= 600 ? "mobile" : "desktop"
  );
  const [selected, setSelected] = useState<{ id: string; scroll: boolean } | null>(null);
  const [focus, setFocus] = useState<{ field: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [stage, setStage] = useState({ width: 1000, height: 700 });
  const [history, setHistory] = useState<History>({ undo: [], redo: [] });

  const frameRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const seen = useRef<string | null>(null);
  const stamp = useRef(0);

  const page = EDITOR_PAGES.find((p) => p.path === path);
  const sections = page ? [...page.sections, ...SITE_WIDE] : SITE_WIDE;
  const section = sections.find((s) => s.id === selected?.id);

  const post = useCallback((message: EditorMessage) => {
    frameRef.current?.contentWindow?.postMessage(message, window.location.origin);
  }, []);

  useEffect(() => {
    function onMessage(e: MessageEvent<CanvasMessage>) {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.source !== "pmc-canvas") return;
      if (e.data.type === "ready") {
        setPath(e.data.path);
        setReady((n) => n + 1);
        return;
      }
      setSelected({ id: e.data.section, scroll: false });
      setFocus(e.data.field ? { field: e.data.field } : null);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => post({ source: "pmc-editor", type: "mode", mode }), [mode, ready, post]);
  useEffect(() => {
    post({ source: "pmc-editor", type: "reveal", section: selected?.id ?? null, scroll: !!selected?.scroll });
  }, [selected, ready, post]);

  // Each burst of typing becomes one undo step.
  useEffect(() => {
    seen.current = readDraftRaw();
    return subscribeDraft(() => {
      const now = readDraftRaw();
      if (now === seen.current) return;
      const before = seen.current;
      const fresh = Date.now() - stamp.current > 800;
      seen.current = now;
      stamp.current = Date.now();
      setHistory((h) => ({ undo: fresh ? [...h.undo, before].slice(-50) : h.undo, redo: [] }));
    });
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setStage({ width: entry.contentRect.width, height: entry.contentRect.height })
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // A click on the page brings its field into view.
  useEffect(() => {
    if (!focus) return;
    const target = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("[data-field]") ?? []).find(
      (el) => focus.field === el.dataset.field || focus.field.startsWith(`${el.dataset.field}.`)
    );
    if (!target) return;
    target.scrollIntoView({ block: "center" });
    target.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')?.click();
    target.classList.add("cmsx-flash");
    const timer = window.setTimeout(() => target.classList.remove("cmsx-flash"), 1400);
    return () => {
      window.clearTimeout(timer);
      target.classList.remove("cmsx-flash");
    };
  }, [focus]);

  function save(at: string, value: unknown) {
    if (!editDraft(at, value)) toast.error("The browser is out of space. Publish or discard your changes.");
  }

  /** Move one step through the history without recording the move itself. */
  function step(from: "undo" | "redo") {
    const next = history[from].at(-1);
    if (next === undefined) return;
    const to = from === "undo" ? "redo" : "undo";
    const current = readDraftRaw();
    setHistory((h) => ({ ...h, [from]: h[from].slice(0, -1), [to]: [...h[to], current] }));
    seen.current = next;
    stamp.current = 0;
    replaceDraft(next);
  }

  async function publish() {
    seen.current = null;
    // A failure shows its own message and keeps the draft.
    if (!(await publishDraft())) return;
    setHistory({ undo: [], redo: [] });
    toast.success("Published. Your website now shows these changes.");
  }

  function discard() {
    if (!asking) return setAsking(true);
    setAsking(false);
    stamp.current = 0;
    replaceDraft(null);
    toast.success("Changes discarded. Undo brings them back.");
  }

  function openPage(next: string) {
    setFrame((f) => ({ path: next, load: f.load + 1 }));
    setPath(next);
    setSelected(null);
    setFocus(null);
  }

  const deviceWidth = DEVICES.find((d) => d.id === device)!.width;
  const width = device === "desktop" ? Math.max(deviceWidth, stage.width) : deviceWidth;
  const scale = Math.min(1, stage.width / width) || 1;

  function sectionButton(item: EditorSection) {
    const hidden = merged.hiddenSections.includes(item.id);
    return (
      <li key={item.id}>
        <button
          type="button"
          className={`cmsx-item${hidden ? " is-hidden" : ""}`}
          onClick={() => {
            setSelected({ id: item.id, scroll: true });
            setFocus(null);
          }}
        >
          <span className="cmsx-item-label">{item.label}</span>
          {isEdited(item, merged, published) && <span className="cmsx-dot" title="Edited, not published" />}
          {hidden && <EyeOff size={15} aria-label="Hidden" />}
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </li>
    );
  }

  return (
    <main id="main-content" className="cmsx">
      <header className="cmsx-bar">
        <div className="cmsx-group">
          <button type="button" className="adm-btn" onClick={onExit}>
            <ArrowLeft size={15} aria-hidden="true" /> Admin
          </button>
          <h1 className="sr-only">Website editor</h1>
          <select
            aria-label="Page"
            className="adm-input cmsx-page"
            value={page ? path : "other"}
            onChange={(e) => openPage(e.target.value)}
          >
            {EDITOR_PAGES.map((p) => (
              <option key={p.path} value={p.path}>
                {p.label} page
              </option>
            ))}
            {!page && <option value="other">{path}</option>}
          </select>
        </div>

        <div className="cmsx-group cmsx-devices" role="group" aria-label="Screen size">
          {DEVICES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className="adm-btn cmsx-icon"
              aria-label={label}
              title={label}
              aria-pressed={device === id}
              onClick={() => setDevice(id)}
            >
              <Icon size={16} aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="adm-seg" role="group" aria-label="Mode">
          {(["edit", "preview"] as const).map((m) => (
            <button key={m} type="button" className="adm-seg-btn capitalize" aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m}
            </button>
          ))}
        </div>

        <div className="cmsx-group cmsx-group--end">
          <span className={`cmsx-status cmsx-hide-sm${dirty ? " is-dirty" : ""}`} role="status">
            {dirty ? "Draft saved, not published" : "All changes published"}
          </span>
          <button type="button" className="adm-btn cmsx-icon" aria-label="Undo" title="Undo" disabled={!history.undo.length} onClick={() => step("undo")}>
            <Undo2 size={16} aria-hidden="true" />
          </button>
          <button type="button" className="adm-btn cmsx-icon" aria-label="Redo" title="Redo" disabled={!history.redo.length} onClick={() => step("redo")}>
            <Redo2 size={16} aria-hidden="true" />
          </button>
          <a className="adm-btn cmsx-icon" href={path} target="_blank" rel="noopener noreferrer" aria-label="Open the published page" title="Open the published page">
            <ExternalLink size={16} aria-hidden="true" />
          </a>
          <button type="button" className="adm-btn" disabled={!dirty} onClick={discard} onBlur={() => setAsking(false)}>
            {asking ? "Click again to discard" : "Discard"}
          </button>
          <button type="button" className="adm-btn adm-btn--primary" disabled={!dirty} onClick={publish}>
            Publish
          </button>
        </div>
      </header>

      <div className="cmsx-body">
        <aside className="cmsx-panel" aria-label="Page content">
          <div className="cmsx-panel-head">
            {section ? (
              <>
                <button type="button" className="cmsx-back" onClick={() => setSelected(null)}>
                  <ChevronLeft size={14} aria-hidden="true" /> All sections
                </button>
                <h2 className="adm-h2">{section.label}</h2>
              </>
            ) : (
              <>
                <h2 className="adm-h2">{page ? `${page.label} page` : "This page"}</h2>
                <p className="cmsx-hint">
                  {mode === "preview"
                    ? "Preview: links work, nothing can be typed over."
                    : "Click any text on the page and type. Pick a section for photos and lists."}
                </p>
              </>
            )}
          </div>

          <div className="cmsx-panel-body" ref={panelRef} key={section?.id ?? path}>
            {section ? (
              <div className="cmsx-fields">
                {!section.locked && (
                  <label className="cmsx-switch">
                    Show on the website
                    <input
                      type="checkbox"
                      checked={!merged.hiddenSections.includes(section.id)}
                      onChange={(e) =>
                        save(
                          "hiddenSections",
                          e.target.checked
                            ? merged.hiddenSections.filter((id) => id !== section.id)
                            : [...merged.hiddenSections, section.id]
                        )
                      }
                    />
                  </label>
                )}
                {(section.id === "global.header" || section.id === "global.footer") && (
                  <div className="cmsx-note">
                    Phone, email, address and hours are shared across the site.
                    <br />
                    <button type="button" onClick={() => setSelected({ id: "global.business", scroll: false })}>
                      Edit business details
                    </button>
                  </div>
                )}
                {section.fields.map((field, i) => (
                  <FieldInput
                    key={"path" in field ? field.path : i}
                    field={field}
                    data={merged}
                    save={save}
                    onOpenScreen={onOpenScreen}
                  />
                ))}
              </div>
            ) : (
              <>
                {page ? (
                  <>
                    <p className="cmsx-caption">On this page</p>
                    <ul>{page.sections.map(sectionButton)}</ul>
                  </>
                ) : (
                  <p className="cmsx-note">This page is not edited here. Choose a page from the list above.</p>
                )}
                <p className="cmsx-caption">Every page</p>
                <ul>{SITE_WIDE.map(sectionButton)}</ul>
                <p className="cmsx-caption">Search titles and descriptions</p>
                <button type="button" className="cmsx-item" onClick={() => onOpenScreen("seo")}>
                  <span className="cmsx-item-label">SEO and AI</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </aside>

        <div className="cmsx-stage" ref={stageRef}>
          <div className="cmsx-viewport" style={{ width: width * scale }}>
            <iframe
              key={frame.load}
              ref={frameRef}
              name={CANVAS_NAME}
              src={frame.path}
              title="Page being edited"
              style={{ width, height: stage.height / scale, transform: `scale(${scale})` }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
