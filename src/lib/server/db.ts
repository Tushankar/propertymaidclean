/**
 * One small query interface over Postgres.
 * DATABASE_URL set  -> a hosted Postgres server (use this in production).
 * DATABASE_URL unset -> an embedded Postgres stored in `.data/` for this computer.
 */
import "server-only";

export type Query = <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
     id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS sessions (
     token_hash TEXT PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     expires_at TIMESTAMPTZ NOT NULL)`,
  // Only content the owner has changed is stored; everything else comes from the code.
  `CREATE TABLE IF NOT EXISTS content (
     key TEXT PRIMARY KEY, value JSONB NOT NULL, version INT NOT NULL,
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  // Customer and applicant records. Never sent to the public site.
  `CREATE TABLE IF NOT EXISTS records (
     kind TEXT NOT NULL, id TEXT NOT NULL, data JSONB NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (kind, id))`,
  `CREATE TABLE IF NOT EXISTS media (
     id TEXT PRIMARY KEY, mime TEXT NOT NULL, data TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
     key TEXT PRIMARY KEY, hits INT NOT NULL, reset_at TIMESTAMPTZ NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS page_views (
     day DATE NOT NULL, path TEXT NOT NULL, visitor TEXT NOT NULL, referrer TEXT NOT NULL,
     views INT NOT NULL, PRIMARY KEY (day, path, visitor))`,
  `CREATE TABLE IF NOT EXISTS salts (day DATE PRIMARY KEY, salt TEXT NOT NULL)`,
];

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL;
  let query: Query;

  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 5 });
    query = async <T,>(sql: string, params?: unknown[]) => (await pool.query(sql, params)).rows as T[];
  } else {
    if (process.env.VERCEL) {
      throw new Error("Set DATABASE_URL: this host has no permanent disk for the embedded database.");
    }
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(".data", { recursive: true });
    const lite = new PGlite(".data/db");
    query = async <T,>(sql: string, params?: unknown[]) => (await lite.query(sql, params)).rows as T[];
  }

  for (const statement of SCHEMA) await query(statement);
  return query;
}

// Kept on globalThis so hot reloading does not open the database twice.
const store = globalThis as unknown as { pmcDb?: Promise<Query> };

export async function db<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]> {
  store.pmcDb ??= connect().catch((error) => {
    store.pmcDb = undefined;
    throw error;
  });
  return (await store.pmcDb)<T>(sql, params);
}

/** While `next build` runs without a database server, pages are built from the defaults. */
export const skipDatabase = () =>
  process.env.NEXT_PHASE === "phase-production-build" && !process.env.DATABASE_URL;
