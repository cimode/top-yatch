/* ============================================================
   TOP YACHT RENTALS — Invoice templates
   ------------------------------------------------------------
   Two renderers for one invoice:

   • renderInvoicePdfHtml — the full branded document (plum +
     champagne gold, Cormorant/Jost, gold curve header) that
     headless Chromium turns into the attached PDF. It can use
     modern CSS freely because Chromium is the only consumer.

   • renderInvoiceEmailHtml — the deliberately boring email body:
     nested tables, inline styles, solid colors, ZERO images, so
     it survives Gmail/Outlook/iCloud even with images blocked.
     The pretty document travels as the PDF attachment.

   Fonts are embedded as base64 data URIs because the serverless
   Chromium image ships with almost no system fonts.
   ============================================================ */

import { readFileSync } from "node:fs";
import path from "node:path";
import { BRAND } from "@/data/catalog";
import { formatUsd, type Invoice } from "./invoice";

/** Company block printed on every invoice (matches the site footer). */
const COMPANY = {
  name: BRAND.name,
  phone: BRAND.phoneDisplay,
  email: "info@topyachtrentals.com",
  website: "www.topyachtrentals.com",
} as const;

/* Brand palette (from the design system in globals.css). */
const PLUM_950 = "#120a1c";
const PLUM_900 = "#1a0e29";
const INK = "#241533"; // body text on ivory
const MUTED = "#6b5b7d"; // secondary text on ivory
const GOLD = "#d9a441";
const GOLD_DEEP = "#a06f1f"; // legible gold for small text on ivory
const IVORY = "#fbf8f2";

const esc = (s: string): string =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/* ---- Embedded brand fonts ------------------------------------------- */

let cachedFontCss: string | null = null;

function fontCss(): string {
  if (cachedFontCss !== null) return cachedFontCss;
  const dir = path.join(process.cwd(), "app", "fonts");
  const b64 = (file: string) =>
    readFileSync(path.join(dir, file)).toString("base64");
  cachedFontCss = `
    @font-face {
      font-family: "Cormorant Garamond";
      src: url(data:font/woff2;base64,${b64("cormorant-garamond-var.woff2")}) format("woff2");
      font-weight: 300 700;
    }
    @font-face {
      font-family: "Jost";
      src: url(data:font/woff2;base64,${b64("jost-var.woff2")}) format("woff2");
      font-weight: 100 900;
    }`;
  return cachedFontCss;
}

/* ---- PDF document ---------------------------------------------------- */

const lineRow = (label: string, amount: string, cls = ""): string => `
  <tr class="${cls}">
    <td class="c-desc">${esc(label)}</td>
    <td class="c-amt">${amount}</td>
  </tr>`;

