/**
 * Draft lessons for flat shapes: how many sides or corners, how many lines of symmetry, and the
 * parts of a circle (Grade 7). See index.ts: AI-written, AI-checked only.
 */
import { formatNumber as f, pick } from "../numbers";
import { POINTS } from "../shape-points";
import { CIRCLE_PARTS, SHAPES, type CirclePart, type ShapeName } from "../visuals";
import { along, drawn, middle, outward, upToLit, type Part, type P } from "./draw";
import { foldOver, halfOf, matches } from "./figures";
import type { HowTo, Setting } from "./kit";
import { ask, askEither, count, disc, open, path, poly, show, words3 } from "./kit-3";

type Shape = Exclude<ShapeName, "circle">;
const H = 220;
const placed = (x: Shape, size = 1.25): P[] =>
  POINTS[x].map(([a, b]) => [
    Math.round((a - 100) * size + 170),
    Math.round((b - 80) * size + 110),
  ]);
/** Smaller where a flap may stick out. */
const FOLDED = 1.05;
const shapesIn = (s: Setting): Shape[] => {
  const list = (s.params as { shapes?: ShapeName[] } | null)?.shapes ?? [...SHAPES];
  return list.filter((x): x is Shape => x !== "circle");
};

// ---------- Sides and corners ----------

export function howToCountSides(s: Setting): HowTo | null {
  const { rng, own } = s;
  const corners = own.prompt === s.m.mq.howManyCorners;
  const others = shapesIn(s).filter((x) => String(POINTS[x].length) !== own.answer);
  // Grade 2 has only 3 and 4: the other of the two. A row with one kind: a shape with 5 sides.
  const shape = pick(rng, others.length ? others : (["pentagon"] as const));
  const w = words3(s).sides;
  const pts = placed(shape);
  const n = pts.length;
  const c = middle(pts);
  const alt = w.alt;
  const shapePart = poly("shape", pts);
  const mark = disc("spot", pts[0], 8);
  const sides = (from: number) =>
    pts.flatMap((p, i) => {
      const q = pts[(i + 1) % n];
      const k = ((i - from + n) % n) + 1;
      return [
        open("lit", [p, q], { from: k }),
        count(outward(along(p, q, 0.5), c, 20), k, { from: k }),
      ];
    });
  const points = (from: number) =>
    pts.flatMap((p, i) => {
      const k = ((i - from + n) % n) + 1;
      return [disc("spot", p, 9, { from: k }), count(outward(p, c, 22), k, { from: k })];
    });
  const sideTaps = pts.map((p, i) => along(p, pts[(i + 1) % n], 0.5));
  const drawing = (what: "sides" | "corners", from = 0) =>
    drawn(H, alt, [shapePart, ...(what === "sides" ? sides(from) : points(from)), mark], {
      taps: what === "sides" ? sideTaps : pts,
    });
  const [first, second] = corners
    ? (["corners", "sides"] as const)
    : (["sides", "corners"] as const);
  const other = drawing(first, 1);
  other.parts = other.parts.map((p) => (p === mark ? disc("spot", pts[1], 8) : p));
  const said = w[first];
  return {
    prompt: said.prompt,
    answer: f(n),
    steps: [
      show(said.start, drawing(first)),
      show(said.counted(f(n)), upToLit(drawing(first), n), { tap: said.tap }),
      show(w.same(f(n)), upToLit(other, n), {
        before: other,
        ...ask(rng, w.elsewhere, f(n), [
          [f(n + 1), w.twice],
          [f(n - 1), w.missed],
        ]),
      }),
      show(said.yours),
    ],
    another: [
      show(said.other, drawing(second)),
      show(w[second].counted(f(n)), upToLit(drawing(second), n), { tap: w[second].tap }),
      show(said.pairs(f(n)), upToLit(drawing(second), n)),
      show(said.yoursOther),
    ],
  };
}

// ---------- Lines of symmetry ----------

