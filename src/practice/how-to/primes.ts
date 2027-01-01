/**
 * Draft lessons for "Is 51 a prime number or a composite number?" (Grade 6). There are only two
 * names, so both are always shown: one number with an extra factor and one without. First way: pack
 * counters in equal groups. Second way: divide by 2, 3, 5 and 7. The composite number is odd, for
 * the child who thinks that every odd number is prime. AI-written, AI-checked only.
 *
 * CAPS Intermediate Phase Mathematics, Numbers 1.1 (Grade 6): "Represent prime numbers to at least
 * 100". The ATP row of
 * the question gives its own page.
 */
import { formatNumber as f, pick } from "../numbers";
import { box, disc, drawn, ringBox, text, type P, type Part } from "./draw";
import { numbersIn, upTo, type HowTo, type Setting } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words13 } from "./kit-13";

const TESTS = [2, 3, 5, 7];

export function howToPrimeComposite(s: Setting): HowTo | null {
  const [own] = numbersIn(s.own.prompt);
  const made = pick(s.rng, [15, 21, 25, 27]);
  const prime = pick(s.rng, [11, 13, 17, 19, 23]);
  if (made === own || prime === own) return null;
  const w = words13(s).prime;
  const fits = TESTS.find((q) => made % q === 0)!;
  const [C, Q, R] = [made, prime, fits].map(f);
  const sum = `${C} = ${f(made / fits)} × ${R}`;

  /** `n` counters in piles of `size`, side by side; what does not fill a pile is another colour. */
  const gap = 22;
  const piles = (n: number, size: number, when: { from?: number; to?: number }): Part[] => {
    const cols = Math.ceil(n / size);
    return upTo(0, n - 1).map((i) =>
      disc(
        i >= n - (n % size) ? "c" : "a",
        [170 + (Math.floor(i / size) - (cols - 1) / 2) * gap, 50 + (i % size) * gap],
        8.5,
        when,
      ),
    );
  };
  const tall = 50 + 5 * gap;
  const groups = (n: number, sizes: number[]) =>
    stepOn(
      drawn(
        tall,
        w.altGroups(f(n)),
        [
          text([170, 16], f(n), 26),
          ...sizes.flatMap((size, i) =>
            piles(n, size, { from: i, ...(i < sizes.length - 1 ? { to: i } : {}) }),
          ),
        ],
        { taps: [[170, 80]] },
      ),
    );
  const loose = (n: number) => Math.ceil(n / 2);
  // Before the first tap the counters lie in two long rows: no equal groups yet.
  const lying = (n: number): Part[] =>
    upTo(0, n - 1).map((i) =>
      disc(
        "b",
        [170 + ((i % loose(n)) - (loose(n) - 1) / 2) * gap, 50 + Math.floor(i / loose(n)) * gap],
        8.5,
        { to: 0 },
      ),
    );
  const first = stepOn(
    drawn(
      tall,
      w.altGroups(C),
      [text([170, 16], C, 26), ...lying(made), ...piles(made, fits, { from: 1 })],
      { taps: [[170, 80]] },
    ),
  );
  const tries = groups(prime, [2, 3, 4, 5]);

  const y = (i: number) => 52 + i * 34;
  /** "23 = 11 × 2 + 1" */
  const divided = (n: number, q: number) =>
    `${f(n)} = ${f(Math.floor(n / q))} × ${f(q)}${n % q ? ` + ${f(n % q)}` : ""}`;
  const at = TESTS.indexOf(fits);
  const table = stepOn(
    drawn(
      y(4) - 10,
      w.altTry(C, Q),
      [
        box("pale", 6, 2, 160, 30),
        text([86, 17], C, 22),
        box("pale", 174, 2, 160, 30),
        text([254, 17], Q, 22),
        ...TESTS.slice(0, at + 1).map((q, i) =>
          text([86, y(i)], divided(made, q), 18, { from: 1, ink: i === at ? "good" : "word" }),
        ),
        ringBox(8, y(at) - 16, 156, 32, { from: 1 }),
        ...TESTS.map((q, i) => text([254, y(i)], divided(prime, q), 18, { from: i + 2 })),
      ],
      { taps: upTo(0, 5).map((i): P => (i < 1 ? [86, y(0)] : [254, y(Math.min(i - 1, 3))])) },
    ),
  );
  return {
    prompt: w.prompt(...(s.rng() < 0.5 ? ([C, Q] as const) : ([Q, C] as const))),
    answer: Q,
    steps: [
      first(w.start(C), 0),
      first(w.composite(sum, R, C), 1, { tap: w.tapGroups(R) }),
      tries(w.never(Q), 3, { tap: w.tapTry }),
      tries(w.isPrime(Q), 3, {
        ...ask(s.rng, w.askHow(Q, f(prime - 1)), "2", [
          ["1", w.itself(Q)],
          ["3", w.noMore(Q)],
        ]),
      }),
      show(w.yours),
    ],
    another: [
      table(w.four, 0),
      table(w.hit(sum, C), 1, {
        ...ask(
          s.rng,
          w.askFits(C),
          R,
          TESTS.filter((q) => made % q !== 0)
            .slice(0, 2)
            .map((q): [string, string] => [f(q), w.over(f(q), f(made % q))]),
        ),
      }),
      table(w.none(Q), 5, { tap: w.tapNext(Q) }),
      show(w.yoursTry),
    ],
  };
}
