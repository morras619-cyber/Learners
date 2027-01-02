/**
 * Draft lessons for "Which number is a multiple of 6?" and "Which number is a factor of 15?"
 * (Grades 4 to 6). Multiples: count in sixes, or take sixes away and look what is left over.
 * Factors: pack rows and look what is left over, or find pairs that multiply to the number. The
 * choices are the usual mix-ups: 16 is taken for a multiple of 6 because it ends in 6, and a
 * multiple is taken for a factor. AI-written, AI-checked only.
 *
 * CAPS Intermediate Phase Mathematics, Numbers 1.1: "Multiples ... Factors ..." of whole numbers
 * (the ATP row of each question gives its own page).
 */
import { ownSolutionFor } from "@/i18n/own-solution";
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { box, disc, drawn, ringBox, text, type P, type Part } from "./draw";
import { numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words12 } from "./kit-12";

const upToN = (n: number) => upTo(0, n - 1);

/** The numbers to choose from, on cards in a row at the top. */
const cards = (all: number[], good: number, found: number): Part[] => {
  const x = (i: number) => 170 + (i - (all.length - 1) / 2) * Math.min(92, 330 / all.length);
  return [
    ...all.flatMap((n, i) => [box("pale", x(i) - 36, 4, 72, 36), text([x(i), 23], f(n), 24)]),
    ringBox(x(all.indexOf(good)) - 41, 0, 82, 44, { from: found }),
  ];
};

export function howToMultipleOf(s: Setting): HowTo | null {
  const [ownD] = numbersIn(s.own.prompt);
  const given = (s.own.choices ?? []).map((c) => numbersIn(c)[0]);
  const ownGood = Number(s.own.answer.replace(/\D/g, ""));
  const ownNumbers = () => {
    const [d, n] = [ownD, ownGood];
    const near = given.find((q) => q > d && q % d !== 0);
    const small = given.find((q) => q < d && d % q === 0) ?? null;
    return n % d === 0 && n > d && near ? { d, k: n / d, near, small } : null;
  };
  const made = ownOr(s, ownNumbers, () => {
    const d =
      ownD >= 10 ? pick(s.rng, [11, 12, 13, 14, 15, 20, 25]) : pick(s.rng, [3, 4, 6, 7, 8, 9]);
    const k = randomInt(s.rng, 3, 5);
    // It ends in the same digit, but it is not a multiple: 16 for 6, 22 for 12.
    const same = upTo(1, k)
      .map((t) => t * 10 + (d % 10))
      .filter((n) => n > d && n < d * k && n % d !== 0);
    if (d === ownD || !same.length || d * k > 100) return null;
    const near = pick(s.rng, same);
    // As many sixes as are left over: then both answers would be the same number.
    if (Math.floor(near / d) === near % d) return null;
    const small = upTo(2, d - 1).filter((n) => d % n === 0);
    return { d, k, near, small: small.length ? pick(s.rng, small) : null };
  });
  if (!made) return null;
  const { d, k, near, small } = made;
  const w = words12(s).multiple;
  const n = d * k;
  const [D, K, N, B] = [d, k, n, near].map(f);
  const below = Math.floor(near / d);
  const all = s.exact ? given : shuffle(s.rng, [n, near, ...(small ? [small] : [])]);
  const wide = 324 / k;
  const x = (i: number) => 8 + (i + 0.5) * wide;
  const row = stepOn(
    drawn(
      118,
      w.altRow(D),
      [
        ...cards(all, n, k),
        ...upTo(1, k).flatMap((t) => {
          const when = t <= 2 ? {} : { from: t - 2 };
          return [
            box("a", x(t - 1) - wide / 2 + 3, 66, wide - 6, 42, when),
            text([x(t - 1), 88], f(t * d), 24, { ...when, ink: t === k ? "lit" : "word" }),
          ];
        }),
      ],
      { taps: upTo(3, k + 1).map((t): P => [x(Math.min(t, k) - 1), 88]) },
    ),
  );
  const scale = 316 / Math.max(n, near);
  const over = near % d;
  /** One number as blocks of `d`, with what is left over in another colour. */
  const blocks = (y: number, total: number, when: { from?: number }): Part[] => [
    ...upToN(Math.floor(total / d)).flatMap((i) => [
      box("a", 12 + i * d * scale, y, d * scale - 3, 34, when),
      text([12 + (i + 0.5) * d * scale - 1, y + 18], D, 20, when),
    ]),
    ...(total % d
      ? [box("c", 12 + (total - (total % d)) * scale, y, Math.max(9, over * scale - 3), 34, when)]
      : []),
  ];
  const split = stepOn(
    drawn(
      204,
      w.altBlocks(D),
      [
        ...cards(all, n, 2),
        ...blocks(56, near, {}),
        text([170, 108], `${B} = ${f(below)} × ${D} + ${f(over)}`, 22, { from: 1 }),
        ...blocks(130, n, { from: 2 }),
        text([170, 184], `${N} = ${K} × ${D}`, 24, { from: 2, ink: "good" }),
      ],
      {
        taps: [
          [170, 73],
          [170, 147],
        ],
      },
    ),
  );
  return {
    prompt: s.m.q.multipleOf(D),
    answer: N,
    steps: [
      row(w.start(D), 0),
      row(
        w.count(
          D,
          upTo(1, k)
            .map((t) => f(t * d))
            .join(", "),
        ),
        k - 2,
        { tap: w.tapCount(D) },
      ),
      row(w.said(N, `${K} × ${D} = ${N}`), k, {
        ...ask(s.rng, w.askSaid, N, [
          [B, w.sameDigit(B, f(below * d), f((below + 1) * d))],
          ...(small ? [[f(small), w.isFactor(f(small), D)] as [string, string]] : []),
        ]),
      }),
      show(w.yours),
    ],
    another: [
      split(w.blocks(D), 0),
      split(w.leaves(B, f(over)), 1, {
        ...ask(s.rng, w.askOver(D, B), f(over), [[f(below), w.howMany(D)]]),
      }),
      split(w.fits(N, K, D), 2, { tap: w.tapBlocks(N) }),
      show(w.yoursBlocks),
    ],
  };
}

