/**
 * Draft lesson: the mean, median, mode and range of a short list (Grades 5 to 7). Each has two
 * different pictures: sharing and levelling; crossing off and a string over the bars; piles and
 * groups; the difference and jumps on a line. AI-written, AI-checked only.
 *
 * CAPS: "Analysing data" (Intermediate Phase Mathematics, Data handling 5.4: mode and median;
 * Senior Phase, Data handling 5.3: mean, median, mode and range).
 */
import { randomInt, shuffle } from "../numbers";
import type { DoStep } from "./act";
import { W, box, disc, drawn, open, path, ringBox, text, type P, type Part } from "./draw";
import { f, list, numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words10 } from "./kit-10";

const STATS = ["mode", "median", "mean", "range"] as const;
type When = { from?: number; to?: number };
type Made = { nums: number[]; answer: number; steps: DoStep[]; another: DoStep[] };

const add = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
const inOrder = (ns: number[]) => [...ns].sort((a, b) => a - b);
const sumOf = (ns: number[], op = " + ") => ns.map(f).join(op);

export function howToSummary(s: Setting): HowTo | null {
  const { mq } = s.m;
  const first = s.own.prompt.split("\n")[0];
  const stat = STATS.find((x) => mq.statQuestion(x, "").split("\n")[0] === first);
  if (!stat) return null;
  const own = numbersIn(s.own.prompt.split("\n")[1] ?? "");
  // As big as the child's numbers, up to 60: a shorter list, so that the idea is what counts.
  // The steps for the mode need a list that has been chosen for them.
  if (s.exact && stat === "mode") return null;
  const top = Math.min(60, Math.max(10, Math.ceil(Math.max(...own) / 10) * 10));
  const made = { mean, median, mode, range }[stat](s, top);
  return (
    made && {
      prompt: mq.statQuestion(stat, list(made.nums)),
      answer: f(made.answer),
      steps: made.steps,
      another: made.another,
    }
  );
}

/** The child's own list, as the question gives it. */
const ownNumbers = (s: Setting) => {
  const nums = numbersIn(s.own.prompt.split("\n")[1] ?? "");
  return nums.length > 2 ? nums : null;
};

/** Different numbers from `low` to `top`, in no order. */
const some = (s: Setting, n: number, low: number, top: number) =>
  shuffle(s.rng, upTo(low, top)).slice(0, n);

// ---------- Pictures ----------

const FLOOR = 150;
const HIGH = 116;
/** Bars as high as the numbers, all from one floor. */
const barsOf = (nums: number[]) => {
  const wide = Math.min(56, (W - 40) / nums.length);
  const tall = Math.max(...nums);
  const x = (i: number) => W / 2 + (i - (nums.length - 1) / 2) * wide;
  const y = (v: number) => Math.round(FLOOR - (v / tall) * HIGH);
  return {
    x,
    y,
    bar: (ink: Part["ink"], i: number, from: number, to: number, when: When = {}) =>
      box(ink, x(i) - wide / 2 + 5, y(to), wide - 10, y(from) - y(to), when),
    line: (v: number, when: When = {}) =>
      open(
        "fold",
        [
          [8, y(v)],
          [W - 8, y(v)],
        ],
        when,
      ),
  };
};
/** A row of cards. */
const cards = (nums: number[], y: number, when: When = {}) => {
  const wide = Math.min(54, (W - 10) / nums.length);
  const x = (i: number) => W / 2 + (i - (nums.length - 1) / 2) * wide;
  return {
    x,
    wide,
    parts: nums.flatMap((n, i) => [
      box("pale", x(i) - wide / 2 + 3, y - 20, wide - 6, 40, when),
      text([x(i), y + 1], f(n), 21, when),
    ]),
  };
};

// ---------- Mean ----------

