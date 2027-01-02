/**
 * Draft lessons: a fraction of an amount, the same fraction in smaller parts, which fraction is
 * bigger, and multiplying with fractions (Grades 3 to 7). See index.ts: AI-written, AI-checked only.
 *
 * A bar that the child cuts and colours; the other way is another picture (dealing, beads, a line).
 * Rows with `words` (Grade 3) say "three quarters", never 3/4: CAPS Foundation Phase p. 9.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import {
  arrow,
  box,
  count,
  disc,
  drawn,
  open,
  ringBox,
  slice,
  text,
  upToLit,
  type Drawn,
  type Part,
  type P,
} from "./draw";
import { numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { words4 } from "./kit-4";

type When = { from?: number; to?: number };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const fr = (n: number, d: number) => `${n}/${d}`;
const X = 20;
const LONG = 300;

/** Lines across a bar that cut it into `n` equal parts. */
const cuts = (n: number, y: number, h: number, when: When = {}, ink: Part["ink"] = "line") =>
  upTo(1, n - 1).map((i) =>
    open(
      ink,
      [
        [X + (LONG * i) / n, y],
        [X + (LONG * i) / n, y + h],
      ],
      when,
    ),
  );
const middleOf = (i: number, n: number) => X + (LONG * (i + 0.5)) / n;
/** A number line from 0 to `wholes`, with `d` small steps in every whole. */
const lineOf = (wholes: number, d: number, y: number): Part[] => [
  open("line", [
    [X, y],
    [X + LONG, y],
  ]),
  ...upTo(0, wholes * d).map((i) =>
    open(i % d ? "thin" : "line", [
      [X + (LONG * i) / (wholes * d), y - (i % d ? 7 : 12)],
      [X + (LONG * i) / (wholes * d), y + (i % d ? 7 : 12)],
    ]),
  ),
  ...upTo(0, wholes).map((i) => text([X + (LONG * i) / wholes, y + 30], f(i), 20)),
];

// ---------- 3/5 of 60 ----------

type Params = { denominators?: number[]; max?: number; words?: boolean; maxFactor?: number };
const listOf = (s: Setting) =>
  ((s.params as Params | null)?.denominators ?? [2, 3, 4]).filter((d) => d >= 2);

