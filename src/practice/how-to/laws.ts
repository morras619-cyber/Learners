/**
 * Draft lessons: which sum has the same answer? Adding 0, times 1, turning round, moving brackets
 * and breaking up a number (Grades 4 to 7), and "n + 0" as a sum of its own. CAPS Intermediate
 * Phase p. 20, Senior Phase p. 17 and 44 to 45 ("0 is the identity element for addition").
 * The child does the thing to counters and sees that the amount stays, so that the law has a
 * reason; the numbers stay small. AI-written, AI-checked only.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import {
  arrow,
  disc,
  drawn,
  open,
  path,
  ringBox,
  text,
  upToLit,
  type Ink,
  type Part,
} from "./draw";
import { search, upTo, type HowTo, type Setting } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { under } from "./under";
import { words8 } from "./kit-8";

const upToN = (n: number) => upTo(0, n - 1);
const plain = (t: string) => t.replace(/\u00a0/g, " ");
type When = { from?: number; to?: number };
type Made = Pick<HowTo, "steps" | "another"> & { given: string; answer: string };

/** Counters in rows of `per`, the block's top left at (x, y). */
const heap = (n: number, x: number, y: number, per: number, gap: number, ink: Ink, when?: When) =>
  upToN(n).map((i) =>
    disc(ink, [x + (i % per) * gap, y + Math.floor(i / per) * gap], gap * 0.42, when),
  );

// ---------- + 0 ----------

function plusZero(s: Setting, first: boolean, own: number, asSum: boolean): Made {
  const w = words8(s).laws;
  const n = search(() => {
    const x = randomInt(s.rng, 6, 12);
    return x === own ? null : x;
  })!;
  const N = f(n);
  const given = first ? `0 + ${N}` : `${N} + 0`;
  const sum = `${given} = ${N}`;
  // The empty box stands where the 0 stands.
  const [full, empty] = first ? [196, 14] : [14, 196];
  const crate = (x: number, y: number, when: When = {}) =>
    open(
      "line",
      [
        [x, y],
        [x, y + 84],
        [x + 130, y + 84],
        [x + 130, y],
      ],
      when,
    );
  const mid = full + 65;
  const boxes = drawn(
    158,
    w.altPlates(N),
    [
      crate(full, 60),
      ...heap(n, full + 20, 76, 4, 30, "a"),
      crate(empty, 60, { to: 0 }),
      text([empty + 65, 104], "0", 34, { to: 0, ink: "soft" }),
      text([170, 104], "+", 30, { to: 0 }),
      // Upside down over the full one: nothing falls out.
      open(
        "line",
        [
          [mid - 50, 40],
          [mid - 50, 6],
          [mid + 50, 6],
          [mid + 50, 40],
        ],
        { from: 1 },
      ),
      arrow(
        [
          [empty + 65, 110],
          [empty + 65, 24],
          [first ? mid - 60 : mid + 60, 24],
        ],
        { from: 1 },
      ),
    ],
    { taps: [[empty + 65, 104]] },
  );
  const on = stepOn(boxes);
  // A number line on which a jump of 0 stays where it is.
  const lo = n - 3;
  const x = (k: number) => 30 + (k - lo) * 46.6;
  const line = drawn(
    118,
    w.altLine(N),
    [
      open("line", [
        [10, 78],
        [330, 78],
      ]),
      ...upTo(lo, lo + 6).flatMap((k) => [
        open("line", [
          [x(k), 70],
          [x(k), 86],
        ]),
        text([x(k), 104], f(k), 20),
      ]),
      disc("spot", [x(n), 78], 11),
      arrow(
        [
          [x(n) - 12, 64],
          [x(n) - 12, 34],
          [x(n) + 10, 34],
          [x(n) + 10, 60],
        ],
        { from: 1 },
      ),
      text([x(n), 14], "+ 0", 22, { from: 1, ink: "lit" }),
    ],
    { taps: [[x(n), 78]] },
  );
  const along = stepOn(line);
  const yours = show(asSum ? w.yoursZeroBox : w.yoursZero);
  return {
    given,
    answer: N,
    steps: [
      on(w.zeroStart(N), 0),
      on(w.zeroDone, 1, { tap: w.tapEmpty }),
      on(w.zeroIs(sum), 1, {
        ...ask(s.rng, w.askNow, N, [
          ["0", w.notGone],
          [f(n * 10), w.notTen],
        ]),
      }),
      yours,
    ],
    another: [
      along(w.lineStart(N), 0),
      along(w.lineStay, 1, {
        before: upToLit(line, 0),
        ...ask(s.rng, w.askStay, "+ 0", [
          ["+ 1", w.goesTo(f(n + 1))],
          ["+ 10", w.goesTo(f(n + 10))],
        ]),
      }),
      along(w.lineIs(sum), 1),
      yours,
    ],
  };
}

