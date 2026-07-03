/* ============================================================
   TOP YACHT RENTALS — Invoice model
   ------------------------------------------------------------
   Normalizes + validates the raw payload posted by the admin
   invoice form into a clean Invoice. Money math (subtotal, paid,
   balance) and the invoice number are ALWAYS computed here, never
   trusted from the client, so an invoice can't ship with numbers
   that don't add up.
   ============================================================ */

/** One priced line: a charge (rental, dock fees…) or a payment (deposit). */
export interface InvoiceLine {
  label: string;
  /** USD, already rounded to cents, >= 0. */
  amount: number;
}

/** Raw, untrusted shape posted by the admin invoice form. */
export interface InvoiceInput {
  customerName?: unknown;
  customerEmail?: unknown;
  customerPhone?: unknown;
  yachtName?: unknown;
  yachtImage?: unknown;
  rentalDate?: unknown;
  startTime?: unknown;
  endTime?: unknown;
  charges?: unknown;
  payments?: unknown;
  notes?: unknown;
}

/** A fully validated invoice, ready to render + send. */
export interface Invoice {
  /** e.g. "TYR-07032026-1425" — date + time in Miami, server-generated. */
  number: string;
  /** Issue date formatted for print, e.g. "July 3, 2026" (Miami time). */
  issuedDate: string;
  customer: { name: string; email: string; phone: string };
  yachtName: string;
  /** Absolute image URL for the PDF header, or "" when none. */
  yachtImage: string;
  /** Rental date formatted for print, e.g. "May 30, 2025". */
  rentalDate: string;
  /** e.g. "10:00 AM - 2:00 PM". */
  rentalTime: string;
  charges: InvoiceLine[];
  payments: InvoiceLine[];
  notes: string;
  subtotal: number;
  totalPaid: number;
  balance: number;
}

export type InvoiceNormalizeResult =
  | { ok: true; invoice: Invoice }
  | { ok: false; errors: string[] };

/** Invoices are issued from Miami regardless of where the server runs. */
const INVOICE_TZ = "America/New_York";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://topyachtrentals.com"
).replace(/\/$/, "");

/* ---- Formatting helpers (shared with templates) ---------------------- */

export function formatUsd(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

/** "2025-05-30" -> "May 30, 2025" (no timezone math — it's a plain date). */
export function formatLongDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** "14:30" -> "2:30 PM". */
export function formatTime12h(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function miamiParts(now: Date): Record<string, string> {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: INVOICE_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
}

/**
 * Server-generated invoice number: TYR-MMDDYYYY-HHMM in Miami time.
 * The time suffix keeps two invoices issued the same day from colliding
 * (the legacy TYR-MMDDYYYY format could not tell them apart).
 */
export function nextInvoiceNumber(now: Date = new Date()): string {
  const p = miamiParts(now);
  // Intl can yield "24" for midnight with hour12:false in some ICU builds.
  const hour = p.hour === "24" ? "00" : p.hour;
  return `TYR-${p.month}${p.day}${p.year}-${hour}${p.minute}`;
}

/** Today's date in Miami, formatted for the invoice header. */
export function invoiceIssuedDate(now: Date = new Date()): string {
  return now.toLocaleDateString("en-US", {
    timeZone: INVOICE_TZ,
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/* ---- Validation ------------------------------------------------------ */

const asString = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

const round2 = (n: number): number => Math.round(n * 100) / 100;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HHMM_RE = /^\d{2}:\d{2}$/;

/** Parse one line-item array coming from the form. */
function parseLines(
  raw: unknown,
  kind: string,
  errors: string[],
): InvoiceLine[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    errors.push(`${kind}: formato inválido.`);
    return [];
  }
  const lines: InvoiceLine[] = [];
  for (const item of raw) {
    const label = asString((item as Record<string, unknown>)?.label);
    const rawAmount = (item as Record<string, unknown>)?.amount;
    const amount =
      typeof rawAmount === "number"
        ? rawAmount
        : typeof rawAmount === "string" && rawAmount.trim() !== ""
          ? Number(rawAmount)
          : NaN;
    // Blank rows (no label, no amount) are just skipped, not errors.
    if (!label && Number.isNaN(amount)) continue;
    if (!label) {
      errors.push(`${kind}: hay una línea con monto pero sin concepto.`);
      continue;
    }
    if (!Number.isFinite(amount) || amount < 0) {
      errors.push(`${kind}: monto inválido en "${label}".`);
      continue;
    }
    lines.push({ label, amount: round2(amount) });
  }
  return lines;
}

/** Absolute URL for the yacht photo (Chromium fetches it during render).
    Site-local photos go through the Next image optimizer at a modest width —
    the PDF embeds the downloaded bytes, and a full-resolution original would
    bloat the email attachment by megabytes. */
function normalizeImage(raw: unknown): string {
  const src = asString(raw);
  if (!src) return "";
  if (src.startsWith("/")) {
    return `${SITE_URL}/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`;
  }
  if (/^https?:\/\//i.test(src)) return src;
  return "";
}

export function normalizeInvoice(input: InvoiceInput): InvoiceNormalizeResult {
  const errors: string[] = [];

  const customerName = asString(input.customerName);
  if (!customerName) errors.push("El nombre del cliente es obligatorio.");

  const customerEmail = asString(input.customerEmail).toLowerCase();
  if (!EMAIL_RE.test(customerEmail))
    errors.push("El email del cliente no es válido.");

  const yachtName = asString(input.yachtName);
  if (!yachtName) errors.push("El yate es obligatorio.");

  const rentalDateIso = asString(input.rentalDate);
  if (!ISO_DATE_RE.test(rentalDateIso))
    errors.push("La fecha del rental es obligatoria.");

  const startTime = asString(input.startTime);
  const endTime = asString(input.endTime);
  if (!HHMM_RE.test(startTime) || !HHMM_RE.test(endTime))
    errors.push("La hora de inicio y fin son obligatorias.");

  const charges = parseLines(input.charges, "Cargos", errors);
  const payments = parseLines(input.payments, "Pagos", errors);
  if (charges.length === 0)
    errors.push("Agrega al menos un cargo (p. ej. Price — Yacht Rental).");

  const subtotal = round2(charges.reduce((s, l) => s + l.amount, 0));
  const totalPaid = round2(payments.reduce((s, l) => s + l.amount, 0));
  const balance = round2(subtotal - totalPaid);
  if (charges.length > 0 && balance < 0)
    errors.push(
      `Los pagos (${formatUsd(totalPaid)}) superan los cargos (${formatUsd(subtotal)}).`,
    );

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    invoice: {
      number: nextInvoiceNumber(),
      issuedDate: invoiceIssuedDate(),
      customer: {
        name: customerName,
        email: customerEmail,
        phone: asString(input.customerPhone),
      },
      yachtName,
      yachtImage: normalizeImage(input.yachtImage),
      rentalDate: formatLongDate(rentalDateIso),
      rentalTime: `${formatTime12h(startTime)} - ${formatTime12h(endTime)}`,
      charges,
      payments,
      notes: asString(input.notes),
      subtotal,
      totalPaid,
      balance,
    },
  };
}
