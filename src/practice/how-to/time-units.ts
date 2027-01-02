/**
 * Draft lessons for "How many days are in 3 weeks?" (Grades 3 to 6). First way: put the weeks next
 * to each other, and multiply instead of adding. Second way: split the 7 (5 school days and 2
 * weekend days), the 12 or the 24, or say 60 as 6 tens. The example keeps the child's own two
 * units, because the fact that joins them is what the question needs. AI-written, AI-checked only.
 *
 * CAPS Foundation Phase Mathematics, Measurement 4.1 (days, weeks, months, years); Intermediate
 * Phase, Measurement 4.4 ("calculation of time intervals where time is given in ..."). The ATP row
 * of the question gives its own page.
 */
import { formatNumber as f, randomInt } from "../numbers";
import { box, drawn, text, type P, type Part } from "./draw";
import { numbersIn, upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words13 } from "./kit-13";

/** How a number is split in the second way; 60 is said as 6 tens. */
const SPLIT: Record<number, [number, number]> = { 7: [5, 2], 12: [10, 2], 24: [20, 4] };
const PAIRS = [
  ["minutes", "seconds", 60],
  ["hours", "minutes", 60],
  ["days", "hours", 24],
  ["weeks", "days", 7],
  ["years", "months", 12],
] as const;

