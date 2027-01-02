/**
 * Draft lessons for a price for each (rate, Grades 4 to 7), sharing in a ratio (Grades 6 and 7) and
 * simple interest (Grade 7). First way: find one part, then take as many as you need. Second way: a table, rounds or
 * years that grow step by step, so that the child sees why we multiply. The choices are the usual
 * mix-ups: take away in place of share, one child's parts in place of all the parts, one year or
 * one R100 in place of all of them. AI-written, AI-checked only.
 *
 * CAPS: "Comparing two or more quantities of the same kind (ratio)" and "of different kinds (rate)"
 * (Intermediate Phase Mathematics, Numbers 1.1). Sharing in a given ratio and simple interest are
 * worded for Grade 7 only (Senior Phase, Numbers 1.1); sharing in Grade 6 is open question 593.
 */
import { formatNumber as f, pick, randomInt, shuffle } from "../numbers";
import { box, count, disc, drawn, open, path, ringBox, text, type Part } from "./draw";
import { numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words12 } from "./kit-12";

const plain = (t: string) => t.replace(/\u00a0/g, " ");
const upToN = (n: number) => upTo(0, n - 1);

export function howToRates(s: Setting): HowTo | null {
  const nums = numbersIn(s.own.prompt);
  return / \d+ : \d+/.test(plain(s.own.prompt)) ? share(s, nums) : rate(s, nums);
}

// ---------- A price for each ----------

/** One pen, lying on its side, with a price on it. */
const pen = (x: number, y: number, w: number, when: { from?: number } = {}): Part[] => [
  box("b", x, y, w - 14, 22, when),
  path("a", `M${x + w - 14},${y} l10,11 l-10,11 Z`, when),
];

function rate(s: Setting, [ownK, ownCost, ownWant]: number[]): HowTo | null {
  const big = ownCost / ownK >= 10;
  const ownPens = () =>
    ownK > 1 && ownWant > 0 && ownCost % ownK === 0
      ? { k: ownK, want: ownWant, each: ownCost / ownK }
      : null;
  const made = ownOr(s, ownPens, () => {
    const k = randomInt(s.rng, 2, 4);
    const want = randomInt(s.rng, k + 1, 6);
    const each = big ? pick(s.rng, [11, 12, 15, 20, 25]) : randomInt(s.rng, 2, 9);
    // 2 + 2 = 2 × 2: a wrong choice may not be right by chance.
    if (each === k || each === ownCost / ownK) return null;
    return { k, want, each };
  });
  if (!made) return null;
  const { k, want, each } = made;
  const w = words12(s).rate;
  const [K, W, E, C, T] = [k, want, each, k * each, want * each].map(f);
  const wide = Math.min(54, 330 / Math.max(k, want));
  const from = (n: number) => 170 - (n * wide) / 2;
  const pens = stepOn(
    drawn(
      168,
      w.altPens(K, W),
      [
        ...upToN(k).flatMap((i) => pen(from(k) + i * wide, 14, wide - 6)),
        open("line", [
          [from(k), 46],
          [from(k), 52],
          [from(k) + k * wide - 8, 52],
          [from(k) + k * wide - 8, 46],
        ]),
        text([170, 70], `R${C}`, 26, { to: 0 }),
        ...upToN(k).map((i) =>
          text([from(k) + (i + 0.5) * wide - 4, 70], `R${E}`, 20, { from: 1, ink: "lit" }),
        ),
        ...upToN(want).flatMap((i) => [
          ...pen(from(want) + i * wide, 104, wide - 6, { from: 2 }),
          text([from(want) + (i + 0.5) * wide - 4, 144], `R${E}`, 20, { from: 2 }),
        ]),
      ],
      {
        taps: [
          [170, 60],
          [170, 120],
        ],
      },
    ),
  );
  const col = 340 / want;
  const at = (n: number) => (n - 0.5) * col;
  const price = (n: number, when: { from?: number; to?: number }) =>
    text([at(n), 82], `R${f(n * each)}`, big ? 18 : 22, {
      ...when,
      ink: n === want ? "good" : "word",
    });
  const table = stepOn(
    drawn(
      112,
      w.altTable(W),
      [
        ...upTo(1, want).flatMap((n) => [
          box(
            n <= k ? "pale" : "a",
            at(n) - col / 2 + 2,
            8,
            col - 4,
            42,
            n > k ? { from: n - k + 1 } : {},
          ),
          text([at(n), 29], f(n), 24, n > k ? { from: n - k + 1 } : {}),
          open(
            "thin",
            [
              [at(n) - col / 2 + 2, 104],
              [at(n) + col / 2 - 2, 104],
            ],
            n > k ? { from: n - k + 1 } : {},
          ),
          price(n, n < k ? { from: 1 } : n === k ? {} : { from: n - k + 1 }),
        ]),
      ],
      { taps: [[at(k), 60], ...upTo(k + 1, want).map((n): [number, number] => [at(n), 50])] },
    ),
  );
  return {
    prompt: s.m.mq.rate(K, C, W),
    answer: T,
    steps: [
      pens(w.start(K, C), 0),
      pens(w.one(`${C} ÷ ${K} = ${E}`, E), 1, {
        ...ask(s.rng, w.askOne, `${C} ÷ ${K}`, [
          [`${C} × ${K}`, w.notTimes],
          [`${C} − ${K}`, w.notMinus(K)],
        ]),
      }),
      pens(w.many(W, `${W} × ${E} = ${T}`, T), 2, { tap: w.tapPens }),
      show(w.yours),
    ],
    // The table goes on from the pens that are known.
    another:
      want <= k
        ? []
        : [
            table(w.table(K, C), 0),
            table(w.adds(`${K} × ${E} = ${C}`, E), 1, {
              ...ask(s.rng, w.askEach, `R${E}`, [
                [`R${C}`, w.allOfThem],
                [`R${K}`, w.countsPens],
              ]),
            }),
            table(w.until(W, T), 1 + want - k, { tap: w.tapMore }),
            show(w.yoursTable),
          ],
  };
}

