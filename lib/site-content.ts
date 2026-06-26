/* ============================================================
   TOP YACHT RENTALS — Editable site content (non-yacht)
   ------------------------------------------------------------
   Small pieces of home-page content that the admin can edit but
   that aren't yachts (currently the "Top Clients" media strip).
   Reads from Brevo, falls back to the static default in
   data/catalog.ts so the section never renders empty.
   ============================================================ */

import { TOP_CLIENT_MEDIA, type ClientMedia } from "@/data/catalog";
import { fetchTopClientMedia } from "@/lib/brevo";

/** Media for the home "Top Clients" strip (Brevo, else static default). */
export async function getTopClientMedia(): Promise<ClientMedia[]> {
  const fromBrevo = await fetchTopClientMedia();
  return fromBrevo ?? TOP_CLIENT_MEDIA;
}