export function renderInvoicePdfHtml(inv: Invoice): string {
  const chargeRows = inv.charges
    .map((l) => lineRow(l.label, formatUsd(l.amount)))
    .join("");
  const paymentRows = inv.payments
    .map((l) => lineRow(`${l.label} — paid`, `&minus;&nbsp;${formatUsd(l.amount)}`, "pay"))
    .join("");

  const summaryRow = (label: string, value: string, cls = ""): string => `
    <div class="sum-row ${cls}"><span>${esc(label)}</span><span>${value}</span></div>`;
  const paymentSummary = [
    ...inv.charges.map((l) => summaryRow(l.label, formatUsd(l.amount))),
    ...inv.payments.map((l) =>
      summaryRow(`${l.label} paid`, `&minus;&nbsp;${formatUsd(l.amount)}`, "neg"),
    ),
    summaryRow("Balance Due", formatUsd(inv.balance), "total"),
  ].join("");

  const yachtPhoto = inv.yachtImage
    ? `<div class="yacht-photo">
         <img src="${esc(inv.yachtImage)}" alt=""
              onerror="this.closest('.yacht-photo').remove()" />
       </div>`
    : "";

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${fontCss()}
  @page { size: letter; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font-family: "Jost", sans-serif; background: ${IVORY}; color: ${INK}; }
  .page { width: 816px; min-height: 1056px; display: flex; flex-direction: column; background: ${IVORY}; }

  .overline { font-size: 10px; letter-spacing: 0.3em; text-transform: uppercase; color: ${GOLD_DEEP}; font-weight: 500; }

  /* ---- Header ---- */
  .hd { background: ${PLUM_900}; color: ${IVORY}; padding: 34px 52px 16px; position: relative; overflow: hidden; }
  .hd::before { content: ""; position: absolute; inset: 0;
    background: radial-gradient(90% 140% at 85% -20%, rgba(217,164,65,0.16) 0%, transparent 55%); }
  .hd-row { position: relative; display: flex; justify-content: space-between; align-items: flex-start; }
  .monogram { font-family: "Cormorant Garamond", serif; font-size: 38px; font-weight: 600; color: ${GOLD}; letter-spacing: -0.08em; line-height: 1; }
  .brand-name { font-family: "Cormorant Garamond", serif; font-size: 27px; font-weight: 600; color: ${GOLD}; letter-spacing: 0.06em; margin-top: 6px; line-height: 1.1; }
  .brand-sub { font-size: 10px; letter-spacing: 0.5em; color: #e3b85f; margin-top: 5px; text-transform: uppercase; }
  .inv-block { text-align: right; }
  .inv-title { font-family: "Cormorant Garamond", serif; font-size: 42px; font-weight: 600; letter-spacing: 0.06em; color: ${IVORY}; line-height: 1; }
  .inv-rule { display: flex; align-items: center; gap: 10px; justify-content: flex-end; margin: 9px 0 10px; color: ${GOLD}; font-size: 11px; }
  .inv-rule::before, .inv-rule::after { content: ""; height: 1px; width: 74px;
    background: linear-gradient(90deg, transparent, ${GOLD}); }
  .inv-rule::after { background: linear-gradient(90deg, ${GOLD}, transparent); }
  .inv-meta { font-size: 12px; line-height: 1.9; }
  .inv-meta .k { color: ${GOLD}; letter-spacing: 0.16em; text-transform: uppercase; font-size: 10px; margin-right: 8px; }

  .hd-curve { display: block; }

  /* ---- Body ---- */
  .bd { flex: 1; padding: 20px 52px 0; }
  .parties { display: grid; grid-template-columns: 1fr 1.12fr; gap: 0 36px; }
  .col-billed { border-right: 1px solid rgba(26,14,41,0.12); padding-right: 34px; }
  .party-name { font-family: "Cormorant Garamond", serif; font-size: 26px; font-weight: 600; color: ${PLUM_900}; margin: 6px 0 10px; }
  .contact-line { font-size: 13px; color: ${INK}; line-height: 1.9; }
  .contact-line .k { color: ${MUTED}; font-size: 10.5px; letter-spacing: 0.14em; text-transform: uppercase; margin-right: 8px; }
  .yacht-photo { height: 132px; border-radius: 14px; overflow: hidden; border: 1px solid ${GOLD}; background: ${PLUM_900}; margin-bottom: 12px; }
  .yacht-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .yacht-name { font-family: "Cormorant Garamond", serif; font-size: 24px; font-weight: 600; color: ${PLUM_900}; margin: 5px 0 10px; }
  .when { display: flex; gap: 40px; }
  .when .v { font-size: 13.5px; color: ${INK}; margin-top: 3px; }

  /* ---- Line items ---- */
  table.lines { width: 100%; border-collapse: collapse; margin-top: 20px; }
  .lines th { background: ${PLUM_900}; color: ${IVORY}; font-size: 10.5px; letter-spacing: 0.22em; text-transform: uppercase; font-weight: 500; padding: 11px 20px; text-align: left; }
  .lines th:last-child { text-align: right; }
  .lines td { padding: 10px 20px; border-bottom: 1px solid rgba(26,14,41,0.1); font-size: 13.5px; }
  .lines .c-amt { text-align: right; font-variant-numeric: tabular-nums; }
  .lines tr.pay td { color: ${MUTED}; }
  .lines tr.balance td { background: #f5e9d0; border-top: 2px solid ${GOLD}; border-bottom: none; font-weight: 600; font-size: 15px; color: ${PLUM_900}; padding: 12px 20px; }

  /* ---- Summary + contact ---- */
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-top: 20px; }
  .sum-row { display: flex; justify-content: space-between; font-size: 13px; line-height: 1.9; }
  .sum-row.neg span:last-child { color: ${MUTED}; }
  .sum-row.total { border-top: 1px solid rgba(26,14,41,0.25); margin-top: 5px; padding-top: 6px; font-weight: 600; font-size: 14.5px; color: ${PLUM_900}; }
  .sum-row span:last-child { font-variant-numeric: tabular-nums; }
  .cols .overline { margin-bottom: 6px; }

  /* ---- Notes ---- */
  .notes { display: flex; align-items: center; gap: 28px; margin-top: 20px; border: 1px solid rgba(217,164,65,0.55); border-radius: 16px; background: #fffdf8; padding: 14px 24px; }
  .notes .txt { flex: 1; font-size: 12.5px; line-height: 1.65; color: ${INK}; margin-top: 5px; }
  .thanks { font-family: "Cormorant Garamond", serif; font-style: italic; font-size: 30px; font-weight: 600; color: ${PLUM_900}; white-space: nowrap; }

  /* ---- Cancellation policy (fixed, prints on every invoice) ---- */
  .policy { margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(26,14,41,0.14); font-size: 10.5px; line-height: 1.6; color: ${MUTED}; text-align: center; }
  .policy b { color: ${GOLD_DEEP}; font-weight: 600; }

  /* ---- Footer ---- */
  .ft { margin-top: 20px; border-top: 2px solid ${GOLD}; background: ${PLUM_900}; color: ${GOLD}; text-align: center; padding: 12px 0; font-size: 11px; letter-spacing: 0.4em; text-transform: uppercase; }
</style>
</head>
<body>
<div class="page">

  <div class="hd">
    <div class="hd-row">
      <div>
        <div class="monogram">TY</div>
        <div class="brand-name">TOP YACHT</div>
        <div class="brand-sub">Rentals LLC</div>
      </div>
      <div class="inv-block">
        <div class="inv-title">INVOICE</div>
        <div class="inv-rule">&#10022;</div>
        <div class="inv-meta">
          <div><span class="k">Invoice date</span> ${esc(inv.issuedDate)}</div>
          <div><span class="k">Invoice #</span> ${esc(inv.number)}</div>
        </div>
      </div>
    </div>
  </div>
  <svg class="hd-curve" viewBox="0 0 816 46" width="816" height="46" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="goldSweep" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${GOLD_DEEP}"/>
        <stop offset="0.5" stop-color="#e9c87e"/>
        <stop offset="1" stop-color="${GOLD}"/>
      </linearGradient>
    </defs>
    <rect width="816" height="46" fill="${IVORY}"/>
    <path d="M0 0 H816 V8 C640 42 470 4 300 15 C170 23 72 31 0 19 Z" fill="${PLUM_900}"/>
    <path d="M816 8 C640 42 470 4 300 15 C170 23 72 31 0 19" fill="none" stroke="url(#goldSweep)" stroke-width="2.5"/>
  </svg>

  <div class="bd">
    <div class="parties">
      <div class="col-billed">
        <div class="overline">Billed to</div>
        <div class="party-name">${esc(inv.customer.name)}</div>
        ${
          inv.customer.phone
            ? `<div class="contact-line"><span class="k">Phone</span>${esc(inv.customer.phone)}</div>`
            : ""
        }
        <div class="contact-line"><span class="k">Email</span>${esc(inv.customer.email)}</div>
      </div>
      <div>
        ${yachtPhoto}
        <div class="overline">Yacht</div>
        <div class="yacht-name">${esc(inv.yachtName)}</div>
        <div class="when">
          <div>
            <div class="overline">Rental date</div>
            <div class="v">${esc(inv.rentalDate)}</div>
          </div>
          <div>
            <div class="overline">Time</div>
            <div class="v">${esc(inv.rentalTime)}</div>
          </div>
        </div>
      </div>
    </div>

    <table class="lines">
      <thead>
        <tr><th>Description</th><th>Amount (USD)</th></tr>
      </thead>
      <tbody>
        ${chargeRows}
        ${paymentRows}
        ${lineRow("Balance Due", formatUsd(inv.balance), "balance")}
      </tbody>
    </table>

    <div class="cols">
      <div>
        <div class="overline">Payment summary</div>
        ${paymentSummary}
      </div>
      <div>
        <div class="overline">Company contact</div>
        <div class="contact-line"><span class="k">Phone</span>${esc(COMPANY.phone)}</div>
        <div class="contact-line"><span class="k">Email</span>${esc(COMPANY.email)}</div>
        <div class="contact-line"><span class="k">Website</span>${esc(COMPANY.website)}</div>
        <div class="contact-line"><span class="k">Location</span>${esc(BRAND.location)}</div>
      </div>
    </div>

    ${
      inv.notes
        ? `<div class="notes">
             <div style="flex:1">
               <div class="overline">Notes</div>
               <div class="txt">${esc(inv.notes)}</div>
             </div>
             <div class="thanks">Thank&nbsp;You!</div>
           </div>`
        : `<div class="notes"><div class="thanks" style="margin:0 auto">Thank&nbsp;You!</div></div>`
    }

    <div class="policy"><b>No refunds.</b> Cancellations made at least 3 days before the rental date receive a credit voucher for the full amount, redeemable within one (1) year from the purchase date. Cancellations within 3 days of the rental date are not eligible for any credit.</div>
  </div>

  <div class="ft">&#9875;&nbsp;&nbsp;${esc(COMPANY.name)}&nbsp;&nbsp;&#9875;</div>
</div>
</body>
</html>`;
}

/* ---- Email body (attachment carrier) ---------------------------------- */

/**
 * Intentionally plain: tables + inline styles + no images, so the body
 * renders everywhere even with remote content blocked. All visual
 * richness lives in the attached PDF.
 */
export function renderInvoiceEmailHtml(inv: Invoice): string {
  const row = (label: string, value: string, bold = false): string => `
    <tr>
      <td style="padding:9px 0;border-bottom:1px solid #eee7d9;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a7a9b;">${esc(label)}</td>
      <td style="padding:9px 0;border-bottom:1px solid #eee7d9;font-size:14px;color:#241533;text-align:right;${bold ? "font-weight:bold;" : ""}">${esc(value)}</td>
    </tr>`;

  return `<!doctype html>
<html>
<body style="margin:0;padding:0;background:#f1ece2;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1ece2;">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;">
        <tr>
          <td style="background:${PLUM_900};padding:30px 36px;text-align:center;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;color:${GOLD};letter-spacing:.06em;">TOP YACHT RENTALS</div>
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#e3b85f;letter-spacing:.4em;margin-top:6px;">LUXURY WITHOUT LIMITS</div>
          </td>
        </tr>
        <tr>
          <td style="padding:34px 36px;font-family:Arial,Helvetica,sans-serif;">
            <p style="margin:0 0 16px;font-size:15px;color:#241533;">Dear ${esc(inv.customer.name)},</p>
            <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#241533;">
              Thank you for booking with ${esc(COMPANY.name)}. Please find your
              invoice <strong>${esc(inv.number)}</strong> attached as a PDF.
              Here is a summary of your charter:
            </p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              ${row("Yacht", inv.yachtName)}
              ${row("Rental date", inv.rentalDate)}
              ${row("Time", inv.rentalTime)}
              ${row("Balance due", formatUsd(inv.balance), true)}
            </table>
            <p style="margin:24px 0 0;font-size:13px;line-height:1.7;color:#6b5b7d;">
              Questions about your reservation? Reply to this email or call us
              at ${esc(COMPANY.phone)}.
            </p>
            <p style="margin:14px 0 0;padding-top:14px;border-top:1px solid #eee7d9;font-size:11px;line-height:1.6;color:#8a7a9b;">
              <strong style="color:#a06f1f;">No refunds.</strong> Cancellations
              made at least 3 days before the rental date receive a credit
              voucher for the full amount, redeemable within one (1) year
              from the purchase date. Cancellations within 3 days of the
              rental date are not eligible for any credit.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:${PLUM_950};padding:18px 36px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#b9a8cc;line-height:1.8;">
            ${esc(COMPANY.name)} · ${esc(BRAND.location)}<br/>
            ${esc(COMPANY.phone)} · ${esc(COMPANY.email)} · ${esc(COMPANY.website)}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