// ---------- Sharing in a ratio ----------

function share(s: Setting, [ownTotal, ownX, ownY]: number[]): HowTo | null {
  const ownUnit = ownTotal / (ownX + ownY);
  const ownParts = () =>
    Number.isInteger(ownUnit) && ownX + ownY <= 8 ? { x: ownX, y: ownY, unit: ownUnit } : null;
  const made = ownOr(s, ownParts, () => {
    const [x, y] = [randomInt(s.rng, 2, 4), randomInt(s.rng, 2, 5)];
    const unit = randomInt(s.rng, 3, 5);
    // The parts, the money in a part and the number of rounds are never the same number.
    // Never the child's own ratio in other numbers (1 : 2 and 2 : 4), nor the other child's share.
    if (x * ownY === y * ownX || (x + y) * unit === ownTotal) return null;
    if (x === y || unit === x || unit === y || unit === x + y) return null;
    return { x, y, unit };
  });
  if (!made) return null;
  const { x, y, unit } = made;
  const w = words12(s).ratio;
  const at = (name: string) => s.own.prompt.indexOf(name);
  const [a, b] = s.exact
    ? s.m.mq.names.filter((n) => at(n) >= 0).sort((p, q) => at(p) - at(q))
    : shuffle(
        s.rng,
        s.m.mq.names.filter((n) => !s.own.prompt.includes(n)),
      );
  if (!a || !b) return null;
  const parts = x + y;
  const [X, Y, N, U, T, A] = [x, y, parts, unit, parts * unit, x * unit].map(f);
  const wide = 320 / parts;
  const left = (i: number) => 10 + i * wide;
  const inPart = Math.min(22, Math.floor((wide - 4) / (0.6 * (U.length + 1))));
  const bar = stepOn(
    drawn(
      142,
      w.altBar(N),
      [
        text([left(0) + (x * wide) / 2, 16], a, 20),
        text([left(x) + (y * wide) / 2, 16], b, 20),
        ...upToN(parts).map((i) => box(i < x ? "a" : "b", left(i), 32, wide, 52)),
        ...upToN(parts).map((i) => count([left(i) + wide / 2, 58], i + 1, { from: 1, to: 1 })),
        ...upToN(parts).map((i) => text([left(i) + wide / 2, 58], `R${U}`, inPart, { from: 2 })),
        open(
          "line",
          [
            [12, 94],
            [12, 102],
            [328, 102],
            [328, 94],
          ],
          { to: 2 },
        ),
        text([170, 122], `R${T}`, 26, { to: 2 }),
        ringBox(6, 28, x * wide + 8, 60, { from: 3 }),
        text([left(0) + (x * wide) / 2, 118], `R${A}`, 28, { from: 3, ink: "good" }),
      ],
      {
        taps: [
          [170, 58],
          [170, 58],
          [left(0) + (x * wide) / 2, 58],
        ],
      },
    ),
  );
  // Two piles: every round is one row of coins, x on the left and y on the right.
  const high = 26;
  const coin = (i: number, r: number, right: boolean): Part =>
    disc(right ? "b" : "a", [(right ? 200 : 30) + i * 27, 44 + r * high], 11, { from: r + 1 });
  const piles = stepOn(
    drawn(
      42 + unit * high,
      w.altRounds,
      [
        text([30 + ((x - 1) * 27) / 2 + (x < 3 ? 8 : 0), 14], a, 20),
        text([200 + ((y - 1) * 27) / 2, 14], b, 20),
        ...upToN(unit).flatMap((r) => [
          ...upToN(x).map((i) => coin(i, r, false)),
          ...upToN(y).map((i) => coin(i, r, true)),
        ]),
        ringBox(12, 28, x * 27 + 10, unit * high + 6, { from: unit + 1 }),
      ],
      { taps: [...upToN(unit).map((r): [number, number] => [160, 44 + r * high]), [60, 60]] },
    ),
  );
  return {
    prompt: s.m.mq.shareRatio(T, a, b, `${X} : ${Y}`),
    answer: A,
    steps: [
      bar(w.start(`${X} : ${Y}`, a, X, b, Y), 0),
      bar(w.parts(`${X} + ${Y} = ${N}`), 1, {
        ...ask(s.rng, w.askParts, N, [
          [X, w.onlyOne(a)],
          [Y, w.onlyOne(b)],
        ]),
      }),
      bar(w.onePart(`${T} ÷ ${N} = ${U}`, U), 2, {
        ...ask(s.rng, w.askPart, `${T} ÷ ${N}`, [
          [`${T} ÷ ${X}`, w.allToOne(a)],
          [`${T} × ${N}`, w.timesParts],
        ]),
      }),
      bar(w.gets(a, X, `${X} × ${U} = ${A}`, A), 3, { tap: w.tapTake }),
      show(w.yours),
    ],
    // Six coins on the left and five on the right fit in one round.
    another:
      x > 6 || y > 5
        ? []
        : [
            piles(w.rounds(a, X, b, Y), 0),
            piles(w.round(`${X} + ${Y} = ${N}`), 1, {
              ...ask(s.rng, w.askRound, `R${N}`, [
                [`R${X}`, w.oneOnly(a)],
                [`R${f(x * y)}`, w.multiplied],
              ]),
            }),
            piles(w.empty(U, T), unit, { tap: w.tapRound }),
            piles(w.pile(a, `${U} × ${X} = ${A}`, A), unit + 1),
            show(w.yoursRounds),
          ],
  };
}

