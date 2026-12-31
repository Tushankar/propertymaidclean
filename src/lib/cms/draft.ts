/**
 * Unpublished website edits. The editor writes here; visitors keep seeing the
 * published store until Publish copies the draft across. The editor and the page
 * shown inside it are two documents on one origin, so `storage` events keep them
 * in step in both directions.
 */
import type { CmsData } from "@/data/cms-schema";
import { COPY_DEFAULTS } from "@/data/copy";

export const DRAFT_KEY = "pmc_cms_draft_v1";
const DRAFT_EVENT = "pmc-cms-draft-updated";

/** Window name of the page preview inside the website editor. */
export const CANVAS_NAME = "pmc-cms-canvas";

export type DraftData = Partial<
  Pick<CmsData, "site" | "home" | "about" | "contactPages" | "copy" | "hiddenSections" | "highlights" | "faqs">
>;

export function isCanvas(): boolean {
  try {
    return window.name === CANVAS_NAME && window.parent !== window;
  } catch {
    return false;
  }
}

export function subscribeDraft(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(DRAFT_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(DRAFT_EVENT, cb);
  };
}

export function readDraftRaw(): string | null {
  try {
    return window.localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

export function parseDraft(raw: string | null): DraftData {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as DraftData;
  } catch {
    return {};
  }
}

/** Returns false when the browser refuses to store it (usually too many uploaded photos). */
export function writeDraftRaw(raw: string | null): boolean {
  try {
    if (raw && raw !== "{}") window.localStorage.setItem(DRAFT_KEY, raw);
    else window.localStorage.removeItem(DRAFT_KEY);
    window.dispatchEvent(new Event(DRAFT_EVENT));
    return true;
  } catch {
    return false;
  }
}

/** JSON with sorted keys, so two equal objects compare equal. */
const stable = (value: unknown) =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v
  );
export const same = (a: unknown, b: unknown) => stable(a) === stable(b);

type Node = Record<string, unknown>;

/** A path segment inside a list is an item's `id`, or else its position. */
function position(list: unknown[], segment: string): number {
  const byId = list.findIndex((item) => !!item && typeof item === "object" && (item as Node).id === segment);
  return byId >= 0 ? byId : Number(segment);
}

export function getAt(data: CmsData, path: string): unknown {
  if (path.startsWith("copy.")) {
    const key = path.slice(5);
    return data.copy[key] ?? COPY_DEFAULTS[key] ?? "";
  }
  return path.split(".").reduce<unknown>((node, segment) => {
    if (Array.isArray(node)) return node[position(node, segment)];
    return (node as Node | undefined)?.[segment];
  }, data);
}

function setIn(node: unknown, segments: string[], value: unknown): unknown {
  const [head, ...rest] = segments;
  if (head === undefined) return value;
  if (Array.isArray(node)) {
    const at = position(node, head);
    return node.map((item, i) => (i === at ? setIn(item, rest, value) : item));
  }
  return { ...(node as Node), [head]: setIn((node as Node)[head], rest, value) };
}

/** The draft after one edit. A section that matches the published one again is dropped. */
export function applyEdit(published: CmsData, draft: DraftData, path: string, value: unknown): DraftData {
  const merged = { ...published, ...draft };
  let root: keyof DraftData;
  let next: unknown;

  if (path.startsWith("copy.")) {
    const key = path.slice(5);
    const copy = { ...merged.copy };
    if (value === COPY_DEFAULTS[key]) delete copy[key];
    else copy[key] = String(value);
    root = "copy";
    next = copy;
  } else {
    const segments = path.split(".");
    root = segments[0] as keyof DraftData;
    next = (setIn(merged, segments, value) as CmsData)[root];
  }

  const result = { ...draft, [root]: next } as DraftData;
  if (same(next, published[root])) delete result[root];
  return result;
}

/** Keep the person's draft edits, and take whatever changed underneath them. */
function carry(base: unknown, theirs: unknown, mine: unknown): unknown {
  if (Array.isArray(base) && Array.isArray(theirs) && Array.isArray(mine)) {
    const id = (item: unknown) => (item as Node | undefined)?.id;
    if (![...base, ...theirs, ...mine].every((item) => typeof id(item) === "string")) return theirs;
    const find = (list: unknown[], key: unknown) => list.find((item) => id(item) === key);
    const kept = mine.flatMap((item) => {
      const before = find(base, id(item));
      const after = find(theirs, id(item));
      if (before && !after) return [];
      return [after && !same(before, after) ? after : item];
    });
    return [...kept, ...theirs.filter((item) => !find(base, id(item)) && !find(mine, id(item)))];
  }
  if (base && theirs && mine && typeof mine === "object") {
    const [b, t] = [base as Node, theirs as Node];
    const out: Node = { ...(mine as Node) };
    for (const key of new Set([...Object.keys(b), ...Object.keys(t)])) {
      if (same(b[key], t[key])) continue;
      if (t[key] === undefined) delete out[key];
      else out[key] = t[key];
    }
    return out;
  }
  return theirs;
}

/**
 * Other admin screens (FAQs, ratings) save straight to the published site. Carry
 * those saves into the draft, so publishing it later does not undo them.
 */
export function rebaseDraft(draft: DraftData, before: CmsData, after: CmsData): DraftData {
  const next: Record<string, unknown> = { ...draft };
  for (const key of Object.keys(draft) as (keyof DraftData)[]) {
    if (!same(before[key], after[key])) next[key] = carry(before[key], after[key], draft[key]);
    if (same(next[key], after[key])) delete next[key];
  }
  return next as DraftData;
}
