/**
 * Draft lessons: perimeter, area by counting squares, and the area of rectangles and triangles
 * (Grades 4 to 7). See index.ts: AI-written, AI-checked only.
 *
 * The example has the child's kind of shape: as many sides, and equal ones where theirs are equal; a
 * plain rectangle of squares where theirs is one (`own.visual`).
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import {
  along,
  box,
  count,
  disc,
  drawn,
  middle,
  open,
  outward,
  path,
  poly,
  text,
  upToLit,
  type Part,
  type P,
} from "./draw";
import { numbersIn, search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { words5 } from "./kit-5";

/** A rectangle of l by b, as big as fits; corners from the top left, clockwise. */
function fit(l: number, b: number, wide: number, high: number, top: number) {
  const u = Math.min(wide / l, high / b);
  const [w, h] = [l * u, b * u];
  const x = 170 - w / 2;
  const corners: P[] = [
    [x, top],
    [x + w, top],
    [x + w, top + h],
    [x, top + h],
  ];
  return { u, x, w, h, corners };
}

// ---------- Perimeter ----------

/** The sides of the child's own shape; a rectangle where the question has no picture. */
function ownSides(own: Setting["own"]): number[] {
  const labels = own.visual?.kind === "shape" ? own.visual.sideLabels : undefined;
  const sides = (labels ?? []).map((t) => numbersIn(t)[0]);
  return sides.length > 2 ? sides : [2, 1, 2, 1];
}

/** Another shape with the same number of sides, equal where the child's are. */
function likeSides(s: Setting, mine: number[]): number[] | null {
  const { rng, own } = s;
  const large = numbersIn(own.answer)[0] > 60;
  const equal = mine.every((n) => n === mine[0]);
  return search(() => {
    const n = (lo: number, hi: number) => randomInt(rng, lo, hi);
    if (equal) {
      const a = large ? n(11, 29) : n(3, 9);
      return a === mine[0] || a % 10 === 0 ? null : mine.map(() => a);
    }
    if (mine.length === 3) {
      const [a, b, c] = [0, 0, 0].map(() => (large ? n(15, 45) : n(5, 14)));
      const [low, middle, high] = [a, b, c].sort((x, y) => x - y);
      // Three clearly different sides that make a wide enough triangle.
      const clear = middle - low >= high / 8 && high - middle >= high / 8;
      return clear && low + middle > high * 1.25 && [a, b, c].every((x) => x % 10)
        ? [high, low, middle]
        : null;
    }
    const l = large ? n(16, 48) : n(6, 14);
    const b = large ? n(11, l - 2) : n(3, l - 2);
    return l % 10 && b % 10 && l < 3 * b ? [l, b, l, b] : null;
  });
}

/** The corners of a shape with these sides, clockwise, inside a box `wide` by `high`. */
function cornersFor(sides: number[], wide: number, high: number, top: number): P[] {
  const n = sides.length;
  const raw: P[] =
    n === 3
      ? // The longest side lies at the bottom; it is walked first, from right to left.
        (() => {
          const [base, left, right] = sides;
          const x = (base ** 2 + left ** 2 - right ** 2) / (2 * base);
          return [
            [base, 0],
            [0, 0],
            [x, -Math.sqrt(left ** 2 - x ** 2)],
          ] as P[];
        })()
      : n === 4
        ? [
            [0, 0],
            [sides[0], 0],
            [sides[0], sides[1]],
            [0, sides[1]],
          ]
        : sides.map((_, i) => {
            const a = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
            return [Math.cos(a), Math.sin(a)] as P;
          });
  const [xs, ys] = [raw.map((q) => q[0]), raw.map((q) => q[1])];
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
  const u = Math.min(wide / w, high / h);
  return raw.map(([x, y]) => [
    Math.round(170 + (x - x0 - w / 2) * u),
    Math.round(top + (y - y0) * u),
  ]);
}

