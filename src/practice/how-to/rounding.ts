/**
 * Draft lessons: round off to the nearest 10, 100 or 1 000 (Grades 4 to 6), and odd or even
 * (Grade 4). AI-written, AI-checked only.
 *
 * CAPS Intermediate Phase Mathematics, Numbers 1.1: "Round off to the nearest 10, 100, 1 000";
 * "odd and even numbers". Halfway goes up: that is an agreement, and the lesson says so.
 */
import { randomInt } from "../numbers";
import { placeShortOf } from "../place-names";
import type { DoStep } from "./act";
import { W, arrow, box, disc, drawn, open, ringBox, text, type P, type Part } from "./draw";
import { f, numbersIn, placeNames, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, askEither, show } from "./kit-3";
import { digits, likeNumber, stepOn, words6 } from "./kit-6";
import { words7 } from "./kit-7";

export function howToRound(s: Setting): HowTo | null {
  const [own, unit] = numbersIn(s.own.prompt);
  if (!unit) return null;
  if (own % unit === 0) return alreadyRound(s, own, unit);
  const place = String(unit).length - 1;
  const digit = (n: number, p: number) => Math.floor(n / 10 ** p) % 10;
  const half = unit / 2;
  /** The kinds of difficulty: exactly halfway; a 9 that becomes 10. */
  const shape = (n: number) =>
    [n % unit === half, n % unit >= half && digit(n, place) === 9, n < unit].join();
  // 96 to the nearest 10 is 100, and only 95 to 99 are like it: then a longer one, 396.
  const tops = Math.floor(own / unit);
  const longer =
    tops > 0 && /^9+$/.test(String(tops)) && own % unit >= half && own < 1000
      ? () =>
          (randomInt(s.rng, 1, 8) * 10 ** String(tops).length + tops) * unit +
          (own % unit === half ? half : randomInt(s.rng, half, unit - 1))
      : null;
  const n = ownOr(
    s,
    () => own,
    () => {
      if (longer) return longer();
      const x = likeNumber(s, own);
      // Exactly in the middle only when the child's number is; the rest is any number.
      const y =
        own % unit === half
          ? x - (x % unit) + half
          : x - (x % unit) + randomInt(s.rng, 1, unit - 1);
      return y !== own && shape(y) === shape(own) && String(y).length === String(own).length
        ? y
        : null;
    },
  );
  if (n === null) return null;
  const w = words7(s).round;
  const low = n - (n % unit);
  const high = low + unit;
  const middle = low + half;
  const goesUp = n % unit >= half;
  const to = goesUp ? high : low;
  const names = placeNames(s);

  const x = (v: number) => 44 + ((v - low) / unit) * (W - 88);
  const line = drawn(
    118,
    w.alt(f(low), f(high)),
    [
      open("line", [
        [16, 62],
        [W - 16, 62],
      ]),
      ...upTo(0, 10).map((k) =>
        open("thin", [
          [x(low + (k * unit) / 10), 54],
          [x(low + (k * unit) / 10), 70],
        ]),
      ),
      ...[low, high].flatMap((v) => [
        open("line", [
          [x(v), 48],
          [x(v), 76],
        ]),
        text([x(v), 94], f(v), 22, { to: 2 }),
        text([x(v), 94], f(v), 22, { from: 3, ink: v === to ? "good" : "soft" }),
      ]),
      open(
        "fold",
        [
          [x(middle), 47],
          [x(middle), 78],
        ],
        { from: 1 },
      ),
      text([x(middle), 94], f(middle), 19, { from: 1, ink: "soft" }),
      disc("spot", [x(n), 62], 8),
      ...(n === middle ? [] : [text([x(n), 34], f(n), 22, { ink: "lit" })]),
      ...(n === middle ? [text([x(n), 22], f(n), 22, { ink: "lit" })] : []),
      arrow(
        [
          [x(n), 62],
          [x(to), 62],
        ],
        { from: 3 },
      ),
    ],
    { taps: [[x(middle), 62]] },
  );
  const go = stepOn(line);
  const tenth = unit / 10;
  const near = tenth >= 1 ? n - (n % tenth || 0) : n;
  const steps: DoStep[] = [
    // The question of the child: to the nearest what? The lesson says it in its own question.
    ...(s.exact ? [go(w.countIn(f(unit), w.pair(f(low), f(high))), 0)] : []),
    go(w.between(f(n), f(low), f(high)), 0, {
      ...ask(s.rng, w.askBetween(f(n), f(unit)), w.pair(f(low), f(high)), [
        tenth > 1 && near > low
          ? [w.pair(f(near), f(near + tenth)), w.otherStep(f(unit))]
          : [w.pair(f(high), f(high + unit)), w.notBetween(f(n))],
        [
          low >= unit ? w.pair(f(low - unit), f(low)) : w.pair(f(high), f(high + unit)),
          w.notBetween(f(n)),
        ],
      ]),
      before: { kind: "lines", lines: [[{ text: f(n), tone: "plain" }]] },
    }),
    go(w.half(f(middle)), 1, { tap: w.tapHalf }),
    n === middle
      ? go(w.middle(f(n), f(to)), 3)
      : go(w.nearer(f(n), f(to)), 3, {
          before: go("", 1).draw,
          ...askEither(w.askNear(f(n), f(middle)), [w.before, w.after], goesUp ? 1 : 0, w.lookLine),
        }),
    show(w.yours),
  ];

  const size = Math.max(String(n).length, String(to).length, place + 1);
  const wide = Math.min(54, (W - 8) / size);
  const mid = (p: number) => W / 2 + ((size - 1) / 2 - p) * wide;
  const [top, below] = [50, 118];
  const start = digits(n);
  const end = digits(to);
  const one = words6(s).one;
  const short = placeShortOf(s.m);
  const keep = digit(n, place);
  const next = digit(n, place - 1);
  const nexts = next === 1 ? one[place - 1] : names[place - 1];
  const table = drawn(
    148,
    w.altTable(f(n)),
    [
      ...upTo(0, size - 1).map((p) => box("pale", mid(p) - wide / 2, 22, wide, 122)),
      ...start.map((d, p) =>
        text([mid(p), top], f(d), 32, {
          ink: p === place - 1 ? "lit" : p === place ? "word" : "soft",
        }),
      ),
      ringBox(mid(place) - wide / 2 - 2, 26, wide + 4, 48),
      ...end
        .map((d, p) => ({ d, p }))
        .filter(({ p }) => p >= place)
        .map(({ d, p }) => text([mid(p), below], f(d), 32, { from: 1, ink: "good" })),
      ...upTo(0, place - 1).map((p) => text([mid(p), below], "0", 32, { from: 2, ink: "good" })),
      ...upTo(0, size - 1).map((p) => text([mid(p), 10], short[p], 17, { ink: "soft" })),
    ],
    {
      taps: [
        [mid(place), below],
        [mid(place - 1), below],
      ],
    },
  );
  const look = stepOn(table);
  return {
    prompt: s.m.q.roundOff(f(n), f(unit)),
    answer: f(to),
    steps,
    another: [
      look(w.keep(names[place], names[place - 1]), 0),
      look(
        !goesUp
          ? w.small(f(next), nexts, f(keep))
          : keep === 9
            ? w.bigNine(f(next), nexts, one[place + 1])
            : w.big(f(next), nexts, f(keep), f(keep + 1)),
        1,
        {
          ...askEither(w.askFive(f(next), nexts), [w.yes, w.no], goesUp ? 0 : 1, w.five),
          before: look("", 0).draw,
        },
      ),
      look(w.zeros(f(to)), 2, { tap: w.tapZeros }),
      show(w.yoursDigits),
    ],
  };
}

