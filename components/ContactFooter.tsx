import Image from "next/image";
import { Instagram, MapPin, Phone } from "lucide-react";
import { BRAND } from "@/data/catalog";
import { generalWaLink } from "@/lib/whatsapp";
import WhatsAppButton from "@/components/WhatsAppButton";
import Reveal from "@/components/Reveal";

/** Contact + footer — the deep plum closing register. */
export default function ContactFooter() {
  return (
    <footer
      id="contact"
      className="border-t border-white/10 bg-plum-950 pt-24 pb-10 text-plum-100"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 items-start gap-14 md:grid-cols-2">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-4">
                <Image
                  src="/topyatchrentalsllc.jpg"
                  alt={`${BRAND.name} logo`}
                  width={56}
                  height={56}
                  className="rounded-full ring-1 ring-gold-300/25"
                />
                <span className="flex flex-col leading-tight">
                  <span className="font-display text-2xl font-semibold tracking-[0.04em] text-gold-500">
                    Top Yacht
                  </span>
                  <span className="text-[10px] font-medium tracking-[0.3em] text-plum-200 uppercase">
                    Rentals · LLC
                  </span>
                </span>
              </div>
              <p className="font-display mt-6 max-w-xs text-xl leading-snug text-gold-300 italic">
                Luxury without limits — the best view in town is from the
                water.
              </p>
            </div>

            {/* Contact */}
            <div className="md:justify-self-end">
              <p className="ty-overline mb-6 text-gold-400">Contact & Booking</p>
              <ul className="space-y-4">
                <li>
                  <a
                    href={`tel:+${BRAND.whatsappNumber}`}
                    className="flex items-center gap-3 text-sm tracking-[0.06em] transition-colors duration-200 hover:text-gold-300"
                  >
                    <Phone className="h-[18px] w-[18px] text-gold-400" strokeWidth={1.25} aria-hidden />
                    {BRAND.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-3 text-sm tracking-[0.06em]">
                  <MapPin className="h-[18px] w-[18px] text-gold-400" strokeWidth={1.25} aria-hidden />
                  {BRAND.location}
                </li>
                <li>
                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm tracking-[0.06em] transition-colors duration-200 hover:text-gold-300"
                  >
                    <Instagram className="h-[18px] w-[18px] text-gold-400" strokeWidth={1.25} aria-hidden />
                    @{BRAND.instagram}
                  </a>
                </li>
              </ul>
              <div className="mt-8">
                <WhatsAppButton href={generalWaLink}>Book on WhatsApp</WhatsAppButton>
              </div>
            </div>
          </div>
        </Reveal>

        <hr className="ty-rule-gold mt-16 mb-7" />

        <div className="flex flex-col items-center justify-between gap-3 text-[11px] tracking-[0.1em] text-plum-300 sm:flex-row">
          <span>© 2026 {BRAND.name}. All rights reserved.</span>
          <span className="font-medium tracking-[0.34em] text-plum-200 uppercase">
            Top Yacht · Rentals
          </span>
        </div>
      </div>
    </footer>
  );
}
