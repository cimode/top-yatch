"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FAQS } from "@/data/catalog";
import SectionHead from "@/components/SectionHead";
import Reveal from "@/components/Reveal";

/** Accessible accordion — buttons with aria-expanded over labelled regions. */
export default function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-plum-950 py-28">
      <div className="mx-auto max-w-[760px] px-5 sm:px-8">
        <Reveal>
          <SectionHead
            align="center"
            over="Questions"
            title="Before you board"
            sub="The short answers. For anything else, we're one message away."
          />
        </Reveal>

        <Reveal>
          <div className="space-y-3">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <div
                  key={f.q}
                  className={`rounded-[18px] bg-plum-900/70 ring-1 transition-colors duration-300 ${
                    isOpen ? "ring-gold-400/35" : "ring-white/10"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      id={`faq-button-${i}`}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left font-display text-xl font-medium tracking-tight text-ivory-50 transition-colors duration-200 hover:text-gold-300"
                    >
                      {f.q}
                      <Plus
                        aria-hidden
                        strokeWidth={1.25}
                        className={`h-5 w-5 shrink-0 text-gold-400 transition-transform duration-300 motion-reduce:transition-none ${
                          isOpen ? "rotate-45" : ""
                        }`}
                      />
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-button-${i}`}
                    hidden={!isOpen}
                    className="px-6 pb-6"
                  >
                    <p className="leading-relaxed text-plum-200">{f.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
