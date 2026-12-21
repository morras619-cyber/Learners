import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * G4.2 number lines (design standard, draft). Checks the rules in
 * docs/design/intelligent-teaching/number-lines/README.md section 10 from the module itself, and
 * that the committed measurements and checksums are what the code produces. Nothing in the app
 * uses these files yet. Several tests come from the two adversarial reviews (maths and screens).
 */
const require = createRequire(import.meta.url);
const DIR = "../../docs/design/intelligent-teaching/number-lines/";
const N = require(DIR + "number-line.cjs");
const { SCALES } = require(DIR + "build.cjs");
const read = (f: string) => readFileSync(new URL(DIR + f, import.meta.url));

type Box = { x: number; y: number; w: number; h: number };
type Jump = {
  i: number;
  from: number;
  to: number;
  size: number;
  width: number;
  h: number;
  label: string;
  labelFit: string;
  visible: boolean;
  needsZoom: boolean;
  x1: number;
  x2: number;
};
const measured = JSON.parse(read("previews/board-measurements.json").toString("utf8")) as {
  view: string;
  file: string;
  area: Box;
  unitPx: number;
  magnified: boolean;
  zoom: number | null;
  placement?: string;
  gap?: number;
}[];
const boards = measured.filter((m) => m.file.startsWith("board-"));
const fontFor = (view: string) => (view.startsWith("phone") ? 15 : 18);
const STORY: Box = { x: 0, y: 0, w: 296, h: 230 };

const WIDTHS = [180, 296, 355, 490, 618, 1000];
const RANGES = [
  { min: 0, max: 10 },
  { min: 0, max: 20 },
  { min: 0, max: 100 },
  { min: 30, max: 50 },
  { min: 0, max: 95 },
  { min: 0, max: 1000 },
  { min: 0, max: 1 },
  { min: 2.3, max: 2.5 },
  { min: -10, max: 10 },
  { min: 250, max: 550 },
];

/** Examples from several grades: the standard is not the D1 lesson. */
const EXAMPLES = [
  {
    what: "Grade 1: 8 + 5 as 8 + 2 + 3",
    spec: { min: 0, max: 20, start: 8, jumps: [2, 3] },
    end: 13,
  },
  {
    what: "Grade 2: 46 as tens and ones",
    spec: { min: 0, max: 100, step: 1, start: 0, jumps: [10, 10, 10, 10, 1, 1, 1, 1, 1, 1] },
    end: 46,
  },
  {
    what: "Grade 2: 23 − 8 back across a ten",
    spec: { min: 0, max: 30, start: 23, jumps: [-1, -1, -1, -5] },
    end: 15,
  },
  {
    what: "Grade 2: 38 + 4 across a ten in ones",
    spec: { min: 0, max: 100, start: 38, jumps: [1, 1, 1, 1] },
    end: 42,
  },
  {
    what: "Grade 3: 250 + 300",
    spec: { min: 0, max: 1000, start: 250, jumps: [100, 100, 100] },
    end: 550,
  },
  {
    what: "Grade 5: 1,4 + 0,3",
    spec: { min: 0, max: 2, start: 1.4, jumps: [0.1, 0.1, 0.1] },
    end: 1.7,
  },
  {
    what: "Grade 6: 2,35 + 0,1",
    spec: { min: 2.3, max: 2.5, start: 2.35, jumps: [0.05, 0.05] },
    end: 2.45,
  },
  { what: "Grade 7: 3 − 9", spec: { min: -10, max: 10, start: 3, jumps: [-3, -6] }, end: -6 },
  {
    what: "Fractions: 1/2 + 1/4 + 1/4",
    spec: {
      min: 0,
      max: 2,
      den: 12,
      step: { n: 1, d: 4 },
      fractions: true,
      start: { n: 1, d: 2 },
      jumps: [
        { n: 1, d: 4 },
        { n: 1, d: 4 },
      ],
    },
    end: { n: 1, d: 1 },
  },
];

