const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const entries = require("../poetryReview.json");
const fixtures = require("../poetryPreviewFixtures.json");
const audit = require("../../docs/mobile/reading-genre-audit/rg3/poetry-question-visual-audit.json");
const { readingLayout, joinPassage, chrome } = require("../readingPassage.cjs");
const { poetryStanzas } = require("../poetryPresentation.cjs");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const bankCache = new Map();
const json = (p) => {
  if (!bankCache.has(p)) bankCache.set(p, JSON.parse(read(p)));
  return bankCache.get(p);
};
const frozen = ["enghl", "engfal", "afrhl", "afrfal"].flatMap((subject) =>
  json("docs/mobile/reading-genre-audit/rg2/" + subject + ".json").records.filter((r) => r.genre === "poetry"),
);
const input = (e, q) => ({
  type: "tap",
  prompt: q.prompt,
  tap: { format: q.format, passage: { title: e.title, text: e.text } },
});
const flags = { allowPoetry: true, allowDiary: true, allowStory: true, allowIllustration: true };

test("all 82 poems and all 373 linked question IDs reconcile with the frozen registry", () => {
  assert.equal(entries.length, 82);
  assert.equal(frozen.length, 82);
  assert.deepEqual(entries.map((e) => e.passageId).sort(), frozen.map((r) => r.passageId).sort());
  assert.deepEqual(audit.decisions.map((d) => d.questionId).sort(), frozen.flatMap((r) => r.questionSources.map((q) => q.id)).sort());
  // WUI3R (17 Dec 2026): questions integration added later are held until they get a visual review.
  assert.equal(new Set(audit.decisions.map((d) => d.questionId)).size, 368 + 5);
  assert.equal(audit.decisions.filter((d) => d.status === "hold-existing").length, 5 + 5);
  assert.equal(audit.decisions.filter((d) => d.status === "written-path-unchanged").length, 25);
  assert.equal(audit.decisions.filter((d) => d.status.startsWith("eligible-")).length, 338);
  for (const e of entries) {
    const r = frozen.find((r) => r.passageId === e.passageId);
    assert.equal(r.runtimeEligible, false);
    assert.equal(e.source, r.source);
    assert.equal(e.key, r.key);
    assert.equal(e.language, r.language);
    assert.equal(e.subtype, r.subtype);
    const p = json(e.source).passages[e.key][e.language];
    assert.equal(e.title, p.title);
    assert.equal(e.text, p.text);
    const decisions = audit.decisions.filter((d) => d.passageId === e.passageId);
    const eligible = decisions.filter((d) => d.status.startsWith("eligible-"));
    assert.ok(eligible.length > 0);
    assert.deepEqual(e.questions.map((q) => q.id).sort(), eligible.map((d) => d.questionId).sort());
    assert.deepEqual(decisions.map((d) => d.questionId).sort(), r.questionSources.map((q) => q.id).sort());
    for (const d of decisions) {
      const source = json(d.source).questions.find((q) => q.id === d.questionId);
      assert.equal(source.passage, e.key);
      assert.equal(source.format, d.format);
      const q = { id: source.id, format: source.format, prompt: source[e.language].prompt };
      if (d.status === "written-path-unchanged") {
        assert.ok(r.writtenQuestionIds.includes(q.id));
        assert.equal(readingLayout({ type: "written", prompt: q.prompt }, flags), null);
        continue;
      }
      assert.ok(r.questionIds.includes(q.id));
      const question = input(e, q);
      const layout = readingLayout(question, flags);
      if (d.status === "hold-existing") {
        assert.ok(d.reason);
        assert.equal(layout?.poetry, undefined, q.id);
        continue;
      }
      assert.deepEqual(e.questions.find((x) => x.id === q.id), q);
      assert.equal(layout.poetry.neutralHeader, e.neutralHeader, q.id);
      assert.equal(d.status, e.neutralHeader ? "eligible-neutral-header" : "eligible-poetry-header");
      assert.ok(!layout.story && !layout.diary && !layout.drama && !layout.illustration);
      assert.equal(joinPassage(layout), e.text);
      assert.equal(poetryStanzas(layout.paragraphs).join("\n\n"), e.text);
      assert.equal(readingLayout(question).poetry, undefined);
      assert.equal(readingLayout(input({ ...e, text: e.text + "!" }, q), flags).poetry, undefined);
      assert.equal(readingLayout(input(e, { ...q, prompt: q.prompt + "!" }), flags).poetry, undefined);
    }
  }
});
test("meaningful typography, incomplete poem and neutral genre-sensitive headers remain intact", () => {
  const layout = (e) => readingLayout(input(e, e.questions[0]), flags);
  const spaced = entries.filter((e) => e.subtype === "typographic_poem");
  assert.equal(spaced.length, 2);
  assert.ok(spaced.some((e) => joinPassage(layout(e)).includes("s l o w l y")));
  assert.ok(spaced.some((e) => joinPassage(layout(e)).includes("s a g")));
  assert.ok(joinPassage(layout(entries.find((e) => e.subtype === "incomplete_poem"))).endsWith("\n..."));
  for (const id of ["ENGHL-G2-CORE-RAIN-POEM-EN", "ENGHL-G2-CORE-MY-CAT-EN", "ENGHL-G3-CORE-WIND-EN", "ENGHL-G3-CORE-RIDDLE-EN"]) {
    assert.equal(layout(entries.find((e) => e.passageId === id)).poetry.neutralHeader, true);
  }
  assert.equal(chrome(0).poetryBoard, "Poetry");
  assert.equal(chrome(1).poetryBoard, "Poësie");
});
test("all 82 preview fixtures use exact source prompts/options and no marking keys", () => {
  assert.equal(fixtures.length, 82);
  assert.equal(new Set(fixtures.map((f) => f.source + "|" + f.key)).size, 82);
  for (const f of fixtures) {
    const q = json(f.source).questions.find((q) => q.id === f.id);
    const e = entries.find((e) => e.source === f.source && e.key === f.key && e.language === f.language);
    assert.ok(e.questions.some((x) => x.id === f.id));
    assert.equal(f.prompt, q[f.language].prompt);
    assert.equal(f.format, q.format);
    assert.deepEqual(f.options, Object.entries(q[f.language].options).map(([key, text]) => ({ key, text })));
    assert.ok(!("answer" in f));
    assert.ok(readingLayout(input(e, f), flags).poetry);
  }
  const counts = fixtures.reduce((acc, f) => {
    const subject = f.source.split("/")[2];
    acc[subject] = (acc[subject] || 0) + 1;
    return acc;
  }, {});
  assert.deepEqual(counts, { enghl: 26, engfal: 17, afrhl: 24, afrfal: 15 });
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
  assert.ok(read("mobile/DiaryPreviewLauncher.js").includes("Poetry · 82 passages"));
});
