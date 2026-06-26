import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  isAdminConfigured,
  sessionToken,
  verifyPassword,
} from "@/lib/admin-auth";
import {
  isRateLimited,
  recordFailure,
  resetRateLimit,
} from "@/lib/rate-limit";

// Max failed attempts per IP before a temporary lockout.
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Admin no configurado (define ADMIN_PASSWORD)." },
      { status: 503 },
    );
  }

  const ip = clientIp(req);
  const limited = isRateLimited(`login:${ip}`, MAX_ATTEMPTS, WINDOW_MS);
  if (limited.limited) {
    return NextResponse.json(
      {
        ok: false,
        error: `Demasiados intentos. Inténtalo de nuevo en ${Math.ceil(
          limited.retryAfter / 60,
        )} min.`,
      },
      { status: 429, headers: { "retry-after": String(limited.retryAfter) } },
    );
  }

  let password = "";
  try {
    const body = await req.json();
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json(
      { ok: false, error: "Solicitud inválida." },
      { status: 400 },
    );
  }

  if (!verifyPassword(password)) {
    recordFailure(`login:${ip}`, WINDOW_MS);
    // Blunt brute-force a little; the compare itself is constant-time.
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json(
      { ok: false, error: "Contraseña incorrecta." },
      { status: 401 },
    );
  }

  resetRateLimit(`login:${ip}`);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, sessionToken(), adminCookieOptions());
  return res;
}
