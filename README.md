# Yacht charter site + admin

Client project: the public website and back office for a yacht-charter business. Visitors browse the fleet and book over WhatsApp; staff edit the inventory and send branded PDF invoices from an admin panel, with Brevo acting as both the catalog store and the CRM.

![Next.js](https://img.shields.io/badge/Next.js-15-000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff)
![Brevo](https://img.shields.io/badge/Brevo-API_v3-0B996E?style=flat-square)
![Puppeteer](https://img.shields.io/badge/Puppeteer-headless_Chromium-40B5A4?style=flat-square&logo=puppeteer&logoColor=fff)
![Vercel](https://img.shields.io/badge/Vercel-Blob-000?style=flat-square&logo=vercel)

## What it does

- **Public site:** fleet grid, per-yacht detail pages (`app/yachts/[slug]`), experiences, FAQ. A booking modal captures name, email, phone and date, registers the lead in Brevo, then hands off to WhatsApp with a pre-filled message for that yacht.
- **Admin (`/admin`):** create, edit and soft-delete yachts, manage photos (direct upload to Vercel Blob or pasted URL) and a guest photo/video gallery.
- **Invoices (`/admin/invoices`):** fill in charges and payments, preview the PDF, send a test, or email it to the customer with the PDF attached. Sending an invoice moves the customer's CRM deal from "Lead" to "Reserved".

## Highlights

- **Brevo as a headless CMS with a safe fallback.** `lib/yachts.ts` is the only way the UI reads the fleet. It pulls products from Brevo and falls back to the static catalog in `data/catalog.ts` when Brevo is unconfigured or fails, so the site never renders empty. Rich fields (gallery, inclusions, guests) are serialized into Brevo's `metaInfo`, with a reader that accepts both the current JSON format and an older delimiter format (`lib/brevo.ts`).
- **Caching with on-demand invalidation.** Public pages use ISR (`revalidate = 600`) and the Brevo fetch is tagged; admin writes call `revalidateTag` so edits show up immediately, while the admin itself reads uncached data (`fetchBrevoYachtsFresh`) and surfaces errors instead of showing stale data.
- **Server-side money math.** `lib/invoice.ts` normalizes the untrusted form payload and always recomputes subtotal, payments, balance and the invoice number on the server. The HTML template escapes every interpolated value (`lib/invoice-template.ts`).
- **PDF rendering on serverless.** `lib/pdf.ts` drives `puppeteer-core` with `@sparticuz/chromium` on Vercel and a local Chrome on macOS. `next.config.ts` keeps the native packages out of the bundle and uses `outputFileTracingIncludes` to ship the fonts and Chromium binaries with the invoice route. The renderer requests JPEG instead of WebP so the PDF stays small.
- **CRM pipeline sync that tolerates drift.** Pipeline and stage IDs are resolved by name and cached with a TTL, the cache is invalidated when a deal write fails, and CRM calls run under a per-request time budget so a slow Brevo endpoint can't hang the booking flow.
- **Security choices for a deliberately simple admin.** The admin uses a single shared password (documented as temporary) but the cookie holds an HMAC token rather than the password, comparisons are constant-time, logins are rate-limited per IP, uploads mint short-lived Blob tokens only for authenticated sessions, and `next.config.ts` leaves `remotePatterns` empty on purpose so the image optimizer can't be used as an open proxy. The public lead endpoint is rate-limited by both IP and email and clamps every field.

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling / motion | Tailwind CSS 4, Framer Motion, lucide-react, self-hosted variable fonts |
| Catalog + CRM + email | Brevo API v3 (products, contacts, deals, transactional email) |
| PDF | puppeteer-core + @sparticuz/chromium |
| Media | Vercel Blob (client-side uploads) |
| Hosting | Vercel |

## Architecture

```mermaid
flowchart LR
  V[Visitor] -->|ISR pages| S[Next.js site]
  S -->|tagged fetch| B[(Brevo products)]
  S -. fallback .-> C[data/catalog.ts]
  V -->|booking modal| L["/api/lead"] --> CRM[(Brevo contacts + deals)]
  V -->|hand-off| W[WhatsApp]
  A[Admin] --> AY["/api/admin/yachts"] --> B
  A --> AI["/api/admin/invoices"] --> P[Chromium PDF] --> E[Brevo email]
  AI --> CRM
  A --> U["/api/admin/upload"] --> BL[(Vercel Blob)]
```

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run build
```

Environment variables (all documented in `.env.example`):

| Variable | Purpose |
|---|---|
| `BREVO_API_KEY` | Brevo API key (server-only). Without it the site uses the static catalog. |
| `NEXT_PUBLIC_SITE_URL` | Absolute base for URLs stored in Brevo |
| `BREVO_SYNC_SECRET` | Guards `/api/brevo/sync`, `/api/brevo/setup`, `/api/revalidate` |
| `ADMIN_PASSWORD` | Enables `/admin` |
| `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `BREVO_REPLY_TO_EMAIL`, `INVOICE_BCC_EMAIL` | Invoice email delivery |
| `CHROME_EXECUTABLE_PATH` | Optional local Chromium override |
| `BLOB_READ_WRITE_TOKEN` | Optional, enables direct media uploads |

One-time setup after the env is set:

```bash
curl -X POST "http://localhost:3000/api/brevo/sync?secret=$BREVO_SYNC_SECRET"   # seed Brevo from data/catalog.ts
curl -X POST "http://localhost:3000/api/brevo/setup?secret=$BREVO_SYNC_SECRET"  # create the leads list + contact attributes
```

## Project structure

```
app/
├── page.tsx, yachts/[slug]/   # public pages (ISR)
├── admin/, admin/invoices/    # back office
└── api/                       # lead, admin/*, brevo/{sync,setup}, revalidate
components/                    # site sections; components/admin/ for the back office
data/catalog.ts                # static fleet + brand content (fallback and seed)
lib/
├── brevo.ts                   # products, contacts, deals, transactional email
├── yachts.ts                  # single read path for the fleet
├── invoice.ts, invoice-template.ts, pdf.ts
├── admin-auth.ts, rate-limit.ts
└── yacht-form.ts, whatsapp.ts
```

## Trade-offs and next steps

- The shared-password admin is a stopgap; per-user accounts are the next step.
- The rate limiter is in memory, so on serverless it only throttles within one warm instance (noted in `lib/rate-limit.ts`). A shared store such as Upstash Redis would make it global.
- The sync/revalidate secret is compared with `!==`; switching it to the same constant-time helper the admin auth uses is a small fix.
- No automated tests yet. `normalizeInvoice` and `normalizeYacht` are pure functions and the obvious place to start.

---

Built by [Cristian Moreno](https://cimodev.vercel.app) · [LinkedIn](https://www.linkedin.com/in/cristianfmorenoc)
