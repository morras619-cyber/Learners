const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { getLesson, methods, visualSupported } = require("../lessonPreview.cjs");
const fixture = require("../lessonFixture.json");

test("the shipped explanation exists in both languages", () => {
  for (const lang of [0, 1]) {
    assert.deepEqual(methods(lang), [1]);
    assert.ok(methods(lang).length >= 1, "every language keeps an explanation");
    const l = getLesson(lang, 1);
    assert.equal(l.skill, "FR6-EQUIV");
    assert.equal(l.steps.length, 6);
    for (const s of l.steps) {
      assert.ok(s.text);
      if (s.visual) assert.ok(visualSupported(s.visual));
    }
  }
});

// A-SAF-1 (CAR1 CUR-11): a lesson held in the founder's hold list never ships in the phone app,
// in either language. The hold list is read here, so a new lesson hold fails this test until the
// lesson leaves lessonFixture.json.
test("no held lesson is in the phone lesson file", () => {
  const holds = JSON.parse(
    fs.readFileSync(path.join(__dirname, "../../data/approval/hold-list.json"), "utf8"),
  ).holds.filter((h) => h.kind === "skill_lesson");
  assert.ok(holds.some((h) => h.key === "FR6-EQUIV/2"));
  for (const l of fixture.lessons)
    assert.ok(
      !holds.some((h) => h.key === `${l.skill}/${l.explanation}`),
      `${l.skill}/${l.explanation} ${l.language} is held`,
    );
  assert.equal(getLesson(0, 2), undefined);
  assert.equal(getLesson(1, 2), undefined);
});

test("the lesson screen offers only the explanations the build carries", () => {
  const screen = fs.readFileSync(path.join(__dirname, "../LessonScreen.js"), "utf8");
  assert.match(screen, /offered\.map\(/);
  assert.doesNotMatch(screen, /\[1, 2\]\.map/);
  assert.doesNotMatch(screen, /method === 1 \? 2 : 1/);
  assert.match(screen, /other !== undefined &&/);
  // Brittle by design (review finding 5): these source checks stand in for a render test the
  // native app has no harness for; behaviour is covered by methods() and getLesson() above.
});

test("unsupported or invalid visual data is refused", () => {
  assert.equal(visualSupported({ kind: "unknown" }), false);
  assert.equal(visualSupported({ kind: "fractionStrips", strips: [{ n: 3, d: 2 }] }), false);
});