describe("G4.2 number lines: exact values", () => {
  it("holds tenths and hundredths exactly and refuses anything off the grid or not a number", () => {
    expect(N.toGrid(0.1) + N.toGrid(0.2)).toBe(N.toGrid(0.3));
    expect(N.toGrid(2.45)).toBe(2450);
    expect(N.toGrid({ n: 1, d: 3 }, 12)).toBe(4);
    expect(Object.is(N.toGrid(-0), 0)).toBe(true);
    for (const bad of [0.0001, NaN, Infinity, -Infinity, "3", null])
      expect(() => N.toGrid(bad), String(bad)).toThrow();
    expect(() => N.toGrid({ n: 1, d: 7 }, 12)).toThrow();
    expect(() => N.toGrid({ n: 0.5, d: 4 }, 12)).toThrow();
    expect(() => N.line({ min: 5, max: 5, w: 100 })).toThrow();
    expect(() => N.line({ min: 0, max: 5, w: 0 })).toThrow();
  });

  it("writes South African notation, never rounding a value", () => {
    expect(N.format(N.toGrid(2.5))).toBe("2,5");
    expect(N.format(N.toGrid(0.05))).toBe("0,05");
    expect(N.format(N.toGrid(-3))).toBe("−3");
    expect(N.format(N.toGrid(-0.005))).toBe("−0,005");
    expect(N.format(0)).toBe("0");
    expect(N.format(46000)).toBe("46");
    expect(N.format(N.toGrid(1000))).toBe("1 000");
    expect(N.format(N.toGrid(25000))).toBe("25 000");
    expect(N.format(N.toGrid(1234.5))).toBe("1 234,5");
    expect(N.format(15, 12, { fractions: true })).toBe("1 1/4");
    expect(N.format(-15, 12, { fractions: true })).toBe("−1 1/4");
    expect(N.format(-3, 12, { fractions: true })).toBe("−1/4");
    // A third has no finite decimal: it is written as a fraction, never 0,333333.
    expect(N.format(4, 12)).toBe("1/3");
    expect(N.format(6, 12)).toBe("0,5");
  });

  it("gives equal differences equal lengths on every range and width", () => {
    for (const w of WIDTHS)
      for (const R of RANGES) {
        const L = N.line({ ...R, x: 17, w });
        const span = N.toGrid(R.max) - N.toGrid(R.min);
        const d = span / 10;
        for (let i = 0; i < 10; i++)
          expect(L.atG(L.gMin + (i + 1) * d) - L.atG(L.gMin + i * d)).toBeCloseTo(w / 10, 9);
        expect(L.at(R.min)).toBeCloseTo(17, 9);
        expect(L.at(R.max)).toBeCloseTo(17 + w, 9);
      }
  });
});

