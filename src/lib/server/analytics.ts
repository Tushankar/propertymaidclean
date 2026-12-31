/**
 * Cookie-free visitor counting. A visitor is a one-way hash of IP address and
 * browser with a salt that changes daily and is then deleted, so visits cannot be
 * traced to a person or linked from one day to the next.
 */
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|node-fetch/i;

async function todaysSalt(): Promise<string> {
  await db("INSERT INTO salts (day, salt) VALUES (CURRENT_DATE, $1) ON CONFLICT DO NOTHING", [
    randomBytes(16).toString("hex"),
  ]);
  await db("DELETE FROM salts WHERE day < CURRENT_DATE");
  const [row] = await db<{ salt: string }>("SELECT salt FROM salts WHERE day = CURRENT_DATE");
  return row.salt;
}

export async function recordView(input: {
  path: string;
  referrer: string;
  ip: string;
  userAgent: string;
}): Promise<void> {
  if (!input.userAgent || BOTS.test(input.userAgent)) return;
  const visitor = createHash("sha256")
    .update(`${await todaysSalt()}|${input.ip}|${input.userAgent}`)
    .digest("hex")
    .slice(0, 24);
  await db(
    `INSERT INTO page_views (day, path, visitor, referrer, views) VALUES (CURRENT_DATE, $1, $2, $3, 1)
     ON CONFLICT (day, path, visitor) DO UPDATE SET views = page_views.views + 1`,
    [input.path, visitor, input.referrer]
  );
}

export interface Traffic {
  visitors: number;
  views: number;
  /** The same totals for the 30 days before, to compare with. */
  previous: { visitors: number; views: number };
  days: { day: string; visitors: number; views: number }[];
  pages: { label: string; views: number }[];
  referrers: { label: string; visitors: number }[];
}

const SINCE = "day > CURRENT_DATE - 30";

export async function readTraffic(): Promise<Traffic> {
  const days = await db<{ day: string; visitors: number; views: number }>(
    `SELECT to_char(d, 'YYYY-MM-DD') AS day,
            count(DISTINCT v.visitor)::int AS visitors,
            coalesce(sum(v.views), 0)::int AS views
     FROM generate_series(CURRENT_DATE - 29, CURRENT_DATE, interval '1 day') AS d
     LEFT JOIN page_views v ON v.day = d::date
     GROUP BY d ORDER BY d`
  );
  const pages = await db<{ label: string; views: number }>(
    `SELECT path AS label, sum(views)::int AS views FROM page_views WHERE ${SINCE}
     GROUP BY path ORDER BY views DESC, path LIMIT 10`
  );
  const referrers = await db<{ label: string; visitors: number }>(
    `SELECT referrer AS label, count(DISTINCT (day, visitor))::int AS visitors FROM page_views
     WHERE ${SINCE} AND referrer <> '' GROUP BY referrer ORDER BY visitors DESC, referrer LIMIT 8`
  );
  const [previous] = await db<{ visitors: number; views: number }>(
    `SELECT coalesce(sum(visitors), 0)::int AS visitors, coalesce(sum(views), 0)::int AS views
     FROM (SELECT count(DISTINCT visitor) AS visitors, sum(views) AS views FROM page_views
           WHERE day > CURRENT_DATE - 60 AND day <= CURRENT_DATE - 30 GROUP BY day) AS d`
  );
  return {
    previous,
    days,
    pages,
    referrers,
    visitors: days.reduce((sum, d) => sum + d.visitors, 0),
    views: days.reduce((sum, d) => sum + d.views, 0),
  };
}
