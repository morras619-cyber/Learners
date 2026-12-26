const { test } = require("node:test");
const assert = require("node:assert/strict");
const { pageLayout } = require("../pageLayout.cjs");
const { gridGeometry } = require("../practiceSubjectGrid.cjs");

const none = { top: 0, right: 0, bottom: 0, left: 0 };
test("phone rotation uses the safe width and releases space for subjects", () => {
  const portrait = pageLayout(393, 852, 1, { ...none, top: 59, bottom: 34 });
  const rotated = pageLayout(852, 393, 1, { ...none, left: 59, right: 59, bottom: 21 });
  assert.equal(portrait.split, false);
  assert.equal(portrait.compact, true);
  assert.equal(rotated.split, true);
  assert.equal(rotated.usable, 734);
  assert.ok(rotated.board < rotated.usable / 3);
  assert.equal(pageLayout(640, 360, 1, { ...none, left: 50, right: 50 }).split, false);
});

test("subject tiles and dock fit phones, tablets, split windows and wide displays", () => {
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [600, 960],
    [768, 1024],
    [820, 1180],
    [1024, 1366],
    [800, 800],
    [1440, 900],
    [2560, 1080],
  ]) {
    for (const [w, h] of [
      [width, height],
      [height, width],
    ]) {
      for (const scale of [1, 1.5, 2]) {
        const p = pageLayout(w, h, scale, none);
        assert.ok(p.dock <= w - 12 && p.dock >= 5 * 44);
        const room = Math.min(1100, w) - 2 * p.padding;
        assert.ok(p.board <= room);
        const widthForTiles = room - (p.split ? p.board + 12 : 0);
        const g = gridGeometry(widthForTiles, scale, p.short && p.split);
        assert.ok(g.columns * g.size + (g.columns - 1) * g.gap + 2 * g.padding <= widthForTiles);
        assert.ok(g.size >= 110);
        if (scale > 1.2) {
          assert.equal(p.split, false);
          assert.equal(g.columns, 1);
        }
      }
    }
  }
});
test("landscape grid retains three subjects per row on compact phones", () => {
  for (const width of [568, 667, 734, 774]) {
    const p = pageLayout(width, 320, 1, none);
    const g = gridGeometry(width - 2 * p.padding - p.board - 12, 1, p.short && p.split);
    assert.equal(g.columns, 3);
    assert.ok(g.iconWidth <= 70);
  }
});
