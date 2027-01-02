/**
 * Draft lessons for "What is the value of the 4 in 23,457?" (Grades 6 and 7). First way: write every
 * digit in its own column and count from the comma. Second way: keep the digit and write 0 for all
 * the others. The example asks about the same place as the child's own question, with another digit.
 * AI-written, AI-checked only.
 *
 * CAPS Intermediate Phase Mathematics, Numbers 1.3 (Grade 6): place value of digits to at least two
 * decimal places; Senior Phase, Numbers 1.5 (Grade 7): three. The ATP row of each question gives its own page.
 */
import { formatNumber as f, shuffle } from "../numbers";
import { decimal, shortDecimal } from "../maths/kit";
import { box, drawn, ringBox, text, type P, type Part } from "./draw";
import { upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words13 } from "./kit-13";

export function howToAfterComma(s: Setting): HowTo | null {
  const { mq } = s.m;
  const own = /(\d+),(\d+)/.exec(s.own.prompt.replace(/[ \u00a0](?=\d{3})/g, ""));
  const at = (s.own.answer.split(",")[1]?.length ?? 0) - 1;
  if (!own || at < 0) return null;
  const places = own[2].length;
  const w = words13(s).comma;
  // Every digit once: "the 4" is then one digit. No 0, for the second way writes zeros.
  const all = s.exact
    ? [...own[1], ...own[2]].map(Number)
    : shuffle(s.rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2 + places);
  /** How many digits stand in front of the comma. */
  const front = s.exact ? own[1].length : 2;
  const units = Number(all.join(""));
  const dgt = all[front + at];
  if (!s.exact && own[2][at] === String(dgt)) return null;
  const value = (p: number) => shortDecimal(dgt * 10 ** (places - 1 - p), places);
  const [number, D, answer] = [decimal(units, places), f(dgt), value(at)];
  const zeros = `${all.map((x, i) => (i === front + at ? x : 0)).join("")}`.replace(
    new RegExp(`^(\\d{${front}})`),
    "$1,",
  );
  const named = upTo(0, Math.max(1, places - 1)).map((p) => mq.decimalPlace(p));
  const order = named.join(", ");

  const col = Math.min(58, 320 / all.length);
  const left = 170 - (all.length * col + 16) / 2;
  const x = (i: number) => left + (i + 0.5) * col + (i >= front ? 16 : 0);
  const comma = left + front * col + 8;
  const heads = [
    ...upTo(1, front).map((i) => String(10 ** (front - i))),
    ...["1/10", "1/100", "1/1000"].slice(0, places),
  ];
  const n = all.length;
  const columns = stepOn(
    drawn(
      140,
      w.altColumns,
      [
        ...heads.map((t, i) => text([x(i), 24], t, t.includes("/") ? 15 : 18, { ink: "soft" })),
        ...all.map((_, i) => box("pale", x(i) - col / 2 + 3, 54, col - 6, 56)),
        text([comma, 96], ",", 40),
        ...all.map((digit, i): Part => text([x(i), 82], f(digit), 34, { from: i + 1 })),
        ringBox(x(front + at) - col / 2, 48, col, 68, { from: n + 1 }),
      ],
      { taps: upTo(0, n).map((i): P => [x(Math.min(i, n - 1)), 82]) },
    ),
  );
  const swap = stepOn(
    drawn(
      110,
      w.altZeros,
      [
        text([comma, 54], ",", 44),
        ...all.flatMap((digit, i): Part[] =>
          i === front + at
            ? [text([x(i), 40], f(digit), 40, { ink: "lit" })]
            : [
                text([x(i), 40], f(digit), 40, { to: 0 }),
                text([x(i), 40], "0", 40, { from: 1, ink: "soft" }),
              ],
        ),
        text([170, 92], `${zeros} = ${answer}`, 24, { from: 2, ink: "good" }),
      ],
      { taps: [[170, 40]] },
    ),
  );
  return {
    prompt: mq.decimalDigitValue(D, number),
    answer,
    steps: [
      columns(w.start(order), 0),
      columns(w.written(number), n, { tap: w.tapWrite }),
      columns(w.worth(D, mq.decimalPlace(at), answer), n + 1, {
        ...ask(
          s.rng,
          w.askColumn(D),
          mq.decimalPlace(at),
          named.filter((_, p) => p !== at).map((name): [string, string] => [name, w.count(order)]),
        ),
      }),
      show(w.yours),
    ],
    another: [
      swap(w.others(D), 0),
      swap(w.left(zeros), 1, { tap: w.tapZeros }),
      swap(w.short(D, answer), 2, {
        ...ask(s.rng, w.askWorth, answer, [
          [D, w.notWhole(D)],
          [shortDecimal(dgt * (at ? 100 : 10), 3), w.otherPlace(D)],
        ]),
      }),
      show(w.yoursZeros),
    ],
  };
}
