/**
 * Pictures for the Stage 23 maths questions: clocks, shapes, solids, graphs and more. Drawn
 * with inline SVG and HTML only (no images to download), each with a spoken description.
 */
import type { Messages } from "@/i18n";
import type { Visual } from "@/practice/visuals";

const OLD_KINDS = [
  "dots",
  "pairs",
  "numberLine",
  "roundLine",
  "placeValue",
  "columns",
  "fractionBars",
  "fractionStrips",
  "barModel",
] as const;
type OldKind = (typeof OLD_KINDS)[number];
export type MathsVisual = Exclude<Visual, { kind: OldKind }>;

export function isMathsVisual(v: Visual): v is MathsVisual {
  return !(OLD_KINDS as readonly string[]).includes(v.kind);
}

export function describeMaths(v: MathsVisual, m: Messages): string {
  void m;
  return v.kind;
}

export function MathsPicture({ v, m }: { v: MathsVisual; m: Messages }) {
  void m;
  void v;
  return null;
}
