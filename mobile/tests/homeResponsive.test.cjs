const { test } = require("node:test");
const assert = require("node:assert/strict");
const { homeLayout } = require("../responsive.cjs");
test("home preserves three columns on standard phones and stacks for large text", () => {
  assert.equal(homeLayout(390).columns, 3);
  assert.equal(homeLayout(320).columns, 2);
  assert.equal(homeLayout(390, 2).columns, 1);
  assert.equal(homeLayout(768).wide, true);
});
test("home heading stacks on narrow screens or enlarged text", () => {
  assert.equal(homeLayout(320).stacked, true);
  assert.equal(homeLayout(390, 1.5).stacked, true);
  assert.equal(homeLayout(390).stacked, false);
});
