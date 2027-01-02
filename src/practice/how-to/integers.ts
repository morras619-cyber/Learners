/**
 * Draft lessons for integers (Grade 7): which one is bigger, adding and taking away.
 * See index.ts: AI-written, AI-checked only. A number line first, then degrees or counters.
 */
import { formatNumber as f, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { arrow, box, disc, drawn, open, path, text, upToLit, type Part, type P } from "./draw";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { askEither, show } from "./kit-3";
import { words5 } from "./kit-5";

const signed = (n: number) => (n < 0 ? `−${f(-n)}` : f(n));
const parse = (t: string) => Number(t.replace(/[()\s\u00a0]/g, "").replace("−", "-"));

export function howToIntegers(s: Setting): HowTo | null {
  const sum = /^(−?[\d\s\u00a0]+) ([+−]) (\(−[\d\s\u00a0]+\)|[\d\s\u00a0]+) = \?$/.exec(
    s.own.prompt,
  );
  if (sum) return addOrTake(s, parse(sum[1]), sum[2] === "−", parse(sum[3]));
  return s.own.choices?.length === 2 ? compare(s, s.own.choices.map(parse)) : null;
}

/** A number line from lo to hi with a small line at every number and 0 in dark. */
const lineFrom = (lo: number, hi: number, y: number) => {
  const px = (n: number) => 24 + (292 * (n - lo)) / (hi - lo);
  const parts: Part[] = [
    open("line", [
      [px(lo) - 10, y],
      [px(hi) + 10, y],
    ]),
    ...upTo(lo, hi).map((n) =>
      open(n ? "thin" : "line", [
        [px(n), y - (n ? 6 : 13)],
        [px(n), y + (n ? 6 : 13)],
      ]),
    ),
    text([px(0), y + 32], "0", 22),
  ];
  return { px, parts };
};

// ---------- Which one is bigger? ----------

function compare(s: Setting, mine: number[]): HowTo | null {
  const { rng } = s;
  const w = words5(s).integers;
  const signs = (a: number, b: number) => [a < 0, b < 0].filter(Boolean).length;
  // The line and the thermometers go from −11 to 11.
  const ownTwo = () => (mine[0] !== mine[1] && mine.every((n) => Math.abs(n) <= 11) ? mine : null);
  const found = ownOr(s, ownTwo, () => {
    const [a, b] = [randomInt(rng, -11, 11), randomInt(rng, -11, 11)];
    if (
      Math.abs(a) < 2 ||
      Math.abs(b) < 2 ||
      Math.abs(a - b) < 3 ||
      signs(a, b) !== signs(mine[0], mine[1])
    )
      return null;
    // −8 and 3: the number without its sign looks bigger; that is what the child must see through.
    if (signs(a, b) === 1 && Math.abs(Math.min(a, b)) < Math.max(a, b)) return null;
    return Math.abs(a) === Math.abs(b) || mine.includes(a) || mine.includes(b) ? null : [a, b];
  });
  if (!found) return null;
  const [a, b] = found;
  const [A, B] = found.map(signed);
  const big = Math.max(a, b);
  const other = Math.min(a, b);
  const y = 74;
  const { px, parts } = lineFrom(Math.min(-3, a - 1, b - 1), Math.max(3, a + 1, b + 1), y);
  const line = drawn(
    122,
    w.altLine(A, B),
    [
      ...parts,
      ...found.flatMap((n, i): Part[] => [
        disc("spot", [px(n), y], 9, { from: i + 1 }),
        text([px(n), y - 34], signed(n), 24, { ink: "lit", from: i + 1 }),
      ]),
    ],
    { taps: found.map((n): P => [px(n), y]) },
  );
  // Two thermometers; the red goes up to the number.
  const at = (n: number) => 92 - n * 6.2;
  const x = [110, 230];
  const degrees = drawn(
    192,
    w.altDegrees(A, B),
    [
      open("fold", [
        [126, at(0)],
        [214, at(0)],
      ]),
      text([170, at(0) - 13], "0", 20),
      ...found.flatMap((n, i): Part[] => [
        box("pale", x[i] - 9, 12, 18, 154),
        disc("pale", [x[i], 172], 15),
        ...upTo(-11, 11).map((k) =>
          open("thin", [
            [x[i] - 9, at(k)],
            [x[i] - (k % 5 ? 2 : 0), at(k)],
          ]),
        ),
        disc("glow", [x[i], 172], 12, { from: i + 1 }),
        box("glow", x[i] - 5, at(n), 10, 172 - at(n), { from: i + 1 }),
        text([x[i] + (i ? 42 : -42), at(n)], `${signed(n)}°`, 22, { ink: "lit", from: i + 1 }),
      ]),
    ],
    { taps: found.map((n, i): P => [x[i], at(n)]) },
  );
  return {
    prompt: w.prompt(A, B),
    answer: signed(big),
    steps: [
      show(other < 0 ? w.leftOfZero : w.rightOfZero, line),
      show(w.placed(A, B), upToLit(line, 2), { tap: w.tapLine }),
      show(
        w.right(signed(big)),
        upToLit(line, 2),
        askEither(
          w.askRight,
          [A, B],
          big === a ? 0 : 1,
          other < 0 && big < 0 ? w.furtherLeft(signed(other)) : w.left(signed(other)),
        ),
      ),
      show(w.yours),
    ],
    another: [
      show(w.degrees, degrees),
      show(
        a < 0 && b < 0 ? w.bothCold : a > 0 && b > 0 ? w.bothWarm : w.coldAndWarm,
        upToLit(degrees, 2),
        { tap: w.tapDegrees },
      ),
      show(w.warmer(signed(big), signed(other)), upToLit(degrees, 2)),
      show(w.yoursDegrees),
    ],
  };
}

// ---------- −3 + 8, 4 − (−5) ----------

function addOrTake(s: Setting, oa: number, take: boolean, ob: number): HowTo | null {
  const { rng } = s;
  const w = words5(s).integers;
  const move = (b: number) => (take ? -b : b);
  const crosses = (a: number, b: number) => a !== 0 && a * (a + move(b)) < 0;
  const ownSum = () => {
    const total = oa + move(ob);
    return oa && ob && Math.max(Math.abs(oa), Math.abs(total)) <= 11 ? { a: oa, b: ob } : null;
  };
  const found = ownOr(s, ownSum, () => {
    const [a, b] = [randomInt(rng, -8, 8), randomInt(rng, -9, 9)];
    if (!a || Math.abs(b) < 2 || a < 0 !== oa < 0 || b < 0 !== ob < 0) return null;
    const total = a + move(b);
    if (!total || Math.abs(a) === Math.abs(b) || Math.abs(a) + Math.abs(b) > 14) return null;
    if (oa && oa + move(ob) && crosses(a, b) !== crosses(oa, ob)) return null;
    // Every number in the picture means one thing.
    if ([Math.abs(a), Math.abs(b)].includes(Math.abs(total))) return null;
    return Math.abs(total) > 1 && Math.abs(a) > 1 ? { a, b } : null;
  });
  if (!found) return null;
  const { a, b } = found;
  const total = a + move(b);
  const more = move(b) > 0;
  const size = f(Math.abs(b));
  const [A, B, T] = [a, b, total].map(signed);
  const cross = crosses(a, b);
  const y = 92;
  const { px, parts } = lineFrom(Math.min(-2, a - 1, total - 1), Math.max(2, a + 1, total + 1), y);
  const hop = (p: number, q: number, k: number): Part[] => [
    arrow(
      [
        [px(p), y - 12],
        [(px(p) + px(q)) / 2, y - 44],
        [px(q), y - 12],
      ],
      { from: k },
    ),
    text([(px(p) + px(q)) / 2, y - 60], `${q > p ? "+" : "−"}${f(Math.abs(q - p))}`, 20, {
      ink: "lit",
      from: k,
    }),
  ];
  const last = cross ? 2 : 1;
  const line = drawn(
    142,
    w.altJumps(A, T),
    [
      ...parts,
      disc("spot", [px(a), y], 9),
      text([px(a), y + 32], A, 22),
      ...(cross ? [...hop(a, 0, 1), ...hop(0, total, 2)] : hop(a, total, 1)),
      disc("spot", [px(total), y], 9, { from: last }),
      text([px(total), y + 32], T, 24, { ink: "lit", from: last }),
    ],
    {
      taps: cross
        ? [
            [px(0), y],
            [px(total), y],
          ]
        : [[px(total), y]],
    },
  );
  const why = take ? (b < 0 ? w.takeMinus : w.takePlus) : b < 0 ? w.addMinus : w.addPlus;
  const steps: DoStep[] = [
    show(w.start(A), line),
    show(
      why(size),
      line,
      askEither(w.askWay, [w.toLeft, w.toRight], more ? 1 : 0, more ? w.gotMore : w.gotLess),
    ),
    show(
      cross ? w.overZero(f(Math.abs(a)), f(Math.abs(total)), T) : w.oneJump(size, T),
      upToLit(line, last),
      { tap: w.tapJump },
    ),
    show(w.yoursJump),
  ];

  // Counters: a yellow one is +1, a blue one is −1. One of each is nothing at all.
  const chip = (plus: boolean, i: number, row: number, when: { from?: number; to?: number }) => {
    const at: P = [24 + i * 22, row];
    const [cx, cy] = at;
    return [
      disc(plus ? "b" : "a", at, 9.5, when),
      path("line", `M${cx - 4.5},${cy} h9${plus ? ` M${cx},${cy - 4.5} v9` : ""}`, when),
    ];
  };
  const [top, low] = [30, 78];
  let another: DoStep[];
  if (!take) {
    // Lay both; every +1 takes one −1 away.
    const pairs = a < 0 !== b < 0 ? Math.min(Math.abs(a), Math.abs(b)) : 0;
    const chips = (n: number, from: number, start: number): Part[] =>
      upTo(0, Math.abs(n) - 1).flatMap((i) =>
        chip(n > 0, start + i, n > 0 ? top : low, i + start < pairs ? { from, to: 1 } : { from }),
      );
    const pic = drawn(
      112,
      w.altChips(A, B),
      [
        ...chips(a, 0, 0),
        ...chips(b, 1, pairs ? 0 : Math.abs(a)),
        ...(pairs
          ? [
              path(
                "soft",
                upTo(0, pairs - 1)
                  .map((i) => `M${24 + i * 22},${top + 12} V${low - 12}`)
                  .join(" "),
                { from: 1, to: 1 },
              ),
            ]
          : []),
      ],
      {
        taps: [
          [24 + 22 * (pairs ? 1 : Math.abs(a)), b > 0 ? top : low],
          [24 + 11 * (pairs - 1), 54],
        ],
      },
    );
    another = [
      show(w.chips(A), pic),
      show(
        pairs ? w.pairs(f(pairs)) : w.sameKind(f(Math.abs(a)), size, a < 0),
        upToLit(pic, pairs ? 2 : 1),
        { tap: pairs ? w.tapPairs(B) : w.tapChips(B) },
      ),
      show(w.left_(f(Math.abs(total)), total < 0, T), upToLit(pic, pairs ? 2 : 1)),
      show(w.yoursChips),
    ];
  } else {
    // Take away what may not be there: first lay pairs, which change nothing.
    const have = a < 0 === b < 0 ? Math.abs(a) : 0;
    const need = Math.max(0, Math.abs(b) - have);
    const kind = b > 0;
    const [mine, others] = [kind ? top : low, kind ? low : top];
    const gone = need ? 2 : 1;
    const already = have ? 0 : Math.abs(a);
    const kindOf = (i: number) => ({
      from: i < have ? 0 : 1,
      ...(i < Math.abs(b) ? { to: gone - 1 } : {}),
    });
    const pic = drawn(
      112,
      w.altTake(A, B),
      [
        ...upTo(0, have + need - 1).flatMap((i) => chip(kind, i, mine, kindOf(i))),
        ...(already ? upTo(0, already - 1).flatMap((i) => chip(!kind, i, others, {})) : []),
        ...(need
          ? upTo(0, need - 1).flatMap((i) => chip(!kind, already + i, others, { from: 1 }))
          : []),
      ],
      {
        taps: [
          ...(need ? [[24 + 22 * (have + 1), 54] as P] : []),
          [24 + 11 * (Math.abs(b) - 1), mine],
        ],
      },
    );
    another = [
      show(w.chips(A), pic),
      ...(need
        ? [show(w.lent(size, !kind, f(need)), upToLit(pic, 1), { tap: w.tapLend(f(need)) })]
        : []),
      show(w.took(size, !kind), upToLit(pic, gone), { tap: w.tapTake(B) }),
      show(w.left_(f(Math.abs(total)), total < 0, T), upToLit(pic, gone)),
      show(w.yoursTake),
    ];
  }
  // Fourteen counters fit in one row.
  const sameKind = a < 0 === b < 0;
  const [na, nb] = [Math.abs(a), Math.abs(b)];
  const inRow = take
    ? sameKind
      ? Math.max(na, nb)
      : na + nb
    : sameKind
      ? na + nb
      : Math.max(na, nb);
  if (inRow > 14) another = [];
  return {
    prompt: `${A} ${take ? "−" : "+"} ${b < 0 ? `(${B})` : B} = ?`,
    answer: T,
    steps,
    another,
  };
}