export function howToFractionOf(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const p = (s.params ?? {}) as Params;
  const w = words4(s).fractionOf;
  const list = listOf(s);
  const nameOf = (n: number, d: number) => (p.words ? m.mq.fractionName(n, d) : fr(n, d));
  const top = own.prompt.match(/(\d+)\/(\d+)/);
  const ownFraction: [number, number] | undefined = top
    ? [Number(top[1]), Number(top[2])]
    : list
        .flatMap((d) => upTo(1, d - 1).map((n): [number, number] => [n, d]))
        .find(([n, d]) => own.prompt.includes(`${m.mq.fractionName(n, d)} `));
  if (!ownFraction) return null;
  const [ownN, ownD] = ownFraction;
  const ownWhole = numbersIn(own.prompt).at(-1)!;
  const max = p.max ?? 40;
  const small = ownWhole / ownD <= 10 || p.words;
  const ownParts = () =>
    ownWhole > 0 && ownWhole % ownD === 0 ? { n: ownN, d: ownD, one: ownWhole / ownD } : null;
  const found = ownOr(s, ownParts, () => {
    const d = pick(
      rng,
      list.filter((x) => x <= 8 && (ownN === 1 || x > 2)),
    );
    if (!d) return null;
    const n = ownN === 1 ? 1 : randomInt(rng, 2, d - 1);
    const most = Math.floor(max / d);
    const one = small
      ? randomInt(rng, 2, Math.min(6, most))
      : randomInt(rng, 11, Math.min(99, most));
    if (one % 10 === 0 || one === d || one === n || d * one === ownWhole) return null;
    return { n, d, one };
  });
  if (!found) return null;
  const { n, d, one } = found;
  const whole = d * one;
  const [name, unit, N, D, O, W, A] = [
    nameOf(n, d),
    nameOf(1, d),
    ...[n, d, one, whole, n * one].map(f),
  ];

  const bar = drawn(
    150,
    w.altBar(W, D),
    [
      text([170, 18], W, 26),
      box("pale", X, 40, LONG, 62),
      ...upTo(0, n - 1).map((i) => box("a", X + (LONG * i) / d, 40, LONG / d, 62, { from: 3 + i })),
      ...cuts(d, 40, 62, { from: 1 }),
      ...upTo(0, d - 1).map((i) =>
        text([middleOf(i, d), 71], O, Math.min(26, LONG / d / 1.7), { from: 2 }),
      ),
      text([170, 128], n > 1 ? `${N} × ${O} = ${A}` : A, 26, { ink: "lit", from: 2 + n }),
    ],
    { taps: [[170, 71], [170, 71], ...upTo(0, n - 1).map((i): P => [middleOf(i, d), 71])] },
  );
  const byTop = n > 1 && whole % n === 0 ? whole / n : 0;
  const steps: DoStep[] = [
    show(w.whole(name, W), bar),
    show(w.cut(D, unit), upToLit(bar, 1), { tap: w.tapCut(D) }),
    show(w.each(`${W} ÷ ${D} = ${O}`, O), upToLit(bar, 2), {
      before: upToLit(bar, 1),
      ...ask(rng, w.askEach(W, D), O, [
        [f(whole - d), w.takenAway(D)],
        byTop ? [f(byTop), w.sharedByTop(N, D)] : [f(one + 1), w.tooMuch(D, f(one + 1), W)],
      ]),
    }),
    show(n > 1 ? w.take(N, `${N} × ${O} = ${A}`) : w.takeOne(O), upToLit(bar, 2 + n), {
      tap: w.tapTake(N),
    }),
    show(p.words ? w.yoursWords : w.yours),
  ];

  const wide = 328 / d;
  const at = (i: number) => 6 + wide * (i + 0.5);
  if (small) {
    // Deal one thing to every group, round after round, until nothing is left.
    const r = Math.min(9, wide / 2 - 5);
    const pile = (i: number): P => [170 + ((i % 12) - 5.5) * 20, 150 + Math.floor(i / 12) * 18];
    const deal = drawn(
      218,
      w.altDeal(W, D),
      [
        ...upTo(0, d - 1).map((i) => box("pale", at(i) - wide / 2 + 2, 6, wide - 4, 124)),
        ...upTo(0, whole - 1).map((i) => disc("b", pile(i), 7, { to: Math.floor(i / d) })),
        ...upTo(1, one).flatMap((k) =>
          upTo(0, d - 1).map((i) => disc("b", [at(i), 20 + (k - 1) * 19.5], r, { from: k })),
        ),
        ringBox(6, 2, Math.max(30, wide * n), 132, { from: one + 1 }),
      ],
      { taps: [...upTo(1, one).map((): P => [170, 160]), [(6 + wide * n) / 2, 66]] },
    );
    return {
      prompt: m.mq.fractionOfNumber(name, W),
      answer: String(n * one),
      steps,
      // A box holds six, one under the other, and the pile four rows of twelve.
      another:
        one > 6 || whole > 48
          ? []
          : [
              show(w.deal(W, D), deal),
              show(w.dealt(O, unit), upToLit(deal, one), { tap: w.tapDeal }),
              show(
                n > 1
                  ? w.groups(
                      N,
                      `${upTo(1, n)
                        .map(() => O)
                        .join(" + ")} = ${A}`,
                    )
                  : w.oneGroup(O),
                upToLit(deal, one + 1),
                { tap: w.tapRing(N) },
              ),
              show(w.yoursDeal),
            ],
    };
  }
  // An easy amount in every part first; then share what is left.
  const [tens, ones] = [Math.floor(one / 10) * 10, one % 10];
  const rest = whole - d * tens;
  const easy = drawn(
    170,
    w.altEasy(W, D),
    [
      ...upTo(0, d - 1).flatMap((i) => [
        box("pale", at(i) - wide / 2 + 2, 6, wide - 4, 96),
        text([at(i), 32], f(tens), Math.min(24, wide * 0.5), { from: 1 }),
        text([at(i), 72], `+ ${f(ones)}`, Math.min(22, wide * 0.42), { from: 2 }),
      ]),
      text([170, 134], w.left(W), 22, { ink: "lit", to: 0 }),
      text([170, 134], w.left(f(rest)), 22, { ink: "lit", from: 1, to: 1 }),
      text([170, 134], w.left("0"), 22, { ink: "lit", from: 2, to: 2 }),
      ringBox(4, 2, Math.min(332, wide * n + 2), 104, { from: 3 }),
    ],
    {
      taps: [
        [170, 54],
        [170, 54],
        [6 + (wide * n) / 2, 54],
      ],
    },
  );
  return {
    prompt: m.mq.fractionOfNumber(name, W),
    answer: String(n * one),
    steps,
    // 20 in every part is easy already: nothing is left to share.
    another: !ones
      ? []
      : [
          show(w.easyFirst(D), easy),
          show(
            w.easyDone(f(tens), `${D} × ${f(tens)} = ${f(d * tens)}`, f(rest), f(ones)),
            upToLit(easy, 2),
            {
              tap: w.tapEasy,
            },
          ),
          show(
            n > 1
              ? w.easyTake(N, `${f(n * tens)} + ${f(n * ones)} = ${A}`)
              : w.easyOne(`${f(tens)} + ${f(ones)} = ${A}`),
            upToLit(easy, 3),
            { tap: w.tapEasyTake(N) },
          ),
          show(w.yoursEasy),
        ],
  };
}

