/**
 * Draft lesson: which part of the sum comes first (Grades 6 and 7)? First way: a story with bags of
 * sweets shows why × comes before + and why brackets are needed. Second way: the sum gets shorter
 * line by line. AI-written, AI-checked only.
 *
 * CAPS: "Multiple operations on whole numbers with or without brackets" (Intermediate Phase
 * Mathematics, Numbers 1.1; Senior Phase, Numbers 1.1).
 */
import { randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, disc, drawn, open, ringBox, text, type Part } from "./draw";
import {
  biggest,
  f,
  line,
  numbersIn,
  say,
  search,
  upTo,
  type HowTo,
  type Setting,
  ownOr,
} from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words7 } from "./kit-7";

type Form = "a+b×c" | "(a+b)×c" | "a×b−c" | "c×(a+b)";
const formOf = (t: string): Form | null =>
  /^\d+ \+ \d+ × \d+ =/.test(t)
    ? "a+b×c"
    : /^\(\d+ \+ \d+\) × \d+ =/.test(t)
      ? "(a+b)×c"
      : /^\d+ × \d+ − \d+ =/.test(t)
        ? "a×b−c"
        : /^\d+ × \(\d+ \+ \d+\) =/.test(t)
          ? "c×(a+b)"
          : null;

export function howToOperations(s: Setting): HowTo | null {
  const ownText = s.own.prompt.replace(/\u00a0/g, " ");
  const form = formOf(ownText.replace(/(\d) (?=\d{3})/g, "$1"));
  if (!form) return null;
  const nums = numbersIn(ownText);
  /** The long number of the child's sum; the others are at most 12. */
  const [ownA] = form === "c×(a+b)" ? [nums[1]] : [nums[0]];
  const max = biggest(s.params, 100);
  const ownThree = () => {
    const [a, b, c] = form === "c×(a+b)" ? [nums[1], nums[2], nums[0]] : nums;
    return { a, b, c };
  };
  const made = ownOr(s, ownThree, () => {
    const a =
      ownA < 10 ? randomInt(s.rng, 3, 9) : randomInt(s.rng, 11, Math.min(Math.max(20, ownA), max));
    const [b, c] = [randomInt(s.rng, 3, 9), randomInt(s.rng, 3, 9)];
    if (new Set([a, b, c]).size < 3) return null;
    // Bags that can be drawn; in a × b − c the first number is how many bags.
    return { a, b, c };
  });
  if (!made) return null;
  const { a, b, c } = made;
  const brackets = form === "(a+b)×c" || form === "c×(a+b)";
  const inner = `${f(a)} + ${f(b)}`;
  const [sum, first, firstValue, short, answer, wrong] =
    form === "a+b×c"
      ? [
          `${inner} × ${f(c)}`,
          `${f(b)} × ${f(c)}`,
          b * c,
          `${f(a)} + ${f(b * c)}`,
          a + b * c,
          inner,
        ]
      : form === "a×b−c"
        ? [
            `${f(a)} × ${f(b)} − ${f(c)}`,
            `${f(a)} × ${f(b)}`,
            a * b,
            `${f(a * b)} − ${f(c)}`,
            a * b - c,
            `${f(b)} − ${f(c)}`,
          ]
        : form === "(a+b)×c"
          ? [
              `(${inner}) × ${f(c)}`,
              inner,
              a + b,
              `${f(a + b)} × ${f(c)}`,
              (a + b) * c,
              `${f(b)} × ${f(c)}`,
            ]
          : [
              `${f(c)} × (${inner})`,
              inner,
              a + b,
              `${f(c)} × ${f(a + b)}`,
              (a + b) * c,
              `${f(c)} × ${f(a)}`,
            ];
  if (!s.exact && (firstValue < 2 || answer < 2 || (form === "a×b−c" && b <= c))) return null;
  const w = words7(s).ops;
  const firstSum = `${first} = ${f(firstValue)}`;
  const shortSum = `${short} = ${f(answer)}`;

  // The bags. More than 9 bags do not fit: then three of them and "...".
  const [bags, inside] =
    form === "a+b×c" ? [b, f(c)] : form === "a×b−c" ? [a, f(b)] : [c, `${f(a)} + ${f(b)}`];
  const shown = bags > 9 ? 4 : bags;
  const looseLeft = form === "a+b×c";
  const from = looseLeft ? 100 : 20;
  const across = Math.min(shown, brackets ? 3 : looseLeft ? 3 : 5);
  const gapX = (W - from - 10) / across;
  const rows = Math.ceil(shown / across);
  const tall = brackets ? 48 : 56;
  const at = (i: number): [number, number] => [
    from + gapX * ((i % across) + 0.5),
    34 + Math.floor(i / across) * tall,
  ];
  const dots = bags > shown;
  const h = 34 + (rows - 1) * tall + 34 + (dots || brackets ? 0 : 0);
  const bag = (i: number): Part[] => {
    const [x, y] = at(i);
    if (dots && i === shown - 1) return [text([x, y], `… ${f(bags)}`, 24)];
    return brackets
      ? [
          ringBox(x - 48, y - 19, 96, 38),
          text([x, y], inside, 20, { to: 0 }),
          text([x, y], f(firstValue), 24, { from: 1, ink: "good" }),
        ]
      : [disc("b", [x, y], 22), text([x, y], inside, 22)];
  };
  const pic = stepOn(
    drawn(h, w.altBags(f(bags), inside), [
      ...(looseLeft
        ? [
            text([46, h / 2 - 8], f(a), 32),
            text([84, h / 2 - 8], "+", 26, { ink: "soft" as const }),
          ]
        : []),
      ...upTo(0, shown - 1).flatMap(bag),
      ...(brackets ? [] : [ringBox(from - 6, 6, W - from + 2, h - 10, { from: 1 })]),
    ]),
  );
  const story =
    form === "a+b×c"
      ? w.storyAdd(f(a), f(b), f(c))
      : form === "a×b−c"
        ? w.storyTake(f(a), f(b), f(c))
        : w.storyBoth(f(c), f(a), f(b));
  const tip = form === "a+b×c" ? w.looseNotBag : form === "a×b−c" ? w.eatLater : w.everyBag;
  const steps: DoStep[] = [
    pic(story, 0),
    pic(brackets ? w.oneBag(firstSum) : w.inBags(firstSum), 1, {
      before: pic("", 0).draw,
      ...ask(s.rng, w.askFirst, first, [[wrong, tip]]),
    }),
    say(brackets ? w.allBags(shortSum) : w.then(shortSum), line(shortSum)),
    show(w.yours),
  ];

  // The sum, with the part that comes first underlined; then the shorter sum; then the answer.
  const size = 30;
  const long = (t: string) =>
    [...t].reduce((n, ch) => n + (/[ ()\u00a0]/.test(ch) ? 0.32 : 0.6), 0) * size;
  const start = W / 2 - long(sum) / 2;
  const a0 = start + long(sum.slice(0, sum.indexOf(first)));
  const a1 = a0 + long(first);
  const shorter = stepOn(
    drawn(
      158,
      w.altSum(sum),
      [
        text([W / 2, 28], sum, size),
        open(
          "lit",
          [
            [a0, 50],
            [a1, 50],
          ],
          { from: 1 },
        ),
        text([W / 2, 84], short, size, { from: 1 }),
        text([W / 2, 134], f(answer), size + 4, { from: 2, ink: "good" }),
      ],
      {
        taps: [
          [(a0 + a1) / 2, 28],
          [W / 2, 84],
        ],
      },
    ),
  );
  return {
    prompt: `${sum} = □`,
    answer: f(answer),
    steps,
    another: [
      shorter(w.rule, 0),
      shorter(w.part(firstSum), 1, {
        before: shorter("", 0).draw,
        ...ask(s.rng, w.askSign, first, [[wrong, brackets ? w.brackets : w.timesFirst]]),
      }),
      shorter(w.rest(shortSum), 2, { tap: w.tapRest }),
      show(w.yoursShort),
    ],
  };
}
