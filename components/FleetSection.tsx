"use client";

import { useMemo, useState } from "react";
import { OCCASIONS, type Yacht } from "@/data/catalog";
import SectionHead from "@/components/SectionHead";
import YachtCard from "@/components/YachtCard";
import Reveal from "@/components/Reveal";

type Sort = "featured" | "price-asc" | "price-desc";

/** A filter option that tests a single numeric yacht attribute. */
type Range = { id: string; label: string; match: (value: number) => boolean };

/**
 * Length buckets (ft). Bounds are lower-inclusive / upper-exclusive so each
 * yacht lands in exactly one bucket — an 80-footer is "80–100 ft", a
 * 100-footer is "100 ft +".
 */
const LENGTH_RANGES: Range[] = [
  { id: "all", label: "All lengths", match: () => true },
  { id: "u60", label: "Under 60 ft", match: (ft) => ft < 60 },
  { id: "60-80", label: "60–80 ft", match: (ft) => ft >= 60 && ft < 80 },
  { id: "80-100", label: "80–100 ft", match: (ft) => ft >= 80 && ft < 100 },
  { id: "100+", label: "100 ft +", match: (ft) => ft >= 100 },
];

/**
 * Price buckets (USD, 4-hour charter). Lower-inclusive / upper-exclusive,
 * except the top bucket which includes $10,000.
 */
const PRICE_RANGES: Range[] = [
  { id: "all", label: "All prices", match: () => true },
  { id: "u1000", label: "Under $1,000", match: (p) => p < 1000 },
  { id: "1000-2500", label: "$1,000–$2,500", match: (p) => p >= 1000 && p < 2500 },
  { id: "2500-5000", label: "$2,500–$5,000", match: (p) => p >= 2500 && p < 5000 },
  { id: "5000-10000", label: "$5,000–$10,000", match: (p) => p >= 5000 && p <= 10000 },
];

const SORT_OPTIONS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price · low to high" },
  { id: "price-desc", label: "Price · high to low" },
];

export default function FleetSection({ yachts }: { yachts: Yacht[] }) {
  const [lengthId, setLengthId] = useState("all");
  const [priceId, setPriceId] = useState("all");
  const [sort, setSort] = useState<Sort>("featured");

  const fleet = useMemo(() => {
    const byLength = LENGTH_RANGES.find((r) => r.id === lengthId) ?? LENGTH_RANGES[0];
    const byPrice = PRICE_RANGES.find((r) => r.id === priceId) ?? PRICE_RANGES[0];
    const filtered = yachts.filter(
      (y) => byLength.match(y.lengthFt) && byPrice.match(y.price4h),
    );
    if (sort === "featured") return filtered;
    return [...filtered].sort((a, b) =>
      sort === "price-asc" ? a.price4h - b.price4h : b.price4h - a.price4h,
    );
  }, [yachts, lengthId, priceId, sort]);

  const clearFilters = () => {
    setLengthId("all");
    setPriceId("all");
  };

  return (
    <section id="yachts" className="bg-plum-950 pt-10 pb-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              over="The Fleet"
              title="Choose your yacht"
              sub="Each chartered with captain, mate, fuel, and everything aboard. Four-hour minimum — the day is yours from there."
            />
            <div className="mb-14 flex flex-wrap items-center gap-x-5 gap-y-3">
              <FilterField label="Length" value={lengthId} onChange={setLengthId} options={LENGTH_RANGES} />
              <FilterField label="Price" value={priceId} onChange={setPriceId} options={PRICE_RANGES} />
              <FilterField label="Sort" value={sort} onChange={(v) => setSort(v as Sort)} options={SORT_OPTIONS} />
            </div>
          </div>
        </Reveal>

        {fleet.length > 0 ? (
          <>
            <p className="mb-6 font-sans text-[0.6875rem] tracking-[0.2em] text-plum-300 uppercase">
              {fleet.length} {fleet.length === 1 ? "yacht" : "yachts"}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
              {fleet.map((y, i) => (
                <Reveal key={y.slug} delay={Math.min(i % 3, 2) * 0.08}>
                  <YachtCard yacht={y} />
                </Reveal>
              ))}
            </div>
          </>
        ) : (
          <Reveal>
            <div className="flex flex-col items-center gap-5 rounded-[24px] border border-white/10 bg-plum-900/40 px-6 py-16 text-center">
              <p className="font-display text-2xl text-ivory-50">
                No yachts match these filters.
              </p>
              <p className="max-w-sm text-sm text-plum-200">
                Try widening your length or price range — or reach out and
                we&apos;ll find the right yacht for you.
              </p>
              <button
                onClick={clearFilters}
                className="cursor-pointer rounded-full border border-gold-400/60 px-6 py-2.5 font-sans text-[0.6875rem] font-medium tracking-[0.2em] text-gold-300 uppercase transition-colors duration-200 hover:bg-gold-400 hover:text-plum-950"
              >
                Clear filters
              </button>
            </div>
          </Reveal>
        )}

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

/** A labelled pill dropdown — the shared style for every fleet control. */
function FilterField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <label className="flex w-full items-center gap-3 font-sans text-[0.6875rem] font-medium tracking-[0.2em] text-plum-200 uppercase sm:w-auto">
      <span className="w-16 shrink-0 whitespace-nowrap sm:w-auto">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 cursor-pointer rounded-full border border-white/15 bg-plum-900 px-4 py-2 font-sans text-xs tracking-[0.08em] text-ivory-50 uppercase sm:flex-initial"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
