/* ============================================================
   TOP YACHT RENTALS — Editable site content (non-yacht)
   ------------------------------------------------------------
   Small pieces of home-page content that the admin can edit but
   that aren't yachts (currently the "Top Clients" photo strip).
   Reads from Brevo, falls back to the static default in
   data/catalog.ts so the section never renders empty.
   ============================================================ */

import { TOP_CLIENT_PHOTOS } from "@/data/catalog";
import { fetchTopClientPhotos } from "@/lib/brevo";

/** Photos for the home "Top Clients" strip (Brevo, else static default). */
export async function getTopClientPhotos(): Promise<string[]> {
  const fromBrevo = await fetchTopClientPhotos();
  return fromBrevo ?? TOP_CLIENT_PHOTOS;
}
