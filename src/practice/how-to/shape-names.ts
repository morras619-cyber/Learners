/**
 * Draft lessons for "What is the name of this shape?" (Grades 1 to 7). The example is always another
 * shape than the child's. The first shapes (round, 3 and 4 sides): find the one that fits, then turn
 * a shape, because a square on its corner is still a square. Five sides and more: count the sides
 * from a marked corner, then the beginning of the name. Four sides in Grades 6 and 7: how long are
 * the sides, and are the corners right angles? AI-written, AI-checked only.
 */
import { formatNumber as f, pick } from "../numbers";
import { POINTS, drawnPoints } from "../shape-points";
import type { ShapeName } from "../visuals";
import {
  along,
  box,
  count,
  disc,
  drawn,
  middle,
  open,
  outward,
  poly,
  text,
  type P,
  type Part,
} from "./draw";
import { upTo, type HowTo, type Setting } from "./kit";
import { ask, askEither, askWhere, show } from "./kit-3";
import { stepOn } from "./kit-6";
import { words14 } from "./kit-14";

type Flat = Exclude<ShapeName, "circle">;
const FIRST = ["circle", "triangle", "square", "rectangle"] as const;
const FOUR = ["square", "rectangle", "rhombus", "parallelogram"] as const;
const NAME_OF: Record<number, Flat> = {
  4: "irregularQuadrilateral",
  5: "pentagon",
  6: "hexagon",
  7: "heptagon",
  8: "octagon",
};

export function howToShapeName(s: Setting): HowTo | null {
  const visual = s.own.visual;
  if (visual?.kind !== "shape") return null;
  const own = visual.shape;
  const { shapes = [] } = s.params as { shapes?: ShapeName[] };
  const hard = shapes.some((x) => x === "parallelogram" || x === "rhombus");
  if (own !== "circle" && own !== "irregularQuadrilateral" && POINTS[own].length === 4 && hard)
    return fourSides(s, own, shapes);
  return (FIRST as readonly string[]).includes(own)
    ? firstShapes(s, own, shapes)
    : manySides(s, own, shapes);
}

/** The corners of a shape, drawn `part` of its usual size round a point. */
const placed = (shape: Flat, [cx, cy]: P, part: number, turn = 0): P[] =>
  drawnPoints(shape, { turn }).map(([x, y]): P => [
    Math.round((cx + (x - 100) * part) * 10) / 10,
    Math.round((cy + (y - 80) * part) * 10) / 10,
  ]);
const flat = (shape: ShapeName, at: P, part: number): Part =>
  shape === "circle" ? disc("shape", at, 62 * part) : poly("shape", placed(shape, at, part));

// ---------- Round, three sides, four sides ----------

function firstShapes(s: Setting, own: ShapeName, shapes: ShapeName[]): HowTo {
  const { mq } = s.m;
  const w = words14(s).names;
  const shown = FIRST.filter((x) => x !== "rectangle" || shapes.includes(x));
  const target = pick(
    s.rng,
    (["triangle", "square", "rectangle"] as const).filter((x) => x !== own && shown.includes(x)),
  );
  const name = mq.shapeName[target];
  // Among parallelograms too, a square and a rectangle also need their right angles.
  const known = shapes.includes("parallelogram") || shapes.includes("rhombus");
  const what = (known ? w.whatsFull : w.whats)[target];
  const wide = 340 / shown.length;
  const at = (i: number): P => [wide * (i + 0.5), 52];
  const there = shown.indexOf(target);
  const tip = (x: (typeof FIRST)[number]) =>
    target === "triangle" && x !== "circle" ? w.tips.many : w.tips[x];
  const line = stepOn(
    drawn(
      116,
      w.alt,
      shown.flatMap((x, i): Part[] => [
        flat(x, at(i), 0.44),
        text([at(i)[0], 102], mq.shapeName[x], 15, {
          from: i === there ? 1 : 2,
          ...(i === there ? { ink: "good" as const } : {}),
        }),
      ]),
      { taps: [at(there), at(there ? 0 : 1)], spots: shown.map((_, i) => at(i)) },
    ),
  );
  const turn = { triangle: 180, square: 45, rectangle: 60 }[target];
  const turned = stepOn(
    drawn(
      164,
      w.altTurn,
      [
        poly("shape", placed(target, [170, 72], 0.84), { to: 0 }),
        poly("shape", placed(target, [170, 72], 0.84, turn), { from: 1 }),
        text([170, 150], name, 18, { from: 2, ink: "good" }),
      ],
      { taps: [[170, 80]] },
    ),
  );
  return {
    prompt: w.which(what),
    answer: name,
    steps: [
      line(w.look, 0),
      line(w.found(what, name), 1, {
        ...askWhere(
          w.askTap,
          shown.map((_, i) => w.shapeNo(f(i + 1))),
          shown.map((x) => (x === target ? null : tip(x))),
        ),
      }),
      line(w.all, 2, { tap: w.tapNames }),
      show(w.yours),
    ],
    another: [
      turned(w.turn(name), 0),
      turned(w.turned, 1, { tap: w.tapTurn }),
      turned(w.same(name), 2, { ...askEither(w.askSame, [w.yes, w.no], 0, w.countAgain) }),
      show(w.yoursTurn),
    ],
  };
}

