import "server-only";
import { headers } from "next/headers";
import { db } from "./db";

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

/** Counts a hit and returns false once `max` is passed within the window. */
export async function allow(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const [row] = await db<{ hits: number }>(
    `INSERT INTO rate_limits (key, hits, reset_at)
     VALUES ($1, 1, now() + make_interval(secs => $2))
     ON CONFLICT (key) DO UPDATE SET
       hits = CASE WHEN rate_limits.reset_at < now() THEN 1 ELSE rate_limits.hits + 1 END,
       reset_at = CASE WHEN rate_limits.reset_at < now() THEN EXCLUDED.reset_at ELSE rate_limits.reset_at END
     RETURNING hits`,
    [key, windowSeconds]
  );
  return row.hits <= max;
}
