const { test } = require("node:test");
const assert = require("node:assert/strict");
const { getLesson, visualSupported } = require("../lessonPreview.cjs");
test("both source explanations exist in both languages", () => {
  for (const lang of [0, 1])
    for (const m of [1, 2]) {
      const l = getLesson(lang, m);
      assert.equal(l.skill, "FR6-EQUIV");
      assert.equal(l.steps.length, m === 1 ? 6 : 7);
      for (const s of l.steps) {
        assert.ok(s.text);
        if (s.visual) assert.ok(visualSupported(s.visual));
      }
    }
});
test("unsupported or invalid visual data is refused", () => {
  assert.equal(visualSupported({ kind: "unknown" }), false);
  assert.equal(visualSupported({ kind: "fractionStrips", strips: [{ n: 3, d: 2 }] }), false);
});
