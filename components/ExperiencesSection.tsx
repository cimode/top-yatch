import { EXPERIENCES } from "@/data/catalog";
import { experienceWaLink } from "@/lib/whatsapp";
import SectionHead from "@/components/SectionHead";
import Reveal from "@/components/Reveal";
import { WhatsAppIcon } from "@/components/WhatsAppButton";

/**
 * On-board add-ons. Each card carries its own pre-filled WhatsApp link.
 */
export default function ExperiencesSection() {
  return (
    <section
      id="experiences"
      className="bg-[radial-gradient(120%_140%_at_50%_-20%,#27164066,transparent_70%)] py-16"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <SectionHead
            over="On Board"
            title="Experiences & add-ons"
            sub="Everything arrives at the dock before you do. Tell us the occasion — we set the scene."
          />
        </Reveal>

        {/* One card per add-on: emoji badge + name + price up top, then
            the description and the WhatsApp action. */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {EXPERIENCES.map((exp, i) => (
            <Reveal key={exp.slug} delay={Math.min(i, 2) * 0.08}>
              <a
                href={experienceWaLink(exp.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-3 rounded-[20px] bg-plum-900/80 p-4 ring-1 ring-white/10 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:ring-gold-400/40 motion-reduce:hover:translate-y-0 sm:p-5"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-[12px] bg-gold-500/10 px-1.5 text-lg ring-1 ring-gold-500/25 sm:h-11 sm:min-w-11"
                  >
                    {exp.emoji}
                  </span>
                  <span className="min-w-0">
                    <h3 className="font-display text-base font-medium tracking-tight text-ivory-50 sm:text-xl">
                      {exp.name}
                    </h3>
                    <p className="font-display text-sm font-semibold text-gold-400">
                      {exp.price}
                    </p>
                  </span>
                </div>
                <p className="flex-1 text-[13px] leading-snug text-plum-200">
                  {exp.description}
                </p>
                <span className="inline-flex items-center gap-1.5 self-start text-whatsapp transition-colors duration-200 group-hover:text-[#3ee27c]">
                  <WhatsAppIcon className="h-4 w-4" />
                  <span className="font-sans text-[0.625rem] font-medium tracking-[0.14em] uppercase">
                    Add
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
