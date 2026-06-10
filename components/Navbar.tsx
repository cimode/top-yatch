"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { generalWaLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppButton";

const LINKS = [
  { label: "Home", href: "/#home" },
  { label: "Yachts", href: "/#yachts" },
  { label: "Experiences", href: "/#experiences" },
  { label: "Luxury Collection", href: "/#collection" },
  { label: "World Cup 2026", href: "/#worldcup" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

/**
 * Sticky nav — transparent over the dark hero, settling into solid
 * plum + blur once scrolled. Pass `solid` on light pages (yacht detail).
 */
export default function Navbar({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const opaque = solid || scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        opaque
          ? "border-b border-white/10 bg-plum-950/75 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        {/* Brand lockup — gold serif over letterspaced mauve */}
        <Link
          href="/#home"
          className="flex items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/topyatchrentalsllc.jpg"
            alt=""
            width={42}
            height={42}
            className="rounded-full ring-1 ring-gold-300/25"
            priority
          />
          <span className="flex flex-col leading-tight">
            <span className="font-display text-[19px] font-semibold tracking-[0.04em] text-gold-500">
              Top Yacht
            </span>
            <span className="text-[9px] font-medium tracking-[0.3em] whitespace-nowrap text-plum-200 uppercase">
              Rentals · LLC
            </span>
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-sans text-xs tracking-[0.14em] text-plum-100 uppercase transition-colors duration-200 hover:text-gold-400"
            >
              {l.label}
            </Link>
          ))}
          <a
            href={generalWaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2 font-sans text-[0.6875rem] font-medium tracking-[0.16em] text-plum-900 uppercase transition-colors duration-200 hover:bg-gold-400"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            Book Now
          </a>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          className="cursor-pointer p-2 text-gold-300 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" strokeWidth={1.5} /> : <Menu className="h-6 w-6" strokeWidth={1.5} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Primary"
          className="border-t border-gold-300/15 bg-plum-900/98 px-5 pt-2 pb-6 backdrop-blur-md lg:hidden"
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-gold-300/10 py-3.5 font-sans text-sm tracking-[0.14em] text-plum-100 uppercase transition-colors hover:text-gold-400"
            >
              {l.label}
            </Link>
          ))}
          <a
            href={generalWaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-whatsapp px-6 py-3.5 font-sans text-[0.8125rem] font-medium tracking-[0.16em] text-plum-950 uppercase"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Book on WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}
