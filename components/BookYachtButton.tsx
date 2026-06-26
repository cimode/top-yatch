"use client";

import { useState, type ReactNode } from "react";
import type { Yacht } from "@/data/catalog";
import WhatsAppButton, { WhatsAppIcon } from "@/components/WhatsAppButton";
import BookingModal from "@/components/BookingModal";

/**
 * Booking trigger for a yacht — opens the details modal before continuing
 * to WhatsApp. `cta` renders the full green button; `icon` renders the
 * compact circular WhatsApp button used beside the price.
 */
export default function BookYachtButton({
  yacht,
  variant = "cta",
  size = "lg",
  className = "",
  children,
}: {
  yacht: Yacht;
  variant?: "cta" | "icon";
  size?: "sm" | "md" | "lg";
  className?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Book ${yacht.name} on WhatsApp`}
          className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-whatsapp/60 text-whatsapp transition-colors duration-200 hover:bg-whatsapp hover:text-plum-950"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </button>
      ) : (
        <WhatsAppButton onClick={() => setOpen(true)} size={size} className={className}>
          {children}
        </WhatsAppButton>
      )}

      <BookingModal yacht={yacht} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
