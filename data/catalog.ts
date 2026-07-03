/* ============================================================
   TOP YACHT RENTALS — Catalog
   All site content lives here. To edit prices, copy, or add
   real photos, change this file only — the UI reads from it.
   ============================================================ */

/** One "what's included" line — a short label with its own emoji glyph. */
export interface IncludedItem {
  label: string;
  /** Single emoji shown before the label (e.g. "⛽"). Empty falls back to "✦". */
  emoji: string;
}

export interface Yacht {
  slug: string;
  name: string;
  /** Length in feet — rendered with the ft mark as superscript. */
  lengthFt: number;
  /** Price in USD for the 4-hour minimum charter. */
  price4h: number;
  tagline: string;
  description: string;
  /** Everything aboard, listed on the card and detail page. */
  included: IncludedItem[];
  maxGuests: number;
  minHours: number;
  /** Home port / pickup area. Defaults to Miami when unset. */
  location?: string;
  /** Photo URLs — local paths under /public (e.g. "/yates/.../x.webp")
      or absolute URLs (e.g. Vercel Blob). Empty array → branded placeholder. */
  images: string[];
  /** Optional flourish shown on the detail page. */
  note?: string;
}

/** Fallback home port shown when a yacht has no explicit location. */
export const DEFAULT_LOCATION = "Miami, FL";

export interface Experience {
  slug: string;
  name: string;
  description: string;
  /** lucide-react icon name, resolved in the Experiences section. */
  icon: "sparkles" | "utensils" | "pizza" | "cake" | "gift" | "concierge";
}

export interface CollectionTile {
  name: string;
  icon: "car" | "yacht" | "mansion" | "jet" | "jetski" | "vip";
}

/* ---- Brand constants ---- */

export const BRAND = {
  name: "Top Yacht Rentals LLC",
  tagline: "Luxury Without Limits",
  location: "Downtown Miami, Florida",
  phoneDisplay: "+1 305 970 2236",
  whatsappNumber: "13059702236",
  instagram: "topyachtrentalsllc",
  instagramUrl: "https://instagram.com/topyachtrentalsllc",
} as const;

/**
 * Standard inclusions across the fleet, with a suggested emoji per item.
 * Exported so the admin editor offers the same suggestions (and the same
 * default glyphs) instead of keeping a second, driftable copy.
 */
export const STANDARD_INCLUSIONS: IncludedItem[] = [
  { label: "Captain", emoji: "🧑‍✈️" },
  { label: "Mate", emoji: "🧑‍🤝‍🧑" },
  { label: "Fuel", emoji: "⛽" },
  { label: "Water & ice", emoji: "🧊" },
  { label: "Floating mat", emoji: "🛟" },
  { label: "Bluetooth sound system", emoji: "🔊" },
  { label: "Dock fees", emoji: "⚓" },
];

/**
 * Build the public image paths for a yacht's photo folder.
 * Photos live in /public/yates/<FOLDER>/<FOLDER>-<name>.webp.
 * The FIRST entry must always be the "completo" exterior shot — it
 * leads the carousel on cards and detail pages.
 * Yachts with no folder yet get an empty array and are hidden from the
 * site (see VISIBLE_YACHTS); add their photos here to bring them back.
 */
const imgs = (folder: string, names: string[]): string[] =>
  names.map((n) => `/yates/${folder}/${folder}-${n}.webp`);

