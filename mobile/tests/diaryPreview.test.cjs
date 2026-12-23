const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const fixtures = require("../diaryPreviewFixtures.json");
const entries = require("../diaryReview.json");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");

test("eight local diary samples match reviewed content and contain no answer keys", () => {
  assert.equal(fixtures.length, entries.length);
  for (const f of fixtures) {
    const e = entries.find((entry) => entry.source === f.source && entry.key === f.key);
    const bank = JSON.parse(fs.readFileSync(path.join(__dirname, "../..", f.source), "utf8"));
    const q = bank.questions.find((item) => item.id === f.id);
    assert.equal(q.format, "choose_one");
    assert.equal(q[f.language].prompt, f.prompt);
    assert.deepEqual(f.options, Object.entries(q[f.language].options).map(([key, text]) => ({ key, text })));
    assert.equal(f.hint, q[f.language].hint);
    assert.ok(!("answer" in f));
    const layout = readingLayout({ type: "tap", prompt: f.prompt, tap: { format: q.format, passage: { title: e.title, text: e.text }, options: f.options } }, { allowDiary: true });
    assert.equal(layout.diary, e.kind);
    assert.equal(joinPassage(layout), e.text);
  }
});
test("local diary launcher stays behind the development flag", () => {
  const app = fs.readFileSync(path.join(__dirname, "../App.js"), "utf8");
  assert.ok(app.includes('process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1"'));
  assert.ok(app.includes('? require("./DiaryPreviewLauncher").default'));
  assert.ok(app.includes(": MobileAccess;"));
});
