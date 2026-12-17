const { test } = require("node:test");
const assert = require("node:assert/strict");
const { centres } = require("../model.cjs");
const { capeLayout } = require("../capeLayout.cjs");

test("painted icons keep the same destinations even if centre order changes", () => {
  const { tiles } = capeLayout(390, 1, [...centres].reverse());
  assert.deepEqual(
    tiles.map((t) => t.centre[0]),
    ["practice", "exams", "homework", "world", "plan", "club"],
  );
  for (const { centre } of tiles) {
    assert.ok(centre[2] && centre[3]);
    assert.ok(centres.includes(centre));
  }
});
test("tile hit areas cover the picture and caption without overlapping", () => {
  for (const width of [340, 360, 375, 390, 430, 580, 768, 1100]) {
    const scene = capeLayout(width, 1, centres);
    assert.ok(scene.size <= width);
    for (const a of scene.tiles) {
      assert.ok(a.width >= 48 && a.height >= 48);
      assert.ok(a.top >= scene.height * 0.3 && a.top + a.height <= scene.height);
      assert.ok(a.left >= 0 && a.left + a.width <= scene.size);
      for (const b of scene.tiles) {
        if (a === b) continue;
        assert.ok(
          a.left + a.width <= b.left ||
            b.left + b.width <= a.left ||
            a.top + a.height <= b.top ||
            b.top + b.height <= a.top,
        );
      }
    }
  }
});
test("switch to the flowing layout for narrow screens, large fonts and unmatched destinations", () => {
  assert.equal(capeLayout(320, 1, centres), null);
  assert.equal(capeLayout(390, 1.3, centres), null);
  assert.equal(capeLayout(390, 1, centres.slice(1)), null);
  assert.equal(capeLayout(390, 1, [...centres.slice(1), centres[1]]), null);
});
