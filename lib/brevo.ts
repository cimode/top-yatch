/* ============================================================
   TOP YACHT RENTALS — Brevo integration
   ------------------------------------------------------------
   Brevo is the source of truth for the yacht inventory. This
   module:
     • pushes the local catalog INTO Brevo (one-time seed / sync)
     • reads the catalog BACK from Brevo to feed the website

   Brevo's product catalog is a marketing feature, so the rich
   content (gallery, tagline, "what's included", guests…) is
   stored in each product's `metaInfo` (up to 20 keys / 20 000
   chars). The first photo doubles as the product `imageUrl`.

   Everything degrades gracefully: with no BREVO_API_KEY, or if a
   request fails, the site falls back to the static catalog in
   data/catalog.ts — so it never goes blank.
   ============================================================ */

import {
  STANDARD_INCLUSIONS,
  YACHTS,
  normalizeInstagram,
  type ClientMedia,
  type IncludedItem,
  type Yacht,
} from "@/data/catalog";

const BREVO_BASE = "https://api.brevo.com/v3";
const API_KEY = process.env.BREVO_API_KEY;

/** Absolute base for the URLs Brevo stores (product page + image). */
const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://topyachtrentals.com"
).replace(/\/$/, "");

/** Delimiter for list-ish values crammed into metaInfo strings. */
const SEP = " | ";

/** How long a fetched catalog is cached before Next revalidates it. */
const REVALIDATE_SECONDS = 600;

/** Cache tag so /api/revalidate can refresh the catalog on demand. */
export const YACHTS_CACHE_TAG = "yachts";

/**
 * Reserved product id holding site content that isn't a yacht (the home
 * "Top Clients" gallery). Stored in the same catalog for reuse, and
 * filtered out of every yacht read. Reserved ids start with "_".
 */
const SITE_CLIENTS_ID = "_site_top_clients";

/** Products with an id starting with "_" are site content, not yachts. */
const isYachtProduct = (p: BrevoProduct) => !p.isDeleted && !p.id.startsWith("_");

export function isBrevoConfigured(): boolean {
  return Boolean(API_KEY);
}

/* ---- Classification (Brevo categories) ------------------------------ */

export interface YachtCategory {
  id: string;
  name: string;
}

/** The full set of categories, in display order. */
export const YACHT_CATEGORIES: YachtCategory[] = [
  { id: "sport-day", name: "Sport & Day Charters" },
  { id: "premium", name: "Premium Charters" },
  { id: "superyachts", name: "Superyachts" },
];

/** Which category a yacht belongs to, derived from its length. */
export function categoryForLength(ft: number): YachtCategory {
  if (ft < 60) return YACHT_CATEGORIES[0];
  if (ft < 90) return YACHT_CATEGORIES[1];
  return YACHT_CATEGORIES[2];
}

/* ---- Mapping: Yacht <-> Brevo product -------------------------------- */

interface BrevoProduct {
  id: string;
  name: string;
  url?: string;
  imageUrl?: string;
  sku?: string;
  price?: number;
  categories?: string[];
  metaInfo?: Record<string, string | number>;
  /** Brevo soft-deletes products — these must be dropped, not rendered. */
  isDeleted?: boolean;
}

/** Absolute URL for Brevo's product/image fields. Local "/x" paths get
    SITE_URL prefixed; already-absolute URLs (Blob, pasted) pass through. */
function absoluteUrl(path: string): string {
  return path.startsWith("/") ? `${SITE_URL}${path}` : path;
}

/** Serialize a string list for metaInfo. JSON so a value may safely contain
    the old " | " separator (which would otherwise corrupt on split). */
function encodeList(arr: string[]): string {
  return JSON.stringify(arr);
}