// ---------- Five sides and more ----------

/** A shape with `n` corners and sides of very different lengths, every corner pointing out. */
const crooked = (n: number, [cx, cy]: P): P[] =>
  upTo(0, n - 1).map((i) => {
    const a = (2 * Math.PI * (i + (i % 2 ? 0.32 : -0.1))) / n - Math.PI / 2;
    return [Math.round(cx + 78 * Math.cos(a)), Math.round(cy + 46 * Math.sin(a))];
  });

function manySides(s: Setting, own: ShapeName, shapes: ShapeName[]): HowTo | null {
  const { mq } = s.m;
  const w = words14(s).names;
  const mine = own === "circle" ? 0 : POINTS[own].length;
  const sizes = [5, 6, 7, ...(shapes.includes("octagon") ? [8] : [])];
  const n = pick(
    s.rng,
    sizes.filter((x) => x !== mine),
  );
  const nameOf = (x: number) => mq.shapeName[NAME_OF[x]];
  const name = nameOf(n);
  const pts = placed(NAME_OF[n], [170, 82], 1);
  const c = middle(pts);
  const half = Math.ceil(n / 2);
  const counted = stepOn(
    drawn(
      176,
      w.altCount,
      [
        poly("shape", pts),
        ...pts.flatMap((p, i): Part[] => {
          const q = pts[(i + 1) % n];
          const from = i < half ? 1 : 2;
          return [
            open("lit", [p, q], { from, to: from }),
            count(outward(along(p, q, 0.5), c, 18), i + 1, { from }),
          ];
        }),
        disc("spot", pts[0], 9),
        text([170, 84], name, 20, { from: 3, ink: "good" }),
      ],
      { taps: [along(pts[1], pts[2], 0.5), along(pts[n - 1], pts[0], 0.5)] },
    ),
  );
  // Two other names: the nearest numbers of sides, so that only counting helps.
  const others = [n - 1, n + 1, n - 2, n + 2]
    .filter((x) => x === 4 || sizes.includes(x))
    .slice(0, 2);
  const both = stepOn(
    drawn(
      132,
      w.altCrooked,
      [
        poly("shape", placed(NAME_OF[n], [86, 62], 0.72)),
        text([86, 62], f(n), 26),
        text([86, 122], `${w.begins[n]}...`, 18, { from: 1, to: 1, ink: "good" }),
        poly("shape", crooked(n, [250, 62]), { from: 2 }),
        text([250, 62], f(n), 26, { from: 2 }),
        text([86, 122], name, 18, { from: 2, ink: "good" }),
        text([250, 122], name, 18, { from: 2, ink: "good" }),
      ],
      { taps: [[250, 62]] },
    ),
  );
  return {
    prompt: w.polygon(f(n)),
    answer: name,
    steps: [
      counted(w.begin, 0),
      counted(w.counted(f(n)), 2, { tap: w.tapCount }),
      counted(w.itIs(f(n), name), 3, {
        ...ask(
          s.rng,
          w.askName(f(n)),
          name,
          others.map((x): [string, string] => [nameOf(x), w.thatHas(nameOf(x), f(x))]),
        ),
      }),
      show(w.yoursCount),
    ],
    another: [
      both(w.listen, 0),
      both(w.means(w.begins[n], f(n)), 1, {
        ...ask(
          s.rng,
          w.askBegin(f(n)),
          w.begins[n],
          others.map((x): [string, string] => [w.begins[x], w.means(w.begins[x], f(x))]),
        ),
      }),
      both(w.crooked(f(n), name), 2, { tap: w.tapCrooked }),
      show(w.yoursCount),
    ],
  };
}

