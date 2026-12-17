const test = require("node:test");
const assert = require("node:assert/strict");
const { geometry, indexAt } = require("../subjectCarousel.cjs");
test("carousel centers cards at phone and tablet widths", () => {
  for (const w of [280, 320, 390, 768, 1100]) {
    const g = geometry(w);
    assert.equal(g.card + 2 * g.inset, w);
    assert.ok(g.card <= 420);
    assert.equal(g.step, g.card + 12);
  }
});
test("snap index rounds and clamps", () => {
  assert.equal(indexAt(-20, 100, 7), 0);
  assert.equal(indexAt(149, 100, 7), 1);
  assert.equal(indexAt(151, 100, 7), 2);
  assert.equal(indexAt(900, 100, 7), 6);
  assert.equal(indexAt(0, 100, 0), 0);
});