function mean(s: Setting, top: number): Made | null {
  const w = words10(s).data;
  const nums = ownOr(
    s,
    () => ownNumbers(s),
    () => {
      const ns = some(s, randomInt(s.rng, 4, 5), Math.ceil(top / 10) + 1, top);
      const m = add(ns) / ns.length;
      const apart = ns.every((n) => n === m || Math.abs(n - m) >= top / 10);
      // The step from the smallest to the biggest may not be tiny either: the picture must show it.
      return Number.isInteger(m) && apart && ns.filter((n) => n === m).length <= 1 ? ns : null;
    },
    3000,
  );
  if (!nums) return null;
  const [n, total] = [nums.length, add(nums)];
  const m = total / n;
  const { x, y, bar, line } = barsOf(nums);
  const [low, high] = [Math.min(...nums), Math.max(...nums)];
  const above = (v: number) => nums.filter((k) => k > v).map((k) => k - v);
  const under = (v: number) => nums.filter((k) => k < v).map((k) => v - k);
  const go = stepOn(
    drawn(
      196,
      w.altBars(list(nums)),
      [
        ...nums.flatMap((v, i) => [
          bar("a", i, 0, v, { to: 1 }),
          bar("pale", i, 0, v, { from: 2 }),
          bar("b", i, 0, m, { from: 2 }),
          text([x(i), y(v) - 13], f(v), 18, { to: 1 }),
          text([x(i), (FLOOR + y(m)) / 2], f(m), 19, { from: 2 }),
        ]),
        text([W / 2, 180], `${sumOf(nums)} = ${f(total)}`, 20, { from: 1, to: 1 }),
        text([W / 2, 180], `${f(total)} ÷ ${n} = ${f(m)}`, 21, { from: 2, ink: "good" }),
      ],
      { taps: [[W / 2, 176]] },
    ),
  );
  // The biggest bar, and one height that is only a little off.
  const near = shuffle(
    s.rng,
    [m + Math.ceil(top / 10), m - Math.ceil(top / 10)].filter((v) => v > low && v < high),
  )
    .slice(0, 1)
    .concat(high);
  const level = stepOn(
    drawn(
      170,
      w.altBars(list(nums)),
      [
        ...nums.flatMap((v, i): Part[] => [
          // No line at the mean before the child has found it.
          bar("a", i, 0, v, { to: 0 }),
          bar("a", i, 0, Math.min(v, m), { from: 1, to: 1 }),
          ...(v > m
            ? [
                bar("glow", i, m, v, { from: 1, to: 1 }),
                text([x(i), (y(v) + y(m)) / 2], f(v - m), 16, { from: 1, to: 1 }),
              ]
            : []),
          ...(v < m
            ? [
                bar("pale", i, v, m, { from: 1, to: 1 }),
                text([x(i), (y(v) + y(m)) / 2], f(m - v), 16, { from: 1, to: 1 }),
              ]
            : []),
          text([x(i), y(v) - 13], f(v), 18, { to: 0 }),
          bar("b", i, 0, m, { from: 2 }),
          text([x(i), (FLOOR + y(m)) / 2], f(m), 19, { from: 2 }),
        ]),
        line(m, { from: 1 }),
      ],
      {
        taps: [
          [W / 2, y(m)],
          [x(nums.indexOf(high)), (y(high) + y(m)) / 2],
        ],
      },
    ),
  );
  const said = (ks: number[]) => (ks.length > 1 ? `${sumOf(ks)} = ${f(add(ks))}` : f(add(ks)));
  return {
    nums,
    answer: m,
    steps: [
      go(w.share, 0),
      go(w.all(`${sumOf(nums)} = ${f(total)}`), 1, { tap: w.tapAdd }),
      go(w.shared(f(n), `${f(total)} ÷ ${n} = ${f(m)}`), 2, {
        ...ask(s.rng, w.askParts(f(total)), f(n), [
          [f(n - 1), w.everyOne(list(nums))],
          [f(2), w.everyOne(list(nums))],
        ]),
        before: go("", 1).draw,
      }),
      go(w.between(f(low), f(m), f(high)), 2),
      show(w.yoursMean),
    ],
    another: [
      level(w.level, 0),
      level(w.even(said(above(m)), said(under(m))), 1, {
        ...ask(
          s.rng,
          w.askLevel,
          f(m),
          near.map((v): [string, string] => [
            f(v),
            w.uneven(f(v), f(add(above(v))), f(add(under(v)))),
          ]),
        ),
        before: level("", 0).draw,
      }),
      level(w.levelled(f(m)), 2, { tap: w.tapLevel }),
      show(w.yoursLevel),
    ],
  };
}

// ---------- Median ----------

