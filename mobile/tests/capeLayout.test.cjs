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
test("retain small phones, use compact buttons for large type and reject unknown centres", () => {
  assert.equal(capeLayout(320, 1, centres, 478).tiles.length, 6);
  assert.ok(capeLayout(390, 1.3, centres, 680).compact);
  assert.equal(capeLayout(390, 1, centres.slice(1)), null);
  assert.equal(capeLayout(390, 1, [...centres.slice(1), centres[1]]), null);
});
test("Home fits the measured safe viewport and keeps all six captions and the footer visible", () => {
  for (const [width, available] of [
    [320, 478],
    [360, 512],
    [375, 570],
    [393, 703],
    [430, 768],
    [768, 900],
    [1024, 650],
    [740, 280],
    [1366, 940],
  ]) {
    const scene = capeLayout(width, 1, centres, available);
    const { size, split, heroHeight, deckHeight, footer, actionTop, actionHeight, tiles } = scene;
    assert.ok(size * (split ? 2 : 1) <= width);
    const stack = heroHeight + footer;
    assert.ok((split ? Math.max(stack, deckHeight) : stack + deckHeight) <= available + 0.001);
    assert.ok(heroHeight >= 0.56 * size - 0.001);
    assert.ok(footer >= 48 && actionHeight >= 48);
    assert.ok(actionTop + actionHeight <= tiles[0].top + 0.001);
    for (const tile of tiles) {
      assert.ok(tile.height >= 48 && tile.width >= 48);
      assert.ok(tile.top + tile.height <= deckHeight);
    }
  }
  assert.ok(capeLayout(568, 1, centres, 215).compact);
});
