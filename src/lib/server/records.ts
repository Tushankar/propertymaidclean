import "server-only";
import { RECORD_KINDS, type RecordKind, type Records } from "@/lib/content/merge";
import { db } from "./db";

export async function readRecords(): Promise<Records> {
  const rows = await db<{ kind: RecordKind; data: unknown }>(
    "SELECT kind, data FROM records ORDER BY created_at DESC, id DESC"
  );
  const of = (kind: RecordKind) => rows.filter((r) => r.kind === kind).map((r) => r.data);
  return Object.fromEntries(RECORD_KINDS.map((kind) => [kind, of(kind)])) as unknown as Records;
}

export async function putRecord(kind: RecordKind, record: { id: string }): Promise<void> {
  await db(
    `INSERT INTO records (kind, id, data) VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (kind, id) DO UPDATE SET data = EXCLUDED.data`,
    [kind, record.id, JSON.stringify(record)]
  );
}

export async function removeRecord(kind: RecordKind, id: string): Promise<void> {
  await db("DELETE FROM records WHERE kind = $1 AND id = $2", [kind, id]);
}
