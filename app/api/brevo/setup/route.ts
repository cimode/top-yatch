import { NextRequest, NextResponse } from "next/server";
import { ensureLeadInfra } from "@/lib/brevo";

/**
 * One-time (idempotent) setup for lead capture: creates the "Website Leads"
 * list and the custom contact attributes (RENTAL_DATE, YACHT_INTEREST,
 * LEAD_SOURCE) in Brevo. Guarded by BREVO_SYNC_SECRET.
 *
 *   curl -X POST "https://your-site/api/brevo/setup?secret=YOUR_SECRET"
 */
export async function POST(req: NextRequest) {
  const secret =
    req.nextUrl.searchParams.get("secret") ?? req.headers.get("x-sync-secret");

  if (
    !process.env.BREVO_SYNC_SECRET ||
    secret !== process.env.BREVO_SYNC_SECRET
  ) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const result = await ensureLeadInfra();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
