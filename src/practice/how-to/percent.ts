/**
 * A percentage of an amount, and a price that goes up or down (Grades 6-7). CAPS Intermediate
 * Phase p. 21 (percentages of whole numbers); Senior Phase p. 22, 53-54 (percentage increase and
 * decrease). First way: build the percentage from easy ones (half, 10%, 1%) in a table. Second
 * way: a percentage is so many equal parts, on a bar.
 */
import { pick } from "../numbers";
import type { Scene } from "../tutor";
import { gcd } from "@/diagnosis/fractions";
import { f, numbersIn, say, search, upTo, ownOr } from "./kit";
import type { HowTo, Setting } from "./kit";
import { drawn as onTop, point, words2, yours } from "./kit-2";
import { box, drawn, open, text, upToLit } from "./draw";
import { ask } from "./kit-3";
import { words4 } from "./kit-4";
import type { DoStep } from "./act";

/** The easy percentages on the way to each one, and the amounts that keep every step whole. */
const PATHS: Record<number, { via: number[]; unit: number }> = {
  50: { via: [50], unit: 2 },
  25: { via: [50, 25], unit: 4 },
  75: { via: [50, 25, 75], unit: 4 },
  10: { via: [10], unit: 10 },
  20: { via: [10, 20], unit: 10 },
  30: { via: [10, 30], unit: 10 },
  40: { via: [10, 40], unit: 10 },
  5: { via: [10, 5], unit: 20 },
  15: { via: [10, 5, 15], unit: 20 },
  12: { via: [10, 1, 12], unit: 100 },
};

