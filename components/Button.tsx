import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

/* Design-system button voice: uppercase Jost, wide tracking, 4px radius.
   primary  — champagne gold fill, plum text (the brand CTA)
   secondary— outlined gold, for dark plum surfaces
   outline  — outlined ink, for light ivory surfaces
   ghost    — text-only gold */
const variants: Record<Variant, string> = {
  primary:
    "bg-gold-500 text-plum-900 border border-gold-500 hover:bg-gold-400 hover:border-gold-400 hover:shadow-[0_6px_22px_rgba(217,164,65,0.28)]",
  secondary:
    "bg-transparent text-gold-300 border border-gold-300/40 hover:border-gold-400 hover:text-gold-400 hover:bg-gold-500/10",
  outline:
    "bg-white/[0.04] text-ivory-50 border border-white/15 backdrop-blur-sm hover:border-white/35 hover:bg-white/10",
  ghost: "bg-transparent text-gold-300 border border-transparent hover:text-gold-200",
};

const sizes: Record<Size, string> = {
  sm: "px-5 py-2 text-[0.6875rem]",
  md: "px-7 py-3 text-[0.8125rem]",
  lg: "px-10 py-4 text-sm tracking-[0.2em]",
};

export default function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  external?: boolean;
}) {
  const cls = `inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-sans font-medium uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-200 active:translate-y-px ${variants[variant]} ${sizes[size]} ${className}`;
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
