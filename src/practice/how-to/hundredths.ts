/**
 * Draft lessons: fraction, decimal and percentage as three names for one amount (Grades 6 and 7).
 * See index.ts: AI-written, AI-checked only. A block of 100 squares first; then the bottom number
 * made 100, dividing top and bottom, or cents of one rand.
 */
import { formatNumber as f, pick, randomInt } from "../numbers";
import type { DoStep } from "./act";
import { arrow, box, drawn, open, path, text, upToLit, type Part, type P } from "./draw";
import { search, upTo, type HowTo, type Setting, ownOr } from "./kit";
import { ask, show } from "./kit-3";
import { under } from "./under";
import { words5 } from "./kit-5";

type Form = "f" | "d" | "p";
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** 35 hundredths as 0,35 and 90 as 0,9. */
const decimal = (h: number) => `0,${String(h).padStart(2, "0")}`.replace(/0$/, "");
const formOf = (t: string): Form => (t.includes("/") ? "f" : t.includes("%") ? "p" : "d");
const hundredthsOf = (t: string): number => {
  if (t.includes("%")) return Number(t.replace("%", ""));
  if (!t.includes("/")) return Number(t.replace(",", ".")) * 100;
  const [n, d] = t.split("/").map(Number);
  return (n * 100) / d;
};

const [X, Y, U] = [98, 6, 14.4];
/** The shape of a group of squares, so that groups lie neatly in the block of 10 by 10. */
const GROUP: Record<number, [number, number]> = {
  50: [5, 10],
  25: [5, 5],
  20: [2, 10],
  10: [1, 10],
  5: [1, 5],
  4: [2, 2],
  2: [1, 2],
};
const place = (k: number, size: number) => {
  const [w, h] = GROUP[size];
  const rows = 10 / h;
  return { x: X + Math.floor(k / rows) * w * U, y: Y + (k % rows) * h * U, w: w * U, h: h * U };
};
const SQUARES = path(
  "thin",
  upTo(1, 9)
    .map((i) => `M${X + i * U},${Y} v${10 * U} M${X},${Y + i * U} h${10 * U}`)
    .join(" "),
);
const middleOf = (k: number, size: number): P => {
  const g = place(k, size);
  return [Math.round(g.x + g.w / 2), Math.round(g.y + g.h / 2)];
};
const lines = (size: number, from: number) =>
  upTo(0, 100 / size - 1).map((k) => {
    const g = place(k, size);
    return open(
      "line",
      [
        [g.x, g.y],
        [g.x + g.w, g.y],
        [g.x + g.w, g.y + g.h],
        [g.x, g.y + g.h],
        [g.x, g.y],
      ],
      { from },
    );
  });
const HIGH = 156;

/** 3/4, then × 25 above and below, then 75/100. */
const written = (n: number, d: number, x: number, from = 0, to?: number): Part[] => [
  text([x, 48], f(n), 32, { from, to }),
  open(
    "line",
    [
      [x - 24, 70],
      [x + 24, 70],
    ],
    { from, to },
  ),
  text([x, 94], f(d), 32, { from, to }),
];

