import "server-only";
import { createHash } from "node:crypto";
import { DEFAULT_CMS_DATA } from "@/data/cms-schema";
import { CONTENT_KEYS, type ContentKey, type Overrides } from "@/lib/content/merge";
import { db } from "./db";

export async function readContent(): Promise<{ overrides: Overrides; versions: Record<string, number> }> {
  const rows = await db<{ key: ContentKey; value: unknown; version: number }>(
    "SELECT key, value, version FROM content"
  );
  return {
    overrides: Object.fromEntries(rows.map((r) => [r.key, r.value])) as Overrides,
    versions: Object.fromEntries(rows.map((r) => [r.key, r.version])),
  };
}

const IMAGE = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/;
const MAX_IMAGE_CHARS = 2_000_000;

/** Stores uploaded photos once each and swaps the inline data for a short URL. */
export async function extractImages(value: unknown): Promise<unknown> {
  if (typeof value === "string") {
    if (!value.startsWith("data:")) return value;
    const match = IMAGE.exec(value);
    if (!match || value.length > MAX_IMAGE_CHARS) throw new InvalidContent("Use a JPG, PNG or WebP image under 1.5 MB.");
    const id = createHash("sha256").update(match[2]).digest("hex").slice(0, 24);
    await db("INSERT INTO media (id, mime, data) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [id, match[1], match[2]]);
    return `/media/${id}`;
  }
  if (Array.isArray(value)) return Promise.all(value.map(extractImages));
  if (value && typeof value === "object") {
    const entries = await Promise.all(
      Object.entries(value).map(async ([k, v]) => [k, await extractImages(v)] as const)
    );
    return Object.fromEntries(entries);
  }
  return value;
}

export class InvalidContent extends Error {}

const UNIQUE: Partial<Record<ContentKey, string>> = {
  services: "slug",
  counties: "slug",
  towns: "slug",
  blogPosts: "slug",
  seoPages: "id",
  reviews: "reviewId",
  faqs: "id",
  cleaners: "id",
  mediaLibrary: "id",
};

const kindOf = (v: unknown) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);

/** Refuses content that would break the public pages (for example a bad backup file). */
export function checkContent(key: ContentKey, value: unknown): void {
  if (!CONTENT_KEYS.includes(key)) throw new InvalidContent("Unknown content section.");
  const template: unknown = DEFAULT_CMS_DATA[key];
  if (kindOf(value) !== kindOf(template)) throw new InvalidContent(`The ${key} section has the wrong shape.`);
  if (JSON.stringify(value).length > 3_000_000) throw new InvalidContent(`The ${key} section is too large.`);

  if (Array.isArray(value) && Array.isArray(template)) {
    const sample = template[0] as unknown;
    for (const item of value) {
      if (sample !== undefined && kindOf(item) !== kindOf(sample)) {
        throw new InvalidContent(`An item in ${key} has the wrong shape.`);
      }
    }
    const field = UNIQUE[key];
    if (field) {
      const ids = value.map((item) => (item as Record<string, unknown>)[field]);
      if (ids.some((id) => typeof id !== "string" || !id)) throw new InvalidContent(`Every item in ${key} needs a ${field}.`);
      if (new Set(ids).size !== ids.length) throw new InvalidContent(`Two items in ${key} share the same ${field}.`);
    }
    if (field === "slug") {
      for (const item of value as { slug: string }[]) {
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug)) {
          throw new InvalidContent(`"${item.slug}" is not a valid URL slug (lower-case letters, numbers, dashes).`);
        }
      }
    }
  }

  if (key === "aiVisibility") {
    const robots = (value as { robotsTxt?: string }).robotsTxt ?? "";
    if (/^\s*disallow:\s*\/\s*$/im.test(robots)) {
      throw new InvalidContent("That robots.txt rule would hide the whole website from Google, so it was not saved.");
    }
  }
}

export type SaveResult =
  | { ok: true; version: number; value: unknown }
  | { ok: false; conflict: boolean; error: string };

/** Saves one section, unless someone else saved it since `baseVersion`. */
export async function writeContent(key: ContentKey, value: unknown, baseVersion: number): Promise<SaveResult> {
  checkContent(key, value);
  const stored = await extractImages(value);
  const rows = await db<{ version: number }>(
    baseVersion === 0
      ? `INSERT INTO content (key, value, version) VALUES ($1, $2::jsonb, $3 + 1)
         ON CONFLICT (key) DO NOTHING RETURNING version`
      : `UPDATE content SET value = $2::jsonb, version = version + 1, updated_at = now()
         WHERE key = $1 AND version = $3 RETURNING version`,
    [key, JSON.stringify(stored), baseVersion]
  );
  if (!rows[0]) {
    return { ok: false, conflict: true, error: "This was changed somewhere else. The latest version has been loaded." };
  }
  return { ok: true, version: rows[0].version, value: stored };
}
