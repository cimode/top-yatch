import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, MapPin, Users } from "lucide-react";
import { formatPrice, getYacht, VISIBLE_YACHTS } from "@/data/catalog";
import { yachtWaLink } from "@/lib/whatsapp";
import Navbar from "@/components/Navbar";
import ContactFooter from "@/components/ContactFooter";
import PhotoCarousel from "@/components/PhotoCarousel";
import WhatsAppButton, { WhatsAppIcon } from "@/components/WhatsAppButton";
import GoldRule from "@/components/GoldRule";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return VISIBLE_YACHTS.map((y) => ({ slug: y.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const yacht = getYacht(slug);
  if (!yacht) return {};
  return {
    title: `${yacht.name} ${yacht.lengthFt} ft — Top Yacht Rentals LLC`,
    description: `${yacht.tagline} ${formatPrice(yacht.price4h)} for 4 hours in Miami — captain and crew included. Book on WhatsApp.`,
  };
}

export default async function YachtDetailPage({ params }: Props) {
  const { slug } = await params;
  const yacht = getYacht(slug);
  if (!yacht) notFound();

  const facts = [
    { icon: Users, k: "Guests", v: `Up to ${yacht.maxGuests}` },
    { icon: Clock, k: "Minimum", v: `${yacht.minHours} hours` },
    { icon: MapPin, k: "Location", v: "Miami, FL" },
  ];

  return (
    <>
      <Navbar solid />
      <main className="bg-plum-950 pt-[76px]">
        <div className="mx-auto max-w-[1240px] px-5 pt-9 pb-28 sm:px-8">
          {/* Back to fleet */}
          <Link
            href="/#yachts"
            className="inline-flex items-center gap-2 py-2 font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-plum-200 uppercase transition-colors duration-200 hover:text-gold-300"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            Back to Fleet
          </Link>

          {/* Heading */}
          <div className="mt-5 mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="ty-overline mb-3 text-gold-300">Private Charter · Miami</p>
              <h1 className="font-display text-5xl leading-none font-medium tracking-[-0.02em] text-ivory-50 sm:text-7xl">
                {yacht.name}
                <sup className="ml-3 font-sans text-base font-medium tracking-[0.1em] text-gold-400 sm:text-lg">
                  {yacht.lengthFt} FT
                </sup>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-baseline gap-2 rounded-full bg-gold-500 px-5 py-2.5 font-sans text-xs font-medium tracking-[0.14em] text-plum-900 uppercase">
                4 hrs rent ·{" "}
                <span className="font-display text-xl font-semibold tracking-normal">
                  {formatPrice(yacht.price4h)}
                </span>
              </span>
              {/* Quick WhatsApp — icon-only, beside the price */}
              <a
                href={yachtWaLink(yacht)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Book ${yacht.name} on WhatsApp`}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-whatsapp/60 text-whatsapp transition-colors duration-200 hover:bg-whatsapp hover:text-plum-950"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Gallery — the hero of the page; given generous height since this is what sells */}
          <PhotoCarousel
            images={yacht.images}
            name={`${yacht.name} ${yacht.lengthFt} ft`}
            aspect="aspect-[4/5] sm:aspect-[3/2] lg:aspect-[16/10]"
            rounded="rounded-[24px]"
            sizes="(min-width: 1240px) 1176px, 100vw"
            eager
          />

          <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.6fr_1fr]">
            {/* Main column */}
            <div>
              <p className="text-lg leading-relaxed text-plum-100">{yacht.description}</p>
              {yacht.note && (
                <p className="font-display mt-4 text-lg text-gold-300 italic">{yacht.note}</p>
              )}

              {/* Facts */}
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {facts.map(({ icon: Icon, k, v }) => (
                  <div
                    key={k}
                    className="rounded-[18px] bg-plum-900/70 p-5 ring-1 ring-white/10"
                  >
                    <Icon className="h-6 w-6 text-gold-400" strokeWidth={1.25} aria-hidden />
                    <p className="font-display mt-3 text-xl font-medium text-ivory-50">{v}</p>
                    <p className="ty-overline mt-1 text-[10px] text-plum-200">{k}</p>
                  </div>
                ))}
              </div>

              {/* Included */}
              <div className="mt-12">
                <div className="mb-2 flex items-center gap-4">
                  <h2 className="ty-overline text-gold-300">What&apos;s included</h2>
                  <span className="ty-rule-gold h-px flex-1 opacity-50" />
                </div>
                <ul>
                  {yacht.included.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-3 border-b border-gold-300/15 py-3.5 text-[15px] text-plum-100 last:border-b-0"
                    >
                      <span aria-hidden className="text-[10px] text-gold-500">
                        ✦
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Booking card */}
            <aside className="lg:sticky lg:top-[100px]">
              <div className="rounded-[24px] bg-plum-900/80 p-8 ring-1 ring-white/10 shadow-[var(--shadow-dark-md)]">
                <p className="ty-overline text-plum-200">4-hour charter</p>
                <p className="font-display mt-1 text-5xl font-medium text-ivory-50">
                  {formatPrice(yacht.price4h)}
                  <span className="ml-2 font-sans text-sm font-normal tracking-[0.08em] text-plum-200">
                    / 4 hours
                  </span>
                </p>
                <GoldRule className="my-6" />
                <p className="text-sm leading-relaxed text-plum-200">
                  Captain, mate, fuel, and everything aboard — included. Tell
                  us your date and we&apos;ll confirm availability within the
                  day.
                </p>
                <WhatsAppButton
                  href={yachtWaLink(yacht)}
                  size="lg"
                  className="mt-7 w-full"
                >
                  Book this Yacht
                </WhatsAppButton>
                <p className="mt-4 text-center text-xs tracking-[0.06em] text-plum-200">
                  Replies in minutes · {yacht.minHours}-hour minimum · Miami
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <ContactFooter />
    </>
  );
}