export function howToPerimeter(s: Setting): HowTo | null {
  const { rng } = s;
  const w = words5(s).perimeter;
  const labels = s.own.visual?.kind === "shape" ? s.own.visual.sideLabels : undefined;
  const sides = ownOr(
    s,
    () => (labels && labels.length > 2 ? ownSides(s.own) : null),
    () => likeSides(s, ownSides(s.own)),
  );
  if (!sides) return null;
  const n = sides.length;
  const equal = sides.every((x) => x === sides[0]);
  const sum = sides.map(f).join(" + ");
  const all = sides.reduce((x, y) => x + y, 0);
  const total = f(all);
  const [L, B] = [f(sides[0]), f(sides[1])];
  const said = sides.map(f).join(", ");
  const corners = cornersFor(sides, 210, 110, 34);
  const h = Math.max(...corners.map((q) => q[1])) - 34;
  const c = middle(corners);
  const ends = (i: number, of = corners): [P, P] => [of[i], of[(i + 1) % n]];
  /** The name of a side stands just outside it, further away where it stands next to the shape. */
  const beside = (i: number, of: P[], from: P, by: number): P => {
    const at = along(...ends(i, of), 0.5);
    const away = Math.abs(at[0] - from[0]) / (Math.hypot(at[0] - from[0], at[1] - from[1]) || 1);
    return outward(at, from, 16 + by * away);
  };
  const walk = drawn(
    h + 68,
    w.alt(said),
    [
      poly("pale", corners),
      ...sides.map((x, i) => text(beside(i, corners, c, 18), `${f(x)} cm`, 18)),
      ...upTo(0, n - 1).map((i) => open("lit", ends(i), { from: i + 1 })),
      disc("spot", corners[0], 9, { to: 0 }),
      ...upTo(1, n).map((k) => disc("spot", corners[k % n], 9, { from: k, to: k })),
    ],
    { taps: upTo(0, n - 1).map((i) => along(...ends(i), 0.5)) },
  );
  const missing: [string, string][] =
    n === 4
      ? [
          [`${L} + ${B}`, w.halfway],
          // 4 × 4 is 4 + 4 + 4 + 4, and 3 × 6 is 3 + 6 + 3 + 6: then it is no mistake.
          ...(sides[0] * sides[1] === all ? [] : [[`${L} × ${B}`, w.inside] as [string, string]]),
        ]
      : [
          [sides.slice(0, -1).map(f).join(" + "), w.oneLeft],
          ...(!equal && sides[1] * sides[2] === all
            ? []
            : [
                [
                  equal ? `${f(n)} + ${L}` : `${f(sides[1])} × ${f(sides[2])}`,
                  equal ? w.howMany : w.onlyTimes,
                ] as [string, string],
              ]),
        ];
  const easier = equal
    ? w.equal(`${f(n)} × ${L} = ${total}`)
    : n === 3
      ? w.twoFirst(
          `${B} + ${f(sides[2])} = ${f(sides[1] + sides[2])}`,
          `${f(sides[1] + sides[2])} + ${L} = ${total}`,
        )
      : w.pairs(`${L} + ${L} = ${f(2 * sides[0])}`, `${B} + ${B} = ${f(2 * sides[1])}`, total);
  const steps: DoStep[] = [
    show(w.walk, walk),
    show(w.round, upToLit(walk, n), { tap: w.tapSide }),
    show(w.sum(`${sum} = ${total}`, total), upToLit(walk, n), ask(rng, w.ask, sum, missing)),
    show(easier, upToLit(walk, n)),
    show(w.yours),
  ];

  // The sides one after the other, with how long the string is so far.
  const small = cornersFor(sides, 150, 66, 24);
  const deep = Math.max(...small.map((q) => q[1])) - 24;
  const y = 24 + deep + 62;
  const px = (x: number) => 20 + (300 * x) / all;
  const stops = sides.map((_, i) => sides.slice(0, i + 1).reduce((x, side) => x + side, 0));
  const inks = ["line", "lit"] as const;
  const mid = middle(small);
  const line = drawn(
    y + 40,
    w.altString(said),
    [
      ...upTo(0, n - 1).flatMap((i): Part[] => {
        const [p, q] = ends(i, small);
        return [
          open("thin", [p, q], { from: i + 1 }),
          open(inks[i % 2], [p, q], { to: i }),
          text(beside(i, small, mid, 10), f(sides[i]), 17),
          open(
            inks[i % 2],
            [
              [px(stops[i] - sides[i]), y],
              [px(stops[i]), y],
            ],
            { from: i + 1 },
          ),
          text([px(stops[i] - sides[i] / 2), y - 18], f(sides[i]), 18, { from: i + 1 }),
          open(
            "line",
            [
              [px(stops[i]), y - 9],
              [px(stops[i]), y + 9],
            ],
            { from: i + 1 },
          ),
          text([Math.min(318, px(stops[i])), y + 24], f(stops[i]), 18, { ink: "lit", from: i + 1 }),
        ];
      }),
    ],
    { taps: upTo(0, n - 1).map((i): P => [px(stops[i] - sides[i] / 2), y]) },
  );
  return {
    prompt: equal
      ? w.promptEqual(f(n), L)
      : n === 3
        ? w.prompt3(L, B, f(sides[2]))
        : w.prompt(L, B),
    answer: String(all),
    steps,
    another: [
      show(w.string, line),
      show(w.laid(stops.map(f).join(", ")), upToLit(line, n), { tap: w.tapString }),
      show(w.long(total), upToLit(line, n)),
      show(w.yoursString),
    ],
  };
}