/** Parse a metaInfo list. Reads the new JSON form and the legacy " | " form. */
function decodeList(value: unknown): string[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((x) => String(x).trim()).filter(Boolean);
    }
  } catch {
    // Not JSON — fall through to the legacy separator format.
  }
  return value
    .split(SEP)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Default emoji per well-known inclusion label — upgrades legacy
    plain-string "included" data (from before this schema) without asking
    the admin to re-pick every yacht's glyphs. */
const DEFAULT_INCLUSION_EMOJI: Record<string, string> = Object.fromEntries(
  STANDARD_INCLUSIONS.map((i) => [i.label.toLowerCase(), i.emoji]),
);

function emojiForLabel(label: string): string {
  return DEFAULT_INCLUSION_EMOJI[label.trim().toLowerCase()] ?? "✦";
}

/** Serialize the "what's included" list for metaInfo. */
function encodeIncluded(items: IncludedItem[]): string {
  return JSON.stringify(items);
}

/** Parse the "what's included" list. Reads the current {label,emoji} JSON
    form and upgrades the legacy plain-string-array form (pre-emoji schema),
    assigning each known label its default emoji. */
function decodeIncluded(value: unknown): IncludedItem[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .map((x): IncludedItem | null => {
          if (typeof x === "string") {
            const label = x.trim();
            return label ? { label, emoji: emojiForLabel(label) } : null;
          }
          if (x && typeof x === "object" && typeof x.label === "string" && x.label.trim()) {
            const emoji =
              typeof x.emoji === "string" && x.emoji.trim()
                ? x.emoji.trim()
                : emojiForLabel(x.label);
            return { label: x.label.trim(), emoji };
          }
          return null;
        })
        .filter((m): m is IncludedItem => m !== null);
    }
  } catch {
    // Not JSON — fall through to the legacy " | " separator format.
  }
  return decodeList(value).map((label) => ({
    label,
    emoji: emojiForLabel(label),
  }));
}

function yachtToBrevoProduct(y: Yacht): BrevoProduct {
  const cover = y.images[0];
  return {
    id: y.slug,
    name: `${y.name} ${y.lengthFt}ft`,
    url: `${SITE_URL}/yachts/${y.slug}`,
    imageUrl: cover ? absoluteUrl(cover) : undefined,
    sku: y.slug,
    price: y.price4h,
    categories: [categoryForLength(y.lengthFt).id],
    // Any upsert un-deletes: saving a previously soft-deleted slug revives it.
    isDeleted: false,
    metaInfo: {
      // displayName keeps the bare name ("Azimut") apart from the
      // catalog-style product name ("Azimut 100ft").
      displayName: y.name,
      lengthFt: y.lengthFt,
      tagline: y.tagline,
      description: y.description,
      included: encodeIncluded(y.included),
      images: encodeList(y.images),
      maxGuests: y.maxGuests,
      minHours: y.minHours,
      location: y.location ?? "",
      note: y.note ?? "",
    },
  };
}

/**
 * Brevo product -> Yacht. Brevo is the source of truth: whenever a field
 * is PRESENT in metaInfo (even empty), it wins — so an admin clearing a
 * field or removing photos sticks. The static catalog only backfills
 * fields that are genuinely ABSENT (e.g. a product created outside this
 * app, or metaInfo stripped), so pages never render half-empty.
 */
