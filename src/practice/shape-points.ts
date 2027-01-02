/** Where the corners of each flat shape are (in a box of 200 by 160), for every picture of it. */
import type { ShapeName, Visual } from "./visuals";

/**
 * How a flat shape is drawn, so that a child learns the shape and not one picture of it: squares
 * "of different sizes in different positions", triangles "shaped differently" (CAPS Foundation
 * Phase Mathematics, pp. 158, 279 and 374). Without any of these: the usual upright drawing.
 * Kept here because visuals.ts is frozen; a screen that does not know them draws the usual picture.
 */
export type ShapeLook = {
  /** Degrees, clockwise. */
  turn?: number;
  small?: boolean;
  /** A plain "triangle" drawn as another kind of triangle. */
  like?: "scaleneTriangle" | "isoscelesTriangle" | "rightTriangle";
  /** A longer, thinner rectangle. */
  thin?: boolean;
};

/** The way this picture is drawn: a look for a shape, a turn for lines, which drawing of a move. */
export const lookOfPicture = (v: Visual): ShapeLook & { look?: number } => v as Visual & ShapeLook;

/** A shape with `n` equal sides and corners. */
function regular(n: number, cx = 100, cy = 82, r = 68): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))];
  });
}

export const POINTS: Record<Exclude<ShapeName, "circle">, [number, number][]> = {
  triangle: [
    [100, 20],
    [180, 145],
    [20, 145],
  ],
  equilateralTriangle: [
    [100, 15],
    [175, 145],
    [25, 145],
  ],
  isoscelesTriangle: [
    [100, 12],
    [145, 148],
    [55, 148],
  ],
  // Sides of 120, 150 and 175: nobody takes two of them for the same.
  scaleneTriangle: [
    [79, 44],
    [190, 145],
    [15, 145],
  ],
  // Side 0 is the base, side 2 the height (labels for area questions).
  rightTriangle: [
    [40, 145],
    [180, 145],
    [40, 20],
  ],
  // Side 0 is the top (length), side 1 the right side (breadth).
  square: [
    [40, 20],
    [160, 20],
    [160, 140],
    [40, 140],
  ],
  rectangle: [
    [15, 35],
    [185, 35],
    [185, 125],
    [15, 125],
  ],
  // Long sides half as long again as the short ones: not to be taken for a rhombus.
  parallelogram: [
    [55, 45],
    [195, 45],
    [145, 118],
    [5, 118],
  ],
  // Clearly slanted corners (64° and 116°): a square on its corner must not look the same.
  rhombus: [
    [100, 8],
    [145, 80],
    [100, 152],
    [55, 80],
  ],
  kite: [
    [100, 8],
    [150, 55],
    [100, 152],
    [50, 55],
  ],
  trapezium: [
    [60, 35],
    [140, 35],
    [188, 130],
    [12, 130],
  ],
  irregularQuadrilateral: [
    [30, 30],
    [170, 50],
    [150, 140],
    [50, 118],
  ],
  pentagon: regular(5),
  hexagon: regular(6),
  heptagon: regular(7),
  octagon: regular(8),
  irregularPentagon: [
    [40, 30],
    [150, 18],
    [188, 92],
    [110, 148],
    [18, 110],
  ],
  irregularHexagon: [
    [30, 40],
    [100, 12],
    [172, 45],
    [188, 112],
    [90, 150],
    [22, 122],
  ],
};

type Point = [number, number];

const turned = ([x, y]: Point, degrees: number, [cx, cy]: Point): Point => {
  const a = (degrees * Math.PI) / 180;
  return [
    cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
    cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a),
  ];
};

/**
 * The corners of a shape as it is drawn this time (turned, small, another triangle), always inside
 * the box of 200 by 160. The phone draws the same (mobile/visualGeometry.cjs, compared in
 * shape-points.test.ts).
 */
export function drawnPoints(
  shape: Exclude<ShapeName, "circle">,
  { turn = 0, small, like, thin }: ShapeLook = {},
): Point[] {
  let points = POINTS[shape === "triangle" && like ? like : shape];
  if (!turn && !small && !like && !thin) return points;
  if (thin && shape === "rectangle") points = points.map(([x, y]) => [x, 80 + (y - 80) * 0.45]);
  points = points.map((p) => turned(p, turn, [100, 80]));
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(1, 184 / (right - left), 144 / (bottom - top)) * (small ? 0.6 : 1);
  return points.map(([x, y]) => [
    100 + (x - (left + right) / 2) * scale,
    80 + (y - (top + bottom) / 2) * scale,
  ]);
}

