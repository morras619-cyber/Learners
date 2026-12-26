/** Small helpers for the third set of draft lessons (counting, shapes, fractions, Grade 7). */
import { howTo3For } from "@/i18n/how-to-3";
import type { HowTo3Messages } from "@/i18n/how-to-3-en";
import { shuffle, type Rng } from "../numbers";
import type { DoStep, Pic } from "./act";
import { arrow, box, count, disc, open, path, poly, type Choose, type Part, type P } from "./draw";
import { none, say, type Setting } from "./kit";
import type { Option } from "./wrong-ideas";

export const words3 = (s: Setting): HowTo3Messages => howTo3For(s.m);

/** A step with a drawing of its own (or without a picture: the child's own question). */
export const show = (text: string, draw?: Pic, more: Partial<DoStep> = {}): DoStep => ({
  ...say(text, none),
  ...(draw ? { draw } : {}),
  ...more,
});
/** A question about the example. Every wrong answer has a sentence that says what to look at. */
export function ask(
  rng: Rng,
  question: string,
  right: string,
  wrong: [string, string][],
): { choose: Choose } {
  const seen = new Set([right]);
  const options: Option[] = [
    { text: right },
    ...wrong.flatMap(([text, tip]) => {
      if (seen.has(text)) return [];
      seen.add(text);
      return [{ text, tip }];
    }),
  ];
  const mixed = shuffle(rng, options);
  return { choose: { question, options: mixed, right: mixed.findIndex((o) => !o.tip) } };
}
/** Two answers that always stand in the same order (yes and no). */
export const askEither = (
  question: string,
  options: [string, string],
  right: 0 | 1,
  tip: string,
): { choose: Choose } => ({
  choose: {
    question,
    right,
    options: options.map((text, i) => (i === right ? { text } : { text, tip })),
  },
});
/** The answer is a place in the drawing. `tips[i]` is null for the right one. */
export const askWhere = (
  question: string,
  labels: string[],
  tips: (string | null)[],
): { choose: Choose } => ({
  choose: {
    question,
    spots: true,
    right: tips.indexOf(null),
    options: labels.map((text, i) => (tips[i] === null ? { text } : { text, tip: tips[i]! })),
  },
});

/** A bundle of ten sticks and a block of a hundred, as in the questions; (x, y) is the top left. */
export const bundle = (x: number, y: number, from = 0): Part[] => [
  ...Array.from({ length: 10 }, (_, i) =>
    open(
      "stick",
      [
        [x + 1.5 + i * 3, y],
        [x + 1.5 + i * 3, y + 44],
      ],
      { from },
    ),
  ),
  open(
    "band",
    [
      [x - 1, y + 22],
      [x + 30, y + 22],
    ],
    { from },
  ),
];
export const stick = (x: number, y: number, from = 0): Part =>
  open(
    "stick",
    [
      [x, y],
      [x, y + 44],
    ],
    { from },
  );
export const hundred = (x: number, y: number, from = 0): Part[] => [
  box("b", x, y, 48, 48, { from }),
  path(
    "fine",
    [1, 2, 3, 4].map((k) => `M${x + k * 9.6},${y} v48`).join(" ") + ` M${x},${y + 24} h48`,
    { from },
  ),
];
export { arrow, box, count, disc, open, path, poly, type P, type Part };
