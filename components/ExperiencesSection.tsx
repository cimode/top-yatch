import {
  Cake,
  Gift,
  HandHeart,
  Pizza,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { EXPERIENCES, type Experience } from "@/data/catalog";
import { experienceWaLink } from "@/lib/whatsapp";
import SectionHead from "@/components/SectionHead";
import Reveal from "@/components/Reveal";
import { WhatsAppIcon } from "@/components/WhatsAppButton";

const ICONS: Record<Experience["icon"], LucideIcon> = {
  sparkles: Sparkles,
  utensils: UtensilsCrossed,
  pizza: Pizza,
  cake: Cake,
  gift: Gift,
  concierge: HandHeart,
};

/**
 * On-board add-ons. Each card carries its own pre-filled WhatsApp link.
 */
export default function ExperiencesSection() {
  return (
    <section
      id="experiences"
      className="bg-[radial-gradient(120%_140%_at_50%_-20%,#27164066,transparent_70%)] py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <SectionHead
            over="On Board"
            title="Experiences & add-ons"
            sub="Everything arrives at the dock before you do. Tell us the occasion — we set the scene."
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {EXPERIENCES.map((exp, i) => {
            const Icon = ICONS[exp.icon];
            return (
              <Reveal key={exp.slug} delay={Math.min(i % 3, 2) * 0.08}>
                <article className="flex h-full flex-col rounded-[20px] bg-plum-900/80 p-7 ring-1 ring-white/10 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:ring-gold-400/40 motion-reduce:hover:translate-y-0">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-gold-500/10 ring-1 ring-gold-500/25">
                    <Icon className="h-5 w-5 text-gold-400" strokeWidth={1.25} aria-hidden />
                  </span>
                  <h3 className="font-display mt-5 text-2xl font-medium tracking-tight text-ivory-50">
                    {exp.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-plum-200">
                    {exp.description}
                  </p>
                  <a
                    href={experienceWaLink(exp.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 font-sans text-[0.6875rem] font-medium tracking-[0.16em] text-whatsapp uppercase transition-colors duration-200 hover:text-[#3ee27c]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Add to your charter
                  </a>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