// ---------- × 1 ----------

function timesOne(s: Setting, first: boolean, own: number): Made {
  const w = words8(s).laws;
  const n = search(() => {
    const x = randomInt(s.rng, 4, 8);
    return x === own ? null : x;
  })!;
  const N = f(n);
  const given = first ? `1 × ${N}` : `${N} × 1`;
  const wide = 320 / n;
  const many = drawn(
    96,
    w.altOnes(N),
    upToN(n).flatMap((i) => {
      const at: [number, number] = [10 + (i + 0.5) * wide, 48];
      return [
        disc("pale", at, wide * 0.44),
        disc("a", at, Math.min(13, wide * 0.28), { from: i + 1 }),
      ];
    }),
    { taps: upToN(n).map((i) => [10 + (i + 0.5) * wide, 48]) },
  );
  const per = Math.ceil(n / 2);
  const one = drawn(
    118,
    w.altGroup(N),
    [
      ringBox(80, 8, 180, 102),
      ...heap(n, 170 - ((per - 1) * 36) / 2, 40, per, 36, "a", { from: 1 }),
    ],
    { taps: [[170, 59]] },
  );
  const [a, b] = [stepOn(many), stepOn(one)];
  const question = ask(s.rng, w.askAll, N, [
    [f(n + 1), w.addedOne],
    ["1", w.justOne],
  ]);
  // The child's own way round first, with the question; then turned round.
  const plates = (begin: string, more: Partial<DoStep>): DoStep[] => [
    a(begin + w.onesStart(N), 0),
    a(w.onesDone, n, { tap: w.tapOne, taps: 2 }),
    a(w.oneIs(`${N} × 1 = ${N}`), n, more),
    show(w.yoursOne),
  ];
  const group = (begin: string, more: Partial<DoStep>): DoStep[] => [
    b(begin + w.groupStart(N), 0),
    b(w.groupDone, 1, { tap: w.tapGroup }),
    b(w.oneIs(`1 × ${N} = ${N}`), 1, more),
    show(w.yoursOne),
  ];
  const turned = `${w.turnFirst} `;
  // Not "how many?" again: is turning round allowed, and why?
  const still = askEither(w.askTurned, [w.yes, w.no], 0, first ? w.turnedMany : w.turnedTip);
  return {
    given,
    answer: N,
    steps: first ? group("", question) : plates("", question),
    another: first ? plates(turned, still) : group(turned, still),
  };
}

// ---------- Turn round ----------