// ---------- Area by counting squares ----------

/** Rows of equal length and one longer row at the bottom, as the questions draw it. */
export function howToAreaCount(s: Setting): HowTo | null {
  const { rng } = s;
  const w = words5(s).areaCount;
  const max = Math.min((s.params as { maxSide?: number } | null)?.maxSide ?? 6, 7);
  const grid = s.own.visual?.kind === "grid" ? s.own.visual : null;
  if (grid && grid.cells.length === grid.width * grid.height) return plainRows(s, max);
  // The child's own squares: one column has only its bottom square.
  const ownRows = () =>
    grid && grid.cells.length === (grid.width - 1) * (grid.height - 1) + grid.width
      ? { long: grid.width, rows: grid.height }
      : null;
  const found = ownOr(s, ownRows, () => {
    const long = randomInt(rng, 4, max);
    const rows = randomInt(rng, 3, Math.min(6, max));
    return rows !== long - 1 && rows !== long ? { long, rows } : null;
  });
  if (!found) return null;
  const { long, rows } = found;
  const short = long - 1;
  const [S, L, R, T] = [short, long, rows, rows - 1].map(f);
  const u = Math.min(30, 170 / rows);
  const x = 150 - (long * u) / 2;
  const y = (r: number) => 8 + r * u;
  const cell = (r: number, c: number, ink: "a" | "b" | "pale", when = {}) =>
    box(ink, x + c * u, y(r), u, u, when);
  const inRow = (r: number) => (r === rows - 1 ? long : short);
  const cells = (ink: "a" | "b") =>
    upTo(0, rows - 1).flatMap((r) => upTo(0, inRow(r) - 1).map((c) => cell(r, c, ink)));
  const upToRow = (r: number) => (r === rows ? short * (rows - 1) + long : r * short);
  const high = rows * u + 16;
  const pic = drawn(
    high,
    w.alt(T, S, L),
    [
      ...cells("a"),
      ...upTo(1, rows).flatMap((r) => [
        ...upTo(0, inRow(r - 1) - 1).map((c) => cell(r - 1, c, "b", { from: r })),
        count([x + long * u + 26, y(r - 0.5)], upToRow(r), { from: r }),
      ]),
    ],
    { taps: upTo(1, rows).map((r): P => [x + (short * u) / 2, y(r - 0.5)]) },
  );
  const topSum = (rows - 1) * short;
  const total = topSum + long;
  const full = drawn(
    high,
    w.altFull(R, L),
    [
      ...cells("a"),
      ...upTo(0, rows - 2).map((r) => cell(r, short, "pale", { from: 1 })),
      open(
        "fold",
        [
          [x + short * u, y(0)],
          [x + short * u, y(rows - 1)],
        ],
        { from: 1 },
      ),
    ],
    { taps: [[x + short * u + u / 2, y((rows - 1) / 2)]] },
  );
  const crossed = drawn(
    high,
    w.altFull(R, L),
    [
      ...cells("a"),
      ...upTo(0, rows - 2).flatMap((r) => [
        cell(r, short, "pale"),
        path(
          "lit",
          `M${x + short * u + 7},${y(r) + 7} l${u - 14},${u - 14} M${x + long * u - 7},${y(r) + 7} l${14 - u},${u - 14}`,
          { from: 1 },
        ),
      ]),
    ],
    { taps: [[x + short * u + u / 2, y((rows - 1) / 2)]] },
  );
  return {
    prompt: w.prompt,
    answer: String(total),
    steps: [
      show(w.rows, pic),
      show(
        w.inRow(S),
        pic,
        ask(rng, w.ask, S, [
          [L, w.bottom],
          [R, w.howManyRows],
        ]),
      ),
      show(
        w.total(`${T} × ${S} = ${f(topSum)}`, `${f(topSum)} + ${L} = ${f(total)}`),
        upToLit(pic, rows),
        { tap: w.tapRow },
      ),
      show(w.yours),
    ],
    another: [
      show(w.fill, full),
      show(w.full(`${R} × ${L} = ${f(rows * long)}`), upToLit(full, 1), { tap: w.tapFill }),
      show(w.away(T, `${f(rows * long)} − ${T} = ${f(total)}`), upToLit(crossed, 1)),
      show(w.yoursFill),
    ],
  };
}

