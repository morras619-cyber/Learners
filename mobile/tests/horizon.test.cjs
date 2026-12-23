const test = require("node:test");
const assert = require("node:assert/strict");
const { horizon, destinations } = require("../horizon.cjs");
const { centres } = require("../model.cjs");
const portrait = [
  [320, 568],
  [375, 667],
  [390, 844],
  [430, 932],
  [600, 960],
  [768, 1024],
  [820, 1180],
  [1024, 1366],
];
const formats = [
  ...portrait,
  ...portrait.map(([w, h]) => [h, w]),
  [800, 800],
  [360, 800],
  [1280, 720],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
];
test("Both UIs retain all six centre destinations in reading order", () => {
  assert.deepEqual(
    destinations,
    centres.map((row) => row[0]),
  );
});
for (const [width, height] of formats) {
  test(`Full bleed and separate targets at ${width} × ${height}`, () => {
    const portrait = height > width;
    const safe = portrait
      ? { top: height >= 800 ? 59 : 20, bottom: height >= 800 ? 34 : 0, left: 0, right: 0 }
      : {
          top: 0,
          bottom: height < 450 ? 21 : 0,
          left: height < 450 ? 44 : 0,
          right: height < 450 ? 44 : 0,
        };
    for (const inset of [safe, { left: 0, right: 0, top: 0, bottom: 0 }]) {
      const {
        backdrop: b,
        tiles,
        nav,
        mission,
        calendar,
        control,
        rail,
        buddy,
        wide,
        sign,
      } = horizon(width, height, inset);
      assert.ok(
        b.left <= 0 &&
          b.top <= 0 &&
          b.left + b.width >= width - 0.01 &&
          b.top + b.height >= height - 0.01,
      );
      assert.ok(Math.abs(buddy.top + buddy.height - rail) < 0.01);
      assert.ok(Math.abs(b.top + b.height * (wide ? 361 / 941 : 562 / 1823) - rail) < 1);
      assert.ok(sign.top + sign.height < rail);
      const targets = [...tiles, nav, mission, calendar, control];
      for (const [i, a] of targets.entries()) {
        assert.ok(a.width >= 44 && a.height >= 44, JSON.stringify(a));
        assert.ok(
          a.left >= inset.left &&
            a.top >= inset.top &&
            a.left + a.width <= width - inset.right + 0.01 &&
            a.top + a.height <= height - inset.bottom + 0.01,
        );
        for (const c of targets.slice(i + 1))
          assert.ok(
            a.left + a.width <= c.left ||
              c.left + c.width <= a.left ||
              a.top + a.height <= c.top ||
              c.top + c.height <= a.top,
          );
      }
      assert.ok(nav.width / 5 >= 44);
    }
  });
}
