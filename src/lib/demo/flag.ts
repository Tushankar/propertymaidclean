/**
 * Client preview mode: sample data, no database, nothing is sent anywhere.
 * On until DATABASE_URL (or DEMO_MODE=off) is set; decided at build time in next.config.ts.
 */
export const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
