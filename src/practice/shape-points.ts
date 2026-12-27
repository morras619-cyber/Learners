/** Where the corners of each flat shape are (in a box of 200 by 160), for every picture of it. */
import type { ShapeName } from "./visuals";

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
  parallelogram: [
    [55, 35],
    [190, 35],
    [145, 130],
    [10, 130],
  ],
  rhombus: [
    [100, 8],
    [165, 80],
    [100, 152],
    [35, 80],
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