function brevoProductToYacht(p: BrevoProduct): Yacht {
  const meta = p.metaInfo ?? {};
  const fallback = YACHTS.find((y) => y.slug === p.id);
  const has = (key: string) => meta[key] !== undefined;

  // Empty string / NaN -> default; a real 0 is kept (e.g. a $0 charter).
  const num = (v: unknown, d: number): number => {
    if (v === undefined || v === null || v === "") return d;
    const n = Number(v);
    return Number.isFinite(n) ? n : d;
  };
  const str = (v: unknown): string => (typeof v === "string" ? v : "");
  // Required text: the Brevo value wins when present (even ""), else fallback.
  const text = (key: string, fb: string) => (has(key) ? str(meta[key]) : fb);
  // Optional text: present-but-empty means "cleared" -> undefined.
  const optText = (key: string, fb: string | undefined) =>
    has(key) ? str(meta[key]).trim() || undefined : fb;
  const list = (key: string, fb: string[]) =>
    has(key) ? decodeList(meta[key]) : fb;
  const includedList = (fb: IncludedItem[]) =>
    has("included") ? decodeIncluded(meta.included) : fb;

  return {
    slug: p.id,
    name: has("displayName")
      ? str(meta.displayName)
      : (fallback?.name ?? p.name),
    lengthFt: num(meta.lengthFt, fallback?.lengthFt ?? 0),
    price4h: num(p.price, fallback?.price4h ?? 0),
    tagline: text("tagline", fallback?.tagline ?? ""),
    description: text("description", fallback?.description ?? ""),
    included: includedList(fallback?.included ?? []),
    maxGuests: num(meta.maxGuests, fallback?.maxGuests ?? 13),
    minHours: num(meta.minHours, fallback?.minHours ?? 4),
    location: optText("location", fallback?.location),
    images: list("images", fallback?.images ?? []),
    note: optText("note", fallback?.note),
  };
}

/* ---- Read: catalog FROM Brevo (feeds the website) -------------------- */

/**
 * Fetch the yacht catalog from Brevo. Returns null when Brevo is not
 * configured or the request fails, so callers can fall back to the
 * static catalog. Cached for REVALIDATE_SECONDS and tagged for
 * on-demand revalidation.
 */
export async function fetchBrevoYachts(): Promise<Yacht[] | null> {
  if (!API_KEY) return null;
  try {
    const res = await fetch(`${BREVO_BASE}/products?limit=100&offset=0`, {
      headers: { "api-key": API_KEY, accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags: [YACHTS_CACHE_TAG] },
    });
    if (!res.ok) {
      console.error(`[brevo] GET /products failed: ${res.status}`);
      return null;
    }
    const data: { products?: BrevoProduct[] } = await res.json();
    const products = (data.products ?? []).filter(isYachtProduct);
    if (products.length === 0) return null;
    // Keep a stable order: cheapest first mirrors the "featured" feel.
    return products
      .map(brevoProductToYacht)
      .sort((a, b) => a.price4h - b.price4h);
  } catch (err) {
    console.error("[brevo] GET /products error", err);
    return null;
  }
}

/**
 * Like fetchBrevoYachts but uncached — for the admin, which must see its
 * own edits immediately. Throws on failure so the admin surfaces errors
 * rather than silently showing stale/fallback data.
 */
export async function fetchBrevoYachtsFresh(): Promise<Yacht[]> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");
  const res = await fetch(`${BREVO_BASE}/products?limit=100&offset=0`, {
    headers: { "api-key": API_KEY, accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`GET /products -> ${res.status}: ${await res.text()}`);
  }
  const data: { products?: BrevoProduct[] } = await res.json();
  return (data.products ?? [])
    .filter(isYachtProduct)
    .map(brevoProductToYacht)
    .sort((a, b) => a.price4h - b.price4h);
}

/**
 * Every product id in Brevo, INCLUDING soft-deleted ones — for slug
 * collision avoidance on create, so a new yacht never lands on (and
 * silently overwrites) a previously deleted product's id.
 */
export async function fetchBrevoProductIds(): Promise<Set<string>> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");
  const res = await fetch(`${BREVO_BASE}/products?limit=100&offset=0`, {
    headers: { "api-key": API_KEY, accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`GET /products -> ${res.status}: ${await res.text()}`);
  }
  const data: { products?: BrevoProduct[] } = await res.json();
  return new Set((data.products ?? []).map((p) => p.id));
}

/* ---- Write: push the local catalog INTO Brevo (seed / sync) ---------- */