// ---------- Simple interest ----------

export function howToInterest(s: Setting): HowTo | null {
  const [ownAmount, ownRate, ownYears] = numbersIn(s.own.prompt);
  const ownMoney = () => {
    const hundreds = ownAmount / 100;
    return Number.isInteger(hundreds)
      ? { hundreds, r: ownRate, years: ownYears, year: hundreds * ownRate }
      : null;
  };
  const made = ownOr(s, ownMoney, () => {
    const hundreds = randomInt(s.rng, 2, 6);
    const r = pick(s.rng, [2, 4, 5, 8, 10]);
    const years = randomInt(s.rng, 2, 4);
    // Every choice is another amount.
    const year = hundreds * r;
    const all = [year, r, hundreds + r];
    if (hundreds * 100 === ownAmount || new Set(all).size < 3 || years === hundreds) return null;
    if (year * years === year + years) return null;
    return { hundreds, r, years, year };
  });
  if (!made) return null;
  const { hundreds, r, years, year } = made;
  const w = words12(s).interest;
  const amount = hundreds * 100;
  const [H, R, Y, P, Q, T] = [hundreds, r, years, amount, year, year * years].map(f);
  const wide = Math.min(76, 328 / hundreds);
  const x = (i: number) => 170 + (i - (hundreds - 1) / 2) * wide;
  const notes = stepOn(
    drawn(
      172,
      w.altNotes(H),
      [
        ...upToN(hundreds).flatMap((i) => [
          box("pale", x(i) - wide / 2 + 3, 8, wide - 6, 34),
          text([x(i), 25], `R${f(100)}`, 18),
          text([x(i), 62], `+ R${R}`, 20, { from: 1, ink: "lit" }),
        ]),
        open(
          "thin",
          [
            [10, 84],
            [330, 84],
          ],
          { from: 2 },
        ),
        ...upToN(years).flatMap((i) => [
          box("a", 170 + (i - years / 2) * 72 + 3, 94, 66, 34, { from: 2 }),
          text([170 + (i - years / 2 + 0.5) * 72, 111], `R${Q}`, 20, { from: 2 }),
        ]),
        text([170, 152], `R${T}`, 28, { from: 2, ink: "good" }),
      ],
      {
        taps: [
          [170, 40],
          [170, 110],
        ],
      },
    ),
  );
  const line = (i: number) => 74 + i * 30;
  const grow = stepOn(
    drawn(
      84 + years * 30,
      w.altPercent,
      [
        text([170, 16], `1% = R${H}`, 24),
        text([170, 44], `${R}% = R${Q}`, 24, { from: 1 }),
        ...upTo(1, years).flatMap((n) => [
          count([96, line(n)], n, { from: n + 1 }),
          text([190, line(n)], `R${f(n * year)}`, 24, {
            from: n + 1,
            ink: n === years ? "good" : "word",
          }),
        ]),
      ],
      { taps: [[170, 44], ...upTo(1, years).map((n): [number, number] => [170, line(n)])] },
    ),
  );
  return {
    prompt: s.m.mq.interest(P, R, Y),
    answer: T,
    // Six notes of R100 fit next to each other.
    steps:
      hundreds > 6 || years > 4
        ? []
        : [
            notes(w.start(R), 0),
            notes(w.year(H, `${H} × ${R} = ${Q}`, Q), 1, {
              ...ask(s.rng, w.askYear, `R${Q}`, [
                [`R${R}`, w.onlyHundred],
                [`R${f(hundreds + r)}`, w.notAdd(H, R)],
              ]),
            }),
            notes(w.years(Y, `${Y} × ${Q} = ${T}`, T), 2, {
              ...ask(s.rng, w.askYears(Y), `R${T}`, [
                [`R${f(year + years)}`, w.againEach(Q)],
                [`R${f(amount + year * years)}`, w.withSaved],
              ]),
            }),
            show(w.yours),
          ],
    another: [
      grow(w.onePercent(`${P} ÷ 100 = ${H}`, H), 0),
      grow(w.rate(R, `${R} × ${H} = ${Q}`, Q), 1, {
        ...ask(s.rng, w.askRate(R), `${R} × ${H}`, [
          [`${R} + ${H}`, w.plusRate],
          [`${H} ÷ ${R}`, w.divideRate(R)],
        ]),
      }),
      grow(w.add(Y, T), 1 + years, { tap: w.tapYears }),
      show(w.yoursPercent),
    ],
  };
}
