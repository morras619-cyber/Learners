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

/**
 * Other names that are just as true of a picture. A square is a rectangle and a rhombus as well;
 * a rhombus is also a kite (two pairs of equal sides next to each other); a triangle with three
 * equal sides has two equal sides (CAPS Senior Phase Mathematics, p. 46: "at least two").
 */
const WIDER: Record<string, readonly string[]> = {
  square: ["irregularQuadrilateral", "parallelogram", "rectangle", "rhombus", "kite"],
  rectangle: ["irregularQuadrilateral", "parallelogram"],
  rhombus: ["irregularQuadrilateral", "parallelogram", "kite"],
  parallelogram: ["irregularQuadrilateral"],
  kite: ["irregularQuadrilateral"],
  trapezium: ["irregularQuadrilateral"],
  equilateralTriangle: ["triangle", "isoscelesTriangle"],
  isoscelesTriangle: ["triangle"],
  scaleneTriangle: ["triangle"],
  rightTriangle: ["triangle"],
};

export type Named = { answer?: string; choices?: readonly string[]; visual?: Visual | null };

/** The names, other than the asked one, that are true of this question as well. */
export function widerNames({ visual: v, answer }: Named, { mq }: Messages): string[] {
  const names: Record<string, string> = mq.shapeName;
  if (v?.kind === "shape") return (WIDER[v.shape] ?? []).map((s) => names[s]);
  if (v?.kind === "circle") return v.part === "diameter" ? [mq.circlePart.chord] : [];
  if (v?.kind === "solid") return v.solid === "cube" ? [mq.solidName.rectangularPrism] : [];
  // "A triangle has sides of 9 cm, 9 cm, 9 cm." has no picture.
  return answer === names.equilateralTriangle ? [names.isoscelesTriangle] : [];
}

/** The kinds of question that ask for a name. */
export const NAME_KINDS = ["name-shape", "name-solid", "circle-part", "triangle-type"] as const;

const BASIC = ["square", "rectangle", "triangle", "circle"];
/**
 * False names to offer instead: first the others of the child's own question or lesson, then names
 * every child in that grade knows. A shape with five or six sides only where the question already
 * goes further than the four shapes of Grades 1 to 3.
 */
function falseNames(
  key: string,
  known: readonly string[],
  { mq }: Messages,
  asMany: boolean,
): string[] {
  const shape: Record<string, string> = mq.shapeName;
  const basic = BASIC.map((s) => shape[s]);
  switch (key) {
    case "name-shape":
      return [
        ...known,
        ...basic,
        ...(asMany || known.some((x) => !basic.includes(x)) ? [shape.pentagon, shape.hexagon] : []),
      ];
    case "name-solid":
      return [
        ...known,
        mq.solidName.cylinder,
        mq.solidName.sphere,
        ...(asMany ? [mq.solidName.cone] : []),
      ];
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
  /** A stored question: the answer is sent as a place in the list, so the list keeps its length. */
  asMany = false,
): string[] | null {
  const { choices, answer } = q;
  if (!choices || answer === undefined) return null;
  const also = widerNames(q, m).filter((x) => x !== answer);
  if (!choices.some((c) => also.includes(c))) return null;
  const spare = [...new Set(falseNames(key, [...known, ...choices], m, asMany))].filter(
    (x) => x !== answer && !also.includes(x) && !choices.includes(x),
  );
  return choices.flatMap((c) => (also.includes(c) ? spare.splice(0, 1) : [c]));
}

/**
 * "Right-angled" stands beside every "equilateral" answer (it takes the place of "isosceles"), so
 * on its own it would point at that answer. Therefore about half of the questions with two equal
 * sides offer it too, in the place of one false name. There it is always false: with sides a, a
 * and c a right angle needs c² = 2a², which whole numbers never give. Not for three different
 * sides: 3, 4 and 5 make a right angle. Which half comes from the question itself, so the random
 * numbers of the round stay as they were. Null: nothing changes.
 */
export function rightAngledToo(q: Named & { prompt: string }, { mq }: Messages): string[] | null {
  const { equilateralTriangle, isoscelesTriangle, scaleneTriangle, rightTriangle } = mq.shapeName;
  const { choices, answer, prompt } = q;
  if (!choices || answer !== isoscelesTriangle || choices.includes(rightTriangle)) return null;
  const sides = (prompt.match(/\d+/g) ?? []).map(Number);
  if (sides.length !== 3 || new Set(sides).size !== 2) return null;
  const turn = (sides[0] + 2 * sides[1] + 3 * sides[2] + choices.indexOf(answer)) % 4;
  const out = [equilateralTriangle, scaleneTriangle][turn];
  return out && choices.includes(out) ? choices.map((c) => (c === out ? rightTriangle : c)) : null;
}