async function brevoPost(path: string, body: unknown): Promise<void> {
  const res = await fetch(`${BREVO_BASE}${path}`, {
    method: "POST",
    headers: {
      "api-key": API_KEY as string,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`POST ${path} -> ${res.status}: ${await res.text()}`);
  }
}

/**
 * Upsert categories + products into Brevo from the given yachts.
 * Idempotent (updateEnabled), so it's safe to re-run after every catalog
 * edit. Throws if BREVO_API_KEY is missing or any batch call fails.
 */
export async function syncCatalogToBrevo(
  yachts: Yacht[],
): Promise<{ categories: number; products: number }> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");

  const usedCategoryIds = new Set(
    yachts.map((y) => categoryForLength(y.lengthFt).id),
  );
  const categories = YACHT_CATEGORIES.filter((c) =>
    usedCategoryIds.has(c.id),
  ).map((c) => ({ id: c.id, name: c.name, url: `${SITE_URL}/#yachts` }));

  await brevoPost("/categories/batch", { categories, updateEnabled: true });

  const products = yachts.map(yachtToBrevoProduct);
  await brevoPost("/products/batch", { products, updateEnabled: true });

  return { categories: categories.length, products: products.length };
}

/**
 * Create or update a single yacht in Brevo (used by the admin). Ensures
 * the yacht's length-based category exists first, then upserts the
 * product. Idempotent.
 */
export async function upsertYachtToBrevo(yacht: Yacht): Promise<void> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");
  const category = categoryForLength(yacht.lengthFt);
  await brevoPost("/categories/batch", {
    categories: [
      { id: category.id, name: category.name, url: `${SITE_URL}/#yachts` },
    ],
    updateEnabled: true,
  });
  await brevoPost("/products/batch", {
    products: [yachtToBrevoProduct(yacht)],
    updateEnabled: true,
  });
}

/**
 * Soft-delete a yacht in Brevo by slug (Brevo has no hard delete via the
 * batch API; `isDeleted` items are filtered out everywhere we read).
 */
export async function deleteYachtFromBrevo(slug: string): Promise<void> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");
  await brevoPost("/products/batch", {
    products: [{ id: slug, isDeleted: true }],
    updateEnabled: true,
  });
}

/* ---- Top Clients gallery (home page, stored as a reserved product) --- */

/**
 * Decode the reserved product's media list. Reads the current object form
 * (JSON of {src, instagram}) and the legacy plain-string-array form, so old
 * data still loads after the schema change.
 */
function decodeClientMedia(value: unknown): ClientMedia[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .map((x): ClientMedia | null => {
          if (typeof x === "string") {
            const s = x.trim();
            return s ? { src: s } : null;
          }
          if (x && typeof x === "object" && typeof x.src === "string" && x.src.trim()) {
            const ig =
              typeof x.instagram === "string" ? normalizeInstagram(x.instagram) : "";
            return ig ? { src: x.src.trim(), instagram: ig } : { src: x.src.trim() };
          }
          return null;
        })
        .filter((m): m is ClientMedia => m !== null);
    }
  } catch {
    // Not JSON — fall through to the legacy separator format.
  }
  return decodeList(value).map((src) => ({ src }));
}

/**
 * The editable "Top Clients" strip, cached + tagged like the catalog.
 * Returns null when not configured/absent/empty so callers fall back to the
 * static default in data/catalog.ts.
 */
export async function fetchTopClientMedia(): Promise<ClientMedia[] | null> {
  if (!API_KEY) return null;
  try {
    const res = await fetch(`${BREVO_BASE}/products/${SITE_CLIENTS_ID}`, {
      headers: { "api-key": API_KEY, accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags: [YACHTS_CACHE_TAG] },
    });
    if (res.status === 404) return null;
    if (!res.ok) {
      console.error(`[brevo] GET top-clients failed: ${res.status}`);
      return null;
    }
    const p: BrevoProduct = await res.json();
    if (p.isDeleted) return null;
    const media = decodeClientMedia(p.metaInfo?.images);
    return media.length > 0 ? media : null;
  } catch (err) {
    console.error("[brevo] GET top-clients error", err);
    return null;
  }
}

