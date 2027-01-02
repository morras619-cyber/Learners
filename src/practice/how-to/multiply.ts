/**
 * Multiply whole numbers (Grades 4 to 7). First a block cut into easy parts: the child finds the
 * first part and fills in the others. Then another way: a list by doubling (Grades 4 and 5) or the
 * column method, which CAPS and the ATP list from Grade 6. Times tables go to times.ts.
 */
import { randomInt } from "../numbers";
import type { DoStep } from "./act";
import { W, box, disc, drawn, open, ringBox, text, type P, type Part } from "./draw";
import { f, line, numbersIn, say, search, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { digits, likeNumber, stepOn, words6, worths } from "./kit-6";
import { movingDigits, zerosOfPower } from "./moving";
import { howToTimes } from "./times";
import { under } from "./under";

const plusOf = (ns: number[]) => ns.map(f).join(" + ");
const zerosOf = (n: number) => /0*$/.exec(String(n))![0].length;
const front = (n: number) => Number(String(n).replace(/0+$/, ""));

export function howToMultiply(s: Setting): HowTo | null {
  const own = numbersIn(s.own.prompt);
  if (!s.own.prompt.includes("×") || own.length !== 2) return null;
  const [a, b] = own;
  if (a <= 10 && b <= 10) return howToTimes(s);
  // 40 × 6: count in tens. The example has them in the same order.
  const [big, few] = a >= b ? [a, b] : [b, a];
  if (few <= 9 && big <= 90 && big % 10 === 0) return inTens(s, big, few, a >= b);
  // 1 234 × 325 needs no more than 3 digits by 3 digits to show how it goes.
  // × 100 stays × 100: then the digits move.
  const power = zerosOfPower(b) ? b : zerosOfPower(a) ? a : 0;
  if (power) {
    const ownN = power === b ? a : b;
    const p = ownOr(
      s,
      () => ownN,
      () => {
        const n = likeNumber(s, power === b ? a : b, 3);
        const fresh = n % 10 > 0 && n !== a && n !== b && n > 10;
        return fresh && worths(n).length > 1 && front(worths(n)[0]) > 1 ? n : null;
      },
    );
    // 40 × 100 or 7 × 100: another number of two digits.
    const n = p ?? randomInt(s.rng, 2, 9) * 10 + randomInt(s.rng, 2, 9);
    const [left, right] = power === b ? [n, power] : [power, n];
    return {
      prompt: `${f(left)} × ${f(right)} = □`,
      answer: f(n * power),
      steps: movingDigits(s, n, power, true),
      another: inBlocks(s, n, power),
    };
  }
  if ([a, b].every((n) => n < 100 && n % 10 === 0)) return tensByTens(s, own);
  const ownPair = () => ({ p: a, q: b });
  const x = s.exact
    ? ownPair()
    : search(() => {
        const [p, q] = [likeNumber(s, a, 3), likeNumber(s, b, 3)];
        const lead = front(worths(p)[0]) * front(worths(q)[0]);
        // The zeros of the first block are only those of the tens and hundreds.
        if (lead % 10 === 0 || lead < 4 || own.includes(p) || own.includes(q) || p === q)
          return null;
        if (q % 10 === 1 || (worths(p).length === 1 && worths(q).length === 1)) return null;
        // "How much is the 7 in 77 worth?" would have two answers.
        if (s.grade > 5 && new Set(digits(q)).size < digits(q).length) return null;
        return s.grade <= 5 && linesFor(q) === null ? null : { p, q };
      }, 2000);
  if (!x) return null;
  return {
    prompt: `${f(x.p)} × ${f(x.q)} = □`,
    answer: f(x.p * x.q),
    steps: inBlocks(s, x.p, x.q),
    another: s.grade <= 5 ? byDoubling(s, x.p, x.q) : inColumns(s, x.p, x.q),
  };
}

/** 40 × 6: six rows of 4 tens. */
function inTens(s: Setting, ownBig: number, ownFew: number, bigFirst: boolean): HowTo | null {
  const w = words6(s).multiply;
  const x = ownOr(
    s,
    () => ({ t: ownBig / 10, n: ownFew }),
    () => {
      const t = randomInt(s.rng, 2, 9);
      const n = randomInt(s.rng, 3, 9);
      if (t * 10 === ownBig) return null;
      return n === ownFew || (t * n) % 10 === 0 || linesFor(n) === null ? null : { t, n };
    },
  );
  if (!x) return null;
  const { t, n } = x;
  const [a, all] = [t * 10, t * n];
  const [left, right] = bigFirst ? [a, n] : [n, a];
  const whole = `${left} × ${right} = ${f(a * n)}`;
  const middle = (i: number) => W / 2 + (i - (t - 1) / 2) * 30;
  const row = (r: number): Part[] =>
    Array.from({ length: t }, (_, i): Part[] => [
      disc("a", [middle(i), 12 + r * 22], 10.5, { from: r }),
      text([middle(i), 12 + r * 22], "10", 12, { from: r }),
    ]).flat();
  const d = drawn(
    n * 22 + 2,
    w.altTens(f(n), f(t)),
    Array.from({ length: n }, (_, r) => row(r)).flat(),
    {
      taps: Array.from({ length: n }, (_, r): P => [W / 2, 34 + r * 22]).slice(0, n - 1),
    },
  );
  const go = stepOn(d);
  const question = ask(s.rng, w.askTens(f(all)), f(all * 10), [
    [f(all), w.onlyTens(f(all))],
    [f(all * 100), w.tooMuch],
  ]);
  return {
    prompt: `${left} × ${right} = □`,
    answer: f(a * n),
    steps: [
      go(w.tens(f(a), f(t)), 0),
      go(w.tensRows(`${n} × ${t} = ${all}`), n - 1, { tap: w.tapRow }),
      go(`${w.tensAre(f(all), f(a * n))} ${w.so(whole)}`, n - 1, question),
      show(w.yoursTens),
    ],
    another: byDoubling(s, a, n, whole),
  };
}

/** 60 × 30: first 60 × 3, and then 10 times as much. */
function tensByTens(s: Setting, own: number[]): HowTo | null {
  const w = words6(s).multiply;
  const half = inTens(s, own[0], own[1] / 10, true);
  if (!half) return null;
  const [a, n] = numbersIn(half.prompt);
  const [b, start, end] = [n * 10, a * n, a * n * 10];
  if (!s.exact && (own.includes(a) || own.includes(b) || a === b)) return null;
  const [whole, last] = [`${f(a)} × ${f(b)}`, `${f(start)} × 10 = ${f(end)}`];
  const split = w.tensTens(f(b), f(n), `${f(a)} × ${f(n)}`);
  const moving = movingDigits(s, start, 10, true).slice(0, -1);
  const known = `${f(a)} × ${f(n)} = ${f(start)}`;
  return {
    prompt: `${whole} = □`,
    answer: f(end),
    steps: [
      say(split, line(`${whole} = ${f(a)} × ${f(n)} × 10`)),
      ...half.steps.slice(0, -1),
      say(w.tensMore(last, `${whole} = ${f(end)}`), line(last)),
      show(w.yoursTensTens),
    ],
    another: [
      under(
        { ...moving[0], say: w.tensTable(`${f(a / 10)} × ${f(n)} = ${f((a / 10) * n)}`, known) },
        known,
      ),
      ...moving,
      show(w.yoursTensTens),
    ],
  };
}

/** A block for every part of one number times every part of the other. */
function inBlocks(s: Setting, a: number, b: number): DoStep[] {
  const w = words6(s).multiply;
  const [as, bs] = [worths(a), worths(b)];
  const rows = bs.length;
  const cells = rows * as.length;
  const x0 = 52;
  const sums = rows > 1 ? 84 : 0;
  const share = as.length === 2 ? [0.58, 0.42] : as.map(() => 1 / as.length);
  const across = as.map(
    (_, i) => x0 + (W - x0 - sums) * share.slice(0, i).reduce((p, q) => p + q, 0),
  );
  const wide = (i: number) => (W - x0 - sums) * share[i];
  const high = rows === 1 ? 84 : rows === 2 ? 62 : 46;
  const size = as.length > 2 ? 17 : 22;
  const parts: Part[] = [
    ...as.map((p, i) => text([across[i] + wide(i) / 2, 13], f(p), 21)),
    ...bs.map((q, r) => text([24, 28 + r * high + high / 2], f(q), 21)),
  ];
  const at: P[] = [];
  const inks = ["a", "b", "c"] as const;
  bs.forEach((q, r) =>
    as.forEach((p, i) => {
      const n = r * as.length + i;
      const [x, y] = [across[i], 28 + r * high];
      at.push([x + wide(i) / 2, y + high / 2]);
      parts.push(
        box(n === 0 ? "glow" : "pale", x, y, wide(i), high, { to: n }),
        box(inks[i], x, y, wide(i), high, { from: n + 1 }),
        text(at[n], f(p * q), size, { from: n + 1 }),
      );
    }),
  );
  const total = cells + (rows > 1 ? rows : 1);
  const foot = 28 + rows * high + 24;
  if (rows > 1)
    bs.forEach((q, r) => {
      const place: P = [W - sums / 2 + 4, 28 + r * high + high / 2];
      parts.push(text(place, f(a * q), 19, { ink: "lit", from: cells + r + 1 }));
      at.push(place);
    });
  else at.push([W / 2, foot]);
  parts.push(
    text(
      [W / 2, foot],
      `${rows > 1 ? plusOf(bs.map((q) => a * q)) : plusOf(as.map((p) => p * b))} = ${f(a * b)}`,
      21,
      {
        ink: "good",
        from: rows > 1 ? total + 1 : total,
      },
    ),
  );
  const d = drawn(foot + 12, w.altGrid(f(a), f(b)), parts, { taps: at });
  const go = stepOn(d);
  const [p, q] = [as[0], bs[0]];
  const small = `${front(p)} × ${front(q)} = ${front(p) * front(q)}`;
  const zeros = zerosOf(p) + zerosOf(q);
  const question = ask(s.rng, `${f(p)} × ${f(q)} = ?`, f(p * q), [
    [f((p * q) / 10), w.zeros(small)],
    [f(p + q), w.noPlus],
  ]);
  const whole = `${f(a)} × ${f(b)} = ${f(a * b)}`;
  const others =
    cells === 2
      ? w.other(
          rows > 1
            ? `${f(p)} × ${f(bs[1])} = ${f(p * bs[1])}`
            : `${f(as[1])} × ${f(q)} = ${f(as[1] * q)}`,
        )
      : w.others;
  return [
    go(rows > 1 ? w.splitBoth(plusOf(as), plusOf(bs)) : w.split(f(a), plusOf(as), f(b)), 0),
    go(w.first(small, zeros, `${f(p)} × ${f(q)} = ${f(p * q)}`), 1, question),
    go(others, cells, { tap: w.tapBlocks }),
    ...(rows > 1
      ? [
          go(w.rows(String(rows)), total, { tap: w.tapRows }),
          go(w.total(plusOf(bs.map((r) => a * r)), whole), total + 1, { tap: w.tapTotal }),
        ]
      : [go(w.total(plusOf(as.map((r) => r * b)), whole), total, { tap: w.tapTotal })]),
    show(w.yours),
  ];
}

/** Which lines of the list make a number: 26 is 20 + 4 + 2. Null where it takes too many. */
function linesFor(n: number): number[] | null {
  const of = [[], [1], [2], [2, 1], [4], [5], [4, 2], [5, 2], [8], [8, 1]];
  const ds = digits(n);
  if (ds.length > 2) return null;
  const used = [...of[ds[1] ?? 0].map((k) => k * 10), ...of[ds[0]]];
  return used.length > 3 || listFor(used).length > 6 ? null : used;
}
/** Every line that is needed to find them: 4 comes from 2, and 5 from 10. */
function listFor(used: number[]): number[] {
  const need = new Set<number>([1]);
  const add = (k: number) => {
    if (need.has(k)) return;
    if (k === 50) add(5);
    else if (k === 5) add(10);
    else if (k > 10) add(k / 2 === 40 ? 40 : k === 20 ? 10 : k / 2);
    else if (k > 1 && k < 10) add(k / 2);
    need.add(k);
  };
  used.forEach(add);
  return [1, 2, 4, 8, 10, 5, 20, 40, 50, 80].filter((k) => need.has(k));
}

function byDoubling(s: Setting, a: number, b: number, said?: string): DoStep[] {
  const w = words6(s).multiply;
  const used = linesFor(b);
  // Too many lines for one list: only with the child's own number, where there is the other way.
  if (!used) return [];
  const list = listFor(used);
  const n = list.length;
  const how = (k: number) =>
    k === 1 || k === 10
      ? ""
      : k === 5
        ? `${f(a * 10)} ÷ 2`
        : k === 50
          ? `${f(a * 5)} × 10`
          : `${f((a * k) / 2)} + ${f((a * k) / 2)}`;
  const y = (i: number) => 18 + i * 32;
  const parts: Part[] = list.flatMap((k, i): Part[] => [
    text([50, y(i)], `${k} × ${f(a)}`, 21, { from: i }),
    text([146, y(i)], `= ${f(a * k)}`, 23, { from: i }),
    ...(how(k) ? [text([278, y(i)], how(k), 16, { ink: "soft", from: i })] : []),
  ]);
  const order = list.flatMap((k, i) => (used.includes(k) ? [i] : []));
  order.forEach((i, k) => parts.push(ringBox(2, y(i) - 15, 206, 30, { from: n + k })));
  const d = drawn(n * 32 + 6, w.altDouble(f(a)), parts, {
    taps: [...list.slice(1).map((_, i): P => [105, y(i + 1)]), ...order.map((i): P => [105, y(i)])],
  });
  const go = stepOn(d);
  const all = plusOf(used.map((k) => a * k));
  const whole = said ?? `${f(a)} × ${f(b)} = ${f(a * b)}`;
  // What the child decides: which lines to add, or how the last line comes from an easier one.
  const others = list.filter((k) => !used.includes(k));
  const swapped = [...used.slice(0, -1), others.at(-1) ?? 0].filter((k) => k > 0);
  const sum = (ks: number[]) => ks.reduce((p, q) => p + q, 0);
  const wrongPicks = [used.slice(0, -1), swapped]
    .filter((ks) => ks.length > 0 && sum(ks) !== b)
    .map((ks): [string, string] => [plusOf(ks), w.together(f(b), f(sum(ks)))]);
  const last = list[n - 1];
  const from = last === 5 ? 10 : last === 50 ? 5 : last / 2;
  const line = (k: number) => `${k} × ${f(a)} = ${f(a * k)}`;
  const lines = w.lines(list.includes(5), list.includes(10));
  return [
    go(w.double(f(a)), 0),
    ...(used.length === 1 && n > 2 && last !== 50
      ? [
          go(lines, n - 2, { tap: w.tapDouble }),
          go(w.lastLine(line(last)), n - 1, {
            ...ask(s.rng, w.askLast(line(from), `${last} × ${f(a)}`), f(a * last), [
              last === 5 ? [f(a * 20), w.halfOfTen] : [f(a * from + a), w.doubleAll],
            ]),
          }),
        ]
      : [go(lines, n - 1, { tap: w.tapDouble })]),
    go(
      used.length > 1 ? w.pick(f(b), plusOf(used)) : w.pickOne(f(b)),
      n - 1 + order.length,
      used.length > 1 ? ask(s.rng, w.askPick(f(b)), plusOf(used), wrongPicks) : { tap: w.tapPick },
    ),
    go(used.length > 1 ? w.total(all, whole) : w.so(whole), n - 1 + order.length),
    show(w.yoursDouble),
  ];
}

/** The column method: one row for each digit of the second number. */
function inColumns(s: Setting, a: number, b: number): DoStep[] {
  const w = words6(s).multiply;
  const by = digits(b);
  const rows = by.flatMap((d, i) => (d ? [{ d, i, value: a * d * 10 ** i }] : []));
  const step = 27;
  const col = (i: number) => W - 40 - i * step;
  const top = 44;
  const line = (r: number) => top + r * 29;
  const write = (n: number, r: number, when: (i: number) => number, ink?: Part["ink"]): Part[] =>
    digits(n).map((d, i) => text([col(i), line(r)], String(d), 25, { ink, from: when(i) }));
  const sums = rows.length > 1;
  const wide = String(a * b).length;
  const parts: Part[] = [
    ...write(a, 0, () => 0),
    ...write(b, 1, () => 0),
    text([col(wide), line(1)], "×", 25),
    open("line", [
      [col(wide) - 10, line(1) + 15],
      [W - 24, line(1) + 15],
    ]),
  ];
  const taps: P[] = [];
  // The first row digit by digit, with the kept tens above the next digit.
  const first = rows[0];
  let kept = 0;
  let lit = 0;
  const as = digits(a);
  const last = as.length;
  parts.push(
    ...(first.i ? digits(first.value).slice(0, first.i) : []).map((d, i) =>
      text([col(i), line(2)], String(d), 25, { from: 1 }),
    ),
  );
  as.forEach((d, i) => {
    const made = d * first.d + kept;
    kept = Math.floor(made / 10);
    lit += 1;
    taps.push([col(i + first.i), line(2)]);
    const shown = i === last - 1 ? String(made) : String(made % 10);
    [...shown]
      .reverse()
      .forEach((t, k) => parts.push(text([col(i + first.i + k), line(2)], t, 25, { from: lit })));
    if (kept && i < last - 1)
      parts.push(text([col(i + 1), 14], String(kept), 18, { ink: "lit", from: lit, to: last }));
  });
  const label = (r: number, x: (typeof rows)[number], from: number) =>
    text([60, line(r)], `${f(a)} × ${f(x.d * 10 ** x.i)}`, 17, { ink: "soft", from });
  parts.push(label(2, first, 1));
  rows.slice(1).forEach((x, k) => {
    lit += 1;
    taps.push([W / 2, line(3 + k)]);
    parts.push(...write(x.value, 3 + k, () => lit), label(3 + k, x, lit));
  });
  const end = 2 + rows.length;
  if (sums) {
    lit += 1;
    taps.push([W / 2, line(end)]);
    parts.push(
      open(
        "line",
        [
          [col(wide) - 10, line(end) - 14],
          [W - 24, line(end) - 14],
        ],
        { from: lit },
      ),
      ...write(a * b, end, () => lit, "good"),
    );
  }
  const d = drawn(line(sums ? end : 2) + 16, w.altColumns(f(a), f(b)), parts, { taps });
  const go = stepOn(d);
  const carries = as.slice(0, -1).some((d) => d * first.d >= 10);
  const whole = `${f(a)} × ${f(b)} = ${f(a * b)}`;
  const sum = (x: (typeof rows)[number]) => `${f(a)} × ${f(x.d * 10 ** x.i)} = ${f(x.value)}`;
  const said = (x: (typeof rows)[number]) =>
    x.i === 2
      ? w.hundredsRow(String(x.d), f(x.d * 100), sum(x))
      : w.tensRow(String(x.d), f(x.d * 10), sum(x));
  /** The next digit of the second number: what is it worth? */
  const worth = (x: (typeof rows)[number]) =>
    ask(s.rng, w.askWorth(String(x.d), f(b)), f(x.d * 10 ** x.i), [
      [String(x.d), w.looksOnly(String(x.d))],
      [
        f(x.d * 10 ** (x.i === 1 ? 2 : 1)),
        x.i === 1 ? w.tooBig(String(x.d)) : w.looksOnly(String(x.d)),
      ],
    ]);
  const units = as[0] * first.d;
  const write1 =
    !sums && first.i === 0 && units >= 10
      ? ask(s.rng, w.askWrite(`${as[0]} × ${first.d} = ${units}`), String(units % 10), [
          [String(units), w.oneDigit],
          [String(Math.floor(units / 10)), w.thoseTens],
        ])
      : null;
  return [
    go(w.under(f(b)), 0),
    go(
      first.i === 0
        ? (carries ? w.firstRow : w.firstRowPlain)(String(first.d), sum(first))
        : said(first),
      last,
      write1 ?? (first.i ? worth(first) : { tap: w.tapDigits }),
    ),
    ...rows
      .slice(1)
      .map((x, k) => go(said(x), last + 1 + k, k === 0 ? worth(x) : { tap: w.tapNext })),
    sums ? go(w.addRows(whole), lit, { tap: w.tapTotal }) : go(w.so(whole), lit),
    show(numbersIn(s.own.prompt)[1] > 9 ? w.yoursColumns : w.yoursColumnsOne),
  ];
}