/** The small square at the right angle (corner 0) of a right triangle, however it is turned. */
export function rightAngleMark([c, a, b]: Point[]): Point[] {
  const to = (q: Point) => {
    const d = Math.hypot(q[0] - c[0], q[1] - c[1]);
    return [((q[0] - c[0]) / d) * 15, ((q[1] - c[1]) / d) * 15];
  };
  const [u, w] = [to(a), to(b)];
  return [
    [c[0] + u[0], c[1] + u[1]],
    [c[0] + u[0] + w[0], c[1] + u[1] + w[1]],
    [c[0] + w[0], c[1] + w[1]],
  ];
}

/** The turns that make a shape look different: a square looks the same after a quarter turn. */
export function turnsOf(shape: ShapeName): number[] {
  if (shape === "circle") return [0];
  const same: Partial<Record<ShapeName, number>> = {
    square: 90,
    rectangle: 180,
    parallelogram: 180,
    rhombus: 180,
    equilateralTriangle: 120,
    pentagon: 72,
    hexagon: 60,
    heptagon: 360 / 7,
    octagon: 45,
  };
  const every = same[shape] ?? 360;
  const out: number[] = [];
  for (const t of [0, 20, 45, 90, 150, 180, 270]) {
    const at = t % every;
    // Turns of less than 12° apart are not seen as different.
    if (
      out.every(
        (o) => Math.min(Math.abs((o % every) - at), every - Math.abs((o % every) - at)) >= 12,
      )
    )
      out.push(t);
  }
  return out;
}

/** A letter-F shape: it looks different after every kind of move. */
const F_SHAPE: Point[] = [
  [0, 0],
  [30, 0],
  [30, 10],
  [10, 10],
  [10, 20],
  [25, 20],
  [25, 30],
  [10, 30],
  [10, 50],
  [0, 50],
];

/** The drawings of each move: another direction, another mirror line, another turn. */
export const MOVE_LOOKS = 3;

/** Before and after a move, in a box of 230 by 170, with what shows how it moved. */
export function moveDrawing(
  move: "translation" | "reflection" | "rotation",
  shown = 0,
): { before: Point[]; after: Point[]; arrow?: Point[]; mirror?: Point[]; centre?: Point } {
  const look = [1, 2].includes(shown) ? shown : 0;
  const from: Record<typeof move, Point[]> = {
    translation: [
      [30, 45],
      [30, 45],
      [30, 90],
    ],
    reflection: [
      [30, 45],
      [94, 8],
      [158, 45],
    ],
    rotation: [
      [30, 45],
      [30, 45],
      [150, 45],
    ],
  };
  const [x0, y0] = from[move][look] ?? from[move][0];
  const before = F_SHAPE.map(([x, y]): Point => [x0 + x * 1.4, y0 + y * 1.4]);
  if (move === "translation") {
    const [dx, dy] = [
      [105, 25],
      [110, 0],
      [105, -65],
    ][look];
    const arrow: [Point, Point] = [
      [
        [80, 60],
        [128, 80],
      ],
      [
        [82, 80],
        [132, 80],
      ],
      [
        [82, 105],
        [126, 78],
      ],
    ][look] as [Point, Point];
    return { before, after: before.map(([x, y]): Point => [x + dx, y + dy]), arrow };
  }
  if (move === "reflection") {
    const mirror: [Point, Point] =
      look === 1
        ? [
            [40, 85],
            [190, 85],
          ]
        : [
            [115, 20],
            [115, 150],
          ];
    return {
      before,
      after: before.map(([x, y]): Point => (look === 1 ? [x, 170 - y] : [230 - x, y])),
      mirror,
    };
  }
  // A quarter turn clockwise, a half turn, a quarter turn the other way.
  const centre: Point = [[95, 120] as Point, [115, 85] as Point, [130, 120] as Point][look];
  const degrees = [90, 180, -90][look];
  return { before, after: before.map((p) => turned(p, degrees, centre)), centre };
}