// ---------- 2/3 = □/12 ----------

export function howToEquivalent(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const p = (s.params ?? {}) as Params;
  const w = words4(s).equivalent;
  const x = /(\d+)\/(\d+) = (□|\d+)\/(□|\d+)/.exec(own.prompt);
  if (!x && !p.words) return null;
  const topAsked = !x || x[3] === "□";
  const list = p.words ? [2, 3, 4] : listOf(s).filter((d) => d <= 8);
  const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const inWords = (n: number, d: number, k: number) =>
    m.mq.fillBox(`${capital(m.mq.fractionName(n, d))} = □ ${m.mq.fractionPlural(d * k)}`);
  const ownParts = () => {
    const all = x
      ? [{ n: +x[1], d: +x[2], k: topAsked ? +x[4] / +x[2] : +x[3] / +x[1] }]
      : list.flatMap((d) => upTo(1, d - 1).map((n) => ({ n, d, k: 2 })));
    return (
      all.find(
        ({ n, d, k }) =>
          Number.isInteger(k) && k > 1 && d * k <= 36 && (x || own.prompt === inWords(n, d, k)),
      ) ?? null
    );
  };
  const found = ownOr(s, ownParts, () => {
    const d = pick(rng, list);
    const n = randomInt(rng, 1, d - 1);
    const k = p.words ? 2 : randomInt(rng, 2, Math.min(5, Math.max(3, p.maxFactor ?? 4)));
    const same = x
      ? fr(n, d) === fr(+x[1], +x[2])
      : own.prompt.toLowerCase().includes(m.mq.fractionName(n, d));
    // As hard as the child's own: one part coloured, or more.
    if (x && d > 2 && (n === 1) !== (+x[1] === 1)) return null;
    // Every number in the lesson may mean only one thing.
    const all = [n * k, d * k, d];
    return same || d * k > 24 || k === n || k === d || all.includes(1) ? null : { n, d, k };
  });
  if (!found) return null;
  const { n, d, k } = found;
  const [N, D, K, NK, DK] = [n, d, k, n * k, d * k].map(f);
  const small = LONG / (d * k);
  const [a, b] = p.words
    ? [m.mq.fractionName(n, d), m.mq.fractionName(n * k, d * k)]
    : [fr(n, d), fr(n * k, d * k)];
  const equal = capital(`${a} = ${b}`);
  const kind = p.words ? m.mq.fractionPlural(d * k) : "";

  /** Two strips of the same length. Below, the parts are cut smaller; every tap counts one part. */
  const strips = (all: boolean): Drawn =>
    drawn(
      176,
      w.altStrips(a, K),
      [
        box("pale", X, 14, LONG, 46),
        box("a", X, 14, (LONG * n) / d, 46),
        ...cuts(d, 14, 46),
        box("pale", X, 84, LONG, 46),
        // A missing top number: colour while counting. A missing bottom number: that is known.
        ...(all
          ? upTo(1, n).map((i) =>
              box("a", X + (LONG * (i - 1)) / d, 84, LONG / d, 46, { from: 1 + i }),
            )
          : [box("a", X, 84, (LONG * n) / d, 46)]),
        ...(all ? cuts(d * k, 84, 46, { from: 1 }, "thin") : []),
        ...(all
          ? []
          : upTo(1, d).flatMap((i) =>
              upTo(1, k - 1).map((j) =>
                open(
                  "thin",
                  [
                    [X + (LONG * (i - 1)) / d + j * small, 84],
                    [X + (LONG * (i - 1)) / d + j * small, 130],
                  ],
                  { from: i <= n ? 0 : 1 + i },
                ),
              ),
            )),
        ...cuts(d, 84, 46),
        ...upTo(1, all ? n : d).map((i) =>
          count([middleOf(i - 1, d), 152], i * k, { from: 1 + i }),
        ),
      ],
      { taps: [[170, 107], ...upTo(1, all ? n : d).map((i): P => [middleOf(i - 1, d), 107])] },
    );
  const pic = strips(topAsked);
  const wordSteps = (): DoStep[] => [
    show(w.sameLongWords(a, kind), pic),
    show(w.cutWords(DK, kind), upToLit(pic, 1), { tap: w.tapCutWords }),
    show(w.sameWords(equal), upToLit(pic, 1 + n), {
      before: upToLit(pic, 1),
      ...ask(rng, w.askWords(a, kind), NK, [
        [N, w.smallNow],
        [DK, w.onlyColoured],
      ]),
    }),
    show(w.yoursWords),
  ];
  const steps: DoStep[] = p.words
    ? wordSteps()
    : topAsked
      ? [
          show(w.sameLong(a, DK), pic),
          show(w.cutEach(`${DK} ÷ ${D} = ${K}`, K), upToLit(pic, 1), {
            before: pic,
            ...ask(rng, w.askCut(D, DK), K, [
              [f(d * k - d), w.howManyMore(D)],
              [DK, w.allOfThem(D)],
            ]),
          }),
          show(w.countTop(N, `${N} × ${K} = ${NK}`), upToLit(pic, 1 + n), { tap: w.tapColoured }),
          show(w.same(equal, K), upToLit(pic, 1 + n)),
          show(w.yoursTop),
        ]
      : [
          show(w.sameColour(a, NK), pic),
          show(w.under(`${NK} ÷ ${N} = ${K}`, K), upToLit(pic, 1), {
            before: pic,
            ...ask(rng, w.askUnder(N, NK), K, [
              ...(n > 1 ? [[f(n * k - n), w.howManyMore(N)] as [string, string]] : []),
              ...(n > 1 ? [[NK, w.allOfThem(N)] as [string, string]] : []),
              ...(n > 1 ? [] : [[f(k + 1), w.countAgain] as [string, string]]),
            ]),
          }),
          show(w.countAll(D, `${D} × ${K} = ${DK}`), upToLit(pic, 1 + d), { tap: w.tapAll }),
          show(w.same(equal, K), upToLit(pic, 1 + d)),
          show(w.yoursBottom),
        ];

  let another: DoStep[];
  if (p.words) {
    const c: P = [170, 88];
    const cover = drawn(
      178,
      w.altCover(a),
      [
        disc("pale", c, 80),
        ...upTo(0, d - 1).map((i) => slice(i < n ? "b" : "pale", c, 80, i, d)),
        ...upTo(1, n * k).flatMap((i) => [
          slice("a", c, 80, i - 1, d * k, { from: i }),
          count(
            [
              Math.round(170 + 52 * Math.sin((2 * Math.PI * (i - 0.5)) / (d * k))),
              Math.round(88 - 52 * Math.cos((2 * Math.PI * (i - 0.5)) / (d * k))),
            ],
            i,
            { from: i },
          ),
        ]),
      ],
      {
        taps: upTo(1, n * k).map((i): P => [
          Math.round(170 + 52 * Math.sin((2 * Math.PI * (i - 0.5)) / (d * k))),
          Math.round(88 - 52 * Math.cos((2 * Math.PI * (i - 0.5)) / (d * k))),
        ]),
      },
    );
    another = [
      show(w.cover(a, kind), cover),
      show(w.covered(NK, a), upToLit(cover, n * k), { tap: w.tapCover(kind) }),
      show(w.sameWords(equal), upToLit(cover, n * k)),
      show(w.yoursCover),
    ];
  } else {
    // Beads: the same pattern row after row.
    const step = Math.min(34, 190 / d);
    const y = (i: number) => 48 + (i - 1) * 34;
    const bead = (j: number) => 170 + (j - (d - 1) / 2) * step;
    const beads = drawn(
      Math.max(130, k * 34 + 38),
      w.altBeads(N, D),
      [
        text([42, 14], w.coloured, 16, { ink: "soft" }),
        text([312, 14], w.all, 16, { ink: "soft" }),
        ...upTo(1, k).flatMap((i) => [
          ...upTo(0, d - 1).map((j) =>
            disc(j < n ? "a" : "pale", [bead(j), y(i)], step / 2 - 3, { from: i - 1 }),
          ),
          text([42, y(i)], f(i * n), 20, { from: i - 1 }),
          text([312, y(i)], f(i * d), 20, { ink: "soft", from: i - 1 }),
        ]),
      ],
      { taps: upTo(2, k).map((i): P => [170, y(i)]) },
    );
    another = [
      show(w.beads(N, D), beads),
      show(topAsked ? w.untilAll(K, DK) : w.untilColoured(K, NK), upToLit(beads, k - 1), {
        tap: topAsked ? w.tapRowsAll(DK) : w.tapRowsColoured(NK),
      }),
      show(w.beadsSame(NK, DK, equal), upToLit(beads, k - 1)),
      show(topAsked ? w.yoursBeadsTop : w.yoursBeadsBottom),
    ];
  }
  return {
    prompt: m.mq.fillBox(
      p.words ? `${capital(a)} = □ ${kind}` : topAsked ? `${a} = □/${d * k}` : `${a} = ${n * k}/□`,
    ),
    answer: String(topAsked ? n * k : d * k),
    steps,
    another,
  };
}