function median(s: Setting, top: number): Made | null {
  const w = words10(s).data;
  const gap = Math.max(1, Math.floor(top / 14));
  const nums = ownOr(
    s,
    () => ownNumbers(s),
    () => {
      const ns = some(s, pickCount(s), 2, top);
      const sorted = inOrder(ns);
      const clear = sorted.every((n, i) => !i || n - sorted[i - 1] >= gap);
      return clear && ns[(ns.length - 1) / 2] !== sorted[(ns.length - 1) / 2] ? ns : null;
    },
    3000,
  );
  if (!nums) return null;
  const own = inOrder(numbersIn(s.own.prompt.split("\n")[1] ?? ""));
  const mine = own[(own.length - 1) / 2];
  const twiceInMiddle = own.filter((n) => n === mine).length > 1;
  const sorted = inOrder(nums);
  const half = (nums.length - 1) / 2;
  const m = sorted[half];
  const row = cards(nums, 30);
  const under = cards(sorted, 96, { from: 2 });
  const cross = (i: number, from: number): Part[] => {
    const x = under.x(i);
    return [
      open(
        "lit",
        [
          [x - 13, 112],
          [x + 13, 80],
        ],
        { from },
      ),
    ];
  };
  const go = stepOn(
    drawn(
      126,
      w.altCards(list(nums)),
      [
        ...row.parts,
        ...under.parts,
        ...upTo(0, half - 1).flatMap((k) => [
          ...cross(k, k + 3),
          ...cross(nums.length - 1 - k, k + 3),
        ]),
        // The card in the middle of the row as it was given: is that the median?
        ringBox(row.x(half) - row.wide / 2, 6, row.wide, 48, { from: 1, to: 1 }),
        ringBox(under.x(half) - under.wide / 2, 72, under.wide, 48, { from: half + 2 }),
      ],
      {
        taps: [
          [row.x(half), 30],
          [W / 2, 96],
          ...upTo(0, half - 1).map((k): P => [under.x(k), 96]),
        ],
      },
    ),
  );
  const { x, bar, line } = barsOf(nums);
  const lower = (v: number) => nums.filter((n) => n < v).length;
  const string = stepOn(
    drawn(176, w.altBars(list(nums)), [
      ...nums.flatMap((v, i) => [
        bar("a", i, 0, v, { to: 0 }),
        bar(v < m ? "pale" : v > m ? "a" : "b", i, 0, v, { from: 1 }),
        // Under the bars: the string would run through the numbers.
        text([x(i), FLOOR + 16], f(v), 18),
      ]),
      line(m, { from: 1 }),
    ]),
  );
  return {
    nums,
    answer: m,
    steps: [
      go(w.middle, 0),
      go(w.notYet, 1, {
        ...askEither(w.askMiddle(f(nums[half])), [w.yes, w.no], 1, w.notSorted),
        before: go("", 1).draw,
      }),
      go(w.sorted(list(sorted)), 2, { tap: w.tapSort }),
      go(w.left(f(m)), half + 2, { tap: w.tapCross }),
      show(w.yoursMedian),
    ],
    another: [
      string(w.string, 0),
      string(w.same(f(m), f(half)), 1, {
        ...ask(
          s.rng,
          w.askString,
          f(m),
          [sorted[half - 1], sorted[half + 1]].map((v): [string, string] => [
            f(v),
            w.counts(f(v), f(lower(v)), f(nums.length - 1 - lower(v))),
          ]),
        ),
        before: string("", 0).draw,
      }),
      // 4, 5, 5, 8, 9: with the middle number twice, smaller and bigger are not equally many.
      show(twiceInMiddle ? w.yoursMedian : w.yoursString),
    ],
  };
}
const pickCount = (s: Setting) => (s.rng() < 0.6 ? 5 : 7);

// ---------- Mode ----------

function mode(s: Setting, top: number): Made | null {
  const w = words10(s).data;
  // One number three times, one twice, two once: "most often" is more than "again".
  const values = some(s, 4, 4, top);
  const [m, twice, ...once] = values;
  const biggest = Math.max(...once);
  // Else the mode is the biggest number too, and nobody sees that size does not count.
  if (m > biggest) return null;
  const nums = shuffle(s.rng, [m, m, m, twice, twice, ...once]);
  const sorted = inOrder(nums);
  if (nums.join() === sorted.join()) return null;
  const often = (v: number) => nums.filter((n) => n === v).length;
  const kinds = inOrder(values);
  const row = cards(nums, 26);
  const x = (i: number) => W / 2 + (i - 1.5) * 76;
  const floor = 150;
  const go = stepOn(
    drawn(
      186,
      w.altCards(list(nums)),
      [
        ...row.parts,
        open("line", [
          [22, floor],
          [W - 22, floor],
        ]),
        ...kinds.flatMap((v, i) => [
          text([x(i), floor + 20], f(v), 22),
          ...upTo(1, often(v)).map((k) =>
            disc("a", [x(i), floor - 15 - (k - 1) * 28], 12, { from: i + 1 }),
          ),
        ]),
        ringBox(x(kinds.indexOf(m)) - 24, floor + 4, 48, 32, { from: 5 }),
      ],
      { taps: upTo(0, 3).map((i): P => [x(i), floor - 15]) },
    ),
  );
  const line = cards(sorted, 40);
  const at = sorted.indexOf(m);
  const groups = stepOn(
    drawn(84, w.altCards(list(sorted)), [
      ...line.parts,
      ringBox(line.x(at) - line.wide / 2 - 1, 14, line.wide * 3 + 2, 52, { from: 1 }),
    ]),
  );
  const wrong: [string, string][] = [
    [f(biggest), w.times(f(biggest), 1)],
    [f(twice), w.times(f(twice), 2)],
  ];
  return {
    nums,
    answer: m,
    steps: [
      go(w.often, 0),
      go(w.stacked, 4, { tap: w.tapStack }),
      go(w.theMode(f(m), f(3)), 5, {
        ...ask(s.rng, w.askMode, f(m), [[f(3), w.howOften(f(3))], wrong[0]]),
        before: go("", 4).draw,
      }),
      show(w.yoursMode),
    ],
    another: [
      groups(w.line, 0),
      groups(w.group(f(m), f(3)), 1, {
        ...ask(s.rng, w.askGroup, f(m), wrong),
        before: groups("", 0).draw,
      }),
      show(w.yoursGroup),
    ],
  };
}

