/**
 * Draft lesson: the lowest common multiple and the highest common factor of two numbers (Grade 7).
 * CAPS Senior Phase p. 43 and 46 ("LCM and HCF"; LCM of 6 and 18, HCF with prime factors).
 * First way: two rows of blocks that end together, or two ribbons cut into equal pieces: what the
 * words mean. Second way: prime factors in columns. AI-written, AI-checked only.
 */
import { asksHcf } from "@/i18n/kabv-terms";
import { formatNumber as f, pick, randomInt } from "../numbers";
import { box, drawn, open, ringBox, text, upToLit, type Drawn, type Part } from "./draw";
import { numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words8 } from "./kit-8";
import { primesOf } from "./prime-tree";

/** Two numbers that do not fit into each other, and two of which the first fits into the second. */
const APART = [
  [2, 3],
  [3, 4],
  [3, 5],
  [2, 5],
];
const INSIDE = [
  [1, 2],
  [1, 3],
  [1, 4],
];
const isInside = (ns: number[]) => Math.max(...ns) % Math.min(...ns) === 0;

const times = (ps: number[]) => ps.map(f).join(" × ");
const list = (ns: number[]) => ns.map(f).join(", ");

/** Two rows of blocks. Every tap lays the block that is next; after the last one the line. */
function blocks(a: number, b: number, low: number, alt: string) {
  const end = low + b;
  const x = (n: number) => 8 + (n / end) * 320;
  const rows = [a, b].map((n) => upTo(1, Math.floor(end / n)).map((k) => n * k));
  const order = [...new Set(rows.flat())].sort((p, q) => p - q);
  const parts: Part[] = rows.flatMap((ends, r) =>
    ends.flatMap((n) => {
      // The first block of both rows lies there from the start.
      const from = n === [a, b][r] ? 0 : order.indexOf(n);
      const [y, under] = r ? [84, 134] : [48, 32];
      const wide = x(n) - x(n - [a, b][r]);
      return [
        box(r ? "b" : "a", x(n) - wide, y, wide, 34, { from }),
        text([x(n) - wide / 2, y + 17], f([a, b][r]), 16, { from }),
        text([x(n) - 4, under], f(n), 16, { from, ink: "soft" }),
      ];
    }),
  );
  const last = order.length - 1;
  parts.push(
    open(
      "lit",
      [
        [x(low), 44],
        [x(low), 122],
      ],
      { from: last + 1 },
    ),
  );
  const d = drawn(150, alt, parts, { taps: order.map((n) => [x(n) - 12, 83]) });
  return { d, last, rows };
}

/** The primes of both numbers: loose first, then the same ones under each other. */
function columns(pa: number[], pb: number[]) {
  const left = [...pb];
  const both = pa.filter((p) => {
    const i = left.indexOf(p);
    if (i >= 0) left.splice(i, 1);
    return i >= 0;
  });
  const onlyA = [...pa];
  for (const p of both) onlyA.splice(onlyA.indexOf(p), 1);
  return { both, onlyA, onlyB: left };
}
function cards(a: number, b: number, alt: string, ringAll: boolean) {
  const [pa, pb] = [primesOf(a), primesOf(b)];
  const { both, onlyA, onlyB } = columns(pa, pb);
  const all = [...both, ...onlyA, ...onlyB];
  const wide = Math.min(46, 270 / all.length);
  const left = (282 - all.length * wide) / 2;
  const x = (i: number) => left + 58 + i * wide;
  const card = (n: number, i: number, y: number, ink: "a" | "b" | "c", when: object): Part[] => [
    box(ink, x(i), y, wide - 6, 38, when),
    text([x(i) + (wide - 6) / 2, y + 19], f(n), 22, when),
  ];
  const parts: Part[] = [
    text([left + 28, 31], f(a), 24),
    text([left + 28, 91], f(b), 24),
    ...pa.flatMap((p, i) => card(p, i, 12, "a", { to: 0 })),
    ...pb.flatMap((p, i) => card(p, i, 72, "b", { to: 0 })),
    ...both.flatMap((p, i) => [
      ...card(p, i, 12, "c", { from: 1 }),
      ...card(p, i, 72, "c", { from: 1 }),
    ]),
    ...onlyA.flatMap((p, i) => card(p, both.length + i, 12, "a", { from: 1 })),
    ...onlyB.flatMap((p, i) => card(p, both.length + onlyA.length + i, 72, "b", { from: 1 })),
  ];
  // The ring at the end goes round every column, or round the shared ones.
  parts.push(ringBox(x(0) - 6, 4, (ringAll ? all : both).length * wide + 6, 114, { from: 2 }));
  return { d: drawn(124, alt, parts, { taps: [[170, 62]] }), pa, pb, both, all };
}

