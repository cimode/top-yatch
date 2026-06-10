/* ============================================================
   TOP YACHT RENTALS — Catalog
   All site content lives here. To edit prices, copy, or add
   real photos, change this file only — the UI reads from it.
   ============================================================ */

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
  included: string[];
  maxGuests: number;
  minHours: number;
  /** Replace with real photo URLs (e.g. "/yachts/azimut-100/1.jpg")
      dropped into /public. Empty strings render branded placeholders. */
  images: string[];
  /** Optional flourish shown on the detail page. */
  note?: string;
}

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

/** Standard inclusions across the fleet. */
const STANDARD_INCLUSIONS = [
  "Captain",
  "Mate",
  "Fuel",
  "Water & ice",
  "Floating mat",
  "Bluetooth sound system",
  "Dock fees",
];

/** Placeholder slots — swap for real photo paths per yacht. */
const placeholders = (n: number) => Array<string>(n).fill("");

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
    images: placeholders(4),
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
    images: placeholders(4),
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
    images: placeholders(4),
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
    images: placeholders(4),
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
    images: placeholders(5),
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
    images: placeholders(4),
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
    images: placeholders(5),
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
    images: placeholders(5),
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
    images: placeholders(6),
  },
];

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

export function getYacht(slug: string): Yacht | undefined {
  return YACHTS.find((y) => y.slug === slug);
}

export function formatPrice(usd: number): string {
  return `$${usd.toLocaleString("en-US")}`;
}
