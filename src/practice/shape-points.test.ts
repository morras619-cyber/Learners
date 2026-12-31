/** The pictures of flat shapes and moves: every way they are drawn, and the phone's own copy. */
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { howTo5Af } from "@/i18n/how-to-5-af";
import { howTo5En } from "@/i18n/how-to-5-en";
import { whyAf } from "@/i18n/why-af";
import { whyEn } from "@/i18n/why-en";
import {
  drawnPoints,
  MOVE_LOOKS,
  moveDrawing,
  POINTS,
  rightAngleMark,
  turnsOf,
  type ShapeLook,
} from "./shape-points";
import type { ShapeName } from "./visuals";

type P = [number, number];
const phone = createRequire(import.meta.url)("../../mobile/visualGeometry.cjs") as {
  drawnPoints: (shape: string, look?: ShapeLook) => P[];
  rightAngleMark: (points: P[]) => P[];
  transformPoints: (move: string, look?: number) => ReturnType<typeof moveDrawing>;
};
const shapes = Object.keys(POINTS) as Exclude<ShapeName, "circle">[];
const LIKES = [undefined, "scaleneTriangle", "isoscelesTriangle", "rightTriangle"] as const;
const looks = (shape: ShapeName): ShapeLook[] =>
  turnsOf(shape).flatMap((turn) =>
    [false, true].flatMap((small) =>
      shape === "triangle"
        ? LIKES.map((like) => ({ turn, small, like }))
        : shape === "rectangle"
          ? [false, true].map((thin) => ({ turn, small, thin }))
          : [{ turn, small }],
    ),
  );
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const angles = (pts: P[]) =>
  pts.map((p, i) => {
    const [a, b] = [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]];
    const dot = (a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1]);
    return (Math.acos(dot / (dist(a, p) * dist(b, p))) * 180) / Math.PI;
  });

describe("a shape stays the same shape however it is drawn", () => {
  it.each(shapes)("%s", (shape) => {
    for (const look of looks(shape)) {
      const pts = drawnPoints(shape, look);
      const plain = drawnPoints(shape, { like: look.like, thin: look.thin });
      expect(pts).toHaveLength(POINTS[shape].length);
      const k = dist(pts[0], pts[1]) / dist(plain[0], plain[1]);
      pts.forEach((p, i) => {
        expect(p[0]).toBeGreaterThanOrEqual(0);
        expect(p[0]).toBeLessThanOrEqual(200);
        expect(p[1]).toBeGreaterThanOrEqual(0);
        expect(p[1]).toBeLessThanOrEqual(160);
        const j = (i + 1) % pts.length;
        expect(dist(p, pts[j]) / dist(plain[i], plain[j])).toBeCloseTo(k, 5);
      });
      angles(pts).forEach((a, i) => expect(a).toBeCloseTo(angles(plain)[i], 4));
      if (shape === "square" || shape === "rectangle")
        angles(pts).forEach((a) => expect(a).toBeCloseTo(90, 4));
    }
  });

  it("the right-angle mark stands in the right angle", () => {
    for (const look of looks("rightTriangle")) {
      const pts = drawnPoints("rightTriangle", look);
      const [a, corner, b] = rightAngleMark(pts);
      expect(angles(pts)[0]).toBeCloseTo(90, 4);
      expect(angles([pts[0], a, corner, b]).every((x) => Math.abs(x - 90) < 1e-3)).toBe(true);
      // On the two sides themselves.
      expect(dist(pts[0], a) + dist(a, pts[1])).toBeCloseTo(dist(pts[0], pts[1]), 4);
      expect(dist(pts[0], b) + dist(b, pts[2])).toBeCloseTo(dist(pts[0], pts[2]), 4);
      expect(phone.rightAngleMark(pts)).toEqual(rightAngleMark(pts));
    }
  });

  it("a rhombus is never drawn like a square on its corner", () => {
    for (const a of angles(POINTS.rhombus)) expect(Math.abs(a - 90)).toBeGreaterThan(20);
  });

  it("a parallelogram is clearly longer one way, so it is not taken for a rhombus", () => {
    const [a, b, c] = POINTS.parallelogram;
    expect(dist(a, b) / dist(b, c)).toBeGreaterThan(1.5);
  });

  it("a shape is only turned where it then looks different", () => {
    expect(turnsOf("circle")).toEqual([0]);
    expect(turnsOf("square")).toEqual([0, 20, 45, 150]);
    expect(turnsOf("rectangle")).not.toContain(180);
    for (const s of shapes) expect(turnsOf(s).length, s).toBeGreaterThanOrEqual(2);
  });
});

