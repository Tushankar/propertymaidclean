"use server";

/** Everything the admin can do. Each action checks the session itself. */
import { revalidatePath } from "next/cache";
import { RECORD_KINDS, type ContentKey, type Overrides, type RecordKind, type Records } from "@/lib/content/merge";
import { changePassword, getUser, requireUser, signIn, signOut } from "@/lib/server/auth";
import { InvalidContent, writeContent, readContent, type SaveResult } from "@/lib/server/content";
import { db } from "@/lib/server/db";
import { readTraffic, type Traffic } from "@/lib/server/analytics";
import { putRecord, readRecords, removeRecord } from "@/lib/server/records";

export interface AdminSnapshot {
  email: string;
  overrides: Overrides;
  versions: Record<string, number>;
  records: Records;
}

function refreshPublicSite() {
  revalidatePath("/", "layout");
  for (const path of ["/sitemap.xml", "/robots.txt", "/llms.txt", "/feed.xml"]) revalidatePath(path);
}

export async function signInAction(email: string, password: string): Promise<{ error: string | null }> {
  if (typeof email !== "string" || typeof password !== "string" || password.length > 200) {
    return { error: "That email and password do not match." };
  }
  return { error: await signIn(email, password) };
}

export async function signOutAction(): Promise<void> {
  await signOut();
}

export async function changePasswordAction(current: string, next: string): Promise<{ error: string | null }> {
  if (typeof current !== "string" || typeof next !== "string" || next.length > 200) {
    return { error: "Please check both passwords." };
  }
  return { error: await changePassword(current, next) };
}

/** Null when signed out. */
export async function loadAdminAction(): Promise<AdminSnapshot | null> {
  const user = await getUser();
  if (!user) return null;
  const [content, records] = await Promise.all([readContent(), readRecords()]);
  return { email: user.email, ...content, records };
}

export async function saveContentAction(key: ContentKey, value: unknown, baseVersion: number): Promise<SaveResult> {
  await requireUser();
  try {
    const result = await writeContent(key, value, baseVersion);
    if (result.ok) refreshPublicSite();
    return result;
  } catch (error) {
    if (error instanceof InvalidContent) return { ok: false, conflict: false, error: error.message };
    throw error;
  }
}

/** Puts the website text, prices and images back to the built-in versions. Customer records stay. */
export async function resetContentAction(): Promise<void> {
  await requireUser();
  await db("DELETE FROM content");
  refreshPublicSite();
}

export async function saveRecordAction(kind: RecordKind, record: { id: string }): Promise<{ error: string | null }> {
  await requireUser();
  if (
    !RECORD_KINDS.includes(kind) ||
    typeof record?.id !== "string" ||
    JSON.stringify(record).length > 1_000_000
  ) {
    return { error: "That record could not be saved." };
  }
  await putRecord(kind, record);
  return { error: null };
}

export async function deleteRecordAction(kind: RecordKind, id: string): Promise<void> {
  await requireUser();
  if (RECORD_KINDS.includes(kind)) await removeRecord(kind, String(id));
}

export async function loadTrafficAction(): Promise<Traffic> {
  await requireUser();
  return readTraffic();
}
