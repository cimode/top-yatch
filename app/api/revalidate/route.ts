import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { YACHTS_CACHE_TAG } from "@/lib/brevo";

/**
 * Force the website to re-pull the catalog from Brevo immediately,
 * instead of waiting for the cache window. Call this after editing
 * products in Brevo. Guarded by BREVO_SYNC_SECRET.
 *
 *   curl -X POST "https://your-site/api/revalidate?secret=YOUR_SECRET"
 */
export async function POST(req: NextRequest) {
  const secret =
    req.nextUrl.searchParams.get("secret") ?? req.headers.get("x-sync-secret");

  if (!process.env.BREVO_SYNC_SECRET || secret !== process.env.BREVO_SYNC_SECRET) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  revalidateTag(YACHTS_CACHE_TAG);
  return NextResponse.json({ ok: true, revalidated: true });
}
