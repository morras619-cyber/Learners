/**
 * Whole numbers × or ÷ 10, 100 and 1 000 (Grades 4 to 7): the digits move in a table of places, one
 * place for every ten. That is why zeros come at the end, or go. The second way is the usual one:
 * easy blocks for ×, groups for ÷.
 */
import { placeShortOf } from "../place-names";
import type { DoStep } from "./act";
import { W, box, drawn, text, type P, type Part } from "./draw";
import { f, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { words4 } from "./kit-4";
import { digits, stepOn, words6 } from "./kit-6";

/** 10, 100, 1 000: how many zeros; 0 for any other number. */
export const zerosOfPower = (n: number) => (/^10+$/.test(String(n)) ? String(n).length - 1 : 0);

export function movingDigits(s: Setting, start: number, power: number, times: boolean): DoStep[] {
  const w = words4(s).decimals;
  const v = words6(s).moving;
  const zeros = zerosOfPower(power);
  const end = times ? start * power : start / power;
  const size = String(Math.max(start, end)).length;
  const short = placeShortOf(s.m);
  const wide = Math.min(52, (W - 8) / size);
  const middle = (place: number) => W / 2 + (size / 2 - place - 0.5) * wide;
  const [top, below] = [58, 124];
  const own = digits(start);
  const parts: Part[] = Array.from({ length: size }, (_, i) => [
    box("pale", middle(i) - wide / 2, 28, wide, 126),
    text([middle(i), 13], short[i], 18, { ink: "soft" }),
  ]).flat();
  own.forEach((d, i) => {
    parts.push(text([middle(i), top], String(d), 32));
    for (let k = 0; k <= zeros; k++) {
      const place = times ? i + k : i - k;
      // Past the units there is no column: only a zero goes there.
      if (place < 0) continue;
      parts.push(
        text([middle(place), below], String(d), 32, {
          ink: k ? "lit" : "soft",
          from: k,
          to: k < zeros ? k : undefined,
        }),
      );
    }
  });
  if (times)
    for (let i = 0; i < zeros; i++)
      parts.push(text([middle(i), below], "0", 32, { ink: "good", from: zeros + 1 }));
  const from = own.length - 1;
  const taps = Array.from({ length: zeros }, (_, k): P => [
    middle(times ? from + k : from - k),
    below,
  ]);
  const go = stepOn(drawn(160, w.altTable(f(start)), parts, { taps }));
  const [by, right] = [f(power), f(end)];
  const wrong: [string, string][] = times
    ? [
        [f(start), v.needZeros],
        [f(end * 10), v.countZeros],
      ]
    : [
        [f(end * 10), v.countZeros],
        ...(end % 10 === 0 ? [[f(end / 10), v.countZeros] as [string, string]] : []),
      ];
  return [
    go(w.places, 0),
    go((times ? w.moveLeft : w.moveRight)(String(zeros), by), zeros, {
      tap: times ? w.tapLeft : w.tapRight,
    }),
    go((times ? v.filled : v.gone)(right), zeros + 1, {
      ...ask(s.rng, v.which, right, wrong),
      before: go("", zeros).draw,
    }),
    show(times ? w.yoursLeft : w.yoursRight),
  ];
}
