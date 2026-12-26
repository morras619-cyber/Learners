/** What makes a second choice true as well, read from the question itself (fair-draw.ts). */
import type { Messages } from "@/i18n/en";
import type { Visual } from "./visuals";

/** The digit asked about and the number it stands in, read from the question in either language. */
export function digitOfPrompt(prompt: string): { digit: string; number: string } {
  const t = prompt.replace(/(\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, "$1");
  const [digit = "", number = ""] = t.match(/\d+(,\d+)?/g) ?? [];
  return { digit, number };
}

/** Does the digit asked about stand in the number exactly once? */
export function digitStandsOnce(prompt: string): boolean {
  const { digit, number } = digitOfPrompt(prompt);
  return number.split(digit).length === 2;
}

/** Shapes with a wider name that is just as true, by the name of the picture. */
const WIDER: Record<string, readonly string[]> = {
  square: ["irregularQuadrilateral", "parallelogram"],
  rectangle: ["irregularQuadrilateral", "parallelogram"],
  rhombus: ["irregularQuadrilateral", "parallelogram"],
  parallelogram: ["irregularQuadrilateral"],
  kite: ["irregularQuadrilateral"],
  trapezium: ["irregularQuadrilateral"],
};

/** The wider names that are true of this picture as well as the asked one. */
export function widerNames(v: Visual | undefined, m: Messages): string[] {
  const names: Record<string, string> = m.mq.shapeName;
  if (v?.kind === "shape") return (WIDER[v.shape] ?? []).map((s) => names[s]);
  return v?.kind === "circle" && v.part === "diameter" ? [m.mq.circlePart.chord] : [];
}
