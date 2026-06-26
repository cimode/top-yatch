import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { isAuthed } from "@/lib/admin-auth";
import {
  deleteYachtFromBrevo,
  fetchBrevoProductIds,
  fetchBrevoYachtsFresh,
  upsertYachtToBrevo,
  YACHTS_CACHE_TAG,
} from "@/lib/brevo";
import { normalizeYacht, type YachtInput } from "@/lib/yacht-form";

const unauthorized = () =>
  NextResponse.json({ ok: false, error: "No autorizado." }, { status: 401 });

const serverError = (err: unknown) =>
  NextResponse.json(
    { ok: false, error: err instanceof Error ? err.message : String(err) },
    { status: 500 },
  );

/** List every (non-deleted) yacht, fresh from Brevo. */
export async function GET() {
  if (!(await isAuthed())) return unauthorized();
  try {
    const yachts = await fetchBrevoYachtsFresh();
    return NextResponse.json({ ok: true, yachts });
  } catch (err) {
    return serverError(err);
  }
}

/** Create (no slug) or update (with slug) a single yacht. */
export async function POST(req: NextRequest) {
  if (!(await isAuthed())) return unauthorized();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido." },
      { status: 400 },
    );
  }

  const input = (body ?? {}) as YachtInput;
  const existingSlug =
    typeof input.slug === "string" && input.slug ? input.slug : undefined;
  const result = normalizeYacht(input, existingSlug);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, errors: result.errors },
      { status: 422 },
    );
  }

  let yacht = result.yacht;
  try {
    // For brand-new yachts, never clobber an existing product id — including
    // soft-deleted ones, so a new yacht can't silently land on a deleted slug.
    if (!existingSlug) {
      const taken = await fetchBrevoProductIds();
      if (taken.has(yacht.slug)) {
        let n = 2;
        while (taken.has(`${yacht.slug}-${n}`)) n++;
        yacht = { ...yacht, slug: `${yacht.slug}-${n}` };
      }
    }
    await upsertYachtToBrevo(yacht);
    revalidateTag(YACHTS_CACHE_TAG);
    return NextResponse.json({ ok: true, yacht });
  } catch (err) {
    return serverError(err);
  }
}

/** Soft-delete a yacht by slug (?slug=...). */
export async function DELETE(req: NextRequest) {
  if (!(await isAuthed())) return unauthorized();
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json(
      { ok: false, error: "Falta el parámetro slug." },
      { status: 400 },
    );
  }
  try {
    await deleteYachtFromBrevo(slug);
    revalidateTag(YACHTS_CACHE_TAG);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return serverError(err);
  }
}
