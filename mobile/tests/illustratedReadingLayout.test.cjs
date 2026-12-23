const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { bannerSize } = require("../illustratedReadingLayout.cjs");
test("illustration fits reading card exactly, with explicit 2:1 native dimensions", () => {
  for (const [frame, gutter, expected] of [
    [320, 12, 270],
    [360, 16, 302],
    [390, 16, 332],
    [430, 16, 372],
    [720, 16, 480],
  ]) {
    const size = bannerSize(frame, gutter);
    assert.equal(size.width, expected);
    assert.equal(size.height, expected / 2);
    assert.ok(size.width + 2 * gutter + 26 <= frame);
  }
  assert.deepEqual(bannerSize(0, 16), { width: 0, height: 0 });
});
test("live practice uses measured outer viewport; only inner reading content scrolls", () => {
  const file = (name) => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
  assert.ok(file("LiveLearner.js").includes("setViewportHeight(event.nativeEvent.layout.height)"));
  assert.ok(file("LiveLearningCentre.js").includes("viewportHeight={viewportHeight}"));
  assert.ok(file("LivePractice.js").includes("flex: 0, height: readingHeight"));
  assert.ok(file("ReadingComprehension.js").includes("story && !illustrated && s.storyCard"));
  // Both illustrated stories and instructions reuse the same compact card spacing.
  assert.ok(file("ReadingComprehension.js").includes("(illustrated || instructions) && s.illustratedCard"));
  assert.ok(file("StoryReading.js").includes('textAlign: "left", fontSize: 23, lineHeight: 29'));
  assert.ok(file("StoryReading.js").includes("fontSize: 16, lineHeight: 23"));
});
