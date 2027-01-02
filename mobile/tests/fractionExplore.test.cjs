const { test } = require("node:test");
const assert = require("node:assert/strict");
const { subdivide, dotCounts } = require("../fractionExplore.cjs");
test("subdivision preserves the coloured proportion", () => {
  for (let d = 1; d <= 8; d++)
    for (let n = 0; n <= d; n++)
      for (const f of [1, 2, 4]) {
        const x = subdivide(n, d, f);
        assert.equal(x.n * d, n * x.d);
        assert.equal(x.d, d * f);
      }
});
test("invalid subdivisions are rejected", () => {
  assert.equal(subdivide(3, 2, 2), null);
  assert.equal(subdivide(1, 2, 3), null);
  assert.equal(subdivide(1, 20, 4), null);
});
test("row selection preserves the fraction of the whole set", () => {
  for (const [r, c] of [
    [4, 3],
    [3, 4],
  ])
    for (let n = 0; n <= r; n++) {
      const x = dotCounts(r, c, n);
      assert.equal(x.dots * r, n * x.totalDots);
    }
  assert.equal(dotCounts(4, 3, 5), null);
});