// ---------- Range ----------

function range(s: Setting, top: number): Made | null {
  const w = words10(s).data;
  const nums = ownOr(
    s,
    () => ownNumbers(s),
    () => {
      const ns = some(s, 5, 2, top);
      const [low, high] = [Math.min(...ns), Math.max(...ns)];
      const ends = [ns[0], ns[4]];
      // First and last are not the smallest and the biggest, or the usual slip would be right.
      return high - low >= top / 2 && !ends.includes(low) && !ends.includes(high) ? ns : null;
    },
  );
  if (!nums) return null;
  const sorted = inOrder(nums);
  const [low, high] = [sorted[0], sorted.at(-1)!];
  const far = high - low;
  const row = cards(nums, 30);
  const ring = (n: number) =>
    ringBox(row.x(nums.indexOf(n)) - row.wide / 2, 6, row.wide, 48, { from: 1 });
  const sum = `${f(high)} − ${f(low)} = ${f(far)}`;
  const go = stepOn(
    drawn(104, w.altCards(list(nums)), [
      ...row.parts,
      ring(low),
      ring(high),
      text([W / 2, 82], sum, 23, { from: 2, ink: "good" }),
    ]),
  );
  // From the smallest to the next ten, on to the last ten, and to the biggest number.
  const stops = [
    ...new Set([low, ...[Math.ceil(low / 10) * 10, Math.floor(high / 10) * 10], high]),
  ].filter((n) => n >= low && n <= high);
  const way = stops[1] > (stops[2] ?? Infinity) ? [low, high] : stops;
  const hops = way.slice(1).map((n, i) => n - way[i]);
  const end = Math.ceil(high / 10) * 10;
  const x = (n: number) => Math.round(24 + (n / end) * (W - 48));
  const floor = 92;
  const jump = stepOn(
    drawn(
      142,
      w.altLine(f(low), f(high)),
      [
        open("line", [
          [x(0), floor],
          [x(end), floor],
        ]),
        ...sorted.map((n) => disc("spot", [x(n), floor], 7)),
        ...upTo(0, end / 10).flatMap((k) => [
          open("thin", [
            [x(k * 10), floor - 7],
            [x(k * 10), floor + 7],
          ]),
          ...(k * 10 === low || k * 10 === high
            ? []
            : [text([x(k * 10), floor + 40], f(k * 10), 15, { ink: "soft" })]),
        ]),
        ...[low, high].map((n) => text([x(n), floor + 21], f(n), 20)),
        disc("ring", [x(low), floor], 13, { from: 1 }),
        ...hops.flatMap((hop, i): Part[] => {
          const [a, b] = [x(way[i]), x(way[i + 1])];
          return [
            path("lit", `M${a},${floor - 8} Q${(a + b) / 2},${floor - 74} ${b},${floor - 8}`, {
              from: i + 2,
            }),
            text([(a + b) / 2, floor - 58], f(hop), 19, { from: i + 2 }),
          ];
        }),
      ],
      { taps: [[x(low), floor], ...way.slice(1).map((n): P => [x(n), floor])] },
    ),
  );
  return {
    nums,
    answer: far,
    steps: [
      go(w.spread, 0),
      go(w.found(f(low), f(high)), 1, {
        ...ask(s.rng, w.askTwo, w.and(f(low), f(high)), [
          [w.and(f(nums[0]), f(nums[4])), w.firstLast],
          [w.and(f(sorted[3]), f(high)), w.bothBig],
        ]),
        before: go("", 0).draw,
      }),
      go(w.apart(sum), 2, {
        ...ask(s.rng, w.askApart(f(low), f(high)), f(far), [
          [f(high), w.fromZero(f(high))],
          [f(high + low), w.noPlus],
        ]),
        before: go("", 1).draw,
      }),
      show(w.yoursRange),
    ],
    another: [
      jump(w.jump, 0),
      jump(w.start(f(low)), 1, {
        ...ask(s.rng, w.askStart, f(low), [
          [f(0), w.zero],
          [f(high), w.topFirst],
        ]),
        before: jump("", 0).draw,
      }),
      jump(
        hops.length > 1 ? w.jumps(`${sumOf(hops)} = ${f(far)}`) : w.oneJump(f(far)),
        hops.length + 1,
        {
          tap: w.tapJump,
        },
      ),
      show(w.yoursJump),
    ],
  };
}
