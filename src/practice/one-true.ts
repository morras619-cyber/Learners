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

export type Named = { answer?: string; choices?: readonly string[]; visual?: Visual | null };

/** The names, other than the asked one, that are true of this question as well. */
export function widerNames({ visual: v }: Named, { mq }: Messages): string[] {
  const names: Record<string, string> = mq.shapeName;
  if (v?.kind === "shape") return (WIDER[v.shape] ?? []).map((s) => names[s]);
  return v?.kind === "circle" && v.part === "diameter" ? [mq.circlePart.chord] : [];
}

/** The kinds of question that ask for a name. */
export const NAME_KINDS = ["name-shape", "name-solid", "circle-part", "triangle-type"] as const;

const BASIC = ["square", "rectangle", "triangle", "circle"];
/**
 * False names to offer instead: first the others of the child's own question or lesson, then names
 * every child in that grade knows. A shape with five or six sides only where the question already
 * goes further than the four shapes of Grades 1 to 3.
 */
function falseNames(key: string, known: readonly string[], { mq }: Messages): string[] {
  const shape: Record<string, string> = mq.shapeName;
  const basic = BASIC.map((s) => shape[s]);
  switch (key) {
    case "name-shape":
      return [
        ...known,
        ...basic,
        ...(known.some((x) => !basic.includes(x)) ? [shape.pentagon, shape.hexagon] : []),
      ];
    case "name-solid":
      return [...known, mq.solidName.cylinder, mq.solidName.sphere];
    case "circle-part":
      return [...known, ...Object.values(mq.circlePart as Record<string, string>)];
    default:
      return [...known, shape.rightTriangle];
  }
}

/**
 * The choices with every other true name replaced by a false one, in the same place; null when
 * nothing has to change. Only when no false name is left that the child knows is one left out, and
 * never the last but one: a question with one button asks nothing.
 */
export function oneTrueName(
  key: string,
  q: Named,
  known: readonly string[],
  m: Messages,
): string[] | null {
  const { choices, answer } = q;
  if (!choices || answer === undefined) return null;
  const also = widerNames(q, m).filter((x) => x !== answer);
  if (!choices.some((c) => also.includes(c))) return null;
  const spare = [...new Set(falseNames(key, [...known, ...choices], m))].filter(
    (x) => x !== answer && !also.includes(x) && !choices.includes(x),
  );
  return choices.flatMap((c) => (also.includes(c) ? spare.splice(0, 1) : [c]));
}
