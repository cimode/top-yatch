import WhatsAppButton from "@/components/WhatsAppButton";
import Reveal from "@/components/Reveal";
import { worldCupWaLink } from "@/lib/whatsapp";

/** Seasonal promo — World Cup 2026, as a glowing feature card. */
export default function WorldCupBanner() {
  return (
    <section id="worldcup" className="bg-plum-950 py-16">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(140%_120%_at_20%_-20%,#432a68_0%,#1f1030_55%,#120a1c_100%)] px-6 py-16 text-center ring-1 ring-gold-300/20 sm:px-12 sm:py-20">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_85%_110%,rgba(217,164,65,0.18),transparent_70%)]"
            />
            <div className="relative">
              <p className="ty-overline mb-5 text-gold-300">
                Limited Dates · Summer 2026
              </p>
              <h2 className="font-display mx-auto max-w-3xl text-4xl font-medium tracking-tight text-balance text-ivory-50 sm:text-6xl">
                World Cup 2026 in Miami —{" "}
                <em className="text-gold-400 italic">watch the games from the water</em>
              </h2>
              <p className="mx-auto mt-6 max-w-xl leading-relaxed font-light text-plum-100">
                The city will be full; the bay will not. Charter during the
                tournament with yachts from{" "}
                <strong className="font-display text-xl font-semibold text-gold-400">
                  $250/hr
                </strong>{" "}
                — screens aboard, skyline ahead.
              </p>
              <div className="mt-10">
                <WhatsAppButton href={worldCupWaLink} size="lg">
                  Reserve Dates
                </WhatsAppButton>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
