/**
 * Pictures that help a child think about a question. Each one is a small description that
 * the child's screen draws (src/components/kids/Visual.tsx). They never
 * contain the answer itself.
 */
export type Visual =
  /** `rows` rows of `cols` dots (multiplication, or sharing for division). */
  | { kind: "dots"; rows: number; cols: number }
  /** Dots in pairs, to see if one is left over (odd or even). */
  | { kind: "pairs"; count: number }
  /** A number line with jumps; null is the missing number. */
  | { kind: "numberLine"; numbers: (number | null)[]; step: number; forwards: boolean }
  /** A number between two round numbers. */
  | { kind: "roundLine"; below: number; above: number; value: number }
  /** Numbers in a place-value chart; optionally one digit highlighted (place: 0 = units). */
  | { kind: "placeValue"; numbers: number[]; highlightPlace?: number }
  /** A sum written in columns, as on paper. */
  | { kind: "columns"; a: number; b: number; op: "+" | "−" }
  /** Two fractions shaded on one bar of `d` parts. */
  | { kind: "fractionBars"; a: number; b: number; d: number }
  /** One bar per fraction, cut into d equal parts with n coloured (check-ups and lessons). */
  | { kind: "fractionStrips"; strips: { n: number; d: number; label?: string }[] }
  /** A bar: the whole, with the known part and the missing part. */
  | { kind: "barModel"; part: number; total: number }
  // ---- Stage 23 (maths Grades 1-7) ----
  /** `count` small pictures of one thing, in rows of 5 (counting). */
  | { kind: "objects"; count: number; thing: Thing }
  /** Bundles of ten sticks and loose sticks (counting and place value past 40). */
  | { kind: "bundles"; hundreds?: number; tens: number; ones: number }
  /** A row of pictures, one of them marked (ordinal numbers, position). */
  | { kind: "row"; things: Thing[]; marked?: number }
  /** Bars of different lengths with letters (longer, shorter, order). */
  | { kind: "bars"; bars: { label: string; length: number }[] }
  /** An analogue clock. */
  | { kind: "clock"; hour: number; minute: number }
  /** A flat shape, optionally with side lengths written on it. */
  | { kind: "shape"; shape: ShapeName; sideLabels?: string[] }
  /** A solid (3-D object). */
  | { kind: "solid"; solid: SolidName }
  /** One angle, drawn from a horizontal arm. */
  | { kind: "angle"; degrees: number }
  /** Lines: parallel, perpendicular, a line segment, a ray or a straight line. */
  | { kind: "lines"; lines: LinesName }
  /** A circle with one part marked. */
  | { kind: "circle"; part: CirclePart }
  /** A shape and where it moved to. */
  | { kind: "transform"; move: "translation" | "reflection" | "rotation" }
  /** A grid with some squares coloured (area by counting). */
  | { kind: "grid"; width: number; height: number; cells: [number, number][] }
  /** The first stages of a pattern made with matchsticks or dots. */
  | { kind: "stickPattern"; pattern: "squares" | "triangles" | "dotSquares"; stages: number[] }
  /** A flow diagram: input -> operations -> output (null = the missing one). */
  | { kind: "flow"; input: string | null; ops: string[]; output: string | null }
  /** A two-row table of inputs and outputs (null = missing). */
  | { kind: "table"; top: string; bottom: string; columns: [string | null, string | null][] }
  /** A bar graph (optionally double: value2 with a second colour). */
  | {
      kind: "barGraph";
      bars: { label: string; value: number; value2?: number }[];
      step: number;
      legend?: [string, string];
    }
  /** A pictograph: each picture stands for `per` things. */
  | { kind: "pictograph"; rows: { label: string; count: number }[]; per: number; thing: Thing }
  /** Tally marks for each row. */
  | { kind: "tally"; rows: { label: string; count: number }[] }
  /** A pie chart in equal parts. */
  | { kind: "pie"; slices: { label: string; parts: number }[] }
  /** A box (rectangular prism) with its length, width and height. */
  | { kind: "cuboid"; l: number; w: number; h: number; cubes?: boolean };

/** Pictures used for counting and graphs (drawn as emoji, no downloads). */
export const THINGS = ["apple", "star", "fish", "ball", "flower", "car", "bird", "orange"] as const;
export type Thing = (typeof THINGS)[number];

export const SHAPES = [
  "triangle",
  "square",
  "rectangle",
  "pentagon",
  "hexagon",
  "heptagon",
  "octagon",
  "circle",
  "parallelogram",
  "rhombus",
  "kite",
  "trapezium",
  "irregularQuadrilateral",
  "irregularPentagon",
  "irregularHexagon",
  "equilateralTriangle",
  "isoscelesTriangle",
  "scaleneTriangle",
  "rightTriangle",
] as const;
export type ShapeName = (typeof SHAPES)[number];

export const SOLIDS = [
  "cube",
  "rectangularPrism",
  "triangularPrism",
  "cylinder",
  "cone",
  "sphere",
  "squarePyramid",
  "tetrahedron",
] as const;
export type SolidName = (typeof SOLIDS)[number];

export const LINES = ["parallel", "perpendicular", "segment", "ray", "line"] as const;
export type LinesName = (typeof LINES)[number];

export const CIRCLE_PARTS = ["centre", "radius", "diameter", "circumference", "chord"] as const;
export type CirclePart = (typeof CIRCLE_PARTS)[number];

/** Small enough to draw as dots? */
export const DOTS_LIMIT = 40;
