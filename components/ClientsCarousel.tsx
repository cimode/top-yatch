"use client";

import Image from "next/image";
import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import SectionHead from "@/components/SectionHead";
import Reveal from "@/components/Reveal";

/** Remote photos (Blob/pasted) bypass the Next optimizer — the browser
    loads them directly, so the server never proxies arbitrary hosts. */
const isRemote = (src: string) => /^https?:\/\//i.test(src);

/** Derives the IG handle + link from a CURATED local photo's filename, e.g.
    "/top_clients/leonard_williams.webp" → "@leonard_williams". Only used for
    local /public files (named after the guest); admin-uploaded/remote photos
    have opaque filenames, so they get no handle (see usage below). */
function instagramFromSrc(src: string): { handle: string; url: string } | null {
  if (!src.startsWith("/")) return null;
  const file = src.split("/").pop() ?? "";
  const slug = file.replace(/\.[a-z0-9]+$/i, "").toLowerCase();
  if (!slug) return null;
  return { handle: `@${slug}`, url: `https://instagram.com/${slug}` };
}

const handleClass =
  "mt-3 block max-w-full truncate px-1 text-center font-sans text-xs font-medium tracking-[0.12em] text-gold-300 transition-colors duration-200";

/**
 * Happy-clients band — an infinite 3D coverflow strip. Two identical photo
 * copies drift left→right; hovering a photo pauses the strip, enlarges that
 * photo, and fans its neighbours in 3D ( \ | / ). The motion, pause, scale,
 * and tilt all live in CSS (`.ty-clients__*` in app/globals.css); the only
 * JS here is a pause latch and the reduced-motion fallback.
 *
 * Photos are editable from /admin and passed in from the server (with a
 * static fallback), so this component is purely presentational.
 */
export default function ClientsCarousel({ photos }: { photos: string[] }) {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const PHOTOS = photos;

  if (PHOTOS.length === 0) return null;

  // Two identical halves for a seamless −50% loop. Each half repeats the
  // photos enough (~12 cards) so wide viewports stay filled without a gap;
  // a single copy when motion is reduced (no implied motion, SR reads once).
  const reps = Math.max(1, Math.ceil(12 / PHOTOS.length));
  const half = Array.from({ length: reps }, () => PHOTOS).flat();
  const slides = reduce ? PHOTOS : [...half, ...half];

  return (
    <section aria-label="Top clients" className="bg-plum-950 pt-24 pb-16 sm:pt-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <SectionHead
            align="center"
            over="Top Clients"
            title="Loved by our guests"
            sub="Real days on the water with the people who chartered with us."
          />
        </Reveal>
      </div>

      <div
        className="ty-clients__viewport py-12"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <ul
          className="ty-clients__track m-0 list-none p-0"
          data-paused={paused ? "true" : "false"}
        >
          {slides.map((src, i) => {
            const isClone = i >= PHOTOS.length;
            const ig = instagramFromSrc(src);
            return (
              <li
                key={i}
                className="ty-clients__item w-[clamp(200px,24vw,300px)]"
                aria-hidden={isClone || undefined}
              >
                <div className="ty-clients__card relative">
                  <figure className="ty-clients__photo relative aspect-[3/4] w-full overflow-hidden rounded-[12px] ring-1 ring-gold-300/15">
                    <Image
                      src={src}
                      alt={
                        isClone
                          ? ""
                          : ig
                            ? `Top Yacht Rentals guest — ${ig.handle}`
                            : "Top Yacht Rentals guest"
                      }
                      fill
                      sizes="(min-width: 640px) 24vw, 62vw"
                      className="object-cover"
                      draggable={false}
                      loading={i < 2 ? "eager" : "lazy"}
                      unoptimized={isRemote(src)}
                    />
                  </figure>
                  {ig && (
                    <a
                      href={ig.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${handleClass} hover:text-gold-200`}
                      tabIndex={isClone ? -1 : undefined}
                      aria-hidden={isClone || undefined}
                    >
                      {ig.handle}
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
