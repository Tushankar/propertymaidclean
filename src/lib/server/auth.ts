import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import { allow, clientIp } from "./rate-limit";

export const SESSION_COOKIE = "pmc_session";
const SESSION_DAYS = 7;
export const MIN_PASSWORD = 10;

export interface AdminUser {
  id: number;
  email: string;
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, 64, (error, key) => (error ? reject(error) : resolve(key)))
  );
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

async function matches(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(":");
  const actual = await derive(password, Buffer.from(salt, "hex"));
  return timingSafeEqual(actual, Buffer.from(key, "hex"));
}

/** The first account comes from ADMIN_EMAIL and ADMIN_PASSWORD. There is no public sign-up. */
async function createFirstUser(): Promise<void> {
  const [{ count }] = await db<{ count: number }>("SELECT count(*)::int AS count FROM users");
  if (count > 0) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < MIN_PASSWORD) return;
  await db("INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT DO NOTHING", [
    email,
    await hashPassword(password),
  ]);
}

async function startSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  await db("DELETE FROM sessions WHERE expires_at < now()");
  await db(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))",
    [sha256(token), userId, SESSION_DAYS]
  );
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

/** Returns an error message, or null once signed in. */
export async function signIn(email: string, password: string): Promise<string | null> {
  const address = email.trim().toLowerCase();
  const byIp = await allow(`login-ip:${await clientIp()}`, 20, 900);
  const byAccount = await allow(`login:${address}`, 8, 900);
  if (!byIp || !byAccount) return "Too many attempts. Please wait 15 minutes and try again.";

  await createFirstUser();
  const [user] = await db<{ id: number; password_hash: string }>(
    "SELECT id, password_hash FROM users WHERE email = $1",
    [address]
  );
  // Hash even for an unknown address, so response time does not reveal which emails exist.
  const ok = user
    ? await matches(password, user.password_hash)
    : (await derive(password, randomBytes(16)), false);
  if (!user || !ok) {
    const [{ count }] = await db<{ count: number }>("SELECT count(*)::int AS count FROM users");
    return count === 0
      ? "No owner account yet. Set ADMIN_EMAIL and ADMIN_PASSWORD on the server (see README)."
      : "That email and password do not match.";
  }
  await db("DELETE FROM rate_limits WHERE key = $1", [`login:${address}`]);
  await startSession(user.id);
  return null;
}

export async function getUser(): Promise<AdminUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [user] = await db<AdminUser>(
    `SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)]
  );
  return user ?? null;
}

/** Call at the top of every admin action. */
export async function requireUser(): Promise<AdminUser> {
  const user = await getUser();
  if (!user) throw new Error("Not signed in");
  return user;
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db("DELETE FROM sessions WHERE token_hash = $1", [sha256(token)]);
  jar.delete(SESSION_COOKIE);
}

export async function changePassword(current: string, next: string): Promise<string | null> {
  const user = await requireUser();
  if (next.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (!(await allow(`password:${user.id}`, 8, 900))) return "Too many attempts. Please wait 15 minutes.";
  const [row] = await db<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [user.id]);
  if (!(await matches(current, row.password_hash))) return "Your current password is not correct.";
  await db("UPDATE users SET password_hash = $1 WHERE id = $2", [await hashPassword(next), user.id]);
  // Signs out every other device, then keeps this one signed in.
  await db("DELETE FROM sessions WHERE user_id = $1", [user.id]);
  await startSession(user.id);
  return null;
}