// ---------- Which fraction is bigger? ----------

type Frac = [number, number];
const size = ([n, d]: Frac) => n / d;

export function howToCompareFractions(s: Setting): HowTo | null {
  const { rng, own } = s;
  const w = words4(s).compare;
  const mine = (own.choices ?? []).map((c): Frac => c.split("/").map(Number) as Frac);
  if (mine.length !== 2 || mine.some(([n, d]) => !n || !d)) return null;
  const same = mine[0][1] === mine[1][1];
  const units = !same && mine.every(([n]) => n === 1);
  const half = (a: Frac, b: Frac) => (size(a) - 0.5) * (size(b) - 0.5) <= 0 && size(a) !== size(b);
  const list = listOf(s).filter((d) => d <= 12);
  const ownPair = (): [Frac, Frac] | null => {
    // The bigger parts stand on top: they are the ones that are cut.
    const [a, b] = same || units ? mine : [...mine].sort((p, q) => p[1] - q[1]);
    const fits = same || units || b[1] % a[1] === 0;
    return fits && size(a) !== size(b) ? [a, b] : null;
  };
  const found = ownOr(s, ownPair, (): [Frac, Frac] | null => {
    const d1 = pick(rng, list);
    let pair: [Frac, Frac];
    if (same) {
      if (d1 < 4) return null;
      pair = [
        [randomInt(rng, 1, d1 - 1), d1],
        [randomInt(rng, 1, d1 - 1), d1],
      ];
    } else if (units) {
      pair = [
        [1, d1],
        [1, pick(rng, list)],
      ];
      if (Math.abs(d1 - pair[1][1]) < 2 || Math.max(d1, pair[1][1]) > 8) return null;
    } else {
      const d2 = pick(rng, list);
      if (d2 <= d1 || d2 % d1 !== 0) return null;
      pair = [
        [randomInt(rng, 1, d1 - 1), d1],
        [randomInt(rng, 1, d2 - 1), d2],
      ];
      if (pair[1][0] === 1 && pair[0][0] === 1) return null;
      if (half(...pair) !== half(mine[0], mine[1])) return null;
    }
    const gap = Math.abs(size(pair[0]) - size(pair[1]));
    if (gap < 0.08 || (!units && gap > 0.45)) return null;
    if (pair.some((q) => mine.some((o) => fr(...o) === fr(...q)))) return null;
    return rng() < 0.5 && !(!same && !units) ? [pair[1], pair[0]] : pair;
  });
  if (!found) return null;
  const [a, b] = found;
  const big = size(a) > size(b) ? a : b;
  const [ta, tb, tBig] = [fr(...a), fr(...b), fr(...big)];
  const other = big === a ? b : a;
  const L = 62;
  const len = 262;
  const strip = (q: Frac, y: number, colour: When, cut: When, whole: When = {}): Part[] => [
    text([28, y + 23], fr(...q), 20),
    box("pale", L, y, len, 46, whole),
    box("a", L, y, (len * q[0]) / q[1], 46, colour),
    ...upTo(1, q[1] - 1).map((i) =>
      open(
        "line",
        [
          [L + (len * i) / q[1], y],
          [L + (len * i) / q[1], y + 46],
        ],
        cut,
      ),
    ),
  ];
  const tapsAt: P[] = [
    [L + len / 2, 37],
    [L + len / 2, 107],
  ];
  const choice = (question: string, tip: string) =>
    ({
      choose: {
        question,
        right: big === a ? 0 : 1,
        options: [a, b].map((q) => (q === big ? { text: fr(...q) } : { text: fr(...q), tip })),
      },
    }) satisfies Partial<DoStep>;

  // The number line: a mark above it for one, below it for the other.
  const mark = (q: Frac, k: number, up: boolean): Part[] => {
    const x = X + LONG * size(q);
    return [
      disc("spot", [x, 80], 9, { from: k }),
      text([x, up ? 34 : 134], fr(...q), 22, { ink: "lit", from: k }),
    ];
  };
  const numberLine = (d: number, withHalf: boolean): Drawn =>
    drawn(
      176,
      w.altLine(ta, tb),
      [
        open("line", [
          [X, 80],
          [X + LONG, 80],
        ]),
        ...upTo(0, d).map((i) =>
          open(i % d ? "thin" : "line", [
            [X + (LONG * i) / d, 72],
            [X + (LONG * i) / d, 88],
          ]),
        ),
        text([X, 108], "0", 20),
        text([X + LONG, 108], "1", 20),
        ...(withHalf
          ? [
              open("fold", [
                [170, 50],
                [170, 110],
              ]),
              text([170, 18], w.half, 17, { ink: "soft" }),
            ]
          : []),
        ...mark(a, 1, true),
        ...mark(b, 2, false),
      ],
      {
        taps: [
          [X + LONG * size(a), 80],
          [X + LONG * size(b), 80],
        ],
      },
    );
  const base = { prompt: w.prompt(ta, tb), answer: tBig };

  if (same) {
    const d = f(a[1]);
    const pic = drawn(
      136,
      w.altStrips(ta, tb),
      [...strip(a, 14, { from: 1 }, {}), ...strip(b, 84, { from: 2 }, {})],
      { taps: tapsAt },
    );
    const line = numberLine(a[1], false);
    return {
      ...base,
      steps: [
        show(w.equalParts(d), pic),
        show(w.colour(f(a[0]), f(b[0])), upToLit(pic, 2), { tap: w.tapColour }),
        show(w.moreParts(tBig), upToLit(pic, 2), choice(w.longer, w.lookEnd)),
        show(w.yoursSame),
      ],
      another: [
        show(w.lineSame(d), line),
        show(w.walked(f(a[0]), f(b[0])), upToLit(line, 2), { tap: w.tapLine }),
        show(w.further(tBig), upToLit(line, 2)),
        show(w.yoursLine),
      ],
    };
  }
  if (units) {
    const pic = drawn(
      136,
      w.altStrips(ta, tb),
      [...strip(a, 14, { from: 1 }, { from: 1 }), ...strip(b, 84, { from: 2 }, { from: 2 })],
      { taps: tapsAt },
    );
    const c: P[] = [
      [88, 84],
      [252, 84],
    ];
    const pizzas = drawn(
      190,
      w.altPizzas(f(a[1]), f(b[1])),
      [a, b].flatMap((q, i) => [
        disc("b", c[i], 66, { to: i }),
        ...upTo(0, q[1] - 1).map((j) => slice(j ? "b" : "a", c[i], 66, j, q[1], { from: i + 1 })),
        text([c[i][0], 172], w.friends(f(q[1])), 18),
      ]),
      { taps: c },
    );
    return {
      ...base,
      steps: [
        show(w.sameStrips, pic),
        show(w.cutBoth(f(a[1]), f(b[1])), upToLit(pic, 2), { tap: w.tapCut }),
        show(
          w.fewerParts(f(big[1]), tBig),
          upToLit(pic, 2),
          choice(w.longer, w.moreMeansSmaller(f(other[1]))),
        ),
        show(w.yoursUnit),
      ],
      another: [
        show(w.sharePizza(f(a[1]), f(b[1])), pizzas),
        show(w.pieces, upToLit(pizzas, 2), { tap: w.tapPizza }),
        show(w.fewerFriends(tBig), upToLit(pizzas, 2)),
        show(w.yoursPizza),
      ],
    };
  }
  // One bottom number fits into the other: cut the big parts smaller.
  const k = b[1] / a[1];
  const as = fr(a[0] * k, b[1]);
  const pic = drawn(
    136,
    w.altStrips(ta, tb),
    [
      ...strip(a, 14, {}, {}),
      ...upTo(1, b[1] - 1).map((i) =>
        open(
          i % k ? "fold" : "line",
          [
            [L + (len * i) / b[1], 14],
            [L + (len * i) / b[1], 60],
          ],
          { from: 1 },
        ),
      ),
      ...strip(b, 84, {}, {}),
    ],
    { taps: tapsAt },
  );
  const sides = half(a, b);
  const line = numberLine(b[1], sides);
  const side = (q: Frac) =>
    2 * q[0] === q[1]
      ? w.isHalf(fr(...q))
      : size(q) > 0.5
        ? w.overHalf(fr(...q))
        : w.underHalf(fr(...q));
  return {
    ...base,
    steps: [
      show(w.notEqual, pic),
      show(w.cutSmall(f(k)), upToLit(pic, 1), { tap: w.tapCutTop }),
      show(
        w.nowCount(ta, as),
        upToLit(pic, 1),
        ask(rng, w.askSmall(ta, f(b[1])), as, [
          [fr(a[0], b[1]), w.smallerParts],
          [fr(a[0] + k, b[1]), w.countColoured],
        ]),
      ),
      show(w.sameNow(fr(big === a ? a[0] * k : b[0], b[1]), tBig), upToLit(pic, 1)),
      show(w.yoursRelated),
    ],
    another: [
      show(sides ? w.halfFirst : w.lineBoth, line),
      show(sides ? `${side(a)} ${side(b)}` : w.lineMarks(ta, tb), upToLit(line, 2), {
        tap: w.tapLine,
      }),
      show(w.further(tBig), upToLit(line, 2)),
      show(sides ? w.yoursHalf : w.yoursLine),
    ],
  };
}

