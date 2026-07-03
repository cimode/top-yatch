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

/** Details collected in the booking modal before opening WhatsApp. */
export interface BookingDetails {
  name: string;
  email: string;
  /** Full E.164 phone, e.g. "+573001234567" (may be empty). */
  phone: string;
  /** ISO date ("YYYY-MM-DD") straight from the <input type="date">. */
  date: string;
  /** Names of selected on-board add-ons (e.g. "Premium Sushi"), if any. */
  addons: string[];
}

/** Turns the date input value into a human label (e.g. "Saturday, July 4, 2026"). */
function formatBookingDate(iso: string): string {
  // Parse at local noon so the displayed day never shifts across time zones.
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Booking message that bundles the visitor's details with the selected
 * yacht. `*…*` renders as bold in WhatsApp, so the labels stand out.
 */
export function yachtBookingWaLink(
  yacht: Yacht,
  details: BookingDetails,
): string {
  return waLink(
    [
      "Hi Top Yacht Rentals! I'd like to book a charter 🛥️",
      "",
      `*Yacht:* ${yacht.name} (${yacht.lengthFt} ft)`,
      `*Rate:* ${formatPrice(yacht.price4h)} for 4 hours`,
      `*Preferred date:* ${formatBookingDate(details.date)}`,
      ...(details.addons.length
        ? [`*Add-ons:* ${details.addons.join(", ")}`]
        : []),
      "",
      `*Name:* ${details.name}`,
      `*Email:* ${details.email}`,
      ...(details.phone ? [`*Phone:* ${details.phone}`] : []),
      "",
      "Could you please confirm availability?",
    ].join("\n"),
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