export const YACHTS: Yacht[] = [
  {
    slug: "maxum-50",
    name: "Maxum",
    lengthFt: 50,
    price4h: 1000,
    tagline: "An easy classic for a golden afternoon on the bay.",
    description:
      "A generous open deck, a shaded salon, and room for the whole party. The Maxum is the unhurried way into the Miami yacht life — anchored off Haulover sandbar by noon, skyline views by dusk.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: imgs("MAXUM-50FT", ["completo", "comedor", "lounge"]),
  },
  {
    slug: "silverton-45",
    name: "Silverton",
    lengthFt: 45,
    price4h: 1000,
    tagline: "Intimate, polished, and perfectly provisioned.",
    description:
      "Compact without ever feeling close, the Silverton carries a warm salon and a wide bow lounge. Ideal for birthdays and small celebrations that deserve the water.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: imgs("SILVERTON-45FT", ["completo", "salon", "timon"]),
  },
  {
    slug: "sea-ray-52",
    name: "Sea Ray",
    lengthFt: 52,
    price4h: 1100,
    tagline: "Sun-drenched decks and a sound system to match.",
    description:
      "A bright, social yacht with sweeping deck space and an effortless flow from bow to swim platform. The crowd favorite for groups who want the day to feel like an occasion.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: imgs("SEA-RAY-52FT", ["completo", "salon", "timon"]),
  },
  {
    slug: "viking-55",
    name: "Viking",
    lengthFt: 55,
    price4h: 1299,
    tagline: "A stately profile with serious presence on the water.",
    description:
      "Commanding lines, a deep cockpit, and interiors finished for comfort. The Viking turns a simple charter into the best seat in Biscayne Bay.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: imgs("VIKING-55FT", ["completo", "camarote", "timon"]),
  },
  {
    slug: "azimut-60",
    name: "Azimut",
    lengthFt: 60,
    price4h: 1400,
    tagline: "Italian elegance — ask about the pink edition.",
    description:
      "Sculpted Italian lines, a flybridge made for golden hour, and interiors in pale wood and linen. Two editions sail under this name — the classic, and a pink edition available on request for celebrations that call for it.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: imgs("AZIMUT-60FT", ["completo", "cubierta", "lounge"]),
    note: "Pink edition available on request.",
  },
  {
    slug: "sea-ray-54",
    name: "Sea Ray",
    lengthFt: 54,
    price4h: 1400,
    tagline: "The grand Sea Ray — wider, quieter, more of everything.",
    description:
      "Everything guests love about the 52, scaled up: a longer foredeck, a more generous salon, and a swim platform that becomes the day's living room at anchor.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: imgs("SEA-RAY-54FT", ["completo", "cubierta", "jacuzzi"]),
  },
  {
    slug: "aicon-68",
    name: "Aicon",
    lengthFt: 68,
    price4h: 1500,
    tagline: "Sixty-eight feet of Mediterranean composure.",
    description:
      "A long, low profile and rich interior volumes. The Aicon carries larger parties without ever feeling crowded — corporate evenings and milestone celebrations live here.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: [], // no photos yet — hidden until added
  },
  {
    slug: "azimut-90",
    name: "Azimut",
    lengthFt: 90,
    price4h: 2899,
    tagline: "A superyacht stage for nights worth remembering.",
    description:
      "Ninety feet of flagship presence — multiple decks, a sky lounge, and crew who tend to every detail. When the occasion is the headline, this is the venue.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: [], // no photos yet — hidden until added
  },
  {
    slug: "azimut-100",
    name: "Azimut",
    lengthFt: 100,
    price4h: 3999,
    tagline: "One hundred feet. The best view in town.",
    description:
      "The crown of the fleet. A hundred feet of Italian craft with sprawling decks, formal dining, and the Miami skyline as your backdrop. Luxury without limits, quite literally.",
    included: STANDARD_INCLUSIONS,
    maxGuests: 13,
    minHours: 4,
    images: imgs("AZIMUT-100FT", ["completo", "salon", "comedor"]),
  },
];

/**
 * Yachts shown on the site — only those with at least one photo.
 * The grid, sort, routing, and counts all read from this, so a yacht
 * without images simply disappears (and its detail route 404s) until
 * photos are added to its `images` array above.
 */
export const VISIBLE_YACHTS: Yacht[] = YACHTS.filter(
  (y) => y.images.length > 0,
);