/** A plain rectangle: row by row, and then column by column. */
function plainRows(s: Setting, max: number): HowTo | null {
  const { rng } = s;
  const w = words5(s).areaCount;
  const mine = s.own.visual?.kind === "grid" ? s.own.visual : null;
  const top = Math.max(5, max);
  const ownGrid = () => mine && { cols: mine.width, rows: mine.height };
  const found = ownOr(s, ownGrid, () => {
    const [cols, rows] = [randomInt(rng, 3, top), randomInt(rng, 3, Math.min(6, top))];
    const same = mine && [cols, rows].sort().join() === [mine.width, mine.height].sort().join();
    return cols === rows || same ? null : { cols, rows };
  });
  if (!found) return null;
  const { cols, rows } = found;
  const [C, R, all] = [cols, rows, cols * rows].map(f);
  const u = Math.min(30, 160 / rows);
  const x = 150 - (cols * u) / 2;
  const y = (r: number) => 8 + r * u;
  const cells = (ink: "a" | "b", from: (r: number, c: number) => number) =>
    upTo(0, rows - 1).flatMap((r) =>
      upTo(0, cols - 1).map((c) => box(ink, x + c * u, y(r), u, u, { from: from(r, c) })),
    );
  const pic = drawn(
    rows * u + 16,
    w.altPlain(R, C),
    [
      ...cells("a", () => 0),
      ...cells("b", (r) => r + 1),
      ...upTo(1, rows).map((r) => count([x + cols * u + 26, y(r - 0.5)], r * cols, { from: r })),
    ],
    { taps: upTo(1, rows).map((r): P => [150, y(r - 0.5)]) },
  );
  const up = drawn(
    rows * u + 44,
    w.altUp(C, R),
    [
      ...cells("a", () => 0),
      ...cells("b", (_, c) => c + 1),
      ...upTo(1, cols).map((c) =>
        text([x + (c - 0.5) * u, rows * u + 26], f(c * rows), 18, { ink: "lit", from: c }),
      ),
    ],
    { taps: upTo(1, cols).map((c): P => [x + (c - 0.5) * u, y(rows / 2)]) },
  );
  const [across, down] = [`${R} × ${C} = ${all}`, `${C} × ${R} = ${all}`];
  return {
    prompt: w.prompt,
    answer: String(cols * rows),
    steps: [
      show(w.rows, pic),
      show(
        w.everyRow(C),
        pic,
        ask(rng, w.askRow, C, [
          [R, w.howManyRows],
          [f(cols + 1), w.countAgain],
        ]),
      ),
      show(w.rowsOf(R, C, across), upToLit(pic, rows), { tap: w.tapRow }),
      show(w.yoursPlain),
    ],
    another: [
      show(w.columns, up),
      show(w.columnsOf(C, R, down), upToLit(up, cols), { tap: w.tapColumn }),
      show(w.bothWays(across), upToLit(up, cols)),
      show(w.yoursColumns),
    ],
  };
}

// ---------- Area of a rectangle, a square and a triangle ----------

