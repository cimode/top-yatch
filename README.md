# Top Yacht Rentals LLC — Landing Page

Luxury yacht charter marketplace for **Top Yacht Rentals LLC** (Miami).
Built with Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion,
and lucide-react. Visual language follows the official **Top Yacht Rentals
Design System**: deep aubergine plum + champagne gold, Cormorant Garamond +
Jost (self-hosted), letterspaced overlines, gold hairlines, and the ✦ ornament..

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Where everything lives

| What | Where |
| --- | --- |
| **All catalog content** (yachts, prices, experiences, FAQ, brand contact info) | [`data/catalog.ts`](data/catalog.ts) |
| WhatsApp link builder + per-product messages | [`lib/whatsapp.ts`](lib/whatsapp.ts) |
| Design tokens (colors, fonts, shadows) | [`app/globals.css`](app/globals.css) |
| Brand webfonts (variable woff2, from the design system) | `app/fonts/` |
| Page sections | `components/` |
| Yacht detail route | `app/yachts/[slug]/page.tsx` |

## How to edit prices / copy

Open `data/catalog.ts`. Each yacht is one object:

```ts
{
  slug: "azimut-100",     // the URL: /yachts/azimut-100
  name: "Azimut",
  lengthFt: 100,
  price4h: 3999,          // ← change the 4-hour price here
  tagline: "...",         // short line on the card
  description: "...",     // paragraph on the detail page
  ...
}
```

Prices, the WhatsApp number, Instagram handle, and location all live in this
one file — the UI updates everywhere automatically (cards, detail pages, and
the pre-filled WhatsApp messages).

## How to add real photos

1. Drop photos into `public/yachts/<slug>/`, e.g.
   `public/yachts/azimut-100/1.jpg`, `2.jpg`, `3.jpg`.
2. In `data/catalog.ts`, replace that yacht's `images` placeholders:

```ts
images: [
  "/yachts/azimut-100/1.jpg",
  "/yachts/azimut-100/2.jpg",
  "/yachts/azimut-100/3.jpg",
],
```

Any entry left as an empty string `""` keeps rendering the branded plum
placeholder slides, so you can migrate photos yacht-by-yacht.

Recommended: landscape photos, ~1600×1200 (4:3) for cards; the detail page
crops to a wide cinematic frame automatically.

## WhatsApp booking

Every booking button deep-links to `https://wa.me/13059702236` with a
URL-encoded message specific to the product clicked (yacht, experience, or
luxury-collection category). To change the number or message templates, edit
`BRAND.whatsappNumber` in `data/catalog.ts` and the builders in
`lib/whatsapp.ts`.
