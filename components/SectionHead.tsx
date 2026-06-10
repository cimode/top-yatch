/**
 * Section header — letterspaced gold overline → large serif title →
 * muted sub. Left-aligned editorial by default; center for feature bands.
 */
export default function SectionHead({
  over,
  title,
  sub,
  align = "left",
}: {
  over: string;
  title: React.ReactNode;
  sub?: string;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <div className={`mb-14 max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      <p className="ty-overline mb-4 text-gold-300">{over}</p>
      <h2 className="font-display text-4xl font-medium tracking-tight text-balance text-ivory-50 sm:text-5xl">
        {title}
      </h2>
      {sub && <p className="mt-4 leading-relaxed text-plum-200">{sub}</p>}
    </div>
  );
}
