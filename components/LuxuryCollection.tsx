import {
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
import { WhatsAppIcon } from "@/components/WhatsAppButton";

const ICONS: Record<CollectionTile["icon"], LucideIcon> = {
  car: Car,
  yacht: Sailboat,
  mansion: Landmark,
  jet: Plane,
  jetski: Waves,
  vip: Crown,
};

/**
 * The broader brand offering — a plain, hairline-divided list of
 * inquire-on-WhatsApp lines: icon, name, WhatsApp button. Whole line
 * is the link.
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

        <div className="border-t border-white/10">
          {LUXURY_COLLECTION.map((tile, i) => {
            const Icon = ICONS[tile.icon];
            return (
              <Reveal key={tile.name} delay={i * 0.05}>
                <a
                  href={collectionWaLink(tile.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 border-b border-white/10 py-5 transition-colors duration-200 hover:bg-white/[0.03]"
                >
                  <Icon
                    className="h-6 w-6 shrink-0 text-gold-400 sm:h-7 sm:w-7"
                    strokeWidth={1.25}
                    aria-hidden
                  />
                  <h3 className="font-display min-w-0 flex-1 truncate text-xl font-medium tracking-tight text-ivory-50 sm:text-2xl">
                    {tile.name}
                  </h3>
                  <span
                    aria-hidden
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-whatsapp/50 text-whatsapp transition-colors duration-200 group-hover:bg-whatsapp group-hover:text-plum-950"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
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