function turnRound(s: Setting, op: "+" | "×"): Made | null {
  const w = words8(s).laws;
  const plus = op === "+";
  const got = search(() => {
    const [a, b] = plus
      ? [randomInt(s.rng, 5, 8), randomInt(s.rng, 2, 4)]
      : [randomInt(s.rng, 2, 4), randomInt(s.rng, 3, 6)];
    return a === b || a + b === a * b ? null : { a, b };
  });
  if (!got) return null;
  const { a, b } = got;
  const [A, B] = [f(a), f(b)];
  const given = `${A} ${op} ${B}`;
  const right = `${B} ${op} ${A}`;
  const total = plus ? a + b : a * b;
  const gap = 320 / 12;
  const row = (list: [number, Ink][], when: When): Part[] => {
    const colours = list.flatMap(([n, ink]) => upToN(n).map(() => ink));
    const left = 170 - ((colours.length - 1) * gap) / 2;
    return colours.map((ink, i) => disc(ink, [left + i * gap, 34], 11, when));
  };
  const grid = (rows: number, cols: number, when: When): Part[] =>
    upToN(rows).flatMap((r) =>
      upToN(cols).map((c) =>
        disc(
          r === 0 ? "b" : "a",
          [170 - ((cols - 1) * 26) / 2 + c * 26, 82 - ((rows - 1) * 26) / 2 + r * 26],
          10,
          when,
        ),
      ),
    );
  // Turned a quarter: what was the first row is now the first column.
  const turned: Part[] = upToN(b).flatMap((r) =>
    upToN(a).map((c) =>
      disc(
        c === 0 ? "b" : "a",
        [170 - ((a - 1) * 26) / 2 + c * 26, 82 - ((b - 1) * 26) / 2 + r * 26],
        10,
        {
          from: 1,
        },
      ),
    ),
  );
  const picture = plus
    ? drawn(
        96,
        w.altRow(given),
        [
          ...row(
            [
              [a, "a"],
              [b, "b"],
            ],
            { to: 0 },
          ),
          text([170, 76], given, 26, { to: 0 }),
          ...row(
            [
              [b, "b"],
              [a, "a"],
            ],
            { from: 1 },
          ),
          text([170, 76], `${given} = ${right}`, 22, { from: 2 }),
        ],
        { taps: [[170, 34]] },
      )
    : drawn(
        190,
        w.altDots(given),
        [
          ...grid(a, b, { to: 0 }),
          ...turned,
          text([170, 176], given, 24, { to: 0 }),
          text([170, 176], `${given} = ${right}`, 22, { from: 2 }),
        ],
        { taps: [[170, 82]] },
      );
  const on = stepOn(picture);
  const [low, high] = [Math.min(a, b), Math.max(a, b)];
  const other = plus
    ? { x: `${f(high)} − ${f(low)}`, n: high - low }
    : { x: `${A} + ${B}`, n: a + b };
  const steps = [
    on(plus ? w.plusStart(A, B) : w.timesStart(A, B), 0),
    on(plus ? w.plusTurned : w.timesTurned, 1, { tap: w.tapTurn }),
    on(w.turnIs(given, right, f(total)), 2, {
      before: upToLit(picture, 1),
      ...ask(s.rng, w.askSame(given), right, [
        [other.x, w.otherSign(other.x, f(other.n))],
        plus
          ? [`${A} × ${B}`, w.otherSign(`${A} × ${B}`, f(a * b))]
          : [`${f(high)} − ${f(low)}`, w.otherSign(`${f(high)} − ${f(low)}`, f(high - low))],
      ]),
    }),
    show(w.yoursTurn),
  ];
  // The other way: two walks on a number line that end together, or the sums written as adding.
  const spot = (n: number) => 20 + (n / total) * 300;
  const walk = (jumpsBy: number[], y: number, when: When): Part[] => {
    let place = 0;
    return [
      open(
        "line",
        [
          [14, y],
          [326, y],
        ],
        when,
      ),
      ...upTo(0, total).map((n) =>
        open(
          "thin",
          [
            [spot(n), y - 5],
            [spot(n), y + 5],
          ],
          when,
        ),
      ),
      ...jumpsBy.flatMap((by) => {
        const [from, to] = [spot(place), spot((place += by))];
        return [
          path("lit", `M${from},${y - 8} Q${(from + to) / 2},${y - 50} ${to - 3},${y - 10}`, when),
          text([(from + to) / 2, y - 42], `+${f(by)}`, 19, { ...when, ink: "lit" }),
          text([to, y + 18], f(place), 19, when),
        ];
      }),
      text([spot(0), y + 18], "0", 19, when),
    ];
  };
  const adding = (n: number, times: number) =>
    upToN(times)
      .map(() => f(n))
      .join(" + ");
  const second = plus
    ? drawn(
        166,
        w.altWalks(given, right),
        [...walk([a, b], 58, {}), ...walk([b, a], 142, { from: 1 })],
        { taps: [[170, 126]] },
      )
    : drawn(
        124,
        w.altSums(given),
        [
          text([170, 18], given, 20, { ink: "soft" }),
          text([170, 44], `${adding(b, a)} = ${f(total)}`, 23),
          text([170, 80], right, 20, { from: 1, ink: "soft" }),
          text([170, 106], `${adding(a, b)} = ${f(total)}`, 23, { from: 1 }),
        ],
        { taps: [[170, 100]] },
      );
  const at = stepOn(second);
  const [x, y, n] = plus
    ? [`${f(high)} − ${f(low)}`, `${f(low)} − ${f(high)}`, high - low]
    : [`${f(total)} ÷ ${A}`, `${A} ÷ ${f(total)}`, b];
  return {
    given,
    answer: right,
    steps,
    another: [
      at(
        plus ? w.walkStart(A, B, f(total)) : w.addStart(given, `${adding(b, a)} = ${f(total)}`),
        0,
      ),
      plus
        ? at(w.walkSame(B, A, f(total)), 1, {
            before: upToLit(second, 0),
            ...askEither(w.askEnd, [w.yes, w.no], 0, w.sameSteps),
          })
        : at(w.addSame(right, `${adding(a, b)} = ${f(total)}`), 1, {
            before: upToLit(second, 0),
            ...ask(s.rng, w.askAdding(B, A), adding(a, b), [
              [adding(b, a), w.otherAdding(A, B)],
              [`${A} + ${B}`, w.onlyOnce],
            ]),
          }),
      // What the other sign gives is written under the picture.
      under(at(w.notMinus(x, y, f(n)), 1), `${x} = ${f(n)}`),
      show(w.yoursTurn),
    ],
  };
}