// ---------- Multiplying with fractions (Grade 7) ----------

/** 10/4 as "2 1/2". */
function neat(n: number, d: number): string {
  const [whole, rest] = [Math.floor(n / d), n % d];
  const g = gcd(rest, d);
  const part = rest ? fr(rest / g, d / g) : "";
  return [whole ? f(whole) : "", part].filter(Boolean).join(" ");
}

export function howToMultiplyFractions(s: Setting): HowTo | null {
  const whole = /^(\d+) × (\d+)\/(\d+) = \?$/.exec(s.own.prompt);
  const both = /^(\d+)\/(\d+) × (\d+)\/(\d+) = \?$/.exec(s.own.prompt);
  if (whole) return timesWhole(s, whole.slice(1).map(Number));
  return both ? partOfPart(s, both.slice(1).map(Number)) : null;
}

function timesWhole(s: Setting, [ownK, ownN, ownD]: number[]): HowTo | null {
  const { rng } = s;
  const w = words4(s).times;
  const list = listOf(s).filter((d) => d >= 3 && d <= 6);
  const over = ownK * ownN > ownD;
  const simpler = gcd(ownK * ownN, ownD) > 1;
  const even = (ownK * ownN) % ownD === 0;
  const make = (strict: boolean) => () => {
    const d = pick(rng, list.length ? list : [3, 4]);
    const n = randomInt(rng, 1, d - 1);
    const k = randomInt(rng, 2, 5);
    const t = k * n;
    if (t > 14 || k === n || (k === d && !even) || (k === ownK && n === ownN && d === ownD))
      return null;
    if (strict && (t > d !== over || gcd(t, d) > 1 !== simpler || (t % d === 0) !== even))
      return null;
    return { n, d, k, t };
  };
  const found = s.exact
    ? { n: ownN, d: ownD, k: ownK, t: ownK * ownN }
    : (search(make(true)) ?? search(make(false)));
  if (!found) return null;
  const { n, d, k, t } = found;
  const [N, K, T] = [n, k, t].map(f);
  const [one, piece, all] = [fr(n, d), fr(1, d), fr(t, d)];
  const answer = neat(t, d);
  const [wholes, rest] = [Math.floor(t / d), t % d];
  const mixed = rest ? [wholes ? f(wholes) : "", fr(rest, d)].filter(Boolean).join(" ") : f(wholes);
  const g = rest ? gcd(rest, d) : 1;
  const [x0, len, high] = [44, 236, 24];
  const barAt = (i: number, coloured: (j: number) => When | null, y: number): Part[] => [
    ...upTo(0, d - 1).flatMap((j) => {
      const when = coloured(j);
      const cell = (ink: "a" | "pale", q: When = {}) =>
        box(ink, x0 + (len * j) / d, y, len / d, high, q);
      return when ? [cell("pale"), cell("a", when)] : [cell("pale")];
    }),
  ];
  const y = (i: number) => 8 + i * 33;
  const bars = drawn(
    k * 33 + 8,
    w.altBars(K, one),
    upTo(0, k - 1).flatMap((i) => [
      ...barAt(i, (j) => (j < n ? { from: i + 1 } : null), y(i)),
      count([312, y(i) + high / 2], (i + 1) * n, { from: i + 1 }),
    ]),
    { taps: upTo(0, k - 1).map((i): P => [x0 + len / 2, y(i) + high / 2]) },
  );
  const full = Math.ceil(t / d);
  const pushed = drawn(
    Math.max(80, full * 33 + 8),
    w.altPushed(all),
    upTo(0, full - 1).flatMap((i) => barAt(i, (j) => (i * d + j < t ? {} : null), y(i))),
  );
  const ticks = Math.max(1, full);
  const px = (i: number) => X + (LONG * i) / (ticks * d);
  const line = drawn(
    150,
    w.altLine(one),
    [
      ...lineOf(ticks, d, 92),
      ...upTo(1, k).flatMap((i): Part[] => [
        arrow(
          [
            [px((i - 1) * n), 78],
            [(px((i - 1) * n) + px(i * n)) / 2, 50],
            [px(i * n), 78],
          ],
          { from: i },
        ),
        count([(px((i - 1) * n) + px(i * n)) / 2, 28], i, { from: i }),
      ]),
    ],
    { taps: upTo(1, k).map((i): P => [Math.max(14, Math.min(326, px(i * n))), 80]) },
  );
  const simple = g > 1 ? w.simpler(fr(rest, d), fr(rest / g, d / g), answer) : null;
  return {
    prompt: `${K} × ${one} = ?`,
    answer,
    steps: [
      show(w.lots(K, one), bars),
      show(w.pieces(`${K} × ${N} = ${T}`, piece), upToLit(bars, k), { tap: w.tapColour(one) }),
      show(w.found(T, piece, all), pushed, {
        before: upToLit(bars, k),
        ...ask(rng, w.askPieces(T, piece), all, [
          [fr(t, k * d), w.stillThatSize(piece)],
          [fr(k + n, d), w.notPlus(`${K} + ${N}`, K, N)],
        ]),
      }),
      ...(wholes ? [show(w.wholes(f(d), all, mixed), pushed)] : []),
      ...(simple ? [show(simple, pushed)] : []),
      show(w.yoursWhole),
    ],
    another: [
      show(w.line(piece), line),
      show(w.jumps(K, one, T), upToLit(line, k), { tap: w.tapJump(one) }),
      show(wholes ? w.land(f(d), mixed) : w.landUnder(all), upToLit(line, k)),
      ...(simple ? [show(simple, upToLit(line, k))] : []),
      show(w.yoursLine),
    ],
  };
}