describe("G4.2 number lines: ticks and labels", () => {
  it("keeps marks at least 6 px apart, labels both ends and never lets labels collide", () => {
    for (const w of WIDTHS)
      for (const R of RANGES)
        for (const fontPx of [15, 18]) {
          const L = N.line({ ...R, w });
          const T = N.ticks(L, { fontPx });
          expect(T.gap).toBeGreaterThanOrEqual(N.MIN_TICK_GAP);
          expect((L.gMax - L.gMin) / T.step).toBeLessThanOrEqual(50);
          const gs = T.labels.map((l: { g: number }) => l.g);
          expect(gs, `${R.min}-${R.max} at ${w}`).toContain(L.gMin);
          expect(gs, `${R.min}-${R.max} at ${w}`).toContain(L.gMax);
          for (let i = 1; i < T.labels.length; i++) {
            const a = T.labels[i - 1];
            const b = T.labels[i];
            expect(b.x - b.w / 2 - (a.x + a.w / 2)).toBeGreaterThanOrEqual(10 - 1e-9);
          }
          for (const l of T.labels)
            expect(T.ticks.some((t: { g: number }) => t.g === l.g)).toBe(true);
        }
    // Ends not on the step still get a mark and a label.
    const T = N.ticks(N.line({ min: 3, max: 47, w: 300 }), { step: 10 });
    expect(T.labels.map((l: { text: string }) => l.text)).toEqual([
      "3",
      "10",
      "20",
      "30",
      "40",
      "47",
    ]);
  });

  it("thins labels to labelEvery without changing the marks", () => {
    const L = N.line({ min: 0, max: 30, w: 300 });
    const plain = N.ticks(L, { fontPx: 18 });
    const tens = N.ticks(L, { fontPx: 18, labelEvery: 10 });
    expect(plain.labels.map((l: { text: string }) => l.text)).toContain("5");
    expect(tens.labels.map((l: { text: string }) => l.text)).toEqual(["0", "10", "20", "30"]);
    expect(tens.ticks).toEqual(plain.ticks);
    const scene = N.compose(
      { min: 0, max: 30, start: 0, jumps: [10, 10, 10], labelEvery: 10 },
      { x: 0, y: 0, w: 300, h: 160 },
      { fontPx: 18 },
    );
    expect(scene.problems).toEqual([]);
    expect(scene.svg).not.toMatch(/>15</);
  });

  it("makes tick heights follow the value, not the count of steps", () => {
    const level = (T: { ticks: { g: number; level: number }[] }, g: number) =>
      T.ticks.find((t) => t.g === g)?.level;
    // Quarters: wholes tallest, halves middle, quarters short.
    const Q = N.ticks(N.line({ min: 0, max: 3, den: 12, w: 400 }), {
      step: { n: 1, d: 4 },
      fractions: true,
    });
    for (const t of Q.ticks)
      expect(t.level, String(t.g)).toBe(t.g % 12 === 0 ? 2 : t.g % 6 === 0 ? 1 : 0);
    // Thirds: 1 is tallest, 1 2/3 is not.
    const Th = N.ticks(N.line({ min: 0, max: 2, den: 12, w: 400 }), {
      step: { n: 1, d: 3 },
      fractions: true,
    });
    expect(level(Th, 12)).toBe(2);
    expect(level(Th, 20)).toBe(0);
    // Counting in fives: tens tallest, never 25 above 10.
    const F = N.ticks(N.line({ min: 0, max: 50, w: 400 }), { step: 5 });
    expect(level(F, N.toGrid(10))).toBe(2);
    expect(level(F, N.toGrid(25))).toBe(0);
    // Counting in 25s: hundreds tallest, fifties middle.
    const T25 = N.ticks(N.line({ min: 0, max: 200, w: 400 }), { step: 25 });
    expect(level(T25, N.toGrid(100))).toBe(2);
    expect(level(T25, N.toGrid(50))).toBe(1);
    expect(level(T25, N.toGrid(125))).toBe(0);
    // Ones: tens tallest, fives middle.
    const O = N.ticks(N.line({ min: 0, max: 30, w: 600 }), { step: 1 });
    expect([level(O, N.toGrid(10)), level(O, N.toGrid(5)), level(O, N.toGrid(7))]).toEqual([
      2, 1, 0,
    ]);
  });

  it("labels whole numbers on fraction lines before odd fractions", () => {
    for (const w of [180, 296, 400]) {
      const T = N.ticks(N.line({ min: 0, max: 3, den: 12, w }), {
        step: { n: 1, d: 4 },
        fractions: true,
      });
      const texts = T.labels.map((l: { text: string }) => l.text);
      expect(texts, String(w)).toEqual(expect.arrayContaining(["0", "1", "2", "3"]));
      expect(texts).not.toContain("1 1/4");
    }
    const T12 = N.ticks(N.line({ min: 0, max: 2, den: 12, w: 296 }), {
      step: { n: 1, d: 12 },
      fractions: true,
    });
    expect(T12.labels.map((l: { text: string }) => l.text)).toEqual(
      expect.arrayContaining(["0", "1", "2"]),
    );
    expect(T12.labels.map((l: { text: string }) => l.text)).not.toContain("5/12");
  });
});