// ---------- Four sides: which one? ----------

/** A short line across the middle of a side: sides with the same mark are equally long. */
const mark = (p: P, q: P, strokes: number, from: number): Part[] => {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [ux, uy] = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
  return upTo(1, strokes).map((i) => {
    const [x, y] = along(p, q, 0.5);
    const off = (i - (strokes + 1) / 2) * 9;
    const m: P = [x + ux * off, y + uy * off];
    return open(
      "ring",
      [
        [m[0] - uy * 9, m[1] + ux * 9],
        [m[0] + uy * 9, m[1] - ux * 9],
      ],
      { from },
    );
  });
};

function fourSides(s: Setting, own: ShapeName, shapes: ShapeName[]): HowTo {
  const { mq } = s.m;
  const w = words14(s).names;
  const target = pick(
    s.rng,
    FOUR.filter((x) => x !== own),
  );
  const name = mq.shapeName[target];
  // "Parallel" is for the grade that also has the trapezium.
  const lines = shapes.includes("trapezium") ? "parallel" : "plain";
  const what = lines === "parallel" && target === "parallelogram" ? w.parallel : w.fours[target];
  const shown = [...FOUR, ...(["kite", "trapezium"] as const).filter((x) => shapes.includes(x))];
  const cols = shown.length > 4 ? 3 : 2;
  const at = (i: number): P => [(340 / cols) * ((i % cols) + 0.5), 38 + Math.floor(i / cols) * 92];
  const there = shown.indexOf(target);
  const all = stepOn(
    drawn(
      184,
      w.alt,
      shown.flatMap((x, i): Part[] => [
        flat(x, at(i), 0.46),
        text([at(i)[0], at(i)[1] + 46], mq.shapeName[x], 14, {
          from: i === there ? 1 : 2,
          ...(i === there ? { ink: "good" as const } : {}),
        }),
      ]),
      { taps: [at(there), at(there ? 0 : 1)], spots: shown.map((_, i) => at(i)) },
    ),
  );
  const equal = target === "square" || target === "rhombus";
  const right = target === "square" || target === "rectangle";
  const pts = placed(target, [170, 72], 0.84);
  const c = middle(pts);
  const marked = stepOn(
    drawn(
      164,
      w.altMarks,
      [
        poly("shape", pts),
        ...pts.flatMap((p, i) => mark(p, pts[(i + 1) % 4], equal || i % 2 === 0 ? 1 : 2, 1)),
        ...(right
          ? pts.map((p) =>
              box(
                "line",
                Math.min(p[0], p[0] + (c[0] > p[0] ? 14 : -14)),
                Math.min(p[1], p[1] + (c[1] > p[1] ? 14 : -14)),
                14,
                14,
                { from: 2 },
              ),
            )
          : []),
        text([170, 150], name, 18, { from: 3, ink: "good" }),
      ],
      { taps: [along(pts[0], pts[1], 0.5), c, c] },
    ),
  );
  return {
    prompt: w.four(what),
    answer: name,
    steps: [
      all(w.lookFour, 0),
      all(w.foundFour(what, name), 1, {
        ...askWhere(
          w.askFour,
          shown.map((_, i) => w.shapeNo(f(i + 1))),
          shown.map((x) => (x === target ? null : w.tipsFour[x])),
        ),
      }),
      all(w.all, 2, { tap: w.tapNames }),
      show(w.yoursFour[lines]),
    ],
    another: [
      marked(w.twoQuestions, 0),
      marked(equal ? w.equalAll : w.equalPairs, 1, { tap: w.tapMarks }),
      marked(right ? w.cornerYes : w.cornerNo, 2, {
        ...askEither(w.askRight, [w.yes, w.no], right ? 0 : 1, right ? w.cornerYes : w.cornerNo),
      }),
      marked(w.both(name), 3, { tap: w.tapName }),
      show(w.yoursMarks[lines]),
    ],
  };
}
