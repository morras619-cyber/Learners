/**
 * Draft lessons for "A rectangle is 6 cm by 2 cm. It is enlarged by a scale factor of 3. How long is
 * the 6 cm side now?" (Grades 6 and 7). The example is enlarged when the child's is, and made smaller
 * when theirs is. First way: every side times (or divided by) the factor. Second way: the two sides
 * against each other, which stays the same. The usual mistake is to add the factor.
 * AI-written, AI-checked only.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import { box, drawn, text, type Ink, type P, type Part } from "./draw";
import { numbersIn, upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words14 } from "./kit-14";

export function howToScale(s: Setting): HowTo | null {
  const { mq } = s.m;
  const [l0, b0, k0] = numbersIn(s.own.prompt);
  const smaller = s.own.prompt === mq.reduceBy(f(l0), f(b0), f(k0));
  const { factors = [2, 3] } = s.params as { factors?: number[] };
  const k = pick(s.rng, factors);
  const times = randomInt(s.rng, 2, 3);
  // The short side before and after, and the long side, always `times` as long.
  const least = randomInt(s.rng, 2, 4);
  const [b, newB] = smaller ? [least * k, least] : [least, least * k];
  const [l, newL] = [b * times, newB * times];
  const w = words14(s).scale;
  const sign = smaller ? "÷" : "×";
  const sum = `${f(l)} ${sign} ${f(k)}`;
  const shortSum = `${f(b)} ${sign} ${f(k)} = ${f(newB)}`;

  const scale = Math.min(250 / Math.max(l, newL), 92 / (b + newB));
  const top = 24;
  const under = top + b * scale + 30;
  const sides = (x: number, y: number, long: number, high: number): [P, P] => [
    [x + (long * scale) / 2, y - 12],
    [x + long * scale + 34, y + (high * scale) / 2],
  ];
  const X = 14;
  const [topL, topB] = sides(X, top, l, b);
  const [newTopL, newTopB] = sides(X, under, newL, newB);
  // A short rectangle has little room over it for its own length.
  const room = (p: P): P => [Math.max(p[0], 34), p[1]];
  const rects = stepOn(
    drawn(
      Math.ceil(under + newB * scale + 8),
      w.alt,
      [
        box("pale", X, top, l * scale, b * scale),
        text(room(topL), `${f(l)} cm`, 17),
        text(topB, `${f(b)} cm`, 17),
        box("shape", X, under, newL * scale, newB * scale, { from: 1 }),
        text(room(newTopL), `${f(newL)} cm`, 17, { from: 1, ink: "good" }),
        text(newTopB, `${f(newB)} cm`, 17, { from: 2 }),
      ],
      { taps: [[170, 60], newTopB] },
    ),
  );

  const long = 250 / Math.max(l, newL);
  const strip = (ink: Ink, y: number, cm: number, pieces: number, from: number): Part[] => [
    ...upTo(0, pieces - 1).map((i) =>
      box(ink, 8 + (i * cm * long) / pieces, y, (cm * long) / pieces, 22, { from }),
    ),
    text([8 + cm * long + 34, y + 11], `${f(cm)} cm`, 17, {
      from,
      ...(from === 2 ? { ink: "good" as const } : {}),
    }),
  ];
  const strips = stepOn(
    drawn(
      132,
      w.altTwo,
      [
        ...strip("a", 4, l, times, 0),
        ...strip("b", 32, b, 1, 0),
        ...strip("a", 74, newL, times, 2),
        ...strip("b", 102, newB, 1, 1),
      ],
      { taps: [[60, 113]] },
    ),
  );
  const wrong = smaller ? l - k : l + k;
  return {
    prompt: (smaller ? mq.reduceBy : mq.enlargeBy)(f(l), f(b), f(k)),
    answer: f(newL),
    steps: [
      rects((smaller ? w.smaller : w.bigger)(f(k)), 0),
      rects(w.side(`${sum} = ${f(newL)}`, f(newL)), 1, {
        ...ask(s.rng, w.askSide(f(l)), sum, [
          [`${f(l)} ${smaller ? "−" : "+"} ${f(k)}`, (smaller ? w.takes : w.adds)(f(k))],
          [`${f(l)} ${smaller ? "×" : "÷"} ${f(k)}`, smaller ? w.wrongWay : w.wrongBig],
        ]),
      }),
      rects(w.other(shortSum), 2, { tap: w.tapOther }),
      show(w.yours),
    ],
    another: [
      strips(w.compare(f(times)), 0),
      strips(w.short(shortSum), 1, { tap: w.tapShort }),
      strips(w.long(`${f(times)} × ${f(newB)} = ${f(newL)}`, f(newL)), 2, {
        ...ask(s.rng, w.askLong(f(newB)), `${f(newL)} cm`, [
          [`${f(wrong)} cm`, w.lost(f(times))],
          [`${f(l)} cm`, w.lost(f(times))],
        ]),
      }),
      show(w.yoursTwo),
    ],
  };
}
