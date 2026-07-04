import { NextRequest, NextResponse } from "next/server";
import { createLeadContact } from "@/lib/brevo";
import { isRateLimited, recordFailure } from "@/lib/rate-limit";

// Public endpoint — throttle per IP to deter contact-list spam / quota abuse.
const MAX_PER_WINDOW = 12;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/**
 * Capture a booking enquiry as a Brevo contact. Called (fire-and-forget)
 * by the booking modal the moment the visitor continues to WhatsApp.
 * Best-effort by design: it never blocks or fails the visitor's flow.
 */
export async function POST(req: NextRequest) {
  const key = `lead:${clientIp(req)}`;
  if (isRateLimited(key, MAX_PER_WINDOW, WINDOW_MS).limited) {
    return NextResponse.json({ ok: false, error: "rate limited" }, { status: 429 });
  }
  recordFailure(key, WINDOW_MS); // count this request toward the window

  let data: unknown;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }

  const d = (data ?? {}) as Record<string, unknown>;
  // Trim + clamp every field before it reaches Brevo (defends the contact DB).
  const str = (v: unknown, max: number) =>
    (typeof v === "string" ? v.trim() : "").slice(0, max);
  const email = str(d.email, 200);

  // Email is the contact identifier — validate it for real, not just "@".
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "valid email required" },
      { status: 400 },
    );
  }

  // Second layer keyed by email: the IP bucket is per warm instance, so a
  // burst that fans out across lambdas could otherwise spray CRM deals.
  const emailKey = `lead-email:${email.toLowerCase()}`;
  if (isRateLimited(emailKey, 5, WINDOW_MS).limited) {
    return NextResponse.json({ ok: false, error: "rate limited" }, { status: 429 });
  }
  recordFailure(emailKey, WINDOW_MS);

  await createLeadContact({
    name: str(d.name, 120),
    email,
    phone: str(d.phone, 24),
    date: str(d.date, 20),
    yachtName: str(d.yachtName, 120),
  });

  // Always 200 so the client fire-and-forget never surfaces an error.
  return NextResponse.json({ ok: true });
}