export function howToPercent(s: Setting): HowTo | null {
  const w = words2(s).percent;
  const q = s.m.mq;
  const [first, second] = numbersIn(s.own.prompt);
  const kind =
    s.own.prompt === q.percentOf(f(first), f(second))
      ? "of"
      : s.own.prompt === q.priceUp(f(first), f(second))
        ? "up"
        : "down";
  const [p, ownAmount] = kind === "of" ? [first, second] : [second, first];
  const path = PATHS[p];
  if (!path) return null;
  const mine = Number(s.own.answer);
  const [n, d] = [p / gcd(p, 100), 100 / gcd(p, 100)];
  const at = (pc: number, amount: number) => (amount * pc) / 100;
  const ownWhole = () =>
    [100 / d, ...path.via].every((v) => Number.isInteger(at(v, ownAmount))) ? ownAmount : null;
  const amount = ownOr(s, ownWhole, () => {
    const x = path.unit * pick(s.rng, upTo(2, Math.max(4, Math.floor(200 / path.unit))));
    const part = at(p, x);
    const seen = [x, part, x / d, x + part, x - part, ...path.via.map((v) => at(v, x))];
    // 15% of 100 is just 15: nothing to work out.
    return x === ownAmount || x === 100 || part < 3 || seen.includes(mine) ? null : x;
  });
  if (!amount) return null;
  const part = at(p, amount);
  const rand = (x: number) => (kind === "of" ? f(x) : `R${f(x)}`);

  const table = (upToStep: number): Scene => ({
    kind: "visual",
    visual: {
      kind: "table",
      top: "%",
      bottom: kind === "of" ? "=" : "R",
      columns: [100, ...path.via].map((v, i): [string, string | null] => [
        `${v}%`,
        i <= upToStep ? f(at(v, amount)) : null,
      ]),
    },
  });
  const line = (v: number): string => {
    const x = f(at(v, amount));
    const half = (from: number) => `${f(at(from, amount))} ÷ 2 = ${x}`;
    if (v === 50) return w.half(half(100));
    if (v === 10) return w.ten(`${f(amount)} ÷ 10 = ${x}`);
    if (v === 1) return w.one(`${f(amount)} ÷ 100 = ${x}`);
    if (v === 25) return w.halfAgain("25", "50", half(50));
    if (v === 5) return w.halfAgain("5", "10", half(10));
    const add = (...vs: number[]) => `${vs.map((k) => f(at(k, amount))).join(" + ")} = ${x}`;
    if (v === 75) return w.join("75% = 50% + 25%", add(50, 25));
    if (v === 15) return w.join("15% = 10% + 5%", add(10, 5));
    if (v === 12) return w.join("12% = 10% + 1% + 1%", add(10, 1, 1));
    return w.times(f(v), f(v / 10), `${f(v / 10)} × ${f(at(10, amount))} = ${x}`);
  };
  const end = kind === "up" ? amount + part : amount - part;
  // The child finds the first easy percentage; the rest is built on it.
  const [easy] = path.via;
  const easyPart = f(at(easy, amount));
  const question =
    easy === 50
      ? ask(s.rng, w.askHalf(f(amount)), easyPart, [
          [f(amount * 2), w.twice],
          ...(amount > 50 && amount !== 100
            ? [[f(amount - 50), w.minusHalf] as [string, string]]
            : []),
        ])
      : ask(s.rng, w.askTen(f(amount)), easyPart, [
          [f(amount - 10), w.minusTen],
          ...(amount % 100 === 0 ? [[f(amount / 100), w.tenth] as [string, string]] : []),
        ]);
  const off = (text: string) =>
    point(say(text, table(9)), { on: "cols", cols: [0, path.via.length] });
  const steps: DoStep[] = [
    say(w.whole(f(p), rand(amount)), table(0)),
    ...path.via.map((v, i) =>
      i === 0
        ? { ...say(line(v), table(1)), before: table(0), ...question }
        : say(line(v), table(i + 1)),
    ),
    ...(kind === "of"
      ? []
      : kind === "up"
        ? [off(w.up(`${f(amount)} + ${f(part)} = ${f(end)}`))]
        : [off(w.down(`${f(amount)} − ${f(part)} = ${f(end)}`))]),
    yours(kind === "of" ? w.yoursOf : w.yoursPrice),
  ];

  const one = amount / d;
  const all = kind === "up" ? d + n : d - n;
  // The second way: a bar cut into equal parts. A price that goes up gets parts at the end; a price
  // that goes down loses them there.
  const slots = kind === "up" ? all : d;
  const wide = 300 / slots;
  const left = (i: number) => 20 + wide * i;
  const place = (i: number) => (kind === "of" ? i : kind === "up" ? d + i : d - n + i);
  const words = words4(s).fractionOf;
  const priceSum = `${f(all)} × ${f(one)} = ${f(end)}`;
  const bar = drawn(
    140,
    words.altBar(rand(amount), f(d)),
    [
      text([left(d / 2), 18], rand(amount), 26),
      box(kind === "of" ? "pale" : "a", left(0), 40, wide * d, 62),
      ...upTo(1, d - 1).map((i) =>
        open(
          "line",
          [
            [left(i), 40],
            [left(i), 102],
          ],
          { from: 1 },
        ),
      ),
      ...upTo(0, n - 1).map((i) =>
        box(kind === "of" ? "a" : kind === "up" ? "b" : "pale", left(place(i)), 40, wide, 62, {
          from: 2 + i,
        }),
      ),
      ...(slots <= 10
        ? upTo(0, slots - 1).map((i) =>
            text([left(i + 0.5), 71], f(one), Math.min(24, wide / 1.7), {
              from: i < d ? 1 : 2 + i - d,
            }),
          )
        : [text([170, 124], w.each(f(one)), 22, { from: 1, to: 1 + n })]),
      // The new price is worked out under the bar.
      ...(kind === "of" ? [] : [text([170, 124], priceSum, 22, { from: 2 + n })]),
    ],
    {
      taps: [
        [left(d / 2), 71],
        ...upTo(0, n - 1).map((i): [number, number] => [left(place(i) + 0.5), 71]),
      ],
    },
  );
  const onBar = (t: string, lit: number, more: Partial<DoStep> = {}): DoStep => ({
    ...onTop(say(t, { kind: "lines", lines: [] }), upToLit(bar, lit)),
    ...more,
  });
  const taken = { tap: kind === "of" ? words.tapTake(f(n)) : w.tapPrice(n, kind === "up") };
  const another: DoStep[] = [
    onBar(w.parts(f(p), f(n), f(d)), 0),
    onBar(w.cut(f(d), `${f(amount)} ÷ ${f(d)} = ${f(one)}`), 1, { tap: words.tapCut(f(d)) }),
    ...(kind === "of"
      ? [
          onBar(
            n === 1 ? w.takeOne(f(part)) : w.take(f(n), `${f(n)} × ${f(one)} = ${f(part)}`),
            1 + n,
            taken,
          ),
        ]
      : [
          onBar(
            kind === "up" ? w.newUp(f(d), f(n), f(all)) : w.newDown(f(d), f(n), all),
            1 + n,
            taken,
          ),
          onBar(w.newPrice(priceSum), 2 + n),
        ]),
    yours(kind === "of" ? w.yoursParts : w.yoursPartsPrice),
  ];
  const prompt =
    kind === "of"
      ? q.percentOf(f(p), f(amount))
      : kind === "up"
        ? q.priceUp(f(amount), f(p))
        : q.priceDown(f(amount), f(p));
  return { prompt, answer: f(kind === "of" ? part : end), steps, another };
}
