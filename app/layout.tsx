import type { Metadata } from "next";
import localFont from "next/font/local";
import { BRAND } from "@/data/catalog";
import "./globals.css";

/* Self-hosted variable webfonts from the brand design system. */
const cormorant = localFont({
  src: "./fonts/cormorant-garamond-var.woff2",
  variable: "--font-cormorant",
  weight: "300 700",
  display: "swap",
});

const jost = localFont({
  src: "./fonts/jost-var.woff2",
  variable: "--font-jost",
  weight: "300 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — Luxury Yacht Charters in Miami`,
  description:
    "Private luxury yacht charters in Miami with captain and crew included. Browse the fleet, add on-board experiences, and book instantly on WhatsApp. Luxury without limits.",
  openGraph: {
    title: `${BRAND.name} — Luxury Yacht Charters in Miami`,
    description:
      "Private luxury yacht charters in Miami with captain and crew included. Luxury without limits.",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${cormorant.variable} ${jost.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