export function howToAreaFormula(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const [ol, ob] = numbersIn(own.prompt);
  if (!ol) return null;
  const mb = ob ?? ol;
  const square = own.prompt === m.mq.rectangleArea(true, f(ol), f(mb));
  if (own.prompt === m.mq.triangleArea(f(ol), f(mb))) {
    return triangle(s, Math.max(ol, mb) > 12, [ol, mb]);
  }
  const large = Math.max(ol, mb) > 12;
  const found = ownOr(
    s,
    () => ({ l: ol, b: mb }),
    () => {
      const l = large ? randomInt(rng, 13, 19) : randomInt(rng, 7, 9);
      const b = square ? l : large ? randomInt(rng, 11, l - 1) : randomInt(rng, 3, l - 1);
      return (l === ol && b === mb) || (l === mb && b === ol) ? null : { l, b };
    },
  );
  if (!found) return null;
  const { l, b } = found;
  const w = words5(s).area;
  const [L, B, A] = [l, b, l * b].map(f);
  const { u, x, w: wide, h } = fit(l, b, 230, 128, 30);
  const labels = [
    text([x + wide / 2, 14], `${L} cm`, 18),
    text([x - 30, 30 + h / 2], `${B} cm`, 18),
  ];
  const lines = (from: number, rows: number) =>
    path(
      "fine",
      [
        ...upTo(1, l - 1).map((i) => `M${x + i * u},30 v${rows * u}`),
        ...upTo(1, rows).map((r) => (r < b ? `M${x},${30 + r * u} h${wide}` : "")),
      ].join(" "),
      { from },
    );
  const grid = drawn(
    h + 40,
    w.altRows(L, B),
    [
      box("pale", x, 30, wide, h),
      ...labels,
      box("a", x, 30, wide, h, { from: 2 }),
      box("b", x, 30, wide, u, { from: 1 }),
      lines(1, 1),
      lines(2, b),
    ],
    {
      taps: [
        [170, 30 + Math.max(u / 2, 12)],
        [170, 30 + h / 2],
      ],
    },
  );
  // 14 × 12 as 14 × 10 and 14 × 2.
  const rest = b - 10;
  const steps: DoStep[] = [
    show(w.cover, grid),
    show(w.row(L), upToLit(grid, 1), { tap: w.tapRow }),
    show(w.times(B, L, `${L} × ${B}`), upToLit(grid, 2), {
      before: upToLit(grid, 1),
      ...ask(rng, w.ask(B, L), `${L} × ${B}`, [
        ...(l + b === l * b ? [] : [[`${L} + ${B}`, w.halfRound] as [string, string]]),
        ...(2 * (l + b) === l * b
          ? []
          : [[`${L} + ${B} + ${L} + ${B}`, w.round] as [string, string]]),
      ]),
    }),
    show(
      large && rest > 0
        ? w.split(`${L} × 10 = ${f(l * 10)}`, `${L} × ${f(rest)} = ${f(l * rest)}`, A)
        : w.known(`${L} × ${B} = ${A}`, A),
      upToLit(grid, 2),
    ),
    show(w.yours),
  ];
  const one = large ? 10 : 5;
  const two = l - one;
  const cutAt = x + one * u;
  const [p1, p2] = [one * b, two * b].map(f);
  const pieces = drawn(
    h + 62,
    w.altPieces(L, B),
    [
      box("pale", x, 30, wide, h),
      ...labels,
      box("a", x, 30, one * u, h, { from: 2 }),
      box("b", cutAt, 30, two * u, h, { from: 3 }),
      open(
        "fold",
        [
          [cutAt, 24],
          [cutAt, 36 + h],
        ],
        { from: 1 },
      ),
      text([x + (one * u) / 2, 48 + h], `${f(one)} cm`, 17, { from: 1 }),
      text([cutAt + (two * u) / 2, 48 + h], two * u < 48 ? f(two) : `${f(two)} cm`, 17, {
        from: 1,
      }),
      text([x + (one * u) / 2, 30 + h / 2], p1, 24, { from: 2 }),
      text([cutAt + (two * u) / 2, 30 + h / 2], p2, 20, { from: 3 }),
    ],
    {
      taps: [
        [cutAt, 30 + h / 2],
        [x + (one * u) / 2, 30 + h / 2],
        [cutAt + (two * u) / 2, 30 + h / 2],
      ],
    },
  );
  return {
    prompt: m.mq.rectangleArea(square, L, B),
    answer: String(l * b),
    steps,
    another:
      two <= 0
        ? []
        : [
            show(w.cut, pieces),
            show(
              w.pieces(L, f(one), f(two), `${f(one)} × ${B} = ${p1}`, `${f(two)} × ${B} = ${p2}`),
              upToLit(pieces, 3),
              { tap: w.tapCut },
            ),
            show(w.together(`${p1} + ${p2} = ${A}`), upToLit(pieces, 3)),
            show(
              Math.max(ol, mb) > 10
                ? w.yoursCutTen
                : Math.max(ol, mb) > 5
                  ? w.yoursCutFive
                  : w.yoursCutSmall,
            ),
          ],
  };
}