const area = (pts: P[]) =>
  pts.reduce((s, p, i) => {
    const q = pts[(i + 1) % pts.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);

describe("each move is what it is called, in every drawing", () => {
  for (const move of ["translation", "reflection", "rotation"] as const)
    for (let look = 0; look < MOVE_LOOKS; look++)
      it(`${move} ${look}`, () => {
        const { before, after, arrow, mirror, centre } = moveDrawing(move, look);
        for (const [x, y] of [...before, ...after]) {
          expect(x).toBeGreaterThanOrEqual(4);
          expect(x).toBeLessThanOrEqual(226);
          expect(y).toBeGreaterThanOrEqual(4);
          expect(y).toBeLessThanOrEqual(166);
        }
        // The two shapes never lie over each other.
        const box = (p: P[]) => [
          Math.min(...p.map((q) => q[0])),
          Math.max(...p.map((q) => q[0])),
          Math.min(...p.map((q) => q[1])),
          Math.max(...p.map((q) => q[1])),
        ];
        const [a, b] = [box(before), box(after)];
        expect(a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]).toBe(true);
        for (let i = 1; i < before.length; i++)
          expect(dist(after[0], after[i])).toBeCloseTo(dist(before[0], before[i]), 5);
        // Only a flip turns the shape over; only a slide keeps every side in its direction.
        expect(Math.sign(area(before)) === Math.sign(area(after))).toBe(move !== "reflection");
        const direction = (p: P[]) => Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
        if (move === "translation") expect(direction(after)).toBeCloseTo(direction(before), 5);
        if (move === "rotation") {
          expect(Math.abs(direction(after) - direction(before))).toBeGreaterThan(1);
          before.forEach((p, i) =>
            expect(dist(p, centre!)).toBeCloseTo(dist(after[i], centre!), 5),
          );
        }
        expect([!!arrow, !!mirror, !!centre].filter(Boolean)).toHaveLength(1);
      });
});

describe("the reasons fit a turned picture", () => {
  // The same words go with every drawing, so none may lean on where a side happens to be.
  const places =
    /\b(top|bottom|left|right|upright|on its side|links|regs|bo|onder|boonste|skuins|regop|op sy sy)\b/i;
  it.each([
    ["en", whyEn, howTo5En],
    ["af", whyAf, howTo5Af],
  ])("%s", (_, w, how) => {
    const said = [w.foldBoth, w.foldFlat, w.foldCorners, w.foldTip, w.foldKite, w.foldOdd("3")];
    for (const text of [...said, w.foldEven("3", "6"), ...Object.values(w.moved)])
      expect(text).not.toMatch(places);
    expect(how.moves.yours).not.toMatch(places);
  });
});

describe("the phone draws the same pictures", () => {
  const same = (a: P[], b: P[], what: string) =>
    a.forEach((p, i) => {
      // The website rounds the corners of its regular shapes.
      expect(Math.abs(p[0] - b[i][0]), what).toBeLessThan(6);
      expect(Math.abs(p[1] - b[i][1]), what).toBeLessThan(6);
    });
  it("shapes", () => {
    for (const s of shapes)
      for (const look of looks(s))
        same(drawnPoints(s, look), phone.drawnPoints(s, look), `${s} ${JSON.stringify(look)}`);
  });
  it("moves", () => {
    for (const move of ["translation", "reflection", "rotation"] as const)
      for (let look = 0; look <= MOVE_LOOKS; look++)
        expect(phone.transformPoints(move, look)).toEqual(moveDrawing(move, look));
  });
});