function lowest(s: Setting): HowTo | null {
  const w = words8(s).common;
  const mine = numbersIn(s.own.prompt);
  // 6 and 18: the bigger number is a multiple of the smaller one, as in the child's own question.
  const inside = isInside(mine);
  const [low1, high1] = [Math.min(...mine), Math.max(...mine)];
  const ownLow = Number(s.own.answer.replace(/\D/g, ""));
  const ownPair = () => (low1 < high1 ? { a: low1, b: high1, low: ownLow } : null);
  const picked = ownOr(s, ownPair, () => {
    const g = randomInt(s.rng, inside ? 4 : 2, inside ? 12 : 6);
    const [x, y] = pick(s.rng, inside ? INSIDE : APART);
    return g * x * y <= 72 ? { a: g * x, b: g * y, low: g * x * y } : null;
  });
  if (!picked) return null;
  const { a, b, low } = picked;
  const [A, B, L] = [f(a), f(b), f(low)];
  const { d, last, rows } = blocks(a, b, low, w.altBlocks(A, B));
  const on = stepOn(d);
  // A number where only one row ends.
  const lone = inside ? a : rows[1].find((n) => n % a !== 0)!;
  const c = cards(a, b, w.altPrimes(A, B), true);
  const at = stepOn(c.d);
  // 99 and 69 have to be counted 23 times: then the primes come first.
  const long = Number(s.own.answer.replace(/\D/g, "")) / Math.max(...mine) > 6;
  const byBlocks = [
    on(w.start(A, B), 0),
    on(w.laid(A, list(rows[0]), B, list(rows[1])), last, { tap: w.tapLay }),
    on(
      w.meet(L),
      last + 1,
      long
        ? {}
        : {
            before: upToLit(d, last),
            ...ask(s.rng, w.askMeet, L, [
              [f(2 * low), w.tooLate(f(2 * low), L)],
              [f(lone), w.onlyOne(f(lone), inside ? B : A)],
            ]),
          },
    ),
    on(
      inside ? w.lowestSelf(B, A, L) : w.lowest(L, f(2 * low)),
      last + 1,
      // As the second way the lowest one is known: then what 'lowest' and 'common' mean.
      long
        ? ask(s.rng, w.askAlso, f(2 * low), [
            [f(lone), w.onlyOne(f(lone), A)],
            [L, w.lowestItself(L)],
          ])
        : {},
    ),
    show(long ? w.yoursLong : w.yoursLcm),
  ];
  // Nothing is shared by 4 and 9: then there is nothing to match.
  const byPrimes = !c.both.length
    ? []
    : [
        at(w.apart(`${A} = ${times(c.pa)}`, `${B} = ${times(c.pb)}`), 0),
        at(w.matched(times(c.both)), 1, { tap: w.tapMatch }),
        at(w.lcmIs(`${times(c.all)} = ${L}`), 2, {
          before: upToLit(c.d, 1),
          ...ask(s.rng, w.askLcm, times(c.all), [
            [times([...c.all, ...c.both].sort((p, q) => p - q)), w.sharedTwice],
            [times(c.both), w.onlyShared],
          ]),
        }),
        show(w.yoursPrimesLcm),
      ];
  return {
    prompt: s.m.mq.lcmOf(A, B),
    answer: L,
    ...(long ? { steps: byPrimes, another: byBlocks } : { steps: byBlocks, another: byPrimes }),
  };
}

