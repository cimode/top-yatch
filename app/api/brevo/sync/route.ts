import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { YACHTS } from "@/data/catalog";
import { syncCatalogToBrevo, YACHTS_CACHE_TAG } from "@/lib/brevo";

/**
 * Push the local catalog (data/catalog.ts) into Brevo. Run once to seed,
 * and again whenever you change the static catalog. Guarded by
 * BREVO_SYNC_SECRET.
 *
 *   curl -X POST "https://your-site/api/brevo/sync?secret=YOUR_SECRET"
 */
export async function POST(req: NextRequest) {
  const secret =
    req.nextUrl.searchParams.get("secret") ?? req.headers.get("x-sync-secret");

  if (!process.env.BREVO_SYNC_SECRET || secret !== process.env.BREVO_SYNC_SECRET) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const result = await syncCatalogToBrevo(YACHTS);
    revalidateTag(YACHTS_CACHE_TAG);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
