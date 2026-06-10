import { BRAND, formatPrice, type Yacht } from "@/data/catalog";

/** Builds a wa.me deep link with a URL-encoded pre-filled message. */
export function waLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Booking message specific to a yacht. */
export function yachtWaLink(yacht: Yacht): string {
  return waLink(
    `Hi Top Yacht Rentals! I'm interested in booking the ${yacht.name} (${yacht.lengthFt} ft) — ${formatPrice(yacht.price4h)} for 4 hours. Could you share availability?`,
  );
}

/** Add-on message specific to an experience. */
export function experienceWaLink(name: string): string {
  return waLink(
    `Hi Top Yacht Rentals! I'd like to add ${name} to my charter. Can you tell me more?`,
  );
}

/** Inquiry message for a Luxury Collection category. */
export function collectionWaLink(category: string): string {
  return waLink(
    `Hi Top Yacht Rentals! I'd like to inquire about ${category}. Could you share what's available?`,
  );
}

/** General booking message (hero / contact CTAs). */
export const generalWaLink = waLink(
  "Hi Top Yacht Rentals! I'd like to book a yacht charter in Miami. Could you share availability?",
);

/** World Cup 2026 promo message. */
export const worldCupWaLink = waLink(
  "Hi Top Yacht Rentals! I'm interested in a World Cup 2026 charter — yachts from $250/hr. Could you share dates and availability?",
);
