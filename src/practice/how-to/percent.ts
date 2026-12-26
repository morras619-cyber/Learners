/**
 * A percentage of an amount, and a price that goes up or down (Grades 6-7). CAPS Intermediate
 * Phase p. 21 (percentages of whole numbers); Senior Phase p. 22, 53-54 (percentage increase and
 * decrease). First way: build the percentage from easy ones (half, 10%, 1%) in a table. Second
 * way: a percentage is so many equal parts, on a bar.
 */
import { pick } from "../numbers";
import type { Scene } from "../tutor";
import type { DoStep } from "./act";
import { gcd } from "@/diagnosis/fractions";
import { f, numbersIn, say, search, upTo } from "./kit";
import type { HowTo, Setting } from "./kit";
import { blocks, point, words2, yours } from "./kit-2";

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
  const amount = search(() => {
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
  const off = (text: string) =>
    point(say(text, table(9)), { on: "cols", cols: [0, path.via.length] });
  const steps: DoStep[] = [
    say(w.whole(f(p), rand(amount)), table(0)),
    ...path.via.map((v, i) => say(line(v), table(i + 1))),
    ...(kind === "of"
      ? []
      : kind === "up"
        ? [off(w.up(`${f(amount)} + ${f(part)} = ${f(end)}`))]
        : [off(w.down(`${f(amount)} − ${f(part)} = ${f(end)}`))]),
    yours(kind === "of" ? w.yoursOf : w.yoursPrice),
  ];

  const one = amount / d;
  const all = kind === "up" ? d + n : d - n;
  // What goes off the price is orange; what is asked for, or stays, is blue.
  const shown = kind === "down" ? blocks(d, all, n) : blocks(d, n);
  const another: DoStep[] = [
    say(w.parts(f(p), f(n), f(d)), shown),
    point(say(w.cut(f(d), `${f(amount)} ÷ ${f(d)} = ${f(one)}`), shown), {
      on: "one",
      text: f(one),
    }),
    ...(kind === "of"
      ? [
          n === 1
            ? point(say(w.takeOne(f(part)), shown), { on: "part", n, text: f(part) })
            : point(say(w.take(f(n), `${f(n)} × ${f(one)} = ${f(part)}`), shown), {
                on: "part",
                n,
                text: `${f(n)} × ${f(one)} = ${f(part)}`,
              }),
        ]
      : [
          kind === "up"
            ? say(w.newUp(f(d), f(n), f(all)), blocks(all, d, n))
            : point(say(w.newDown(f(d), f(n), all), shown), { on: "part", n: all, text: "" }),
          point(
            say(
              w.newPrice(`${f(all)} × ${f(one)} = ${f(end)}`),
              kind === "up" ? blocks(all, d, n) : shown,
            ),
            { on: "part", n: all, text: `${f(all)} × ${f(one)} = ${f(end)}` },
          ),
        ]),
    yours(w.yoursParts),
  ];
  const prompt =
    kind === "of"
      ? q.percentOf(f(p), f(amount))
      : kind === "up"
        ? q.priceUp(f(amount), f(p))
        : q.priceDown(f(amount), f(p));
  return { prompt, answer: f(kind === "of" ? part : end), steps, another };
}
