import Link from "next/link";
import { formatPrice, type Yacht } from "@/data/catalog";
import PhotoCarousel from "@/components/PhotoCarousel";

/**
 * Fleet card — image-first: the media fills the card, content floats
 * on a plum scrim. A stretched link (z-[2]) makes the whole card
 * clickable; carousel controls sit at z-10 so they stay operable.
 */
export default function YachtCard({ yacht }: { yacht: Yacht }) {
  return (
    <article className="group relative aspect-[4/5] overflow-hidden rounded-[24px] bg-plum-900 ring-1 ring-white/10 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:ring-gold-400/50 hover:shadow-[var(--shadow-dark-md)] motion-reduce:hover:translate-y-0">
      {/* Media fills the card */}
      <div className="absolute inset-0">
        <PhotoCarousel
          images={yacht.images}
          name={`${yacht.name} ${yacht.lengthFt} ft`}
          fill
          dotsTop
        />
      </div>

      {/* Scrim for text legibility */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-3/5 bg-gradient-to-t from-plum-950 via-plum-950/55 to-transparent"
      />

      {/* Stretched link — covers the card, under the controls */}
      <Link
        href={`/yachts/${yacht.slug}`}
        aria-label={`${yacht.name} ${yacht.lengthFt} ft — ${formatPrice(yacht.price4h)} for 4 hours. View details`}
        className="absolute inset-0 z-[2]"
      />

      {/* Length chip */}
      <span className="pointer-events-none absolute top-3 left-3 z-[3] rounded-full bg-plum-950/55 px-3 py-1.5 font-sans text-[10px] font-medium tracking-[0.2em] text-gold-300 uppercase ring-1 ring-gold-300/25 backdrop-blur-md sm:top-4 sm:left-4 sm:px-3.5">
        {yacht.lengthFt} ft
      </span>

      {/* Overlay content */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] p-4 sm:p-6">
        <h3 className="font-display text-xl font-medium tracking-tight text-ivory-50 sm:text-3xl">
          {yacht.name}
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-plum-200 sm:text-sm">{yacht.tagline}</p>

        <div className="mt-3 flex items-end justify-between gap-2 border-t border-white/10 pt-3 sm:mt-4 sm:gap-3 sm:pt-4">
          <p className="leading-none">
            <span className="ty-overline block text-[9px] text-plum-200">4-hour charter</span>
            <span className="font-display mt-1.5 block text-xl font-semibold text-gold-400 sm:text-2xl">
              {formatPrice(yacht.price4h)}
            </span>
          </p>
          <span className="font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-ivory-50/90 uppercase transition-colors duration-200 group-hover:text-gold-300">
            View ›
          </span>
        </div>
      </div>
    </article>
  );
}
