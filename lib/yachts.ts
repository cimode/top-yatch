/* ============================================================
   TOP YACHT RENTALS — Yacht data access
   ------------------------------------------------------------
   The single entry point the site uses to read the fleet. It
   pulls from Brevo when configured, and falls back to the static
   catalog in data/catalog.ts otherwise (or on any error). The UI
   never talks to Brevo directly — it only ever sees `Yacht[]`.
   ============================================================ */

import { YACHTS, type Yacht } from "@/data/catalog";
import { fetchBrevoYachts } from "@/lib/brevo";

/** Every yacht (Brevo if available, static catalog otherwise). */
export async function getAllYachts(): Promise<Yacht[]> {
  const fromBrevo = await fetchBrevoYachts();
  return fromBrevo ?? YACHTS;
}

/** Only yachts with at least one photo — what the site renders. */
export async function getVisibleYachts(): Promise<Yacht[]> {
  const all = await getAllYachts();
  return all.filter((y) => y.images.length > 0);
}

/** Look up a single visible yacht by slug (hidden ones 404). */
export async function getYachtBySlug(
  slug: string,
): Promise<Yacht | undefined> {
  const visible = await getVisibleYachts();
  return visible.find((y) => y.slug === slug);
}