describe("G4.2 number lines: jumps and animation", () => {
  it("conserves value along a run, forwards and back, and refuses empty jumps", () => {
    for (const { spec, end } of EXAMPLES) {
      const den = spec.den ?? N.DEN;
      const L = N.line({ min: spec.min, max: spec.max, w: 296, den });
      const J = N.jumps(L, spec.start, spec.jumps) as Jump[];
      expect(J[J.length - 1].to).toBe(N.toGrid(end, den));
      J.forEach((j, i) => {
        expect(j.to - j.from).toBe(j.size);
        if (i) expect(j.from).toBe(J[i - 1].to);
      });
    }
    const L = N.line({ min: 0, max: 20, w: 300 });
    expect(() => N.jumps(L, 18, [5])).toThrow();
    expect(() => N.jumps(L, 5, [0])).toThrow();
    expect(() => N.jumps(L, 5, [NaN])).toThrow();
  });

  it("colours each jump by its size and labels it, fractions as fractions", () => {
    const L = N.line({ min: 0, max: 1000, w: 600 });
    const J = N.jumps(L, 0, [100, 10, 1, 0.5]) as Jump[];
    expect(J.map((j) => (j as unknown as { material: string }).material)).toEqual([
      "hundred",
      "ten",
      "one",
      "part",
    ]);
    expect(J.map((j) => j.label)).toEqual(["+100", "+10", "+1", "+0,5"]);
    expect(J[0].h).toBeGreaterThan(J[1].h);
    expect(N.jumps(L, 500, [-10])[0].label).toBe("−10");
    const F = N.jumps(
      N.line({ min: 0, max: 2, den: 12, w: 300 }),
      { n: 1, d: 2 },
      [{ n: 1, d: 3 }],
      { fractions: true },
    );
    expect(F[0].label).toBe("+1/3");
  });

  it("moves the dot at a steady speed along the arc and lands exactly", () => {
    const L = N.line({ min: 0, max: 2, w: 296 });
    const [j] = N.jumps(L, 1.4, [0.1]) as Jump[];
    for (const t of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1])
      expect(N.jumpAt(j, L.y, t).x).toBeCloseTo(j.x1 + t * (j.x2 - j.x1), 9);
    expect(N.jumpAt(j, L.y, 0).g).toBe(j.from);
    expect(N.jumpAt(j, L.y, 1).g).toBe(N.toGrid(1.5));
    expect(N.jumpAt(j, L.y, 1).y).toBeCloseTo(L.y, 9);
    expect(N.jumpAt(j, L.y, 0.5).y).toBeCloseTo(L.y - j.h, 9);
    // In a scene, a dot in mid-jump is drawn on the arc, above the line.
    const s = N.compose({ min: 0, max: 20, start: 8, jumps: [2, 3], progress: [1, 0.5] }, STORY);
    const dot = /<circle cx="([\d.]+)" cy="([\d.]+)"/.exec(s.svg);
    expect(Number(dot?.[2])).toBeLessThan(s.line.y - 1);
  });

  it("gives reduced-motion stills: one more finished jump per step, no movement", () => {
    expect(N.reducedMotionFrames(3)).toEqual([
      [0, 0, 0],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ]);
  });
});

