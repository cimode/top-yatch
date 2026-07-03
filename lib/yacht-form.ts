/* ============================================================
   TOP YACHT RENTALS — Admin yacht form validation
   ------------------------------------------------------------
   Normalizes + validates the raw payload coming from the admin
   editor into a clean Yacht. Used by the admin API so the route
   stays thin and the rules live in one place.
   ============================================================ */

import type { IncludedItem, Yacht } from "@/data/catalog";

/** Raw, untrusted shape posted by the admin editor. */
export interface YachtInput {
  slug?: unknown;
  name?: unknown;
  lengthFt?: unknown;
  price4h?: unknown;
  tagline?: unknown;
  description?: unknown;
  included?: unknown;
  maxGuests?: unknown;
  minHours?: unknown;
  location?: unknown;
  images?: unknown;
  note?: unknown;
}

export type NormalizeResult =
  | { ok: true; yacht: Yacht }
  | { ok: false; errors: string[] };

/** URL-safe slug from arbitrary text (lowercase, dashes, ascii). */
export function slugify(input: string): string {
  // NFD splits accented letters into base + combining mark; the
  // [^a-z0-9] pass below then drops the marks, so "Río" -> "rio".
  return input
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Default slug for a yacht: name + length, e.g. "azimut-100". */
export function defaultSlug(name: string, lengthFt: number): string {
  const base = slugify(name);
  return lengthFt > 0 ? `${base}-${lengthFt}` : base;
}

function asString(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function asNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function asStringList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => (typeof x === "string" ? x.trim() : "")).filter(Boolean);
}

/** Each row from the admin's included-list editor: `{ label, emoji }`. */
function asIncludedList(v: unknown): IncludedItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x): IncludedItem | null => {
      if (!x || typeof x !== "object") return null;
      const label =
        "label" in x && typeof x.label === "string" ? x.label.trim() : "";
      if (!label) return null;
      const emoji =
        "emoji" in x && typeof x.emoji === "string" ? x.emoji.trim() : "";
      return { label, emoji: emoji || "✦" };
    })
    .filter((x): x is IncludedItem => x !== null);
}

/**
 * Validate + normalize. `existingSlug` is passed when editing so the
 * slug (the Brevo product id) is preserved; new yachts get one derived
 * from name + length.
 */
export function normalizeYacht(
  input: YachtInput,
  existingSlug?: string,
): NormalizeResult {
  const errors: string[] = [];

  const name = asString(input.name);
  if (!name) errors.push("Name is required.");

  const lengthFt = asNumber(input.lengthFt);
  if (lengthFt === null || lengthFt <= 0)
    errors.push("Length (ft) must be a positive number.");

  const price4h = asNumber(input.price4h);
  if (price4h === null || price4h < 0)
    errors.push("Price must be zero or more.");

  const maxGuests = asNumber(input.maxGuests);
  if (maxGuests === null || maxGuests < 1 || !Number.isInteger(maxGuests))
    errors.push("Max guests must be a whole number of at least 1.");

  const minHours = asNumber(input.minHours);
  if (minHours === null || minHours < 1 || !Number.isInteger(minHours))
    errors.push("Minimum hours must be a whole number of at least 1.");

  if (errors.length > 0) return { ok: false, errors };

  const slug = existingSlug ?? defaultSlug(name, lengthFt as number);
  if (!slug) return { ok: false, errors: ["Could not derive a valid slug from the name."] };

  const note = asString(input.note);
  const location = asString(input.location);

  const yacht: Yacht = {
    slug,
    name,
    lengthFt: lengthFt as number,
    price4h: price4h as number,
    tagline: asString(input.tagline),
    description: asString(input.description),
    included: asIncludedList(input.included),
    maxGuests: maxGuests as number,
    minHours: minHours as number,
    location: location || undefined,
    images: asStringList(input.images),
    note: note || undefined,
  };

  return { ok: true, yacht };
}
