import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isAuthed } from "@/lib/admin-auth";
import {
  fetchTopClientMediaFresh,
  saveTopClientMedia,
  YACHTS_CACHE_TAG,
} from "@/lib/brevo";
import { normalizeInstagram, type ClientMedia } from "@/data/catalog";

const unauthorized = () =>
  NextResponse.json({ ok: false, error: "No autorizado." }, { status: 401 });

/** Current Top Clients media, fresh from Brevo. */
export async function GET() {
  if (!(await isAuthed())) return unauthorized();
  try {
    const media = await fetchTopClientMediaFresh();
    return NextResponse.json({ ok: true, media });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

/** Replace the Top Clients gallery. Body: { media: ClientMedia[] }. */
export async function POST(req: NextRequest) {
  if (!(await isAuthed())) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }

  const raw = (body as { media?: unknown })?.media;
  if (!Array.isArray(raw)) {
    return NextResponse.json(
      { ok: false, error: "Se esperaba un arreglo 'media'." },
      { status: 422 },
    );
  }

  const media: ClientMedia[] = [];
  for (const item of raw) {
    const src =
      item && typeof item === "object" && typeof item.src === "string"
        ? item.src.trim()
        : typeof item === "string"
          ? item.trim()
          : "";
    // Keep only valid https URLs or local /public paths.
    if (!(src.startsWith("/") || /^https:\/\/.+/i.test(src))) continue;
    const ig =
      item && typeof item === "object" && typeof item.instagram === "string"
        ? normalizeInstagram(item.instagram)
        : "";
    media.push(ig ? { src, instagram: ig } : { src });
  }

  try {
    await saveTopClientMedia(media);
    revalidateTag(YACHTS_CACHE_TAG);
    return NextResponse.json({ ok: true, media });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
