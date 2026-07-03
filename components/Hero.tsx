"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Anchor, ChevronRight, Crown, Sparkles, type LucideIcon } from "lucide-react";
import Button from "@/components/Button";
import WhatsAppButton from "@/components/WhatsAppButton";
import { generalWaLink } from "@/lib/whatsapp";

/* The offering, visible from the first screen. */
const SERVICES: {
  icon: LucideIcon;
  title: string;
  line: string;
  href: string;
}[] = [
  {
    icon: Anchor,
    title: "Yacht Charters",
    line: "Charters from $1,000 — captain & crew included, up to 13 guests.",
    href: "/#yachts",
  },
  {
    icon: Sparkles,
    title: "On-Board Experiences",
    line: "Décor, premium sushi, celebrations — delivered to your deck.",
    href: "/#experiences",
  },
  {
    icon: Crown,
    title: "Luxury Concierge",
    line: "Exotic cars, jets, mansions & VIP packages — on request, 24/7.",
    href: "/#collection",
  },
];

export default function Hero() {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section
      id="home"
      className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-plum-950 pt-[76px] text-ivory-50"
    >
      {/* Miami skyline at dusk — the brand mood */}
      <Image
        src="/miami-background-2.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      {/* Plum scrims — keep the copy legible on the left, let the skyline glow on the right */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-plum-950 via-plum-950/80 to-plum-950/45"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-plum-950 via-transparent to-plum-950/55"
      />
      {/* Faint gold glow rising from the waterline */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_120%,rgba(217,164,65,0.14),transparent_70%)]"
      />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8">
        <motion.p {...enter(0)} className="ty-overline mb-6 text-gold-300">
          Private Yacht Charter · Miami
        </motion.p>

        <motion.h1
          {...enter(0.12)}
          className="font-display max-w-4xl text-[clamp(48px,8vw,96px)] leading-[0.98] font-medium tracking-[-0.02em] text-balance"
        >
          Live the Miami
          <br />
          <em className="text-gold-400 italic">yacht experience</em>
        </motion.h1>

        <motion.p
          {...enter(0.24)}
          className="mt-7 max-w-md text-lg leading-relaxed font-light text-plum-100"
        >
          Private luxury charters on Biscayne Bay — captain, crew, and every
          detail included. You bring the occasion; we tend to the rest.
        </motion.p>

        <motion.div {...enter(0.36)} className="mt-9 flex flex-wrap items-center gap-4">
          <Button href="/#yachts" size="lg">
            Explore the Fleet
          </Button>
          <WhatsAppButton href={generalWaLink} size="lg">
            Book Now
          </WhatsAppButton>
        </motion.div>

        {/* Services — the offering, from the first screen. Horizontal rows
            (icon + text + chevron) read faster than stacked cards. */}
        <motion.div
          {...enter(0.52)}
          className="mt-16 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
        >
          {SERVICES.map(({ icon: Icon, title, line, href }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-center gap-4 rounded-[20px] bg-white/[0.04] p-5 ring-1 ring-white/10 backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-white/[0.07] hover:ring-gold-400/40 motion-reduce:hover:translate-y-0"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gold-500/10 ring-1 ring-gold-500/25">
                <Icon className="h-5 w-5 text-gold-400" strokeWidth={1.25} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <h2 className="font-display text-lg font-medium tracking-tight text-ivory-50 sm:text-xl">
                  {title}
                </h2>
                <p className="mt-0.5 text-[13px] leading-snug text-plum-200">{line}</p>
              </span>
              <ChevronRight
                aria-hidden
                strokeWidth={1.5}
                className="h-5 w-5 shrink-0 text-gold-300 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