/** Uncached Top Clients media for the admin (empty array if none). */
export async function fetchTopClientMediaFresh(): Promise<ClientMedia[]> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");
  const res = await fetch(`${BREVO_BASE}/products/${SITE_CLIENTS_ID}`, {
    headers: { "api-key": API_KEY, accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`GET top-clients -> ${res.status}: ${await res.text()}`);
  }
  const p: BrevoProduct = await res.json();
  return p.isDeleted ? [] : decodeClientMedia(p.metaInfo?.images);
}

/** Save the Top Clients gallery (admin). Upserts the reserved product. */
export async function saveTopClientMedia(media: ClientMedia[]): Promise<void> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");
  const cover = media[0]?.src;
  await brevoPost("/products/batch", {
    products: [
      {
        id: SITE_CLIENTS_ID,
        name: "Top Clients (site content)",
        sku: SITE_CLIENTS_ID,
        price: 0,
        isDeleted: false,
        imageUrl: cover ? absoluteUrl(cover) : undefined,
        metaInfo: { images: JSON.stringify(media) },
      },
    ],
    updateEnabled: true,
  });
}

/* ---- Transactional: send an invoice email with PDF attached ---------- */

export interface InvoiceEmailPayload {
  toEmail: string;
  toName: string;
  subject: string;
  /** Full HTML body (already rendered). */
  html: string;
  /** PDF attachment, base64-encoded. */
  pdfBase64: string;
  pdfName: string;
  /** Optional archive copy (e.g. the company inbox). */
  bcc?: string;
}

/**
 * Send one transactional email via Brevo (POST /smtp/email). Requires a
 * VERIFIED sender in Brevo (BREVO_SENDER_EMAIL). Throws with Brevo's
 * error body on failure — invoices must never fail silently.
 */
export async function sendInvoiceEmail(msg: InvoiceEmailPayload): Promise<void> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  if (!senderEmail) {
    throw new Error(
      "BREVO_SENDER_EMAIL is not set (must be a verified Brevo sender)",
    );
  }

  const body: Record<string, unknown> = {
    sender: {
      email: senderEmail,
      name: process.env.BREVO_SENDER_NAME || "Top Yacht Rentals",
    },
    to: [{ email: msg.toEmail, name: msg.toName }],
    subject: msg.subject,
    htmlContent: msg.html,
    attachment: [{ name: msg.pdfName, content: msg.pdfBase64 }],
  };
  if (msg.bcc) body.bcc = [{ email: msg.bcc }];

  const res = await fetch(`${BREVO_BASE}/smtp/email`, {
    method: "POST",
    headers: {
      "api-key": API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`POST /smtp/email -> ${res.status}: ${await res.text()}`);
  }
}

/* ---- Leads: register a booking enquiry as a Brevo contact ----------- */

/** A booking enquiry captured by the modal before the WhatsApp hand-off. */
export interface BookingLead {
  name: string;
  email: string;
  /** Full E.164 phone, e.g. "+573001234567" (may be empty). */
  phone: string;
  /** ISO date "YYYY-MM-DD". */
  date: string;
  /** Catalog-style yacht name, e.g. "Azimut 100ft". */
  yachtName: string;
}

/** Dedicated list new website leads are added to. */
const LEADS_LIST_NAME = "Website Leads";

/** Custom contact attributes the lead capture relies on. */
const LEAD_ATTRIBUTES: { name: string; type: "date" | "text" }[] = [
  { name: "RENTAL_DATE", type: "date" },
  { name: "YACHT_INTEREST", type: "text" },
  { name: "LEAD_SOURCE", type: "text" },
];

/** Resolved id of the leads list, memoized across requests on a warm lambda. */
let leadsListIdCache: number | null = null;