function partOfPart(s: Setting, [ownA, ownB, ownC, ownE]: number[]): HowTo | null {
  const { rng } = s;
  const w = words4(s).times;
  const list = listOf(s).filter((d) => d <= 6);
  const simpler = gcd(ownA * ownC, ownB * ownE) > 1;
  const found = ownOr(
    s,
    () => ({ a: ownA, b: ownB, c: ownC, e: ownE }),
    () => {
      const [b, e] = [pick(rng, list), pick(rng, list)];
      const [a, c] = [randomInt(rng, 1, b - 1), randomInt(rng, 1, e - 1)];
      if (b * e > 24 || b === e || a * c === 1 || fr(a, b) === fr(ownA, ownB)) return null;
      return gcd(a * c, b * e) > 1 === simpler ? { a, b, c, e } : null;
    },
  );
  if (!found) return null;
  const { a, b, c, e } = found;
  const [A, B, C, E] = [a, b, c, e].map(f);
  const [first, second] = [fr(a, b), fr(c, e)];
  const [taken, all] = [a * c, b * e];
  const g = gcd(taken, all);
  const answer = fr(taken / g, all / g);
  const [x0, y0, wide, high] = [50, 12, 240, 132];
  const [cw, ch] = [wide / e, high / b];
  const grid = drawn(
    156,
    w.altGrid(first, second),
    [
      box("pale", x0, y0, wide, high),
      box("a", x0, y0, cw * c, high),
      ...upTo(1, a).map((r) => box("c", x0, y0 + (r - 1) * ch, cw * c, ch, { from: 1 + r })),
      ...upTo(1, e - 1).map((i) =>
        open("line", [
          [x0 + i * cw, y0],
          [x0 + i * cw, y0 + high],
        ]),
      ),
      ...upTo(1, b - 1).map((i) =>
        open(
          "line",
          [
            [x0, y0 + i * ch],
            [x0 + wide, y0 + i * ch],
          ],
          { from: 1 },
        ),
      ),
    ],
    {
      taps: [[170, 78], ...upTo(1, a).map((r): P => [x0 + (cw * c) / 2, y0 + (r - 0.5) * ch])],
    },
  );
  const small = LONG / all;
  const strip = drawn(
    120,
    w.altStrip(second),
    [
      box("pale", X, 28, LONG, 60),
      box("a", X, 28, (LONG * c) / e, 60),
      ...upTo(1, c).map((i) =>
        box("c", X + ((i - 1) * LONG) / e, 28, small * a, 60, { from: 1 + i }),
      ),
      ...upTo(1, all - 1).map((i) =>
        open(
          "thin",
          [
            [X + i * small, 28],
            [X + i * small, 88],
          ],
          { from: 1 },
        ),
      ),
      ...cuts(e, 22, 72),
    ],
    {
      taps: [
        [170, 58],
        ...upTo(1, c).map((i): P => [X + ((i - 1) * LONG) / e + (small * a) / 2, 58]),
      ],
    },
  );
  const done = fr(taken, all);
  const simple = g > 1 ? w.divideBoth(done, f(g), answer) : null;
  return {
    prompt: `${first} × ${second} = ?`,
    answer,
    steps: [
      show(w.partOf(first, second), grid),
      show(w.rows(B, A, first), upToLit(grid, 1 + a), { tap: w.tapRows(A) }),
      show(
        w.outOf(`${B} × ${E} = ${f(all)}`, `${A} × ${C} = ${f(taken)}`, done),
        upToLit(grid, 1 + a),
        ask(rng, w.askWhole(f(taken)), f(all), [
          [f(b * c), w.whiteToo],
          [f(b + e), w.rowsOf(B, E)],
        ]),
      ),
      ...(simple ? [show(simple, upToLit(grid, 1 + a))] : []),
      show(w.yoursPart),
    ],
    // More than 40 pieces in one strip cannot be told apart.
    another:
      all > 40
        ? []
        : [
            show(w.onePiece(second, fr(1, e), B), strip),
            show(w.howSmall(`${E} × ${B} = ${f(all)}`, fr(1, all)), upToLit(strip, 1), {
              tap: w.tapCut,
            }),
            show(w.fromEach(C, A, `${C} × ${A} = ${f(taken)}`, done), upToLit(strip, 1 + c), {
              tap: w.tapFrom(A),
            }),
            ...(simple ? [show(simple, upToLit(strip, 1 + c))] : []),
            show(w.yoursPiece),
          ],
  };
}
