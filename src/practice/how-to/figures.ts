/**
 * The 3-D objects of the questions as corners, edges and faces, so that a lesson can light up one
 * of them at a time (places as in MathsVisual.tsx). And folding: one half of a flat shape laid over
 * the other, worked out by code.
 */
import type { P, Part } from "./draw";
import { along, middle, open, path, poly } from "./draw";
import type { SolidName } from "../visuals";

export type Solid = {
  points: P[];
  /** Corner numbers, first the two ends (or the base), then the faces between. */
  ends: number[][];
  sides: number[][];
  edges: { first: [number, number][]; second: [number, number][]; between: [number, number][] };
  /** A pyramid comes to a point. */
  pyramid: boolean;
  /** Corners at the back that cannot be seen, and faces and edges that touch them. */
  hiddenEdges: [number, number][];
  hiddenFaces: number[][];
};
const ring = (ids: number[]): [number, number][] =>
  ids.map((a, i) => [a, ids[(i + 1) % ids.length]]);
const same = (a: number[], b: number[]) => [...a].sort().join() === [...b].sort().join();

/** Two ends the same, corner `i` of one end joined to corner `i` of the other. */
function prism(points: P[], hidden: [number, number][], hiddenFaces: number[][]): Solid {
  const n = points.length / 2;
  const [a, b] = [0, n].map((from) => Array.from({ length: n }, (_, i) => from + i));
  return {
    points,
    pyramid: false,
    ends: [a, b],
    sides: a.map((_, i) => [a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]]),
    edges: { first: ring(a), second: ring(b), between: a.map((x, i) => [x, b[i]]) },
    hiddenEdges: hidden,
    hiddenFaces,
  };
}
/** The last point is the tip. */
function pyramid(points: P[], hidden: [number, number][], hiddenFaces: number[][]): Solid {
  const n = points.length - 1;
  const base = Array.from({ length: n }, (_, i) => i);
  return {
    points,
    pyramid: true,
    ends: [base],
    sides: base.map((_, i) => [i, (i + 1) % n, n]),
    edges: { first: ring(base), second: [], between: base.map((x) => [x, n]) },
    hiddenEdges: hidden,
    hiddenFaces,
  };
}
/** Front corners first, clockwise from the top left; then the back ones. 3 at the back is hidden. */
const boxOf = (x: number, y: number, w: number, h: number, dx: number, dy: number): Solid => {
  const front: P[] = [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  const back = front.map(([a, b]): P => [a + dx, b - dy]);
  return prism(
    [...front, ...back],
    [
      [3, 7],
      [7, 6],
      [7, 4],
    ],
    [
      [4, 5, 6, 7],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ],
  );
};

export type Flat = Exclude<SolidName, "cylinder" | "cone" | "sphere">;
export const SOLID: Record<Flat, Solid> = {
  cube: boxOf(45, 55, 85, 85, 35, 35),
  rectangularPrism: boxOf(20, 70, 120, 70, 40, 35),
  triangularPrism: prism(
    [
      [20, 140],
      [50, 80],
      [80, 140],
      [120, 100],
      [150, 40],
      [180, 100],
    ],
    [
      [0, 3],
      [3, 5],
      [3, 4],
    ],
    [
      [3, 4, 5],
      [0, 1, 4, 3],
      [2, 0, 3, 5],
    ],
  ),
  squarePyramid: pyramid(
    [
      [30, 135],
      [130, 135],
      [170, 108],
      [70, 108],
      [100, 15],
    ],
    [
      [3, 0],
      [2, 3],
      [3, 4],
    ],
    [
      [0, 1, 2, 3],
      [2, 3, 4],
      [3, 0, 4],
    ],
  ),
  tetrahedron: pyramid(
    [
      [25, 135],
      [150, 140],
      [175, 100],
      [95, 15],
    ],
    [[2, 0]],
    [
      [0, 1, 2],
      [2, 0, 3],
    ],
  ),
};
export const isFlat = (s: SolidName): s is Flat => Object.hasOwn(SOLID, s);

/** Every object is drawn 1,35 times as big as in the question, in the middle. */
const BIG = 1.35;
const place = ([x, y]: P): P => [
  Math.round((x - 100) * BIG + 170),
  Math.round((y - 80) * BIG + 108),
];
export const SOLID_HIGH = 216;
export const cornersOf = (s: Flat): P[] => SOLID[s].points.map(place);

/** The object as the child sees it in the question: faces, then the dashed lines at the back. */
export function solidParts(name: SolidName): Part[] {
  if (isFlat(name)) {
    const { ends, sides, hiddenFaces, hiddenEdges } = SOLID[name];
    const c = cornersOf(name);
    return [
      ...[...ends, ...sides]
        .filter((f) => !hiddenFaces.some((h) => same(h, f)))
        .map((f) =>
          poly(
            "solid",
            f.map((i) => c[i]),
          ),
        ),
      ...hiddenEdges.map((e) =>
        open(
          "hidden",
          e.map((i) => c[i]),
        ),
      ),
    ];
  }
  const q = (x: number, y: number) => place([x, y]).join(",");
  const r = (x: number) => Math.round(x * BIG);
  const oval = (rx: number, ry: number, sweep: 0 | 1, dx: number) =>
    `a${r(rx)},${r(ry)} 0 0 ${sweep} ${r(dx)},0`;
  if (name === "cylinder")
    return [
      path("solid", `M${q(45, 35)} v${r(95)} ${oval(55, 15, 0, 110)} v${-r(95)}`),
      path("solid", `M${q(45, 35)} ${oval(55, 15, 1, 110)} ${oval(55, 15, 1, -110)} Z`),
      path("hidden", `M${q(45, 130)} ${oval(55, 15, 1, 110)}`),
    ];
  if (name === "cone")
    return [
      path("solid", `M${q(100, 15)} L${q(40, 130)} ${oval(60, 15, 0, 120)} Z`),
      path("hidden", `M${q(40, 130)} ${oval(60, 15, 1, 120)}`),
    ];
  return [
    path("solid", `M${q(35, 80)} ${oval(65, 65, 1, 130)} ${oval(65, 65, 1, -130)} Z`),
    path("hidden", `M${q(35, 80)} ${oval(65, 18, 0, 130)}`),
    path("hidden", `M${q(35, 80)} ${oval(65, 18, 1, 130)}`),
  ];
}
/** The lowest place of every object in its own picture: there it touches the table. */
const BOTTOM = 189;
/** The same part `k` times as big, standing on `floor` with its middle at `x`. */
export function movePart(p: Part, k: number, x: number, floor: number): Part {
  const at = ([a, b]: P): P => [r1(x + (a - 170) * k), r1(floor + (b - BOTTOM) * k)];
  if (p.is === "poly") return { ...p, pts: p.pts.map(at) };
  if (p.is !== "path") return p;
  // Only the commands that solidParts writes: M and L are places, the small letters are distances.
  const d = p.d.replace(/([MLvha])([^MLvhaZ]*)/g, (_, c: string, rest: string) => {
    const ns = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    if (c === "M" || c === "L") return `${c}${at([ns[0], ns[1]]).join(",")} `;
    if (c !== "a") return `${c}${r1(ns[0] * k)} `;
    const [rx, ry, turn, big, sweep, dx, dy] = ns;
    return `a${r1(rx * k)},${r1(ry * k)} ${turn} ${big} ${sweep} ${r1(dx * k)},${r1(dy * k)} `;
  });
  return { ...p, d: d.trim() };
}
const r1 = (n: number) => Math.round(n * 10) / 10;
/** The flat ends (or the base) lit up; nothing for a ball. */
export function endParts(name: SolidName, from = 0): Part[] {
  if (isFlat(name)) {
    const c = cornersOf(name);
    return SOLID[name].ends.map((f) =>
      poly(
        "glow",
        f.map((i) => c[i]),
        { from },
      ),
    );
  }
  if (name === "sphere") return [];
  const oval = (x: number, y: number, rx: number) => {
    const [a, b] = place([x, y]);
    const [p, q] = [Math.round(rx * BIG), Math.round(15 * BIG)];
    return path("glow", `M${a},${b} a${p},${q} 0 0 1 ${2 * p},0 a${p},${q} 0 0 1 ${-2 * p},0 Z`, {
      from,
    });
  };
  return name === "cone" ? [oval(40, 130, 60)] : [oval(45, 35, 55), oval(45, 130, 55)];
}
export const faceMiddle = (name: Flat, face: number[]): P => {
  const c = cornersOf(name);
  return middle(face.map((i) => c[i]));
};
export const edgeMiddle = (name: Flat, [a, b]: [number, number]): P => {
  const c = cornersOf(name);
  return along(c[a], c[b], 0.5);
};

// ---------- Folding ----------

/** The part of a shape on one side of the line from `a` to `b`. */
export function halfOf(pts: P[], a: P, b: P, keep: 1 | -1): P[] {
  const side = (p: P) => keep * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
  const out: P[] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const [s, t] = [side(p), side(q)];
    if (s >= -1e-6) out.push(p);
    if ((s > 1e-6 && t < -1e-6) || (s < -1e-6 && t > 1e-6)) {
      const k = s / (s - t);
      out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
    }
  });
  return out;
}
/** A point folded over the line from `a` to `b`. */
export function foldOver([x, y]: P, a: P, b: P): P {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const k = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy);
  return [2 * (a[0] + k * dx) - x, 2 * (a[1] + k * dy) - y];
}
/** Do the two halves lie on each other after folding? A pixel or two is only rounding. */
export function matches(pts: P[], a: P, b: P): boolean {
  const near = (p: P) => pts.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 4);
  return pts.every((p) => near(foldOver(p, a, b)));
}
