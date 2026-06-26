/* ============================================================
   TOP YACHT RENTALS — Provisional admin auth
   ------------------------------------------------------------
   A single shared password (ADMIN_PASSWORD in .env) gates /admin.
   This is intentionally simple and TEMPORARY — swap for real auth
   (per-user accounts, OAuth) before this is more than a stopgap.

   Security properties kept even while provisional:
     • The password is NEVER sent to the client or stored in a cookie.
       The cookie holds an HMAC(password, constant) token, so reading
       the cookie reveals nothing and rotating the password logs
       everyone out.
     • Comparisons are constant-time (timingSafeEqual over SHA-256
       digests) to avoid leaking length or content via timing.
   Server-only module (node:crypto + next/headers).
   ============================================================ */

import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ty_admin";
const SESSION_MESSAGE = "ty-admin-session-v1";
/** 12 hours. */
const MAX_AGE_SECONDS = 60 * 60 * 12;

function getPassword(): string | undefined {
  const pw = process.env.ADMIN_PASSWORD;
  return pw && pw.length > 0 ? pw : undefined;
}

export function isAdminConfigured(): boolean {
  return Boolean(getPassword());
}

/** Constant-time string compare via fixed-length SHA-256 digests. */
function safeEqual(a: string, b: string): boolean {
  const da = crypto.createHash("sha256").update(a).digest();
  const db = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(da, db);
}

/** True if the submitted password matches ADMIN_PASSWORD (constant-time). */
export function verifyPassword(input: string): boolean {
  const pw = getPassword();
  if (!pw) return false;
  return safeEqual(input, pw);
}

/** The opaque session token stored in the cookie (never the password). */
export function sessionToken(): string {
  const pw = getPassword();
  if (!pw) throw new Error("ADMIN_PASSWORD is not set");
  return crypto.createHmac("sha256", pw).update(SESSION_MESSAGE).digest("hex");
}

/** Cookie attributes used when setting the session (and clearing it). */
export function adminCookieOptions(maxAge = MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/** Whether the current request carries a valid admin session cookie. */
export async function isAuthed(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    return safeEqual(token, sessionToken());
  } catch {
    return false;
  }
}
