const { test } = require("node:test");
const assert = require("node:assert/strict");
const { layout } = require("../responsive.cjs");
test("responsive columns across phone and tablet widths", () => {
  for (const [w, c] of [
    [320, 1],
    [340, 2],
    [375, 2],
    [390, 2],
    [440, 2],
    [599, 2],
    [600, 3],
    [768, 3],
    [900, 4],
    [1024, 4],
    [1440, 4],
  ])
    assert.equal(layout(w).columns, c);
});
test("large text stacks headings and cards", () => {
  for (const w of [320, 390, 768, 1024]) {
    const l = layout(w, 2);
    assert.equal(l.columns, 1);
    assert.equal(l.stacked, true);
  }
});
test("grid fits available content and wide layouts are bounded", () => {
  for (const w of [320, 340, 390, 600, 768, 900, 1024, 1440]) {
    const l = layout(w);
    assert.ok(l.cardWidth > 0);
    assert.ok(l.cardWidth * l.columns + l.gap * (l.columns - 1) + 2 * l.padding <= l.width + 0.001);
    assert.ok(l.width <= 1100);
  }
});
