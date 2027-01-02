/**
 * Draft lessons for "Write 12/18 in its simplest form" (Grade 7). First way: the biggest number that
 * divides into both, with the parts of a bar joined in groups. Second way: small steps, and see that
 * one step is not always enough. AI-written, AI-checked only.
 *
 * CAPS Senior Phase Mathematics, Numbers 1.4 (Grade 7): "write fractions in the simplest form
 * before or after calculations", and 1.1: HCF. The ATP row of the question gives its own page.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import { arrow, box, drawn, open, text, type Part } from "./draw";
import { gcd } from "@/diagnosis/fractions";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words13 } from "./kit-13";

export function howToSimplest(s: Setting): HowTo | null {
  const ownParts = () => {
    const [top, bottom] = (/(\d+)\/(\d+)/.exec(s.own.prompt) ?? []).slice(1).map(Number);
    const k = gcd(top, bottom);
    return k > 1 && top < bottom ? { n: top / k, d: bottom / k, k } : null;
  };
  const made = ownOr(s, ownParts, () => {
    const [d, k] = [randomInt(s.rng, 3, 6), pick(s.rng, [4, 6])];
    const n = randomInt(s.rng, 2, d - 1);
    return gcd(n, d) === 1 && d * k <= 24 && `${n}/${d}` !== s.own.answer ? { n, d, k } : null;
  });
  if (!made) return null;
  const { n, d, k } = made;
  const w = words13(s).simplest;
  const [top, bottom] = [n * k, d * k];
  const [T, B, K] = [top, bottom, k].map(f);
  const answer = `${n}/${d}`;

  const wide = 320 / bottom;
  const bar = stepOn(
    drawn(
      128,
      w.altBar(B),
      [
        ...upTo(0, bottom - 1).map((i): Part =>
          box(i < top ? "a" : "pale", 10 + i * wide, 58, wide, 44, { to: 0 }),
        ),
        ...upTo(0, d - 1).map((i): Part =>
          box(i < n ? "a" : "pale", 10 + i * wide * k, 58, wide * k, 44, { from: 1 }),
        ),
        // The old lines stay as thin ones: nothing was added or taken away.
        ...upTo(1, bottom - 1)
          .filter((i) => i % k)
          .map((i): Part =>
            open(
              "fold",
              [
                [10 + i * wide, 58],
                [10 + i * wide, 102],
              ],
              { from: 1 },
            ),
          ),
        text([110, 26], `${top}/${bottom}`, 22),
        text([170, 26], "=", 24, { from: 1 }),
        text([230, 26], answer, 22, { from: 1, ink: "good" }),
      ],
      { taps: [[170, 80]] },
    ),
  );
  const [hn, hd, q] = [top / 2, bottom / 2, k / 2];
  const half = `${hn}/${hd}`;
  const chain = stepOn(
    drawn(
      104,
      w.altSteps,
      [
        text([46, 60], `${top}/${bottom}`, 26),
        arrow(
          [
            [80, 60],
            [136, 60],
          ],
          { from: 1 },
        ),
        text([108, 34], "÷ 2", 20, { from: 1, ink: "lit" }),
        text([170, 60], half, 26, { from: 1 }),
        arrow(
          [
            [204, 60],
            [260, 60],
          ],
          { from: 2 },
        ),
        text([232, 34], `÷ ${f(q)}`, 20, { from: 2, ink: "lit" }),
        text([294, 60], answer, 26, { from: 2, ink: "good" }),
      ],
      { taps: [[108, 60]] },
    ),
  );
  const wrong: [string, string][] = [
    [f(q), w.bigger(f(q))],
    bottom % top ? [T, w.notBoth(T, B)] : [f(k + 1), w.notBoth(f(k + 1), B)],
  ];
  return {
    prompt: s.m.mq.simplest(`${top}/${bottom}`),
    answer,
    // More than 40 parts in one bar cannot be told apart.
    steps:
      bottom > 40
        ? []
        : [
            bar(w.start(T, B), 0),
            bar(w.found(K, T, B), 0, { ...ask(s.rng, w.askBig(T, B), K, wrong) }),
            bar(w.joined(`${T} ÷ ${K} = ${f(n)}`, `${B} ÷ ${K} = ${f(d)}`, answer), 1, {
              tap: w.tapJoin(K),
            }),
            show(w.yours),
          ],
    // Halving first, and still not done: only for 4, 6, 8 and so on.
    another:
      k % 2 || k < 4
        ? []
        : [
            chain(w.even(T, B), 0),
            chain(w.half(`${T} ÷ 2 = ${f(hn)}`, `${B} ÷ 2 = ${f(hd)}`, half), 1, {
              tap: w.tapHalf,
            }),
            chain(w.done(f(q), `${half} = ${answer}`), 2, {
              ...askEither(w.askDone(half), [w.yes, w.no], 1, w.stillFits(f(q), f(hn), f(hd))),
            }),
            show(w.yoursSteps),
          ],
  };
}