/** 70 to the nearest 10: there is nothing to round. */
function alreadyRound(s: Setting, own: number, unit: number): HowTo | null {
  const w = words7(s).round;
  const like = () => {
    const x = Math.ceil(likeNumber(s, own) / unit) * unit;
    return x !== own && String(x).length === String(own).length ? x : null;
  };
  const n = s.exact ? own : search(like, 40);
  if (n === null) return null;
  const x = (v: number) => W / 2 + ((v - n) / unit) * 100;
  const go = stepOn(
    drawn(
      110,
      w.alt(f(n - unit), f(n + unit)),
      [
        open("line", [
          [16, 58],
          [W - 16, 58],
        ]),
        ...[n - unit, n, n + unit].flatMap((v) => [
          open("line", [
            [x(v), 46],
            [x(v), 70],
          ]),
          text([x(v), 90], f(v), 21, { ink: v === n ? "word" : "soft" }),
        ]),
        disc("spot", [x(n), 58], 9, { from: 1 }),
        disc("ring", [x(n), 58], 20, { from: 1 }),
      ],
      { taps: [[x(n), 58]] },
    ),
  );
  const place = String(unit).length - 1;
  const size = String(n).length;
  const mid = (p: number) => W / 2 + ((size - 1) / 2 - p) * 46;
  const names = placeNames(s);
  const table = stepOn(
    drawn(90, w.altTable(f(n)), [
      ...digits(n).map((d, p) => text([mid(p), 44], f(d), 36, { ink: p < place ? "lit" : "word" })),
      ringBox(mid(place - 1) - 24, 16, place * 46 + 2, 56, { from: 1 }),
    ]),
  );
  return {
    prompt: s.m.q.roundOff(f(n), f(unit)),
    answer: f(n),
    steps: [
      go(w.countIn(f(unit), [n - unit, n, n + unit].map(f).join(", ")), 0),
      go(w.landsOn(f(n)), 1, { tap: w.tapDot(f(n)) }),
      show(w.yoursRound),
    ],
    another: [
      table(w.lookAfter(names[place]), 0),
      table(w.allZeros(f(n)), 1),
      show(w.yoursRoundDigits),
    ],
  };
}

