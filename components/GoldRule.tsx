/** Centered gold hairline with the brand's ✦ ornament. */
export default function GoldRule({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`} role="separator">
      <span className="ty-rule-gold h-px flex-1 opacity-70" />
      <span aria-hidden className="text-xs tracking-[0.3em] text-gold-500">
        ✦
      </span>
      <span className="ty-rule-gold h-px flex-1 opacity-70" />
    </div>
  );
}
