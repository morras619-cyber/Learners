const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const entries = require("../poetryReview.json");
const fixtures = require("../poetryPreviewFixtures.json");
const { readingLayout, joinPassage, chrome } = require("../readingPassage.cjs");
const { poetryStanzas } = require("../poetryPresentation.cjs");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const input = (e, q) => ({
  type: "tap",
  prompt: q.prompt,
  tap: { format: q.format, passage: { title: e.title, text: e.text } },
});
test("seven pilot poems and 23 linked questions exactly match the frozen registry and source", () => {
  assert.equal(entries.length, 7);
  const ids = new Set();
  for (const e of entries) {
    const subject = e.source.split("/")[2];
    const registry = JSON.parse(read("docs/mobile/reading-genre-audit/rg2/" + subject + ".json"));
    const r = registry.records.find((r) => r.passageId === e.passageId);
    assert.equal(r.genre, "poetry");
    assert.equal(r.runtimeEligible, false);
    const bank = JSON.parse(read(e.source));
    assert.deepEqual({ title: e.title, text: e.text }, bank.passages[e.key][e.language]);
    assert.deepEqual(e.questions.map((q) => q.id).sort(), [...r.questionIds].sort());
    for (const q of e.questions) {
      const original = bank.questions.find((x) => x.id === q.id);
      assert.equal(q.prompt, original[e.language].prompt);
      assert.equal(q.format, original.format);
      ids.add(q.id);
      const question = input(e, q);
      const layout = readingLayout(question, { allowPoetry: true, allowDiary: true, allowStory: true, allowIllustration: true });
      assert.equal(layout.poetry.neutralHeader, e.neutralHeader);
      assert.ok(!layout.story && !layout.diary && !layout.drama && !layout.illustration);
      assert.equal(joinPassage(layout), e.text);
      assert.equal(poetryStanzas(layout.paragraphs).join("\n\n"), e.text);
      assert.equal(readingLayout(question).poetry, undefined);
      assert.equal(readingLayout(input({ ...e, text: e.text + "!" }, q), { allowPoetry: true }).poetry, undefined);
      assert.equal(readingLayout(input(e, { ...q, prompt: q.prompt + "!" }), { allowPoetry: true }).poetry, undefined);
    }
  }
  assert.equal(ids.size, 23);
});
test("meaningful typography, incomplete poem and neutral riddle header remain intact", () => {
  const layout = (subtype) => {
    const e = entries.find((e) => e.subtype === subtype);
    return readingLayout(input(e, e.questions[0]), { allowPoetry: true });
  };
  assert.ok(joinPassage(layout("typographic_poem")).includes("s l o w l y"));
  assert.ok(joinPassage(layout("incomplete_poem")).endsWith("\n..."));
  assert.equal(layout("verse_riddle").poetry.neutralHeader, true);
  assert.equal(chrome(0).poetryBoard, "Poetry");
  assert.equal(chrome(1).poetryBoard, "Poësie");
});
test("preview data contains no marking keys and uses exact source prompts/options", () => {
  assert.equal(fixtures.length, 7);
  for (const f of fixtures) {
    const bank = JSON.parse(read(f.source));
    const q = bank.questions.find((q) => q.id === f.id);
    assert.equal(f.prompt, q[f.language].prompt);
    assert.equal(f.format, q.format);
    assert.deepEqual(f.options, Object.entries(q[f.language].options).map(([key, text]) => ({ key, text })));
    assert.ok(!("answer" in f));
  }
});
test("native and live reader reuse diary chrome and existing submit; preview remains gated", () => {
  const reader = read("mobile/ReadingComprehension.js");
  assert.ok(reader.includes("const diaryChrome = illustrated || diary || poetry"));
  assert.ok(reader.includes("<PoetryHeader"));
  assert.ok(reader.includes("<PoetryPassage"));
  assert.ok(reader.includes("onPress={onConfirm}"));
  assert.ok(read("mobile/LivePractice.js").includes("allowPoetry: view.noHints === false && !view.help"));
  assert.ok(read("mobile/App.js").includes('process.env.EXPO_PUBLIC_PREVIEW_TOOLS === "1"'));
  assert.ok(read("mobile/PoetryReading.js").includes("NunitoSans_400Regular"));
});