describe("G4.2 number lines: magnified view", () => {
  it("magnifies exactly when a jump is too small to see or to label", () => {
    for (const w of WIDTHS)
      for (const { spec } of EXAMPLES) {
        const den = spec.den ?? N.DEN;
        const L = N.line({ min: spec.min, max: spec.max, w, den });
        const J = N.jumps(L, spec.start, spec.jumps) as Jump[];
        for (const j of J)
          expect(j.needsZoom).toBe(j.width < N.MIN_JUMP_PX || j.labelFit === "none");
        const needed = J.some((j) => j.needsZoom);
        expect(N.needsMagnifier(L, J)).toBe(needed);
        expect(N.magnifyRange(L, J) !== null).toBe(needed);
      }
  });

  it("magnifies a round block that holds every small jump and maps it exactly", () => {
    const L = N.line({ min: 0, max: 100, w: 296, x: 42 });
    const J = N.jumps(L, 0, [10, 10, 10, 10, 1, 1, 1, 1, 1, 1]);
    const range = N.magnifyRange(L, J);
    expect(range).toEqual([40, 50]);
    const Z = N.magnify(L, range[0], range[1], { x: 42, y: 300, w: 296 });
    expect(Z.zoom).toBeCloseTo(10, 9);
    expect(Z.line.at(40)).toBeCloseTo(42, 9);
    expect(Z.line.at(50)).toBeCloseTo(338, 9);
    expect(Z.ends[0]).toBeCloseTo(L.at(40), 9);
    expect(Z.ends[1]).toBeCloseTo(L.at(50), 9);
    expect(Z.band.w).toBeCloseTo(L.at(50) - L.at(40), 9);
    // Across a ten in ones: on the phone's line (248 px) 30 to 50 would leave each one 12,4 px,
    // so a tighter block keeps every one wide enough to see; at 296 px 30 to 50 is enough.
    const phone = N.line({ min: 0, max: 100, w: 248 });
    expect(N.magnifyRange(phone, N.jumps(phone, 38, [1, 1, 1, 1]))).toEqual([35, 45]);
    expect(N.magnifyRange(L, N.jumps(L, 38, [1, 1, 1, 1]))).toEqual([30, 50]);
    expect(N.needsMagnifier(L, [], 1)).toBe(true);
    expect(N.needsMagnifier(L, [], 10)).toBe(false);
  });

  it("draws every magnified jump where it really is, visible and labelled", () => {
    // A split run: the last jump is 37 → 38, not a continuation of the first two.
    const s = N.compose({ min: 0, max: 100, start: 40, jumps: [1, 1, 20, -25, 1] }, STORY);
    const ZJ = s.magnifiedJumps as Jump[];
    expect(ZJ.map((j) => [j.from, j.to])).toEqual([
      [40000, 41000],
      [41000, 42000],
      [37000, 38000],
    ]);
    for (const b of [
      ...boards.map((m) => ({ area: m.area, f: fontFor(m.view) })),
      { area: STORY, f: 16 },
    ])
      for (const { spec } of EXAMPLES) {
        const sc = N.compose(spec, b.area, { fontPx: b.f });
        for (const j of sc.magnifiedJumps as Jump[]) {
          expect(j.visible).toBe(true);
          expect(j.labelFit).not.toBe("none");
        }
      }
  });

  it("hides the zoom factor unless asked, and writes it with a comma", () => {
    const spec = EXAMPLES[1].spec;
    expect(N.compose(spec, STORY).svg).not.toContain("×");
    expect(N.compose(spec, STORY, { zoomLabel: true }).svg).toContain("×10");
  });
});

describe("G4.2 number lines: highlighting, counting and words", () => {
  it("counts on and back exactly and refuses a count that cannot work", () => {
    const L = N.line({ min: 0, max: 100, w: 600 });
    expect(N.countSequence(L, 40, 46, 1).map((c: { text: string }) => c.text)).toEqual([
      "41",
      "42",
      "43",
      "44",
      "45",
      "46",
    ]);
    expect(N.countSequence(L, 23, 20, 1).map((c: { text: string }) => c.text)).toEqual([
      "22",
      "21",
      "20",
    ]);
    expect(N.countSequence(L, 0, 30, 10).map((c: { g: number }) => c.g)).toEqual([
      10000, 20000, 30000,
    ]);
    expect(N.countSequence(L, 40, 40, 1)).toEqual([]);
    expect(() => N.countSequence(L, 0, 7, 2)).toThrow();
    expect(() => N.countSequence(L, 0, 7, 0)).toThrow();
    expect(() => N.countSequence(L, 0, 7, -1)).toThrow();
    const F = N.line({ min: 0, max: 1, den: 12, w: 300 });
    expect(
      N.countSequence(F, 0, { n: 1, d: 2 }, { n: 1, d: 4 }, { fractions: true }).map(
        (c: { text: string }) => c.text,
      ),
    ).toEqual(["1/4", "1/2"]);
    const s = N.segment(L, 46, 40);
    expect(s.x).toBeCloseTo(L.at(40), 9);
    expect(s.w).toBeCloseTo(L.at(46) - L.at(40), 9);
  });

  it("describes the line and each jump in English and Afrikaans", () => {
    const L = N.line({ min: 0, max: 100, w: 600 });
    const T = N.ticks(L, { step: 10 });
    expect(N.describe(L, T, "en")).toBe("Number line from 0 to 100, marks every 10.");
    expect(N.describe(L, T, "af")).toBe("Getallelyn van 0 tot 100, merke elke 10.");
    const [on, back] = N.jumps(L, 40, [10, -5]);
    expect(N.jumpWords(on, L.den, "en")).toBe("jump on 10");
    expect(N.jumpWords(back, L.den, "af")).toBe("spring 5 terug");
  });
});