export const EXPERIENCES: Experience[] = [
  {
    slug: "decorations",
    name: "Decorations",
    description: "We create the perfect vibe for your special occasion.",
    icon: "sparkles",
  },
  {
    slug: "premium-sushi",
    name: "Premium Sushi",
    description: "Premium sushi, delivered fresh on board.",
    icon: "utensils",
  },
  {
    slug: "pizza",
    name: "Pizza",
    description: "Hot and delicious pizzas delivered to your yacht.",
    icon: "pizza",
  },
  {
    slug: "birthday-celebrations",
    name: "Birthday Celebrations",
    description: "Make your birthday unforgettable.",
    icon: "cake",
  },
  {
    slug: "custom-packages",
    name: "Custom Packages",
    description:
      "Choose the package that best fits your celebration — Bachelorette, Birthday, and more.",
    icon: "gift",
  },
  {
    slug: "full-concierge",
    name: "Full Concierge",
    description: "We take care of every detail so you just enjoy.",
    icon: "concierge",
  },
];

export const LUXURY_COLLECTION: CollectionTile[] = [
  { name: "Exotic Cars", icon: "car" },
  { name: "Luxury Yachts", icon: "yacht" },
  { name: "Exclusive Mansions", icon: "mansion" },
  { name: "Private Jets", icon: "jet" },
  { name: "Jet Skis", icon: "jetski" },
  { name: "VIP Experience Packages", icon: "vip" },
];

export const OCCASIONS = [
  "Groups",
  "Birthdays",
  "Bachelor / Bachelorette Parties",
  "Special Events",
  "Corporate Events",
  "Family Trips",
  "World Cup 2026",
];

/** A Top Clients tile: an image or .mp4 video, with an optional IG handle. */
export interface ClientMedia {
  src: string;
  /** Bare Instagram handle (no "@", no URL), e.g. "dababy". */
  instagram?: string;
}

/** True when a Top Clients media item is a video (rendered as <video>). */
export function isVideoSrc(src: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src);
}

/** Normalize a pasted Instagram URL or "@handle" to a bare handle. */
export function normalizeInstagram(input: string): string {
  const s = input.trim();
  if (!s) return "";
  const m = s.match(/instagram\.com\/([^/?#\s]+)/i);
  const raw = m ? m[1] : s;
  return raw.replace(/^@+/, "").replace(/\/+$/, "").trim();
}

/** Full profile URL for a bare handle. */
export function instagramUrl(handle: string): string {
  return `https://instagram.com/${handle}`;
}

/**
 * Default "Top Clients" gallery — the happy-guests strip on the home page.
 * Mixed media: images (.webp) and videos (.mp4), each with the guest's
 * Instagram handle. Editable from /admin (stored in Brevo); this is the
 * fallback shown when nothing has been set there yet. Videos play
 * paused-by-default, with sound on click — see ClientsCarousel.
 */
export const TOP_CLIENT_MEDIA: ClientMedia[] = [
  { src: "/top_clients_videos/client.mp4" },
  { src: "/top_clients/annuel.webp", instagram: "anuel" },
  { src: "/top_clients/bbaby.webp", instagram: "dababy" },
  { src: "/top_clients_videos/client_2.mp4" },
  { src: "/top_clients/camilo.webp", instagram: "camilo" },
  { src: "/top_clients/duelogroup.webp", instagram: "thegroupduelo" },
  { src: "/top_clients_videos/client_3.mp4" },
  { src: "/top_clients/leonard_williams.webp", instagram: "leonardwilliams" },
  { src: "/top_clients/pdiddy.webp", instagram: "diddy" },
];

export const FAQS: { q: string; a: string }[] = [
  { q: "Where are you located?", a: "We are in Miami." },
  { q: "What is the minimum rental time?", a: "4 hours." },
  {
    q: "What does it cost to rent a yacht?",
    a: "We have yachts starting under $1,000.",
  },
  {
    q: "How many guests can go on the yacht?",
    a: "Our yachts are designed for up to 13 guests.",
  },
  {
    q: "What's included?",
    a: "Captain, mate, fuel, water, ice, soda, and floating mat.",
  },
  {
    q: "Can we bring alcohol?",
    a: "Yes, you're welcome to bring your own.",
  },
];

/* ---- Lookups ---- */

/** Looks up a *visible* yacht (one with photos); hidden ones 404. */
export function getYacht(slug: string): Yacht | undefined {
  return VISIBLE_YACHTS.find((y) => y.slug === slug);
}

export function formatPrice(usd: number): string {
  return `$${usd.toLocaleString("en-US")}`;
}
