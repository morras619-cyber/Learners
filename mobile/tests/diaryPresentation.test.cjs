const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const reviewed = require("../diaryReview.json");
const registry = require("../storyIllustrationRegistry.json");
const { readingLayout, joinPassage, chrome } = require("../readingPassage.cjs");
const {
  diaryForQuestion,
  diaryBlocks,
  joinDiaryBlocks,
  diaryGeometry,
  diaryOpeningCount,
  diaryRuleOffsets,
} = require("../diaryPresentation.cjs");
const { answerFor } = require("../livePractice.cjs");

const root = path.join(__dirname, "..", "..");
const input = (e, q) => ({
  type: "tap",
  prompt: q.prompt,
  tap: { format: q.format, passage: { title: e.title, text: e.text } },
});

test("all eight reviewed passages and every linked tap question match the source exactly", () => {
  assert.equal(reviewed.length, 8);
  assert.equal(reviewed.filter((e) => e.kind === "personal").length, 7);
  assert.equal(reviewed.filter((e) => e.kind === "observation-log").length, 1);
  const ids = new Set();
  for (const e of reviewed) {
    const b = JSON.parse(fs.readFileSync(path.join(root, e.source), "utf8"));
    const p = b.passages[e.key][e.language];
    assert.equal(e.title, p.title);
    assert.equal(e.text, p.text);
    assert.deepEqual(
      e.questions,
      b.questions
        .filter((q) => q.passage === e.key)
        .map((q) => ({
          id: q.id,
          format: q.format,
          prompt: q[e.language].prompt,
        })),
    );
    for (const q of e.questions) {
      ids.add(q.id);
      const question = input(e, q);
      const layout = readingLayout(question, { allowDiary: true, allowStory: true });
      assert.equal(layout.diary, e.kind, q.id);
      assert.ok(!layout.story && !layout.drama);
      assert.equal(layout.title, p.title);
      assert.equal(joinPassage(layout), p.text);
      assert.equal(joinDiaryBlocks(diaryBlocks(layout.paragraphs, layout.diary)), p.text);
      assert.equal(readingLayout(question).diary, undefined);
      assert.equal(readingLayout(question, { allowDiary: false }).diary, undefined);
    }
  }
  assert.equal(ids.size, 31);
});

test("day headings, repeated greetings, absent greetings, signatures and observations", () => {
  const lines = (key, source) => {
    const e = reviewed.find((x) => x.key === key && (!source || x.source.includes(source)));
    const layout = readingLayout(input(e, e.questions[0]), { allowDiary: true });
    return diaryBlocks(layout.paragraphs, layout.diary).flat();
  };
  const hannah = lines("g3t4-dagboek");
  assert.equal(hannah.filter((l) => l.role === "date").length, 2);
  assert.equal(hannah.filter((l) => l.role === "greeting").length, 0);
  const jabu = lines("t1-dagboek", "afrfal");
  assert.equal(jabu.filter((l) => l.role === "date").length, 2);
  assert.equal(jabu.filter((l) => l.role === "greeting").length, 2);
  assert.equal(lines("t1-dagboek", "afrhl").at(-1).role, "signature");
  assert.equal(lines("t4-diary").at(-1).role, "signature");
  assert.equal(lines("t4-diary-spelling").at(-1).role, "signature");
  assert.ok(lines("diary").every((l) => l.role === "body"));
});

test("unknown, changed, ambiguous-title and non-tap inputs cannot select diary presentation", () => {
  for (const e of reviewed) {
    const q = e.questions[0];
    for (const changed of [
      input({ ...e, title: e.title + "!" }, q),
      input({ ...e, text: e.text + "!" }, q),
      input(e, { ...q, prompt: "Unreviewed prompt" }),
      input(e, { ...q, format: "spell" }),
    ]) {
      assert.equal(diaryForQuestion(changed, true), null);
      assert.ok(!readingLayout(changed, { allowDiary: true })?.diary);
    }
  }
  assert.equal(
    diaryForQuestion(
      input({ title: "Letter", text: "Dear Diary\n\nHello" }, reviewed[0].questions[0]),
      true,
    ),
    null,
  );
  const nomsa = reviewed.find((e) => e.key === "t4-diary");
  const written = nomsa.writtenQuestions[0];
  const wb = JSON.parse(fs.readFileSync(path.join(root, written.source), "utf8"));
  const source = wb.questions.find((q) => q.id === written.id);
  assert.equal(source.passage, nomsa.key);
  assert.equal(source.en.prompt, written.prompt);
  assert.equal(source.format, "written");
  assert.equal(
    readingLayout({ type: "written", prompt: written.prompt }, { allowDiary: true }),
    null,
  );
});

