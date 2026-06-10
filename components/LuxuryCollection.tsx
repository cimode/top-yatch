import {
  ArrowUpRight,
  Car,
  Crown,
  Landmark,
  Plane,
  Sailboat,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { LUXURY_COLLECTION, type CollectionTile } from "@/data/catalog";
import { collectionWaLink } from "@/lib/whatsapp";
import SectionHead from "@/components/SectionHead";
import Reveal from "@/components/Reveal";

const ICONS: Record<CollectionTile["icon"], LucideIcon> = {
  car: Car,
  yacht: Sailboat,
  mansion: Landmark,
  jet: Plane,
  jetski: Waves,
  vip: Crown,
};

/**
 * The broader brand offering — inquire-on-WhatsApp tiles, available
 * on request. Whole tile is the link.
 */
export default function LuxuryCollection() {
  return (
    <section id="collection" className="bg-plum-950 py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <SectionHead
            over="Luxury Collection"
            title="Beyond the water"
            sub="Premium Service · 24/7 Concierge · VIP Experiences. One message arranges it all."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LUXURY_COLLECTION.map((tile, i) => {
            const Icon = ICONS[tile.icon];
            return (
              <Reveal key={tile.name} delay={Math.min(i % 3, 2) * 0.08}>
                <a
                  href={collectionWaLink(tile.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex h-full flex-col rounded-[20px] bg-[radial-gradient(120%_120%_at_50%_0%,#341e54_0%,#1f1030_60%,#1a0e29_100%)] p-7 ring-1 ring-white/10 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:ring-gold-400/45 hover:shadow-[var(--shadow-dark-md)] motion-reduce:hover:translate-y-0"
                >
                  <ArrowUpRight
                    aria-hidden
                    strokeWidth={1.25}
                    className="absolute top-6 right-6 h-5 w-5 text-gold-300 opacity-0 transition-all duration-300 group-hover:opacity-100 motion-reduce:opacity-60"
                  />
                  <Icon className="h-9 w-9 text-gold-400" strokeWidth={1} aria-hidden />
                  <h3 className="font-display mt-5 text-2xl font-medium tracking-tight text-ivory-50">
                    {tile.name}
                  </h3>
                  <p className="ty-overline mt-2 text-[10px] text-plum-200">
                    Available on request
                  </p>
                  <span className="mt-6 font-sans text-[0.6875rem] font-medium tracking-[0.16em] text-gold-300 uppercase transition-colors duration-200 group-hover:text-gold-200">
                    Inquire on WhatsApp
                  </span>
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
