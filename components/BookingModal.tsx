"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDown, X } from "lucide-react";
import { EXPERIENCES, formatPrice, type Yacht } from "@/data/catalog";
import { yachtBookingWaLink } from "@/lib/whatsapp";
import { COUNTRIES, DEFAULT_COUNTRY_ISO, countryByIso } from "@/lib/countries";
import WhatsAppButton from "@/components/WhatsAppButton";

const inputClass =
  "w-full rounded-xl border border-white/15 bg-plum-950/60 px-4 py-3 font-sans text-sm text-ivory-50 placeholder:text-plum-300 outline-none transition-colors duration-200 focus:border-gold-400 focus:ring-1 focus:ring-gold-400/60";

/**
 * Pre-booking modal — collects name, email, and preferred date, then opens
 * WhatsApp with a formatted message that includes the selected yacht.
 * Styled to match the site: plum panel, gold accents, WhatsApp-green CTA.
 */
export default function BookingModal({
  yacht,
  open,
  onClose,
}: {
  yacht: Yacht;
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO);
  const [addons, setAddons] = useState<Set<string>>(new Set());
  const firstFieldRef = useRef<HTMLInputElement>(null);
  // Submit-once latch: the popup-blocked fallback leaves the modal open and
  // interactive while the WhatsApp navigation commits, so without this a
  // second tap would fire a duplicate lead POST.
  const submittedRef = useRef(false);
  const titleId = useId();

  function toggleAddon(slug: string) {
    setAddons((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  useEffect(() => setMounted(true), []);

  // While open: focus the first field, lock body scroll, close on Escape.
  useEffect(() => {
    if (!open) return;
    submittedRef.current = false; // re-arm the submit latch on each open
    firstFieldRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittedRef.current) return;
    submittedRef.current = true;
    const data = new FormData(e.currentTarget);
    const country = countryByIso(countryIso);
    const nationalNumber = String(data.get("phone") ?? "").replace(/\D/g, "");
    const phone = nationalNumber ? `${country.dial}${nationalNumber}` : "";

    const details = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      phone,
      date: String(data.get("date") ?? ""),
      addons: EXPERIENCES.filter((exp) => addons.has(exp.slug)).map(
        (exp) => `${exp.name} (${exp.price})`,
      ),
    };

    // Register the lead in Brevo without blocking the WhatsApp hand-off —
    // `keepalive` lets the request finish even as the new tab opens.
    try {
      void fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...details,
          yachtName: `${yacht.name} ${yacht.lengthFt}ft`,
        }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* lead capture must never break the booking flow */
    }

    // Open WhatsApp in a new tab; if the browser blocks it (in-app/social
    // webviews, iOS pop-up blocking), fall back to navigating this tab so the
    // hand-off never silently dead-ends. Only close the modal on the new-tab
    // path (same-tab navigation unloads the page anyway).
    const url = yachtBookingWaLink(yacht, details);
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.href = url;
      return;
    }
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Backdrop — click to dismiss */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-plum-950/80 backdrop-blur-sm"
      />

      {/* Panel */}
      <div className="relative max-h-[92vh] w-full max-w-[480px] overflow-x-hidden overflow-y-auto rounded-[24px] border border-white/10 bg-plum-900 p-7 shadow-[var(--shadow-dark-md)] sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 cursor-pointer text-plum-200 transition-colors duration-200 hover:text-gold-300"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        <p className="ty-overline text-gold-300">Reserve your charter</p>
        <h2
          id={titleId}
          className="font-display mt-2 text-3xl font-medium tracking-tight text-ivory-50 sm:text-4xl"
        >
          Tell us about you
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-plum-200">
          A couple of quick details and we&apos;ll continue on WhatsApp to
          confirm your date.
        </p>

        {/* Selected yacht context */}
        <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-plum-950/60 px-4 py-3 ring-1 ring-white/10">
          <span className="font-sans text-sm text-ivory-50">
            {yacht.name} <span className="text-plum-200">· {yacht.lengthFt} ft</span>
          </span>
          <span className="font-display text-lg font-semibold text-gold-400">
            {formatPrice(yacht.price4h)}
            <span className="ml-1 font-sans text-[11px] font-normal text-plum-200">
              / 4h
            </span>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <Field label="Your name" htmlFor={`${titleId}-name`}>
            <input
              ref={firstFieldRef}
              id={`${titleId}-name`}
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your name"
              className={inputClass}
            />
          </Field>

          <Field label="Your email" htmlFor={`${titleId}-email`}>
            <input
              id={`${titleId}-email`}
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@email.com"
              className={inputClass}
            />
          </Field>

          <Field label="Phone / WhatsApp" htmlFor={`${titleId}-phone`}>
            {/* Explicit grid: a narrow fixed column for the flag + dial code,
                minmax(0,1fr) so the number always gets the rest of the row —
                robust even where a flex item's intrinsic width fights back. */}
            <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-2">
              <select
                aria-label="Country code"
                title={countryByIso(countryIso).name}
                value={countryIso}
                onChange={(e) => setCountryIso(e.target.value)}
                className={`${inputClass} min-w-0 cursor-pointer overflow-hidden px-2 [color-scheme:dark]`}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.iso} value={c.iso} title={c.name}>
                    {c.flag} {c.dial}
                  </option>
                ))}
              </select>
              <input
                id={`${titleId}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel-national"
                placeholder="300 123 4567"
                className={`${inputClass} min-w-0`}
              />
            </div>
          </Field>

          <Field label="Preferred date" htmlFor={`${titleId}-date`}>
            <input
              id={`${titleId}-date`}
              name="date"
              type="date"
              required
              min={today}
              className={`${inputClass} [color-scheme:dark]`}
            />
          </Field>

          <div>
            <label className="mb-2 block font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-plum-200 uppercase">
              Add-ons{" "}
              <span className="text-plum-400 normal-case tracking-normal">
                (optional)
              </span>
            </label>
            <details className="group rounded-xl border border-white/15 bg-plum-950/60">
              <summary className="ty-no-marker flex cursor-pointer items-center justify-between px-4 py-3 font-sans text-sm text-ivory-50">
                <span>
                  {addons.size > 0
                    ? `${addons.size} selected`
                    : "Select add-ons"}
                </span>
                <ChevronDown
                  aria-hidden
                  className="h-4 w-4 text-plum-300 transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <div className="space-y-1 border-t border-white/10 p-2">
                {EXPERIENCES.map((exp) => (
                  <label
                    key={exp.slug}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 transition-colors duration-150 hover:bg-white/5"
                  >
                    <input
                      type="checkbox"
                      checked={addons.has(exp.slug)}
                      onChange={() => toggleAddon(exp.slug)}
                      className="h-4 w-4 shrink-0 accent-gold-500"
                    />
                    <span className="min-w-0 flex-1 text-sm text-ivory-50">
                      {exp.emoji} {exp.name}
                    </span>
                    <span className="shrink-0 font-display text-sm font-semibold text-gold-400">
                      {exp.price}
                    </span>
                  </label>
                ))}
              </div>
            </details>
          </div>

          <WhatsAppButton type="submit" size="lg" className="mt-1 w-full">
            Continue to WhatsApp
          </WhatsAppButton>
        </form>

        <p className="mt-4 text-center text-[11px] tracking-[0.04em] text-plum-300">
          We&apos;ll only use this to confirm your booking.
        </p>
      </div>
    </div>,
    document.body,
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block font-sans text-[0.6875rem] font-medium tracking-[0.18em] text-plum-200 uppercase"
      >
        {label}
      </label>
      {children}
    </div>
  );
}
