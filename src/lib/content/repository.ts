/**
 * SERVER CONTENT REPOSITORY: the single place public pages read content from.
 * It is the built-in content in `src/data` plus the owner's saved changes.
 * Never add customer or applicant records to `PublicContent`.
 */
import "server-only";
import { cache } from "react";
import type { CmsData } from "@/data/cms-schema";
import { DEMO } from "@/lib/demo/flag";
import { readContent } from "@/lib/server/content";
import { skipDatabase } from "@/lib/server/db";
import { mergeContent, publicOverrides, type ContentKey, type Overrides } from "./merge";

export type PublicContent = Pick<CmsData, Exclude<ContentKey, "mediaLibrary">>;

/** The saved changes a visitor may see. Read once per request. */
export const getPublicOverrides = cache(async (): Promise<Overrides> => {
  if (DEMO || skipDatabase()) return {};
  return publicOverrides((await readContent()).overrides);
});

export async function getPublicContent(): Promise<PublicContent> {
  const data = mergeContent(await getPublicOverrides());
  return {
    ...publicOverrides(data),
  } as PublicContent;
}