describe("G4.2 number lines: learner placement", () => {
  it("gives separate 44 px+ tap areas that never overlap, a snapping strip, or a magnified line", () => {
    for (const w of WIDTHS)
      for (const [R, step] of [
        [{ min: 0, max: 10 }, 1],
        [{ min: 0, max: 20 }, 1],
        [{ min: 0, max: 100 }, 10],
        [{ min: 0, max: 100 }, 1],
        [{ min: 0, max: 2 }, 1],
        [{ min: 0, max: 1 }, 0.1],
        [{ min: -10, max: 10 }, 2],
      ] as const) {
        const L = N.line({ ...R, x: 30, y: 200, w });
        const P = N.placement(L, step, { fontPx: 16 });
        const s = N.toGrid(step);
        const values: number[] = [];
        for (let g = L.gMin; g <= L.gMax; g += s) values.push(g);
        for (const g of values) expect(P.snap(L.atG(g))).toBe(g);
        expect(P.snap(L.x0 - 500)).toBe(values[0]);
        expect(P.snap(L.x1 + 500)).toBe(values[values.length - 1]);
        expect(P.nudge(values[0], -1)).toBe(values[0]);
        expect(P.nudge(values[0], 1)).toBe(values[1]);
        if (P.mode === "tap") {
          expect(P.gap).toBeGreaterThanOrEqual(N.MIN_TARGET);
          P.targets.forEach((t: { g: number; hit: Box }, i: number) => {
            expect(t.hit.w).toBeGreaterThanOrEqual(N.MIN_TARGET);
            expect(t.hit.h).toBeGreaterThanOrEqual(N.CHILD_TARGET);
            // The area covers the mark and the number under it.
            expect(t.hit.y + t.hit.h).toBeGreaterThanOrEqual(L.y + 14 + 16);
            const cx = L.atG(t.g);
            expect(cx).toBeGreaterThanOrEqual(t.hit.x);
            expect(cx).toBeLessThan(t.hit.x + t.hit.w);
            expect(t.hit.x).toBeGreaterThanOrEqual(L.x0 - N.MIN_TARGET / 2 - 1e-9);
            expect(t.hit.x + t.hit.w).toBeLessThanOrEqual(L.x1 + N.MIN_TARGET / 2 + 1e-9);
            if (i) {
              const prev = P.targets[i - 1].hit;
              expect(Math.abs(t.hit.x - (prev.x + prev.w))).toBeLessThan(1e-9); // shared edge: no overlap, no hole
            }
          });
        } else {
          expect(P.gap).toBeLessThan(N.MIN_TARGET);
          expect(P.mode).toBe(P.gap >= N.MIN_SLIDE_GAP ? "slide" : "magnify");
          expect(P.strip.h).toBeGreaterThanOrEqual(N.CHILD_TARGET);
          expect(P.strip.x).toBeCloseTo(L.x0 - N.MIN_TARGET / 2, 9);
          expect(P.strip.x + P.strip.w).toBeCloseTo(L.x1 + N.MIN_TARGET / 2, 9);
        }
      }
    expect(() => N.placement(N.line({ min: 0, max: 10, w: 300 }), 0)).toThrow();
  });

  it("keeps every tap area and strip inside the board", () => {
    for (const b of boards)
      for (const spec of [
        { min: 0, max: 10, dot: 7, place: 1 },
        { min: 0, max: 20, dot: 13, place: 1 },
        { min: 0, max: 100, dot: 40, place: 10 },
      ]) {
        const s = N.compose(spec, b.area, { fontPx: fontFor(b.view) });
        expect(s.problems, `${b.view} ${JSON.stringify(spec)}`).toEqual([]);
        expect(s.placement).not.toBeNull();
      }
  });
});