test("a registered illustration coexists with diary layout and never overrides its genre", () => {
  const e = reviewed.find((entry) => entry.key === "t1-diary" && entry.source.includes("enghl"));
  const existing = registry.find((entry) => entry.source === e.source && entry.key === e.key);
  const mock = { ...e, filename: "test-diary.webp" };
  if (!existing) registry.push(mock);
  try {
    const question = input(e, e.questions[0]);
    const layout = readingLayout(question, {
      allowDiary: true,
      allowStory: true,
      allowIllustration: true,
    });
    assert.equal(layout.diary, "personal");
    assert.equal(layout.illustration, (existing || mock).filename);
    assert.ok(!layout.story);
    assert.equal(readingLayout(question, { allowDiary: true }).illustration, undefined);
  } finally {
    if (!existing) registry.pop();
  }
});

test("bilingual label, narrow and large-text layouts, existing answer contract", () => {
  assert.equal(chrome(0).diaryBoard, "Diary");
  assert.equal(chrome(1).diaryBoard, "Dagboek");
  for (const [width, gutter] of [
    [320, 12],
    [390, 16],
    [430, 16],
    [720, 16],
  ]) {
    const available = width - 2 * gutter - 80;
    for (const scale of [1, 1.2, 1.5, 2]) {
      const result = diaryGeometry(width, gutter, scale, true);
      assert.equal(result.imageSize.height, Math.round(result.imageSize.width * 1.25));
      assert.ok(result.imageSize.width + 12 <= available);
      if (width === 320 || scale > 1.2) assert.equal(result.split, false);
      if (result.split) assert.ok(available - result.imageSize.width - 22 >= 150);
    }
  }
  assert.equal(diaryGeometry(720, 16, 1, true).split, true);
  assert.equal(diaryGeometry(390, 16, 1, true).split, true);
  assert.equal(diaryGeometry(720, 16, 1, false).imageSize.width, 0);
  const e = reviewed[0];
  const q = { ...input(e, e.questions[0]) };
  q.tap.options = [{ key: "a" }, { key: "b" }];
  assert.equal(answerFor(q, { keys: ["b"] }), "b");
});

test("live native reader uses the reviewed diary component without changing submit or image mapping", () => {
  const read = (name) => fs.readFileSync(path.join(root, "mobile", name), "utf8");
  const frame = read("ReadingComprehension.js");
  const diary = read("DiaryReading.js");
  assert.ok(frame.includes("<DiaryHeader"));
  assert.ok(frame.includes("<DiaryPassage"));
  assert.ok(diary.includes("line.raw"));
  assert.ok(diary.includes("NunitoSans_400Regular"));
  assert.ok(diary.includes("<StoryBanner"));
  assert.ok(read("LivePractice.js").includes("allowDiary: view.noHints === false"));
});

test("portrait photograph opening preserves every original paragraph in order", () => {
  for (const e of reviewed) {
    const layout = readingLayout(input(e, e.questions[0]), { allowDiary: true });
    const blocks = diaryBlocks(layout.paragraphs, layout.diary);
    const opening = diaryOpeningCount(blocks);
    assert.ok(opening > 0 && opening <= blocks.length);
    assert.equal(joinDiaryBlocks([...blocks.slice(0, opening), ...blocks.slice(opening)]), e.text);
  }
});

test("diary rules use actual line boxes, including irregular spacing and large text", () => {
  assert.deepEqual(
    diaryRuleOffsets([{ y: 2, height: 26 }, { y: 28, height: 31 }, { y: 65, height: 40 }]),
    [28, 59, 105],
  );
  assert.deepEqual(diaryRuleOffsets([{ y: 0, height: 52 }, { y: 52, height: 52 }]), [52, 104]);
  assert.deepEqual(diaryRuleOffsets([{ y: 4, height: 26 }]), [30]);
});

test("diary rules omit unsafe or unavailable line metrics", () => {
  assert.deepEqual(diaryRuleOffsets([{ y: 0, height: 30 }, { y: 25, height: 26 }]), [51]);
  assert.deepEqual(diaryRuleOffsets([{ y: 0, height: NaN }]), []);
  assert.deepEqual(diaryRuleOffsets([{ y: -1, height: 26 }]), []);
  assert.deepEqual(diaryRuleOffsets([{ y: 0, height: 0 }]), []);
  assert.deepEqual(diaryRuleOffsets(undefined), []);
  assert.deepEqual(diaryRuleOffsets([{ y: 0, height: 100 }, { y: 25, height: 26 }]), []);
  assert.deepEqual(diaryRuleOffsets([{ y: 50, height: 20 }, { y: 0, height: 20 }]), []);
});

test("live diary uses per-paragraph native measurements instead of fixed page rules", () => {
  const source = fs.readFileSync(path.join(root, "mobile/DiaryReading.js"), "utf8");
  assert.ok(source.includes("onTextLayout"));
  assert.ok(source.includes("diaryRuleOffsets(event.nativeEvent.lines)"));
  assert.ok(source.includes("<RuledParagraph"));
  assert.ok(!source.includes("RULES.filter"));
});