export function howToFactorOf(s: Setting): HowTo | null {
  // Every example would say that 1 is a factor: the child gets first steps instead (why/example.ts).
  if (s.own.answer === "1" && !s.exact) return null;
  const [ownN] = numbersIn(s.own.prompt);
  const given = (s.own.choices ?? []).map((c) => numbersIn(c)[0]);
  const ownNumbers = () => {
    const [n, good] = [ownN, Number(s.own.answer.replace(/\D/g, ""))];
    // 1 × 7 only where the question needs it: every number has that pair.
    const from = good === 1 || good === n ? 1 : 2;
    const pairs = upTo(from, Math.floor(Math.sqrt(n)))
      .filter((a) => n % a === 0)
      .map((a): [number, number] => [a, n / a]);
    // A wrong choice to lay in rows; without one only the pairs are shown.
    const bad = given.find((q) => q > 1 && q < n && n % q !== 0) ?? 0;
    return pairs.length && n % good === 0 ? { n, pairs, good, bad } : null;
  };
  const made = ownOr(s, ownNumbers, () => {
    const n = pick(s.rng, [6, 8, 10, 12, 14, 15, 18, 20, 21, 24, 27, 28]);
    const pairs = upTo(2, Math.floor(Math.sqrt(n)))
      .filter((a) => n % a === 0)
      .map((a): [number, number] => [a, n / a]);
    const good = pick(s.rng, pairs)[1];
    const bad = upTo(3, Math.min(9, n - 1)).filter((q) => n % q !== 0);
    if (n === ownN || (ownN < 10 && n > 21) || !bad.length || good > 10) return null;
    return { n, pairs, good, bad: pick(s.rng, bad) };
  });
  if (!made) return null;
  const { n, pairs, good, bad } = made;
  const w = words12(s).factor;
  const [N, G, B, over] = [n, good, bad, n % bad].map(f);
  const all = s.exact ? given : shuffle(s.rng, [good, bad, 2 * n]);
  const gap = 24;
  /** `n` counters in rows of `size`; the ones that do not fill a row are another colour. */
  const packed = (size: number, when: { from?: number; to?: number }): Part[] =>
    upToN(n).map((i) =>
      disc(
        i >= n - (n % size) ? "c" : "a",
        [170 + ((i % size) - (size - 1) / 2) * gap, 64 + Math.floor(i / size) * gap],
        9,
        when,
      ),
    );
  const rows = Math.max(Math.ceil(n / bad), n / good);
  const loose = 12;
  const pic = stepOn(
    drawn(
      64 + Math.max(rows, Math.ceil(n / loose)) * gap,
      w.altRows(N),
      [
        ...cards(all, good, 2),
        ...packed(loose, { to: 0 }).map((p): Part => ({ ...p, ink: "b" })),
        ...packed(bad, { from: 1, to: 1 }),
        ...packed(good, { from: 2 }),
      ],
      {
        taps: [
          [170, 76],
          [170, 76],
        ],
      },
    ),
  );
  const [a, b] = pairs[0];
  const first = `${f(a)} × ${f(b)} = ${N}`;
  const isPair =
    a === b ? ownSolutionFor(s.m).lesson.squarePair(first, f(a)) : w.pair(first, f(a), f(b));
  const y = (i: number) => 78 + i * 40;
  const list = stepOn(
    drawn(
      62 + pairs.length * 40,
      w.altPairs(N),
      [
        ...cards(all, good, pairs.length + 1),
        ...pairs.map(([p, q], i) =>
          text([170, y(i)], `${f(p)} × ${f(q)} = ${N}`, 26, { from: i + 1 }),
        ),
      ],
      { taps: upToN(pairs.length + 1).map((i): P => [170, y(Math.min(i, pairs.length - 1))]) },
    ),
  );
  return {
    prompt: s.m.q.factorOf(N),
    answer: G,
    // Rows of more than twelve do not fit, and 60 counters are too many to see.
    steps:
      !bad || good === 1 || good === n || Math.max(good, bad) > 12 || n > 60
        ? []
        : [
            pic(w.start(N), 0),
            pic(w.leaves(B, over, N), 1, { tap: w.tapRows(B) }),
            pic(w.fits(G, `${f(n / good)} × ${G} = ${N}`), 2, {
              ...ask(s.rng, w.askFits, G, [
                [B, w.notFull(B)],
                [f(2 * n), w.isMultiple(f(2 * n), N)],
              ]),
            }),
            show(w.yours),
          ],
    another: [
      list(w.pairs(N), 0),
      list(isPair, 1, {
        ...ask(s.rng, w.askPair(f(a), N), f(b), [
          [f(n - a), w.adds(`${f(a)} + ${f(n - a)} = ${N}`)],
        ]),
      }),
      list(w.found(G, N), pairs.length + 1, { tap: w.tapPairs }),
      show(w.yoursPairs),
    ],
  };
}
