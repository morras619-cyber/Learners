import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * G4.1 base-ten manipulatives (design standard, draft). Checks the maths of the drawings from the
 * SVG itself (docs/design/intelligent-teaching/manipulatives/README.md, section 10) and that the
 * committed masters are exactly what the generator writes. Nothing in the app uses these files.
 */
const require = createRequire(import.meta.url);
const DIR = "../../docs/design/intelligent-teaching/manipulatives/";
const B = require(DIR + "base-ten.cjs");
const { masterList, boardScene } = require(DIR + "build.cjs");

type Obj = {
  kind: string;
  value: number;
  state: string;
  faces: number;
  cols: number;
  rows: number;
  unique: number;
  sameSize: boolean;
  onPitch: boolean;
};
const expected: Record<string, [number, number, number]> = {
  unit: [1, 1, 1],
  rod: [10, 1, 10],
  flat: [100, 10, 10],
};

describe("G4.1 base-ten objects", () => {
  it("every object in every state has exact cube counts, one face size and one pitch", () => {
    for (const kind of Object.keys(expected))
      for (const state of B.STATES) {
        const [o, ...rest] = B.inspect(B.master(kind, state)) as Obj[];
        expect(rest).toEqual([]);
        const [faces, cols, rows] = expected[kind];
        expect(o).toMatchObject({ kind, state, faces, cols, rows, unique: faces, value: faces });
        expect(o.sameSize && o.onPitch).toBe(true);
      }
  });

  it("a rod is as tall as a flat is wide, and 10 rods are a flat", () => {
    expect(B.sizeOf(1, 10).h).toBe(B.sizeOf(10, 10).w);
    expect(B.sizeOf(10, 10).w).toBe(10 * B.U + B.D.x);
    expect(B.sizeOf(1, 1)).toEqual({ w: 33, h: 33 });
  });

  it("committed SVG masters equal the generator output", () => {
    const list = masterList() as { name: string; svg: string }[];
    expect(list).toHaveLength(13);
    for (const m of list)
      expect(readFileSync(new URL(`${DIR}masters/${m.name}.svg`, import.meta.url), "utf8")).toBe(
        m.svg + "\n",
      );
  });

  it("the ones storyboard keeps 10 cubes, never overlapping, ending exactly on the rod", () => {
    for (let t = 0; t <= 1.0001; t += 0.05) {
      const pos = B.unitsToRod(t) as { x: number; y: number }[];
      expect(pos).toHaveLength(10);
      for (let i = 0; i < 10; i++)
        for (let j = i + 1; j < 10; j++)
          expect(
            Math.abs(pos[i].x - pos[j].x) >= B.U - 1e-9 ||
              Math.abs(pos[i].y - pos[j].y) >= B.U - 1e-9,
          ).toBe(true);
    }
    expect(B.unitsToRod(1)).toEqual(Array.from({ length: 10 }, (_, n) => ({ x: 0, y: n * B.U })));
  });

  it("the tens storyboard keeps 100 cubes and ends exactly on the flat", () => {
    for (const t of [0, 0.3, 0.7, 1]) {
      const svg = B.scene(
        B.rodsToFlat(t).map((p: { x: number; y: number }) => ({ kind: "rod", ...p })),
        400,
        300,
      );
      const objs = B.inspect(svg) as Obj[];
      expect(objs.reduce((n, o) => n + o.faces, 0)).toBe(100);
      expect(objs.reduce((n, o) => n + o.value, 0)).toBe(100);
    }
    expect(B.rodsToFlat(1).map((p: { x: number }) => p.x)).toEqual(
      Array.from({ length: 10 }, (_, n) => n * B.U),
    );
  });

  it("the board preview shows 134 as 1 hundred, 3 tens and 4 ones", () => {
    const s = boardScene(26);
    const objs = B.inspect(B.scene(s.items, s.w, s.h)) as Obj[];
    expect(objs.map((o) => o.kind).join(",")).toBe("flat,rod,rod,rod,unit,unit,unit,unit");
    expect(objs.reduce((n, o) => n + o.faces, 0)).toBe(134);
  });

  it("anchors line front faces up on the pitch", () => {
    const rod = B.anchors("rod");
    expect(rod.face).toEqual({ x: 0, y: 6.6, w: 26, h: 260 });
    expect(rod.base.y).toBeCloseTo(266.6);
    expect(B.anchors("flat").cube(9, 9)).toEqual({ x: 247, y: 6.6 + 247 });
  });
});
