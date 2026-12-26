/**
 * DRAFT: how to work out the child's own question, for the few questions where every example would
 * say the answer. Only the way, never the result: src/practice/why/example.ts checks that.
 */
import { messagesFor } from "@/i18n";
import { beginAf } from "@/i18n/begin-af";
import { beginEn, type BeginMessages } from "@/i18n/begin-en";
import { f, numbersIn } from "../how-to/kit";
import type { Visual } from "../visuals";
import { inside, NUM } from "./kinds";
import { waysFor } from "./ways";

type Q = {
  prompt: string;
  visual?: Visual;
  m: ReturnType<typeof messagesFor>;
  b: BeginMessages;
  /** Does it stay clear of the child's own answer? */
  safe: (say: string) => boolean;
};
export const beginFor = (m: Q["m"]): BeginMessages =>
  m.places[0] === "eenhede" ? beginAf : beginEn;

const step = (b: Q["b"], from: number, by: number, on: boolean): string[] =>
  by === 1 ? (on ? b.oneMore : b.oneLess)(f(from)) : (on ? b.more : b.less)(f(from));

const TIMES = {
  "week-day": ["weeks", "days", "week"],
  "year-month": ["years", "months", "year"],
  "day-h": ["days", "hours", "day"],
  "h-min": ["hours", "minutes", "marks"],
  "min-s": ["minutes", "seconds", "marks"],
} as const;