// ---------- Move the brackets ----------

function moveBrackets(s: Setting, op: "+" | "×"): Made {
  const w = words8(s).laws;
  const plus = op === "+";
  // The last two make ten, so moving the brackets is worth the trouble.
  // 5 and 5 would make "Where is the 5?" untrue.
  const b = plus ? pick(s.rng, [3, 4, 6, 7]) : pick(s.rng, [2, 5]);
  const c = plus ? 10 - b : 10 / b;
  const a = plus
    ? search(() => {
        const x = randomInt(s.rng, 5, 8);
        return x + b === 10 || x === b || x === c ? null : x;
      })!
    : pick(s.rng, [3, 4, 6]);
  const [A, B, C] = [a, b, c].map(f);
  const calc = (x: number, y: number) => (plus ? x + y : x * y);
  const given = `(${A} ${op} ${B}) ${op} ${C}`;
  const right = `${A} ${op} (${B} ${op} ${C})`;
  const other = plus ? "×" : "+";
  const gap = 17;
  const x = (i: number, group: number) =>
    340 / 2 - ((a + b + c - 1) * gap + 24) / 2 + i * gap + group * 12;
  const dots = plus
    ? [
        ...upToN(a).map((i) => disc("a", [x(i, 0), 48], 7.5)),
        ...upToN(b).map((i) => disc("b", [x(a + i, 1), 48], 7.5)),
        ...upToN(c).map((i) => disc("c", [x(a + b + i, 2), 48], 7.5)),
      ]
    : [];
  const ringOver = (from: number, g: number, to: number, h: number, when: When) =>
    ringBox(x(from, g) - 13, 28, x(to, h) - x(from, g) + 26, 40, when);
  // × : c blocks next to each other, each a rows of b.
  const col = (k: number, i: number) => 32 + k * (b * 26 + 14) + i * 26;
  const left = 170 - (col(c - 1, b - 1) + 32) / 2;
  const picture = plus
    ? drawn(
        108,
        w.altRing(given),
        [
          ...dots,
          ringOver(0, 0, a + b - 1, 1, { to: 0 }),
          ringOver(a, 1, a + b + c - 1, 2, { from: 1 }),
          text([170, 92], given, 24, { to: 0 }),
          text([170, 92], `${given} = ${right}`, 22, { from: 2 }),
        ],
        { taps: [[170, 48]] },
      )
    : drawn(
        a * 22 + 54,
        w.altBlocks(given),
        [
          ...upToN(c).flatMap((k) =>
            upToN(a).flatMap((r) =>
              upToN(b).map((i) => disc("a", [left + col(k, i), 20 + r * 22], 8)),
            ),
          ),
          ringBox(left + col(0, 0) - 15, 4, (b - 1) * 26 + 30, a * 22 + 10, { to: 0 }),
          ringBox(left + col(0, 0) - 15, 5, col(c - 1, b - 1) - col(0, 0) + 30, 30, { from: 1 }),
          text([170, a * 22 + 36], given, 24, { to: 0 }),
          text([170, a * 22 + 36], `${given} = ${right}`, 22, { from: 2 }),
        ],
        { taps: [[170, 40]] },
      );
  const on = stepOn(picture);
  const [one, two] = [calc(a, b), calc(b, c)];
  const total = f(calc(one, c));
  const lineA = `${given} = ${f(one)} ${op} ${C} = ${total}`;
  const lineB = `${right} = ${A} ${op} ${f(two)} = ${total}`;
  const work = drawn(
    112,
    w.altWork,
    [text([170, 26], lineA, 22), text([170, 76], lineB, 22, { from: 1 })],
    { taps: [[170, 76]] },
  );
  const at = stepOn(work);
  return {
    given,
    answer: right,
    steps: [
      on(plus ? w.ringStart(given) : w.blockStart(given, A, B, C), 0),
      on(plus ? w.ringMoved : w.blockMoved(A, B, C), 1, { tap: w.tapRing }),
      on(w.ringIs(given, right), 2, {
        before: upToLit(picture, 1),
        ...ask(s.rng, w.askSame(given), right, [
          [`${A} ${other} (${B} ${op} ${C})`, w.signChanged],
          [`${A} ${op} ${B}`, w.oneGone(C)],
        ]),
      }),
      show(w.yoursRing),
    ],
    another: [
      at(w.workStart(`${f(one)} ${op} ${C} = ${total}`), 0),
      at(w.workSame(`${A} ${op} ${f(two)} = ${total}`), 1, { tap: w.tapWork }),
      under(
        at(w.workWhy(`${given} = ${right}`, plus), 1, {
          ...askEither(w.askWhyTotal, [w.onlySign(plus), w.bracketsNothing], 0, w.bracketsTip),
        }),
        `${given} = ${right}`,
      ),
      show(w.yoursRing),
    ],
  };
}

