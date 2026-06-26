"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Sailboat } from "lucide-react";

/**
 * Multi-slide photo carousel with branded placeholder slides.
 *
 * Swap in real photos by filling the yacht's `images` array in
 * /data/catalog.ts with paths under /public — any empty string keeps
 * rendering the plum placeholder frame.
 *
 * Accessible: arrow buttons, dot controls, keyboard arrows, swipe.
 */
export default function PhotoCarousel({
  images,
  name,
  aspect = "aspect-[4/3]",
  rounded = "rounded-none",
  eager = false,
  fill = false,
  dotsTop = false,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: {
  images: string[];
  name: string;
  aspect?: string;
  rounded?: string;
  eager?: boolean;
  /** Fill the parent (parent must be relative) instead of own aspect box. */
  fill?: boolean;
  /** Move the dots to the top-right — for cards with overlay content. */
  dotsTop?: boolean;
  /** Responsive sizes hint — tune per context (cards vs full-width hero). */
  sizes?: string;
}) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const touchX = useRef<number | null>(null);
  const count = Math.max(images.length, 1);

  /** Remote photos (Blob, pasted URLs) bypass the Next optimizer — the
      browser loads them directly, so the server never proxies arbitrary
      hosts. Local /public paths are still optimized. */
  const isRemote = (src: string) => /^https?:\/\//i.test(src);

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? index + 1 : index - 1);
    touchX.current = null;
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    }
  };

  return (
    <div
      className={`group/carousel relative overflow-hidden ${fill ? "h-full w-full" : aspect} ${rounded}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${name} photos`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Track */}
      <div
        className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {(images.length ? images : [""]).map((src, i) => (
          <div
            key={i}
            className="relative h-full w-full shrink-0"
            aria-hidden={i !== index}
          >
            {src && !failed.has(i) ? (
              <Image
                src={src}
                alt={`${name} — photo ${i + 1} of ${count}`}
                fill
                sizes={sizes}
                className="object-cover"
                priority={eager && i === 0}
                loading={eager && i === 0 ? undefined : "lazy"}
                unoptimized={isRemote(src)}
                onError={() =>
                  setFailed((prev) => {
                    const next = new Set(prev);
                    next.add(i);
                    return next;
                  })
                }
              />
            ) : (
              /* Branded placeholder — dusk plum frame, gold inner rule */
              <div className="ty-photo-frame flex h-full w-full flex-col items-center justify-center gap-3 text-gold-300">
                <Sailboat strokeWidth={1} className="h-10 w-10 opacity-85" aria-hidden />
                <span className="ty-overline text-[10px] text-plum-200">{name}</span>
                <span className="sr-only">{`Placeholder photo ${i + 1} of ${count} for ${name}`}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          {/* Arrows */}
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous photo"
            className="absolute top-1/2 left-3 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gold-300/30 bg-plum-950/55 text-gold-200 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/carousel:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next photo"
            className="absolute top-1/2 right-3 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gold-300/30 bg-plum-950/55 text-gold-200 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover/carousel:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          </button>

          {/* Dots */}
          <div
            className={`absolute z-10 flex gap-2 ${
              dotsTop ? "top-4 right-4" : "bottom-3 left-1/2 -translate-x-1/2"
            }`}
          >
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to photo ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  i === index ? "w-5 bg-gold-400" : "w-1.5 bg-ivory-50/50 hover:bg-ivory-50/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