export function howToHundredths(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const w = words5(s).hundredths;
  const given = /\d+\/\d+|\d+%|\d+,\d+/.exec(own.prompt)?.[0];
  if (!given) return null;
  const [from, to] = [formOf(given), formOf(own.answer)];
  const mine = hundredthsOf(given);
  // Eighths need thousandths: not in this lesson.
  if (from === to || Math.abs(mine - Math.round(mine)) > 1e-9) return null;
  const list = (
    (s.params as { denominators?: number[] } | null)?.denominators ?? [4, 5, 10]
  ).filter((d) => d > 2 && d <= 50 && 100 % d === 0);
  // 1/5 may not be taught with 2/5 (see below), so then with tenths: 3/10, 7/10.
  const fifth = from === "f" && Math.round(mine) === 20;
  const all = [...(list.length > 1 ? list : [4, 5, 10]), ...(fifth ? [10] : [])];
  const ownOne = () => {
    const h = Math.round(mine);
    const asGiven = from === "f" ? Number(given.split("/")[1]) : 0;
    const d = GROUP[100 / asGiven] ? asGiven : 100 / gcd(h, 100);
    const withParts = from === "f" || to === "f";
    return h > 0 && h < 100 && (!withParts || GROUP[100 / d]) ? { n: (h * d) / 100, d, h } : null;
  };
  const found = ownOr(s, ownOne, () => {
    const d = pick(rng, all);
    const n = randomInt(rng, 1, d - 1);
    const h = (n * 100) / d;
    if (
      gcd(n, d) > 1 ||
      h === Math.round(mine) ||
      h <= 10 ||
      n > 12 ||
      (from === "f" && d === 10 && !fifth)
    )
      return null;
    // 1/5 is 20 squares: then 2/5 ("every part has 20 squares") would work out the child's own.
    if (100 / d === Math.round(mine)) return null;
    // One part of a whole is easier than a few parts.
    if (n === 1 && mine !== 50 && !/(^|\D)1\/\d/.test(`${own.prompt} ${own.answer}`)) return null;
    // One group only, or tenths only: then the same for the child.
    if ((from === "d" || to === "d") && (h % 10 === 0) !== (mine % 10 === 0)) return null;
    return { n, d, h };
  });
  if (!found) return null;
  const { n, d, h } = found;
  const forms: Record<Form, string> = { f: `${n}/${d}`, d: decimal(h), p: `${f(h)}%` };
  const size = 100 / d;
  const [N, D, G, H] = [n, d, size, h].map(f);
  const tenths = h % 10 === 0;
  const base = { prompt: m.mq.writeAs(forms[from], to), answer: forms[to] };
  const whole = box("pale", X, Y, 10 * U, 10 * U);
  const outOf = `${H}/100`;

  if (from === "f") {
    const grid = drawn(
      HIGH,
      w.altGrid(D, G),
      [
        whole,
        ...upTo(0, n - 1).map((k) => {
          const g = place(k, size);
          return box("a", g.x, g.y, g.w, g.h, { from: k + 2 });
        }),
        SQUARES,
        ...lines(size, 1),
      ],
      { taps: [middleOf(0, size), ...upTo(0, n - 1).map((k) => middleOf(k, size))] },
    );
    const end =
      to === "p"
        ? w.isPercent(H, forms.p)
        : tenths
          ? w.isTenths(H, f(h / 10), forms.d)
          : w.isDecimal(H, forms.d);
    const steps: DoStep[] = [
      show(to === "p" ? w.percentMeans : w.hundredthMeans, grid),
      show(w.perPart(`100 ÷ ${D} = ${G}`, G), upToLit(grid, 1), {
        before: grid,
        ...ask(rng, w.askPart(D), G, [
          ...(100 - d !== size ? [[f(100 - d), w.takenAway(D)] as [string, string]] : []),
          ...(d !== size
            ? [[D, w.thatIsParts] as [string, string]]
            : [[f(size + 10), w.tooMany(D, f(size + 10))] as [string, string]]),
        ]),
      }),
      show(n > 1 ? w.colour(N, G, `${N} × ${G} = ${H}`) : w.colourOne(G), upToLit(grid, 1 + n), {
        tap: w.tapParts(N),
      }),
      show(end, upToLit(grid, 1 + n)),
      show(to === "p" ? w.yoursPercent : w.yoursDecimal),
    ];
    const grow = drawn(
      142,
      w.altGrow(forms.f),
      [
        ...written(n, d, 90),
        text([170, 70], "=", 30),
        open("line", [
          [226, 70],
          [274, 70],
        ]),
        arrow(
          [
            [112, 112],
            [170, 128],
            [228, 112],
          ],
          { from: 1 },
        ),
        text([170, 104], `× ${G}`, 20, { ink: "lit", from: 1 }),
        text([250, 94], "100", 32, { from: 1 }),
        arrow(
          [
            [112, 30],
            [170, 12],
            [228, 30],
          ],
          { from: 2 },
        ),
        text([170, 36], `× ${G}`, 20, { ink: "lit", from: 2 }),
        text([250, 48], H, 32, { from: 2 }),
      ],
      {
        taps: [
          [250, 94],
          [250, 48],
        ],
      },
    );
    return {
      ...base,
      steps,
      another: [
        show(w.makeHundred, grow),
        show(w.grown(`${D} × ${G} = 100`, `${N} × ${G} = ${H}`), upToLit(grow, 2), {
          tap: w.tapGrow,
        }),
        show(
          to === "p" ? w.readPercent(outOf, forms.p) : w.readDecimal(outOf, forms.d),
          upToLit(grow, 2),
        ),
        show(to === "p" ? w.yoursGrowPercent : w.yoursGrowDecimal),
      ],
    };
  }

  if (to === "f") {
    const grid = drawn(
      HIGH,
      w.altColoured(H),
      [
        whole,
        ...upTo(0, n - 1).map((k) => {
          const g = place(k, size);
          return box("a", g.x, g.y, g.w, g.h);
        }),
        SQUARES,
        ...lines(size, 1),
      ],
      { taps: [middleOf(0, size)] },
    );
    const wrong: [string, string][] = [
      [`${N}/${f(d - n)}`, w.againstWhite],
      [`${f(d - n)}/${D}`, w.whiteOnes],
      [`${D}/${N}`, w.upsideDown],
    ];
    const value = n / d;
    const other = wrong.filter(([t]) => {
      const [a, b] = t.split("/").map(Number);
      return b > 1 && a / b !== value;
    });
    // 75/100, divided step by step.
    const by: number[] = [];
    for (let left = size; left > 1;) {
      const k = [10, 5, 2].find((x) => left % x === 0)!;
      by.push(k);
      left /= k;
    }
    const at = (i: number) => (by.length > 1 ? 50 + 120 * i : 90 + 160 * i);
    let [a, b] = [h, 100];
    const chain: Part[] = [...written(a, b, at(0))];
    by.forEach((k, i) => {
      [a, b] = [a / k, b / k];
      const mid = (at(i) + at(i + 1)) / 2;
      chain.push(
        arrow(
          [
            [at(i) + 20, 28],
            [mid, 12],
            [at(i + 1) - 20, 28],
          ],
          { from: i + 1 },
        ),
        text([mid, 36], `÷ ${k}`, 19, { ink: "lit", from: i + 1 }),
        text([mid, 70], "=", 26, { from: i + 1 }),
        arrow(
          [
            [at(i) + 20, 112],
            [mid, 128],
            [at(i + 1) - 20, 112],
          ],
          { from: i + 1 },
        ),
        text([mid, 104], `÷ ${k}`, 19, { ink: "lit", from: i + 1 }),
        ...written(a, b, at(i + 1), i + 1),
      );
    });
    const shrink = drawn(142, w.altShrink(outOf), chain, {
      taps: by.map((_, i): P => [at(i + 1), 70]),
    });
    return {
      ...base,
      steps: [
        show(
          from === "p"
            ? w.percentIs(forms.p, H)
            : tenths
              ? w.tenthsAre(forms.d, f(h / 10), H)
              : w.decimalIs(forms.d, H),
          grid,
        ),
        show(w.groups(G, D), upToLit(grid, 1), { tap: w.tapGroups }),
        show(
          n > 1 ? w.partOf(N, D, forms.f) : w.partOfOne(D, forms.f),
          upToLit(grid, 1),
          ask(rng, w.askPartOf, forms.f, other.slice(0, 2)),
        ),
        show(from === "p" ? w.yoursFromPercent : w.yoursFromDecimal),
      ],
      another: [
        show(w.divide(forms[from], outOf), shrink),
        show(w.divided(by.map(f)), upToLit(shrink, by.length), { tap: w.tapDivide }),
        show(w.nothingMore(N, D, forms.f), upToLit(shrink, by.length)),
        show(w.yoursDivide),
      ],
    };
  }

  // Decimal and percentage: columns are tenths, single squares are hundredths.
  const [t, o] = [Math.floor(h / 10), h % 10];
  const rows = t + (o ? 1 : 0);
  const grid = drawn(
    HIGH,
    w.altColumns(f(t), f(o)),
    [
      whole,
      ...upTo(0, t - 1).map((k) => box("a", X + k * U, Y, U, 10 * U, { from: k + 1 })),
      ...(o ? [box("b", X + t * U, Y, U, o * U, { from: rows })] : []),
      SQUARES,
    ],
    {
      taps: upTo(0, rows - 1).map((k): P => [
        Math.round(X + (k + 0.5) * U),
        k < t ? 78 : Math.max(20, Y + (o * U) / 2),
      ]),
    },
  );
  const wrong: [string, string][] =
    to === "p"
      ? [
          [`${f(h * 10)}%`, w.overWhole],
          tenths ? [`${f(t)}%`, w.onlySquares(f(t))] : [`${f(t)},${o}%`, w.countSquares(H)],
        ]
      : [
          [`${f(t)},${o || 0}`, w.moreThanOne(f(t))],
          [tenths ? `0,0${t}` : `0,0${h}`, w.noTenths(f(t))],
        ];
  const cents = drawn(
    118,
    w.altCents,
    [
      text([170, 26], "R1 = 100c", 26, { ink: "soft" }),
      text(
        [170, 64],
        from === "d" ? `R0,${String(h).padStart(2, "0")} = ${H}c` : `${forms.p} → ${H}c`,
        28,
        { from: 1 },
      ),
      text(
        [170, 100],
        from === "d" ? `${H}c → ${forms.p}` : `${H}c = R0,${String(h).padStart(2, "0")}`,
        28,
        {
          ink: "lit",
          from: 2,
        },
      ),
    ],
    {
      taps: [
        [170, 64],
        [170, 100],
      ],
    },
  );
  const rand = `0,${String(h).padStart(2, "0")}`;
  return {
    ...base,
    steps: [
      show(
        from === "d"
          ? tenths
            ? w.startTenths(forms.d, f(t))
            : w.startDecimal(forms.d, f(t), f(o))
          : w.percentIs(forms.p, H),
        grid,
      ),
      show(
        o ? w.columns(f(t), f(o), `${f(t * 10)} + ${f(o)} = ${H}`) : w.columnsOnly(f(t), H),
        upToLit(grid, rows),
        {
          tap: o ? w.tapColumns : w.tapOnlyColumns,
        },
      ),
      show(
        to === "p"
          ? w.isPercent(H, forms.p)
          : tenths
            ? w.isTenths(H, f(t), forms.d)
            : w.isDecimal(H, forms.d),
        upToLit(grid, rows),
        ask(rng, to === "p" ? w.askPercent : w.askDecimal, forms[to], wrong),
      ),
      show(to === "p" ? w.yoursToPercent : w.yoursToDecimal),
    ],
    another: [
      show(w.money, cents),
      show(from === "d" ? w.centsOf(H) : w.percentOfRand(H), upToLit(cents, 2), {
        tap: w.tapCents,
      }),
      to === "p"
        ? show(w.readPercent(`${H}/100`, forms.p), upToLit(cents, 2))
        : under(
            show(w.randWhole(rand, tenths ? forms.d : ""), upToLit(cents, 2)),
            tenths ? `${rand} = ${forms.d}` : `R${rand}`,
          ),
      show(to === "p" ? w.yoursMoneyPercent : w.yoursMoneyDecimal),
    ],
  };
}