/** Two ribbons, whole; then in small pieces; then in the longest pieces that fit. */
function ribbons(a: number, b: number, small: number, big: number, alt: string): Drawn {
  const unit = 316 / b;
  const parts: Part[] = [a, b].flatMap((n, r) => {
    const y = r ? 92 : 28;
    const ink = r ? "b" : "a";
    const cut = (p: number, when: object): Part[] =>
      upTo(1, n / p).flatMap((k) => [
        box(ink, 10 + (k - 1) * p * unit, y, p * unit - 3, 34, when),
        ...(p * unit > 24 ? [text([10 + (k - 0.5) * p * unit, y + 17], f(p), 16, when)] : []),
      ]);
    return [
      text([b > 99 ? 34 : 26, y - 12], `${f(n)} cm`, 17, { ink: "soft" }),
      box(ink, 10, y, n * unit - 3, 34, { to: r }),
      ...cut(small, { from: r + 1, to: 2 }),
      ...cut(big, { from: 3 }),
    ];
  });
  return drawn(134, alt, parts, {
    taps: [
      [10 + (a * unit) / 2, 45],
      [170, 109],
    ],
  });
}

function highest(s: Setting): HowTo | null {
  const w = words8(s).common;
  const mine = numbersIn(s.own.prompt).sort((p, q) => p - q);
  const inside = isInside(mine);
  const ownH = Number(s.own.answer);
  const ownPair = () =>
    ownH > 1 && mine[0] < mine[1] ? { h: ownH, a: mine[0], b: mine[1] } : null;
  const picked = ownOr(s, ownPair, () => {
    const h = pick(s.rng, [4, 6, 8, 9, 10, 12]);
    const [x, y] = pick(s.rng, inside ? INSIDE : APART);
    return h * y <= 60 ? { h, a: h * x, b: h * y } : null;
  });
  if (!picked) return null;
  const { h, a, b } = picked;
  const small = primesOf(h)[0];
  const [A, B, H, P] = [a, b, h, small].map(f);
  // Longer, but it fits into one of the two only.
  const wrong =
    pick(
      s.rng,
      upTo(h + 1, inside ? b : a).filter((q) => (a % q === 0) !== (b % q === 0)),
    ) ?? h + 1;
  const [one, other] = a % wrong === 0 ? [a, b] : [b, a];
  const fits = (n: number, p: number) => `${f(n)} ÷ ${f(p)} = ${f(n / p)}`;
  const on = stepOn(ribbons(a, b, small, h, w.altRibbons(`${A} cm`, `${B} cm`)));
  const c = cards(a, b, w.altPrimes(A, B), false);
  const at = stepOn(c.d);
  return {
    prompt: s.m.mq.hcfOf(A, B),
    answer: H,
    steps: [
      on(w.ribbons(A, B), 0),
      // A prime number has no smaller pieces to try first.
      ...(small < h ? [on(w.cut(P, fits(a, small), fits(b, small)), 2, { tap: w.tapCut(P) })] : []),
      on(w.longest(H, fits(a, h), fits(b, h)), 3, {
        ...ask(s.rng, w.askLongest, `${H} cm`, [
          [`${P} cm`, w.longerFits(P)],
          [
            `${f(wrong)} cm`,
            wrong > a
              ? w.tooLong(`${f(wrong)} cm`, `${A} cm`)
              : w.fitsOne(f(wrong), f(one), f(other), f(other % wrong)),
          ],
        ]),
      }),
      on(inside ? w.highestSelf(A, B, H) : w.highest(H), 3),
      show(w.yoursHcf),
    ],
    another: [
      at(w.apart(`${A} = ${times(c.pa)}`, `${B} = ${times(c.pb)}`), 0),
      at(w.matched(times(c.both)), 1, { tap: w.tapMatch }),
      at(w.hcfIs(`${times(c.both)} = ${H}`), 2, {
        before: upToLit(c.d, 1),
        ...ask(s.rng, w.askHcf, times(c.both), [
          [times(c.all), w.tooMany],
          ...(c.both.length > 1 ? [[f(c.both[0]), w.shareMore] as [string, string]] : []),
        ]),
      }),
      show(w.yoursPrimesHcf),
    ],
  };
}

export function howToCommon(s: Setting): HowTo | null {
  const [a, b] = numbersIn(s.own.prompt);
  if (!a || !b) return null;
  return asksHcf(s.own.prompt) ? highest(s) : lowest(s);
}