function triangle(s: Setting, large: boolean, mine: [number, number]): HowTo {
  const { rng, m } = s;
  const w = words5(s).area;
  const draw = (): [number, number] => [
    large ? randomInt(rng, 13, 19) : randomInt(rng, 6, 9),
    2 * (large ? pick(rng, [5, 6, 7]) : pick(rng, [2, 3, 4])),
  ];
  const [l, b] = s.exact ? mine : draw();
  const [L, B, whole, A] = [l, b, l * b, (l * b) / 2].map(f);
  const top = 12;
  const { x, w: wide, h } = fit(l, b, 210, 124, top);
  const [tip, corner, far]: P[] = [
    [x, top],
    [x, top + h],
    [x + wide, top + h],
  ];
  const right = path("line", `M${x + 14},${top + h} v-14 h-14`);
  const labels = [
    text([170, top + h + 20], `${L} cm`, 18),
    text([x - 30, top + h / 2], `${B} cm`, 18),
  ];
  const high = top + h + 36;
  const twice = drawn(
    high,
    w.altHalf(L, B),
    [
      poly("a", [tip, corner, far]),
      poly("pale", [tip, [x + wide, top], far], { from: 1 }),
      right,
      ...labels,
    ],
    { taps: [[x + wide * 0.62, top + h * 0.36]] },
  );
  const [mx, my] = [x + wide / 2, top + h / 2];
  const turned = drawn(
    high,
    w.altHalf(L, B),
    [
      poly("a", [tip, corner, far], { to: 0 }),
      poly("a", [[x, my], corner, far, [mx, my]], { from: 1 }),
      poly("c", [tip, [x, my], [mx, my]], { from: 1, to: 1 }),
      poly("c", [far, [x + wide, my], [mx, my]], { from: 2 }),
      open(
        "fold",
        [
          [x, my],
          [mx, my],
        ],
        { from: 1 },
      ),
      open("fold", [tip, [x, my]], { from: 2 }),
      open("fold", [tip, [mx, my]], { from: 2 }),
      right,
      labels[0],
      text([x - 30, top + h / 2], `${B} cm`, 18, { to: 1 }),
      text([x - 30, top + h * 0.75], `${f(b / 2)} cm`, 18, { from: 2 }),
    ],
    {
      taps: [
        [x + wide / 4, my],
        [x + wide * 0.2, top + h * 0.34],
      ],
    },
  );
  return {
    prompt: m.mq.triangleArea(L, B),
    answer: String((l * b) / 2),
    steps: [
      show(w.half, twice),
      show(w.copy(L, B), upToLit(twice, 1), { tap: w.tapCopy }),
      show(
        w.halfOf(`${whole} ÷ 2 = ${A}`),
        upToLit(twice, 1),
        ask(rng, w.askHalf(`${L} × ${B} = ${whole}`), A, [
          [whole, w.wholeOne],
          [f(l * b * 2), w.twice],
        ]),
      ),
      show(w.yoursHalf),
    ],
    // Half the height must be a whole number.
    another:
      b % 2
        ? []
        : [
            show(w.fold, turned),
            show(w.turned(L, f(b / 2)), upToLit(turned, 2), { tap: w.tapTurn }),
            show(w.low(`${L} × ${f(b / 2)} = ${A}`), upToLit(turned, 2)),
            show(w.yoursTurn),
          ],
  };
}