export function howToTimeUnits(s: Setting): HowTo | null {
  const { mq } = s.m;
  const [own] = numbersIn(s.own.prompt);
  const pair = PAIRS.find(
    ([big, small]) => s.own.prompt === mq.howManyIn(mq.timeUnit(small), f(own), mq.timeUnit(big)),
  );
  const k = s.exact ? own : randomInt(s.rng, 2, 5);
  // "How many days are in 1 week?" is a fact to know: there is nothing to work out.
  if (!pair || (s.exact ? k < 2 || k > 12 : k === own)) return null;
  const [bigKey, smallKey, per] = pair;
  const w = words13(s).time;
  const [big, small, one] = [mq.timeUnit(bigKey), mq.timeUnit(smallKey), w.single[bigKey]];
  const [K, N, total] = [f(k), f(per), f(k * per)];
  const each = Array.from({ length: k }, () => N).join(" + ");

  const wide = 328 / k;
  const x = (i: number) => 6 + (i + 0.5) * wide;
  const row = stepOn(
    drawn(
      112,
      w.alt(K, big),
      upTo(1, k).flatMap((i): Part[] => {
        const when = i === 1 ? {} : { from: i - 1 };
        return [
          text([x(i - 1), 12], one, 16, { ...when, ink: "soft" }),
          box("a", x(i - 1) - wide / 2 + 3, 26, wide - 6, 44, when),
          text([x(i - 1), 48], N, 26, when),
          // The child's own answer is never in the row: that box has no total under it.
          ...(!s.exact && i === own
            ? []
            : [text([x(i - 1), 94], f(i * per), 22, { ...when, ink: i === k ? "lit" : "word" })]),
        ];
      }),
      { taps: upTo(2, k + 1).map((i): P => [x(Math.min(i, k) - 1), 48]) },
    ),
  );
  const steps = [
    row(w.one(one, `${N} ${small}`), 0),
    row(w.row(K, big, each), k - 1, { tap: w.tapMore(one) }),
    row(w.times(`${K} × ${N} = ${total}`, `${total} ${small}`), k - 1, {
      ...ask(s.rng, w.askSum, `${K} × ${N}`, [
        [`${K} + ${N}`, w.everyOne(one, `${N} ${small}`)],
        [`${N} ÷ ${K}`, w.fewer(one)],
      ]),
    }),
    show(w.yours(small, one)),
  ];

  // More than 8 rows would be too small to read on a phone: then they stand in two columns.
  const two = k > 8;
  const half = two ? Math.ceil(k / 2) : k;
  const y = (i: number) => 4 + (i % half) * 30;
  const side = (i: number) => (i < half ? 0 : 170);
  const bottom = 4 + half * 30;
  const under = bottom + 14;
  if (per === 60) {
    const tens = stepOn(
      drawn(
        under + 18,
        w.altTens(K),
        [
          ...upTo(0, k - 1).flatMap((i) =>
            upTo(0, 5).flatMap((t): Part[] => [
              ...(two
                ? [
                    box("a", 6 + side(i) + t * 26, y(i), 24, 26),
                    text([18 + side(i) + t * 26, y(i) + 13], "10", 16),
                  ]
                : [
                    box("a", 26 + t * 48, y(i), 44, 26),
                    text([48 + t * 48, y(i) + 13], "10", 18),
                  ]),
            ]),
          ),
          text([170, under], total, 24, { from: 1, ink: "good" }),
        ],
        { taps: [[170, bottom / 2]] },
      ),
    );
    return {
      prompt: mq.howManyIn(small, K, big),
      answer: total,
      steps,
      another: [
        tens(w.tens, 0),
        tens(w.manyTens(K, f(k * 6)), 0, {
          ...ask(s.rng, w.askTens(K), f(k * 6), [
            [f(k + 6), w.added(`${K} + 6`)],
            [f((k - 1) * 6), w.oneLess],
          ]),
        }),
        tens(w.whole(f(k * 6), total, `${total} ${small}`), 1, { tap: w.tapJoin }),
        show(w.yoursTens),
      ],
    };
  }
  const [a, b] = SPLIT[per];
  const [A, B] = [a, b].map(f);
  const left = 200;
  const parts = stepOn(
    drawn(
      under + 48,
      w.altSplit(K),
      [
        ...upTo(0, k - 1).flatMap((i): Part[] =>
          two
            ? [
                box("a", 6 + side(i), y(i), 102, 26),
                text([57 + side(i), y(i) + 13], A, 18),
                box("b", 110 + side(i), y(i), 50, 26),
                text([135 + side(i), y(i) + 13], B, 18),
              ]
            : [
                box("a", 20, y(i), left - 4, 26),
                text([20 + left / 2, y(i) + 13], A, 18),
                box("b", 20 + left, y(i), 100, 26),
                text([70 + left, y(i) + 13], B, 18),
              ],
        ),
        ...(two
          ? [
              box("a", 6, under - 11, 154, 24, { from: 1 }),
              text([83, under + 1], `${K} × ${A} = ${f(k * a)}`, 17, { from: 1 }),
              box("b", 176, under - 11, 154, 24, { from: 1 }),
              text([253, under + 1], `${K} × ${B} = ${f(k * b)}`, 17, { from: 1 }),
            ]
          : [
              text([20 + left / 2, under], f(k * a), 22, { from: 1 }),
              text([70 + left, under], f(k * b), 22, { from: 1 }),
            ]),
        text([170, under + 32], `${f(k * a)} + ${f(k * b)} = ${total}`, 24, {
          from: 2,
          ink: "good",
        }),
      ],
      { taps: [[170, bottom / 2]] },
    ),
  );
  const [first, second] = [`${K} × ${A}`, `${K} × ${B}`];
  return {
    prompt: mq.howManyIn(small, K, big),
    answer: total,
    steps,
    another: [
      parts(per === 7 ? w.week : w.split(N, A, B), 0),
      parts(w.parts(`${first} = ${f(k * a)}`, `${second} = ${f(k * b)}`), 1, {
        ...ask(s.rng, w.askPart(first), f(k * a), [
          [f(k + a), w.added(`${K} + ${A}`)],
          [f((k - 1) * a), w.oneLess],
        ]),
      }),
      parts(w.times(`${f(k * a)} + ${f(k * b)} = ${total}`, `${total} ${small}`), 2, {
        tap: w.tapJoin,
      }),
      show(w.yoursSplit),
    ],
  };
}
