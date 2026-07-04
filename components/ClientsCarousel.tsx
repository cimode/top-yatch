"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { instagramUrl, isVideoSrc, type ClientMedia } from "@/data/catalog";
import SectionHead from "@/components/SectionHead";
import Reveal from "@/components/Reveal";

/** Remote photos (Blob/pasted) bypass the Next optimizer — the browser
    loads them directly, so the server never proxies arbitrary hosts. */
const isRemote = (src: string) => /^https?:\/\//i.test(src);

const handleClass =
  "mt-3 block max-w-full truncate px-1 text-center font-sans text-xs font-medium tracking-[0.12em] text-gold-300 transition-colors duration-200";

/**
 * Happy-clients band — an infinite 3D coverflow strip. Two identical copies
 * drift left→right; hovering a tile pauses the strip, enlarges it, and fans
 * its neighbours in 3D ( \ | / ). The motion, pause, scale, and tilt all
 * live in CSS (`.ty-clients__*` in app/globals.css).
 *
 * Each tile is an image or .mp4 video, with an optional Instagram handle
 * (shown as "@handle", linking to the profile). Media is editable from
 * /admin and passed in from the server (with a static fallback).
 */
export default function ClientsCarousel({ media }: { media: ClientMedia[] }) {
  const reduce = useReducedMotion();
  const [paused, setPaused] = useState(false);
  // Index of the slide whose video is currently playing (null = none). A
  // playing video freezes the marquee so it stays in view, and only one
  // video plays at a time.
  const [activeVideo, setActiveVideo] = useState<number | null>(null);
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());

  function onVideoPlay(i: number) {
    // Pause every other video so audio never overlaps.
    videoRefs.current.forEach((el, j) => {
      if (j !== i && !el.paused) el.pause();
    });
    setActiveVideo(i);
  }
  function onVideoStop(i: number) {
    setActiveVideo((a) => (a === i ? null : a));
  }

  if (media.length === 0) return null;

  // Two identical halves for a seamless −50% loop. Each half repeats the
  // media enough (~12 cards) so wide viewports stay filled without a gap;
  // a single copy when motion is reduced (no implied motion, SR reads once).
  const reps = Math.max(1, Math.ceil(12 / media.length));
  const half = Array.from({ length: reps }, () => media).flat();
  const slides = reduce ? media : [...half, ...half];
  // Freeze the strip on hover/focus OR while a video is playing.
  const marqueePaused = paused || activeVideo !== null;

  return (
    <section aria-label="Top clients" className="bg-plum-950 pt-16 pb-6 sm:pt-20">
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
        className="ty-clients__viewport pt-12 pb-6"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <ul
          className="ty-clients__track m-0 list-none p-0"
          data-paused={marqueePaused ? "true" : "false"}
        >
          {slides.map(({ src, instagram }, i) => {
            const isClone = i >= media.length;
            const video = isVideoSrc(src);
            const handle = instagram || null;
            return (
              <li
                key={i}
                className="ty-clients__item w-[clamp(200px,24vw,300px)]"
                aria-hidden={isClone || undefined}
              >
                <div className="ty-clients__card relative">
                  <figure className="ty-clients__photo relative aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-plum-950 ring-1 ring-gold-300/15">
                    {video ? (
                      <video
                        // #t=0.1 nudges the browser to paint the first frame as
                        // a poster; controls let the visitor play WITH sound.
                        src={`${src}#t=0.1`}
                        preload="metadata"
                        playsInline
                        controls
                        tabIndex={isClone ? -1 : 0}
                        aria-label={isClone ? undefined : "Top Yacht Rentals guest video"}
                        className="h-full w-full object-cover"
                        ref={(el) => {
                          if (el) videoRefs.current.set(i, el);
                          else videoRefs.current.delete(i);
                        }}
                        onPlay={() => onVideoPlay(i)}
                        onPause={() => onVideoStop(i)}
                        onEnded={() => onVideoStop(i)}
                      />
                    ) : (
                      <Image
                        src={src}
                        alt={
                          isClone
                            ? ""
                            : handle
                              ? `Top Yacht Rentals guest — @${handle}`
                              : "Top Yacht Rentals guest"
                        }
                        fill
                        sizes="(min-width: 640px) 24vw, 62vw"
                        className="object-cover"
                        draggable={false}
                        loading={i < 2 ? "eager" : "lazy"}
                        unoptimized={isRemote(src)}
                      />
                    )}
                  </figure>
                  {handle && (
                    <a
                      href={instagramUrl(handle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${handleClass} hover:text-gold-200`}
                      tabIndex={isClone ? -1 : undefined}
                      aria-hidden={isClone || undefined}
                    >
                      @{handle}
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
