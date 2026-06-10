"use client";

import { useMemo, useState } from "react";
import { OCCASIONS, VISIBLE_YACHTS } from "@/data/catalog";
import SectionHead from "@/components/SectionHead";
import YachtCard from "@/components/YachtCard";
import Reveal from "@/components/Reveal";

type Sort = "featured" | "price-asc" | "price-desc";

export default function FleetSection() {
  const [sort, setSort] = useState<Sort>("featured");

  const fleet = useMemo(() => {
    if (sort === "featured") return VISIBLE_YACHTS;
    return [...VISIBLE_YACHTS].sort((a, b) =>
      sort === "price-asc" ? a.price4h - b.price4h : b.price4h - a.price4h,
    );
  }, [sort]);

  return (
    <section id="yachts" className="bg-plum-950 py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              over="The Fleet"
              title="Choose your yacht"
              sub="Each chartered with captain, mate, fuel, and everything aboard. Four-hour minimum — the day is yours from there."
            />
            <label className="mb-14 flex items-center gap-3 font-sans text-[0.6875rem] font-medium tracking-[0.2em] text-plum-200 uppercase">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="cursor-pointer rounded-full border border-white/15 bg-plum-900 px-4 py-2 font-sans text-xs tracking-[0.08em] text-ivory-50 uppercase"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price · low to high</option>
                <option value="price-desc">Price · high to low</option>
              </select>
            </label>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fleet.map((y, i) => (
            <Reveal key={y.slug} delay={Math.min(i % 3, 2) * 0.08}>
              <YachtCard yacht={y} />
            </Reveal>
          ))}
        </div>

        {/* Perfect for — occasion chips */}
        <Reveal className="mt-16">
          <p className="ty-overline mb-6 text-center text-gold-300">Perfect for</p>
          <ul className="flex flex-wrap items-center justify-center gap-2.5">
            {OCCASIONS.map((o) => (
              <li
                key={o}
                className="rounded-full px-4 py-2 font-sans text-[11px] tracking-[0.14em] text-plum-100 uppercase ring-1 ring-white/12"
              >
                {o}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