// ---------- Break up ----------

function breakUp(s: Setting): Made {
  const w = words8(s).laws;
  const [a, u] = [randomInt(s.rng, 3, 5), randomInt(s.rng, 2, 5)];
  const n = 10 + u;
  const [A, U, N, T] = [a, u, n, 10].map(f);
  const given = `${A} × ${N}`;
  const right = `${A} × ${T} + ${A} × ${U}`;
  const gap = 20;
  const left = (cut: boolean) => 170 - ((n - 1) * gap + (cut ? 18 : 0)) / 2;
  const grid = (cut: boolean, when: When) =>
    upToN(a).flatMap((r) =>
      upToN(n).map((i) =>
        disc(
          cut && i >= 10 ? "b" : "a",
          [left(cut) + i * gap + (cut && i >= 10 ? 18 : 0), 16 + r * 22],
          8,
          when,
        ),
      ),
    );
  const y = a * 22 + 26;
  const split = drawn(
    a * 22 + 46,
    w.altSplit(given),
    [
      ...grid(false, { to: 0 }),
      ...grid(true, { from: 1 }),
      text([170, y], given, 24, { to: 0 }),
      text([left(true) + 4.5 * gap, y], `${A} × ${T}`, 22, { from: 1 }),
      text([left(true) + 18 + (9.5 + u / 2) * gap, y], `${A} × ${U}`, 22, { from: 1 }),
    ],
    { taps: [[left(false) + 9.5 * gap, 40]] },
  );
  const on = stepOn(split);
  const [tens, ones, total] = [a * 10, a * u, a * n].map(f);
  const wide = 320 / a;
  const bags = drawn(
    142,
    w.altBags(A),
    [
      ...upToN(a).flatMap((i) => {
        const x = 10 + (i + 0.5) * wide;
        return [
          ringBox(x - wide / 2 + 4, 6, wide - 8, 92),
          disc("a", [x, 32], 19),
          text([x, 32], T, 20),
          disc("b", [x, 74], 17),
          text([x, 74], U, 20),
        ];
      }),
      text([90, 124], `${A} × ${T} = ${tens}`, 22, { from: 1 }),
      text([250, 124], `${A} × ${U} = ${ones}`, 22, { from: 2 }),
    ],
    {
      taps: [
        [10 + wide / 2, 32],
        [10 + wide / 2, 74],
      ],
    },
  );
  const at = stepOn(bags);
  return {
    given,
    answer: right,
    steps: [
      on(w.splitStart(A, N), 0),
      on(w.splitDone(A, T, U), 1, { tap: w.tapSplit(T, U) }),
      on(
        w.splitIs(`${A} × ${T} = ${tens}`, `${A} × ${U} = ${ones}`, `${tens} + ${ones} = ${total}`),
        1,
        {
          // On a narrow button the line breaks at the plus, never inside "4 × 2".
          ...ask(s.rng, w.askSame(given), right.replace(/ × /g, "\u00a0×\u00a0"), [
            [`${A} × ${T} + ${U}`, w.onlyOneRow(U)],
            [`${A} × ${T} × ${U}`, w.allTimes],
          ]),
        },
      ),
      show(w.yoursSplit),
    ],
    another: [
      at(w.bags(A, T, U), 0),
      at(w.counted(`${A} × ${T} = ${tens}`, `${A} × ${U} = ${ones}`), 2, { tap: w.tapBags }),
      at(w.forgotIs(`${A} × ${T} + ${U}`, `${tens} + ${ones} = ${total}`), 2, {
        ...askEither(
          w.askForgot(`${A} × ${T} + ${U}`),
          [w.forgot, w.nothing],
          0,
          w.forgotTip(f(a * 10 + u), total),
        ),
      }),
      show(w.yoursSplit),
    ],
  };
}