/** Both cases side by side: with two answers to choose from, one example would point at one. */
export function howToOddEven(s: Setting): HowTo | null {
  const [own] = numbersIn(s.own.prompt);
  if (own === undefined) return null;
  const pair = search(() => {
    const [a, b] = [likeNumber(s, own), likeNumber(s, own)];
    const even = a - (a % 10) + 2 * randomInt(s.rng, 2, 4);
    const odd = b - (b % 10) + 2 * randomInt(s.rng, 1, 4) + 1;
    return even !== own && odd !== own && even !== odd ? { even, odd } : null;
  });
  if (!pair) return null;
  const { even, odd } = pair;
  const w = words7(s).odd;
  const pairsOf = (n: number) => {
    const u = n % 10;
    const all = Math.ceil(u / 2);
    const x = (k: number) => W / 2 + (Math.floor(k / 2) - (all - 1) / 2) * 50;
    const y = (k: number) => (k % 2 ? 92 : 54);
    const full = Math.floor(u / 2);
    return stepOn(
      drawn(
        140,
        w.altPairs(f(n), f(u)),
        [
          text([W / 2, 18], f(n), 26),
          ...upTo(0, u - 1).map((k) => disc("a", [x(k), y(k)], 13)),
          ...upTo(1, full).map((k) => ringBox(x(2 * k - 2) - 20, 34, 40, 78, { from: k })),
          ...(u % 2 ? [disc("ring", [x(u - 1), y(u - 1)], 19, { from: full + 1 })] : []),
        ],
        { taps: upTo(1, full).map((k): P => [x(2 * k - 2), 73]) },
      ),
    );
  };
  const [first, second] = [pairsOf(even), pairsOf(odd)];
  const x = (d: number) => 24 + d * 32.4;
  const hops: Part[] = upTo(1, 4).map((k) => ({
    is: "path" as const,
    ink: "lit" as const,
    d: `M${x(2 * k - 2)},52 Q${x(2 * k - 1)},8 ${x(2 * k)},52`,
    from: k,
  }));
  const line = drawn(
    110,
    w.altTwos,
    [
      ...upTo(0, 9).flatMap((d) => [
        text([x(d), 74], f(d), 28, { ink: d % 2 ? "soft" : "word" }),
        ...(d % 2 ? [] : [disc("ring", [x(d), 74], 17, { from: d / 2 })]),
      ]),
      ...hops,
    ],
    { taps: upTo(1, 4).map((k): P => [x(2 * k), 74]) },
  );
  const hop = stepOn(line);
  const showing = (n: number) =>
    ({
      ...line,
      lit: 4,
      parts: [box("glow", x(n % 10) - 17, 54, 34, 42), ...line.parts],
    }) as DoStep["draw"];
  const twos = (n: number) => ({
    before: { ...line, lit: 4 } as DoStep["draw"],
    ...askEither(w.askLand(f(n), f(n % 10)), [w.landOn, w.jumpOver], n % 2 ? 1 : 0, w.lookTwos),
  });
  return {
    prompt: w.prompt(f(even), f(odd)),
    answer: w.answer(f(even), f(odd)),
    steps: [
      first(w.tens, 0),
      first(w.even(f(even), f(even % 10)), (even % 10) / 2, { tap: w.tapPairs }),
      second(w.odd(f(odd)), Math.floor((odd % 10) / 2) + 1, {
        before: second("", 0).draw,
        ...askEither(w.askLeft(f(odd), f(odd % 10)), [w.yes, w.no], 0, w.lookAgain),
      }),
      show(w.yours),
    ],
    another: [
      hop(w.twos, 0),
      hop(w.lands, 4, { tap: w.tapTwos }),
      // Both are asked, in the same words, so that neither points at the child's own number.
      show(w.onIt(f(even), f(even % 10)), showing(even), twos(even)),
      show(w.over(f(odd), f(odd % 10)), showing(odd), twos(odd)),
      show(w.yoursTwos),
    ],
  };
}
