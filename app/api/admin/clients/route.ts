import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isAuthed } from "@/lib/admin-auth";
import {
  fetchTopClientPhotosFresh,
  saveTopClientPhotos,
  YACHTS_CACHE_TAG,
} from "@/lib/brevo";

const unauthorized = () =>
  NextResponse.json({ ok: false, error: "No autorizado." }, { status: 401 });

/** Current Top Clients photos, fresh from Brevo. */
export async function GET() {
  if (!(await isAuthed())) return unauthorized();
  try {
    const photos = await fetchTopClientPhotosFresh();
    return NextResponse.json({ ok: true, photos });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

/** Replace the Top Clients gallery. Body: { photos: string[] }. */
export async function POST(req: NextRequest) {
  if (!(await isAuthed())) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }

  const raw = (body as { photos?: unknown })?.photos;
  if (!Array.isArray(raw)) {
    return NextResponse.json(
      { ok: false, error: "Se esperaba un arreglo 'photos'." },
      { status: 422 },
    );
  }
  // Keep only valid https URLs or local /public paths.
  const photos = raw
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter((s) => s.startsWith("/") || /^https:\/\/.+/i.test(s));

  try {
    await saveTopClientPhotos(photos);
    revalidateTag(YACHTS_CACHE_TAG);
    return NextResponse.json({ ok: true, photos });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