const BEGIN: Record<string, (q: Q) => string[] | null> = {
  "number-neighbours": ({ prompt, m: { mq }, b }) => {
    const [x, y] = numbersIn(prompt);
    if (prompt === mq.after(f(x))) return b.oneMore(f(x));
    if (prompt === mq.before(f(x))) return b.oneLess(f(x));
    if (y === undefined) return null;
    if (prompt === mq.more(f(x), f(y))) return step(b, y, x, true);
    if (prompt === mq.less(f(x), f(y))) return step(b, y, x, false);
    return null;
  },
  "add-subtract-within": ({ prompt, b }) => {
    const [, x, op, y] = new RegExp(`^(${NUM}) ([+−]) (${NUM}) = □$`).exec(prompt) ?? [];
    if (!op) return null;
    const [first, second] = [numbersIn(x)[0], numbersIn(y)[0]];
    if (op === "−") return step(b, first, second, false);
    return step(b, Math.max(first, second), Math.min(first, second), true);
  },
  "count-on": ({ prompt, b }) => {
    const row = numbersIn(prompt.split("\n")[1] ?? "");
    return row.length > 1 ? b.countOn(row.map(f).join(", "), f(row.at(-1)!)) : null;
  },
  "count-objects": ({ visual, b }) => (visual?.kind === "bundles" ? b.countSticks : b.countAll),
  "word-problem": ({ prompt, b, m, safe }) =>
    /shared equally|gelykop/.test(prompt) && !/groups|groepe/.test(prompt)
      ? b.share.every(safe)
        ? b.share
        : waysFor(m).share
      : null,
  "fraction-of": ({ prompt, b }) => {
    const n = numbersIn(prompt).at(-1);
    if (n === undefined) return null;
    const unit = /\b(one|een) \p{L}+ (of|van) |\b1\/\d+ /u.test(prompt);
    return (unit ? b.unitFraction : /\d\/\d/.test(prompt) ? b.fractionOf : b.wordFraction)(f(n));
  },
  "equivalent-fraction": ({ prompt, b, m: { mq }, safe }) => {
    const line = prompt.split("\n").at(-1)!;
    // "3/4 = □/8", or in words: "One half = □ quarters".
    const [, n, d] = /^(\d+)\/(\d+) = /.exec(line) ?? [];
    const words = Array.from({ length: 12 }, (_, i) => i + 1).flatMap((x) =>
      Array.from({ length: x }, (_, i) => [i + 1, x + 1]),
    );
    const known = n
      ? [Number(n), Number(d)]
      : words.find(([x, y]) => line.toLowerCase().startsWith(`${mq.fractionName(x, y)} = `));
    const cut = known && b.drawFraction(f(known[0]), f(known[1]));
    const first = cut && safe(cut) ? cut : b.drawAny;
    return (/\d+\/□/.test(prompt) ? b.allSmallParts : b.smallerParts)(first);
  },
  "percent-of": ({ prompt, b }) => {
    const p = /\d+%/.exec(prompt)?.[0];
    if (!p || !/%[^.]*\?$/.test(prompt)) return null;
    return 100 % parseInt(p) === 0 ? b.percent(p) : b.percentStep(p);
  },
  "pie-chart": ({ prompt, m: { mq }, b }) => {
    const total = numbersIn(prompt)[0];
    const name = inside(prompt, (x) => mq.pieQuestion(f(total), x));
    return name ? b.pie(name) : null;
  },
  "puzzle.code-breaker": ({ b }) => b.codeBreaker,
  "round-off": ({ prompt, b }) => {
    const nums = numbersIn(prompt);
    return nums[0] % nums.at(-1)! === 0 ? b.roundDone : b.round;
  },
  tally: ({ prompt, m: { mq }, b }) => {
    const [one, two] = mq.graphDifference("§", "§").split("§");
    const more = prompt.includes(one) && prompt.includes(two);
    return more ? [...b.tally, b.tallyMore] : b.tally;
  },
  "time-units": ({ prompt, m: { mq }, b }) => {
    const n = numbersIn(prompt)[0];
    for (const [big, small, way] of Object.values(TIMES))
      if (prompt === mq.howManyIn(mq.timeUnit(small), f(n), mq.timeUnit(big)))
        return [...b[way], ...(n > 1 ? [b.everyOne] : [])];
    return null;
  },
  "convert-units": ({ prompt, b }) => {
    const line = prompt.split("\n").at(-1)!;
    const [, n, from, to] = /^(.+?)[ \u00a0](\p{L}+) = □ (\p{L}+)$/u.exec(line) ?? [];
    if (!to) return null;
    const UP = ["mm", "cm", "m", "km", "g", "kg", "mℓ", "ℓ", "kℓ"];
    const toSmall = UP.indexOf(from) > UP.indexOf(to);
    const [big, small] = toSmall ? [from, to] : [to, from];
    const way = big.startsWith("k") ? b.kilo : small === "mℓ" ? b.milli : b.ruler;
    const rest = toSmall ? (n === "1" ? [] : [b.toSmall]) : [b.toBig];
    return [...way(small, big), ...rest];
  },
  "count-sides": ({ prompt, m: { mq }, b }) => [
    prompt === mq.howManyCorners ? b.goRoundCorners : b.goRoundSides,
  ],
  "name-shape": ({ b }) => b.square,
  volume: ({ b }) => b.volume,
  "factor-of": ({ b, m }) => [b.factor[0], ...waysFor(m).smallestToo],
  ordinal: ({ m }) => waysFor(m).ordinal,
  // A digit 1: every other line says 1, 10 or 100, and that is the answer.
  "place-value": ({ m }) => waysFor(m).digitOne,
  "time-24h": ({ m, prompt }) =>
    /\b12:\d\d [av]\.?m/.test(prompt)
      ? waysFor(m).midnight
      : /\b12:\d\d [pn]\.?m/.test(prompt)
        ? waysFor(m).noon
        : null,
  "simple-interest": ({ m }) => waysFor(m).onePercent,
  "area-formula": ({ prompt, b }) => (/triangle|driehoek/i.test(prompt) ? b.triangleArea : null),
  "solid-properties": ({ prompt, visual, m: { mq }, b }) => {
    if (visual?.kind !== "solid") return null;
    const name = mq.solidName[visual.solid];
    const what = (["faces", "edges", "vertices"] as const).find(
      (x) => prompt === mq.howManyParts(x, name),
    );
    const pyramid = visual.solid === "squarePyramid" || visual.solid === "tetrahedron";
    return what ? b[pyramid ? "pyramid" : "prism"][what] : null;
  },
};

/** The second half, where the explanation of the question stops at its answer after one step. */
export function goOn(
  key: string,
  { prompt, visual, m }: Pick<Q, "prompt" | "visual" | "m">,
): string | undefined {
  const b = beginFor(m);
  if (key === "repeated-addition") return b.groupsAgain;
  if (key === "geometric-pattern")
    // Dots lie in rows: count row by row. Sticks are put down stage by stage.
    return visual?.kind === "stickPattern" && visual.pattern === "dotSquares"
      ? b.groupsAgain
      : b.nextStage;
  if (key === "shape-property-problem") return b.rightAngle;
  if (key !== "data-summary") return undefined;
  const asks = (s: "mode" | "median" | "mean") =>
    prompt.split("\n")[0] === m.mq.statQuestion(s, "").split("\n")[0] ? b[s] : undefined;
  return asks("mode") ?? asks("median") ?? asks("mean");
}

export const beginSteps = (key: string, q: Omit<Q, "b">): string[] | null =>
  Object.hasOwn(BEGIN, key) ? BEGIN[key]({ ...q, b: beginFor(q.m) }) : null;