describe("G4.2 number lines: whole scenes on the approved board", () => {
  it("composes every example in all five G2 views and the storyboard with nothing outside or colliding", () => {
    expect(boards.map((b) => b.view).sort()).toEqual([
      "desktop",
      "phone-landscape",
      "phone-portrait",
      "tablet-landscape",
      "tablet-portrait",
    ]);
    for (const b of [
      ...boards.map((m) => ({ view: m.view, area: m.area, f: fontFor(m.view) })),
      { view: "storyboard", area: STORY, f: 16 },
    ])
      for (const { what, spec, end } of EXAMPLES) {
        const scene = N.compose(spec, b.area, { fontPx: b.f });
        expect(scene.problems, `${b.view}: ${what}`).toEqual([]);
        expect(scene.at, `${b.view}: ${what}`).toBe(N.toGrid(end, spec.den ?? N.DEN));
        // Every animation frame is sound too, including reduced-motion stills.
        const n = spec.jumps.length;
        for (const progress of [
          ...N.reducedMotionFrames(n),
          spec.jumps.map((_: unknown, i: number) => (i === 0 ? 0.5 : 0)),
        ])
          expect(
            N.compose({ ...spec, progress }, b.area, { fontPx: b.f }).problems,
            `${b.view}: ${what} ${progress}`,
          ).toEqual([]);
      }
  });

  it("reports a real clash instead of hiding it", () => {
    // A jump forward and a jump back over the same stretch put their labels in one place.
    const s = N.compose({ min: 0, max: 100, start: 40, jumps: [1, 1, 20, -25, 1] }, STORY);
    expect(s.problems.join(" ")).toMatch(/overlaps/);
  });

  it("composes every preview range in the scale sheet", () => {
    for (const { title, spec } of SCALES as { title: string; spec: object }[])
      expect(N.compose(spec, { x: 0, y: 0, w: 620, h: 96 }).problems, title).toEqual([]);
  });

  it("matches the committed board measurements", () => {
    for (const m of measured) {
      const spec = m.placement
        ? m.view === "desktop"
          ? { min: 0, max: 10, dot: 7, place: 1 }
          : { min: 0, max: 20, dot: 13, place: 1 }
        : { min: 0, max: 100, step: 1, start: 0, jumps: [10, 10, 10, 10, 1, 1, 1, 1, 1, 1] };
      const scene = N.compose(spec, m.area, { fontPx: fontFor(m.view) });
      expect(+scene.line.unit.toFixed(2), m.file).toBe(m.unitPx);
      expect(!!scene.magnifier, m.file).toBe(m.magnified);
      if (m.placement) {
        expect(scene.placement.mode, m.file).toBe(m.placement);
        expect(+scene.placement.gap.toFixed(1), m.file).toBe(m.gap);
      }
    }
  });

  it("has a checksum for every committed preview", () => {
    const lines = read("SHA256SUMS").toString("utf8").trim().split("\n");
    expect(lines.length).toBeGreaterThanOrEqual(10);
    for (const l of lines) {
      const [sum, file] = l.split(/\s+/);
      expect(createHash("sha256").update(read(file)).digest("hex"), file).toBe(sum);
    }
  });
});
