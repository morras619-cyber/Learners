const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  shapes,
  anglePoint,
  edges,
  sideLabels,
  transformPoints,
  pieSectors,
} = require("../visualGeometry.cjs");

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + " != " + b);
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test("regular polygons retain their correct side counts and equal lengths", () => {
  for (const [name, n] of [
    ["pentagon", 5],
    ["hexagon", 6],
    ["heptagon", 7],
    ["octagon", 8],
    ["square", 4],
    ["equilateralTriangle", 3],
  ]) {
    const sides = edges(shapes[name]);
    assert.equal(sides.length, n);
    const length = distance(...sides[0]);
    sides.forEach((side) => close(distance(...side), length));
  }
});

test("right triangle uses perpendicular base and height", () => {
  const [a, b, c] = shapes.rightTriangle;
  close((b[0] - a[0]) * (c[0] - a[0]) + (b[1] - a[1]) * (c[1] - a[1]), 0);
  assert.equal(sideLabels("rightTriangle", ["8 cm", "6 cm"]).length, 2);
});

test("angle arms use correct orientation and fixed radius", () => {
  for (const degrees of [0, 30, 45, 90, 180, 270, 360]) {
    const [x, y] = anglePoint(degrees);
    close(distance([x, y], [100, 80]), 65);
  }
  const [x, y] = anglePoint(90);
  close(x, 100);
  close(y, 15);
});

test("all transformations preserve lengths and reflection has exact mirror axis", () => {
  for (const move of ["translation", "reflection", "rotation"]) {
    const { before, after } = transformPoints(move);
    for (let i = 0; i < before.length; i++)
      for (let j = i + 1; j < before.length; j++) {
        close(distance(before[i], before[j]), distance(after[i], after[j]));
      }
    if (move === "reflection")
      before.forEach((p, i) => {
        close(p[0] + after[i][0], 230);
        close(p[1], after[i][1]);
      });
  }
});

test("pie charts have contiguous proportional sectors, including major sectors", () => {
  const sectors = pieSectors([
    { label: "A", parts: 3 },
    { label: "B", parts: 2 },
    { label: "C", parts: 3 },
  ]);
  assert.deepEqual(
    sectors.map((s) => s.sweep),
    [135, 90, 135],
  );
  assert.deepEqual(
    sectors.map((s) => s.start),
    [0, 135, 225],
  );
  close(
    sectors.reduce((n, s) => n + s.sweep, 0),
    360,
  );
  close(
    pieSectors([
      { label: "A", parts: 7 },
      { label: "B", parts: 1 },
    ])[0].sweep,
    315,
  );
  close(pieSectors([{ label: "whole", parts: 1 }])[0].sweep, 360);
});

test("invalid pie data is rejected", () => {
  for (const value of [
    null,
    [],
    [{ label: "A", parts: 0 }],
    [{ label: "A", parts: 1.5 }],
    [{ label: "A", parts: 101 }],
    [{ parts: 2 }],
  ])
    assert.equal(pieSectors(value), null);
});