type Fold = { a: P; b: P; ok: boolean; even: number };
const area = (pts: P[]) =>
  Math.abs(
    pts.reduce((sum, p, i) => {
      const q = pts[(i + 1) % pts.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0) / 2,
  );
/** Every fold through two corners or middles of sides, and whether the halves match. */
export function foldsOf(shape: Shape): { lines: Fold[]; wrong: Fold[] } {
  const pts = placed(shape, FOLDED);
  const marks = pts.flatMap((p, i) => [p, along(p, pts[(i + 1) % pts.length], 0.5)]);
  const all: Fold[] = [];
  marks.forEach((a, i) =>
    marks.slice(i + 1).forEach((b) => {
      const halves = [halfOf(pts, a, b, 1), halfOf(pts, a, b, -1)].map(area);
      if (Math.min(...halves) < 100) return; // along a side: nothing to fold
      all.push({ a, b, ok: matches(pts, a, b), even: Math.abs(halves[0] - halves[1]) });
    }),
  );
  // The most likely wrong folds first: those that cut the shape into two equal pieces.
  const wrong = all.filter((x) => !x.ok).sort((x, y) => x.even - y.even);
  const upright = (x: Fold) => Math.abs(x.a[0] - x.b[0]);
  const lines = all.filter((x) => x.ok).sort((x, y) => upright(x) - upright(y));
  return { lines, wrong };
}

export function howToSymmetry(s: Setting): HowTo | null {
  const { rng, own } = s;
  const w = words3(s).symmetry;
  const { yes, no } = words3(s);
  const usable = shapesIn(s).filter((x) => {
    const n = foldsOf(x).lines.length;
    return String(n) !== own.answer && matchesKnown(x);
  });
  if (!usable.length) return null;
  const shape = pick(rng, usable);
  const pts = placed(shape, FOLDED);
  const { lines } = foldsOf(shape);
  const n = lines.length;
  const long = ({ a, b }: Fold): P[] => [outward(a, b, 18), outward(b, a, 18)];
  const fold = (x: Fold, from = 0): Part => open("fold", long(x), { from });
  const whole = poly("shape", pts);
  // Fold the half that is on the right (or below) over the other one, if it stays on the page.
  const over = (x: Fold, keep: 1 | -1) => ({
    stay: halfOf(pts, x.a, x.b, keep),
    away: halfOf(pts, x.a, x.b, keep === 1 ? -1 : 1),
    flap: halfOf(pts, x.a, x.b, keep === 1 ? -1 : 1).map((p) => foldOver(p, x.a, x.b)),
    back: halfOf(pts, x.a, x.b, keep).map((p) => foldOver(p, x.a, x.b)),
  });
  const fits = (list: P[]) => list.every(([x, y]) => x >= 4 && x <= 336 && y >= 4 && y <= H - 4);
  const folding = (x: Fold) => over(x, fits(over(x, 1).flap) ? 1 : -1);
  const mirroring = (x: Fold) => over(x, fits(over(x, 1).back) ? 1 : -1);
  const wrong = foldsOf(shape).wrong.filter(
    (x) => fits(folding(x).flap) && fits(mirroring(x).back),
  );
  if (wrong.length < (n === 0 ? 2 : 1)) return null;
  const folded = (x: Fold) => {
    const { stay, flap, away } = folding(x);
    return drawn(
      H,
      w.altFold,
      [
        { ...whole, to: 0 },
        poly("pale", pts, { from: 1 }),
        poly("shape", stay, { from: 1 }),
        poly("glow", flap, { from: 1 }),
        fold(x),
      ],
      { taps: [middle(away)] },
    );
  };
  const mirrored = (x: Fold) => {
    const { stay, back, away } = mirroring(x);
    return drawn(
      H,
      w.altMirror,
      [poly("pale", pts), poly("shape", stay), poly("c", back, { from: 1 }), fold(x)],
      { taps: [middle(away)] },
    );
  };
  const start = lines[0] ?? wrong[0];
  const isLine = n >= 2 && rng() < 0.5;
  const next = isLine ? lines[1] : lines.length ? wrong[0] : wrong[1];
  const all = drawn(H, w.altAll(f(n)), [whole, ...lines.map((x, i) => fold(x, i + 1))], {
    taps: [middle(pts)],
  });
  return {
    prompt: w.prompt,
    answer: f(n),
    steps: [
      show(w.idea, folded(start)),
      show(start.ok ? w.fits : w.fitsNot, upToLit(folded(start), 1), { tap: w.tapFold }),
      show(isLine ? w.alsoFits : w.sticksOut, upToLit(folded(next), 1), {
        before: folded(next),
        ...askEither(w.ask, [yes, no], isLine ? 0 : 1, isLine ? w.tipYes : w.tipNo),
      }),
      n > 0
        ? show(n === 1 ? w.onlyOne : w.all(f(n)), upToLit(all, n), { tap: w.tapAll })
        : show(w.zero, all),
      show(w.yours),
    ],
    another: [
      show(w.mirror, mirrored(start)),
      show(start.ok ? w.sameShape : w.otherShape, upToLit(mirrored(start), 1), {
        tap: w.tapMirror,
      }),
      show(next.ok ? w.sameAgain : w.otherAgain, upToLit(mirrored(next), 1), {
        tap: w.tapMirror,
      }),
      show(n === 0 ? w.zero : n === 1 ? w.oneMirror : w.mirrors(f(n)), upToLit(all, n)),
      show(w.yoursMirror),
    ],
  };
}
/**
 * Shapes for which the question itself knows the answer (maths/shapes.ts). Not the scalene
 * triangle: two of its drawn sides are nearly the same, so folding it looks as if it works.
 */
const KNOWN: Shape[] = [
  "square",
  "rectangle",
  "pentagon",
  "hexagon",
  "octagon",
  "rhombus",
  "kite",
  "parallelogram",
  "equilateralTriangle",
  "isoscelesTriangle",
  "irregularQuadrilateral",
];
const matchesKnown = (x: Shape) => KNOWN.includes(x);

// ---------- Parts of a circle ----------

const R = 84;
const C: P = [170, 106];
export function howToCirclePart(s: Setting): HowTo | null {
  const { rng, own, m } = s;
  const w = words3(s).circle;
  const list = (s.params as { parts?: CirclePart[] } | null)?.parts ?? [...CIRCLE_PARTS];
  const others = list.filter((x) => m.mq.circlePart[x] !== own.answer);
  if (!others.length) return null;
  const part = pick(rng, others);
  const round = disc("outline", C, R);
  const dot = disc("spot", C, 6);
  const up = (deg: number, r = R): P => [
    Math.round(C[0] + r * Math.cos((deg * Math.PI) / 180)),
    Math.round(C[1] - r * Math.sin((deg * Math.PI) / 180)),
  ];
  // Turned differently from the picture in the question: a name does not depend on direction.
  const marked: Record<CirclePart, Part> = {
    centre: disc("spot", C, 13),
    radius: open("lit", [C, up(200)]),
    diameter: open("lit", [up(65), up(245)]),
    circumference: disc("lit", C, R),
    chord: open("lit", [up(95), up(5)]),
  };
  const ends: Record<CirclePart, P[]> = {
    centre: [C],
    radius: [C, up(200)],
    diameter: [up(65), up(245)],
    circumference: [],
    chord: [up(95), up(5)],
  };
  const straight = part === "radius" || part === "diameter" || part === "chord";
  const pic = drawn(212, w.look[part], [round, dot, marked[part]]);
  const lit = drawn(212, w.look[part], [
    round,
    dot,
    marked[part],
    ...ends[part].map((p) => disc("ring", p, 16)),
  ]);
  const name = m.mq.circlePart[part];
  // The garden way: a peg, a rope and a walk round.
  const peg = disc("spot", C, 10);
  const garden = drawn(
    212,
    w.gardenAlt,
    [
      peg,
      open("band", [C, up(20)], { from: 1 }),
      path(
        "outline",
        `M${C[0] + R},${C[1]} a${R},${R} 0 1 1 -${2 * R},0 a${R},${R} 0 1 1 ${2 * R},0`,
        {
          from: 2,
        },
      ),
    ],
    { taps: [up(20, R * 0.6), up(20)] },
  );
  const inGarden = drawn(212, w.look[part], [round, open("band", [C, up(20)]), peg, marked[part]]);
  return {
    prompt: w.prompt,
    answer: name,
    steps: [
      show(w.first, pic),
      show(w.kind[part], pic, {
        before: pic,
        ...ask(
          rng,
          w.kindAsk,
          straight ? w.options.line : part === "centre" ? w.options.point : w.options.round,
          straight
            ? [
                [w.options.point, w.tipLine],
                [w.options.round, w.tipLine],
              ]
            : [[w.options.line, part === "centre" ? w.tipPoint : w.tipRound]],
        ),
      }),
      show(w.where[part], lit),
      show(w.name[part], lit),
      show(w.yours),
    ],
    another: [
      show(w.garden, garden),
      show(w.walk, upToLit(garden, 2), { tap: w.tapWalk }),
      show(w.inGarden[part], inGarden),
      show(w.name[part], lit),
      show(w.yoursGarden),
    ],
  };
}