async function getLeadsListId(): Promise<number | null> {
  if (!API_KEY) return null;
  if (leadsListIdCache !== null) return leadsListIdCache;
  try {
    const res = await fetch(`${BREVO_BASE}/contacts/lists?limit=50`, {
      headers: { "api-key": API_KEY, accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data: { lists?: { id: number; name: string }[] } = await res.json();
    const found = data.lists?.find((l) => l.name === LEADS_LIST_NAME);
    leadsListIdCache = found ? found.id : null;
    return leadsListIdCache;
  } catch {
    return null;
  }
}

/**
 * Ensure the "Website Leads" list and custom lead attributes exist.
 * Idempotent — safe to re-run. Exposed via the guarded /api/brevo/setup
 * route so creating them is an explicit, secret-protected action.
 */
export async function ensureLeadInfra(): Promise<{
  listId: number;
  attributes: string[];
}> {
  if (!API_KEY) throw new Error("BREVO_API_KEY is not set");

  // Attributes — Brevo 400s if one already exists, which we treat as fine.
  for (const attr of LEAD_ATTRIBUTES) {
    const res = await fetch(
      `${BREVO_BASE}/contacts/attributes/normal/${attr.name}`,
      {
        method: "POST",
        headers: { "api-key": API_KEY, "content-type": "application/json" },
        body: JSON.stringify({ type: attr.type }),
      },
    );
    if (!res.ok && res.status !== 400) {
      throw new Error(`create attribute ${attr.name} -> ${res.status}`);
    }
  }

  // List — reuse if it already exists, otherwise create it.
  let listId = await getLeadsListId();
  if (listId === null) {
    const res = await fetch(`${BREVO_BASE}/contacts/lists`, {
      method: "POST",
      headers: { "api-key": API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ name: LEADS_LIST_NAME, folderId: 1 }),
    });
    if (!res.ok) {
      throw new Error(`create list -> ${res.status}: ${await res.text()}`);
    }
    const body: { id: number } = await res.json();
    listId = body.id;
    leadsListIdCache = listId;
  }

  return { listId, attributes: LEAD_ATTRIBUTES.map((a) => a.name) };
}

/**
 * Upsert a booking enquiry as a Brevo contact. Best-effort: returns false
 * on any failure (or when Brevo isn't configured) so the caller never
 * blocks the visitor's path to WhatsApp.
 */
export async function createLeadContact(lead: BookingLead): Promise<boolean> {
  if (!API_KEY) return false;
  const listId = await getLeadsListId();

  const attributes: Record<string, string> = {
    NOMBRE: lead.name,
    RENTAL_DATE: lead.date,
    YACHT_INTEREST: lead.yachtName,
    LEAD_SOURCE: "Website · WhatsApp booking",
  };
  if (lead.phone) {
    attributes.WHATSAPP = lead.phone;
    attributes.SMS = lead.phone;
  }

  const payload: Record<string, unknown> = {
    email: lead.email,
    updateEnabled: true,
    attributes,
    ...(listId !== null ? { listIds: [listId] } : {}),
  };

  const post = () =>
    fetch(`${BREVO_BASE}/contacts`, {
      method: "POST",
      headers: {
        "api-key": API_KEY as string,
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });

  try {
    let res = await post();
    // WHATSAPP and SMS are unique phone IDENTIFIERS in Brevo. A malformed
    // number, or a returning visitor reusing a phone under a new email, makes
    // the POST 400. Drop BOTH phone fields and retry so the lead (email +
    // name + yacht interest) is still captured rather than silently lost.
    if (!res.ok && res.status === 400 && (attributes.WHATSAPP || attributes.SMS)) {
      delete attributes.WHATSAPP;
      delete attributes.SMS;
      res = await post();
    }
    if (!res.ok) {
      console.error(`[brevo] create lead failed: ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[brevo] create lead error", err);
    return false;
  }
}
