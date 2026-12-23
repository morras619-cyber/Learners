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
const { masterList, digits } = require(DIR + "build.cjs");
const measured = JSON.parse(
  readFileSync(new URL(`${DIR}previews/board-measurements.json`, import.meta.url), "utf8"),
) as {
  view: string;
  area: {
    x: number;
    y: number;
    w: number;
    h: number;
    labelH: number;
    labelW: Record<string, number>;
  };
}[];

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
    expect(list).toHaveLength(12);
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

  it("the tens storyboard keeps 100 cubes, rods never overlap, and it ends exactly on the flat", () => {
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
    for (let i = 0; i <= 100; i++) {
      const xs = B.rodsToFlat(i / 100).map((p: { x: number }) => p.x);
      for (let n = 1; n < 10; n++) expect(xs[n] - xs[n - 1]).toBeGreaterThanOrEqual(B.U - 1e-9);
    }
    expect(B.rodsToFlat(1).map((p: { x: number }) => p.x)).toEqual(
      Array.from({ length: 10 }, (_, n) => n * B.U),
    );
  });

  it("storyboards treat a missing time as the start", () => {
    expect(B.unitsToRod(Number.NaN)).toEqual(B.unitsToRod(0));
    expect(B.rodsToFlat(Number.NaN)).toEqual(B.rodsToFlat(0));
  });

  type Area = {
    x: number;
    y: number;
    w: number;
    h: number;
    labelH: number;
    labelW: Record<string, number>;
  };
  type Item = {
    kind: string;
    x: number;
    y: number;
    hit: { x: number; y: number; w: number; h: number };
  };
  type Layout = {
    scale: number;
    cubePx: number;
    target: number;
    items: Item[];
    groups: { kind: string; x: number; w: number; empty: boolean }[];
  };
  const areas = new Map(measured.map((m) => [m.view, m.area]));
  const lay = (v: number, area: Area): Layout | null =>
    B.arrange(digits(v), area, { labelH: area.labelH, labelW: area.labelW });

  it("every number 0-999 that a G2 board shows keeps every layout rule", () => {
    expect([...areas.keys()].sort()).toEqual([
      "desktop",
      "phone-landscape",
      "phone-portrait",
      "tablet-landscape",
      "tablet-portrait",
    ]);
    for (const [view, area] of areas)
      for (let v = 0; v <= 999; v++) {
        const layout = lay(v, area);
        if (layout === null) {
          // Only phones may fall back to one place at a time (README section 7).
          expect(view.startsWith("phone"), `${view} ${v} does not fit`).toBe(true);
          continue;
        }
        expect(B.checkLayout(layout, area, v), `${view} ${v}`).toEqual([]);
        // Every group is at least as wide as its label, so labels never run together.
        for (const g of layout.groups)
          expect(g.w, `${view} ${v} ${g.kind}`).toBeGreaterThanOrEqual(area.labelW[g.kind] - 1e-6);
        expect(layout.cubePx, `${view} ${v}`).toBeGreaterThanOrEqual(B.MIN_CUBE_PX);
      }
  }, 120_000); // 1,000 numbers x every layout: exhaustive, so allow for slow CI runners (#18).

  it("two-digit numbers are always shown whole, except 99 in phone landscape", () => {
    for (const [view, area] of areas)
      for (let v = 0; v <= 99; v++)
        if (!(view === "phone-landscape" && v === 99))
          expect(lay(v, area), `${view} ${v}`).not.toBeNull();
    expect(lay(99, areas.get("phone-landscape")!)).toBeNull();
  });

  it("D1's 46 gets full size and 48 px tap areas wherever a rod fits at full size", () => {
    for (const [view, area] of areas) {
      const layout = lay(46, area)!;
      if (view === "phone-landscape") {
        expect(layout.scale, view).toBeGreaterThanOrEqual(0.65);
      } else {
        expect(layout.scale, view).toBe(1);
        expect(layout.target, view).toBe(48);
      }
    }
  });

  it("a tap selects exactly one object, edges included", () => {
    for (const v of [46, 134, 99, 909]) {
      const area = areas.get("phone-portrait")!;
      const layout = lay(v, area);
      if (!layout) continue;
      layout.items.forEach((it, i) => {
        // Centre, and the top-left corner (an edge shared with neighbours) both select it.
        expect(B.hitTest(layout, it.hit.x + it.hit.w / 2, it.hit.y + it.hit.h / 2)).toBe(i);
        expect(B.hitTest(layout, it.hit.x, it.hit.y)).toBe(i);
      });
    }
  });

  it("ones follow one ten-frame rule: a column of up to 5, then a second column", () => {
    const area = areas.get("tablet-portrait")!;
    for (let n = 1; n <= 9; n++) {
      const ones = lay(n, area)!.items.filter((it) => it.kind === "unit");
      const cols = [...new Set(ones.map((o) => o.hit.x))];
      expect(cols.length, String(n)).toBe(n > 5 ? 2 : 1);
      const firstCol = ones.filter((o) => o.hit.x === cols[0]).length;
      expect(firstCol, String(n)).toBe(Math.min(n, 5));
    }
  });

  it("a zero place keeps an empty, labelled slot", () => {
    const area = areas.get("tablet-portrait")!;
    const kinds = (v: number) =>
      lay(v, area)!.groups.map((g) => `${g.kind}${g.empty ? "-empty" : ""}`);
    expect(kinds(305)).toEqual(["flat", "rod-empty", "unit"]);
    expect(kinds(300)).toEqual(["flat", "rod-empty", "unit-empty"]);
    expect(kinds(40)).toEqual(["rod", "unit-empty"]);
    expect(kinds(0)).toEqual(["unit-empty"]);
  });

  it("anchors line front faces up on the pitch", () => {
    const rod = B.anchors("rod");
    expect(rod.face).toEqual({ x: 0, y: 6.6, w: 26, h: 260 });
    expect(rod.base.y).toBeCloseTo(266.6);
    expect(B.anchors("flat").cube(9, 9)).toEqual({ x: 247, y: 6.6 + 247 });
  });

  it("a look-only picture (interactive: false) keeps its size, never overlaps, and the default is unchanged", () => {
    for (const [view, area] of areas)
      for (const v of [7, 23, 46, 99, 305]) {
        const tap = lay(v, area);
        const look = B.arrange(digits(v), area, {
          labelH: area.labelH,
          labelW: area.labelW,
          interactive: false,
        });
        const again = B.arrange(digits(v), area, {
          labelH: area.labelH,
          labelW: area.labelW,
          interactive: true,
        });
        expect(again, `${view} ${v} default`).toEqual(tap);
        if (!tap) continue;
        expect(look, `${view} ${v}`).not.toBeNull();
        // G4.1 prefers one row when it is at least 80% as big, so a look-only picture may trade a
        // little size for one row (99 on tablet landscape: 0.97 in one row instead of 1 in two).
        expect(look.scale, `${view} ${v}`).toBeGreaterThanOrEqual(0.8 * tap.scale - 1e-9);
        const boxes = look.items.map((i: Item) => i.hit);
        for (let a = 0; a < boxes.length; a++)
          for (let b = a + 1; b < boxes.length; b++) {
            const p = boxes[a];
            const q = boxes[b];
            const apart =
              p.x + p.w <= q.x + 1e-6 ||
              q.x + q.w <= p.x + 1e-6 ||
              p.y + p.h <= q.y + 1e-6 ||
              q.y + q.h <= p.y + 1e-6;
            expect(apart, `${view} ${v} objects ${a} and ${b} overlap`).toBe(true);
          }
      }
  });
});