// ---------- Which law is it? ----------

function lesson(s: Setting, given: string, asSum = false): Made | null {
  const num = (t: string) => Number(t.replace(/ /g, ""));
  const one = /^([\d ]+) ([+×]) ([\d ]+)$/.exec(given);
  if (!one) {
    const op = /^\([\d ]+ ([+×]) [\d ]+\) \1 [\d ]+$/.exec(given)?.[1];
    return op ? moveBrackets(s, op as "+" | "×") : null;
  }
  const [x, op, y] = [num(one[1]), one[2] as "+" | "×", num(one[3])];
  if (op === "+" && (x === 0 || y === 0)) return plusZero(s, x === 0, x + y, asSum);
  if (op === "×" && (x === 1 || y === 1)) return timesOne(s, x === 1, x * y);
  return op === "×" && s.own.answer.includes("+") ? breakUp(s) : turnRound(s, op);
}

export function howToLaws(s: Setting): HowTo | null {
  const own = plain(s.own.prompt);
  const [before, after] = plain(s.m.mq.sameAnswer("|")).split("|");
  if (!own.startsWith(before) || !own.endsWith(after)) return null;
  const made = lesson(s, own.slice(before.length, own.length - after.length));
  return made && { ...made, prompt: s.m.mq.sameAnswer(made.given) };
}

export function howToAddZero(s: Setting): HowTo | null {
  const own = /^(.+) = □$/.exec(plain(s.own.prompt))?.[1];
  const made = own ? lesson(s, own, true) : null;
  return made && { ...made, prompt: `${made.given} = □` };
}
