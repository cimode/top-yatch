/**
 * Quiet gold hairline that separates adjacent homepage sections — echoes
 * `.ty-rule-gold` (see ContactFooter) but narrower and lower-contrast, so
 * it reads as a seam rather than a hard rule between blocks of content.
 */
export default function SectionDivider() {
  return <hr aria-hidden className="ty-section-divider" />;
}
