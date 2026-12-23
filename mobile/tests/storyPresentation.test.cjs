const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const reviewed = require("../storyReview.json");
const { readingLayout, joinPassage, chrome } = require("../readingPassage.cjs");

const root = path.join(__dirname, "..", "..");
const question = (entry, prompt, format) => ({
  type: "tap",
  prompt,
  tap: { format, passage: { title: entry.title, text: entry.text } },
});

test("reviewed stories and questions match source; all content round-trips exactly", () => {
  assert.ok(reviewed.length >= 10);
  assert.equal(
    new Set(reviewed.map((e) => JSON.stringify([e.source, e.key, e.language]))).size,
    reviewed.length,
  );
  let count = 0;
  for (const entry of reviewed) {
    const bank = JSON.parse(fs.readFileSync(path.join(root, entry.source), "utf8"));
    const passage = bank.passages[entry.key][entry.language];
    assert.equal(entry.title, passage.title);
    assert.equal(entry.text, passage.text);
    for (const q of entry.questions) {
      const source = bank.questions.find((item) => item.id === q.id);
      assert.equal(source.passage, entry.key);
      assert.equal(source[entry.language].prompt, q.prompt);
      assert.equal(source.format, q.format);
      const input = question(entry, q.prompt, q.format);
      const layout = readingLayout(input, { allowStory: true, allowDrama: true });
      assert.equal(layout.story, true, q.id);
      assert.ok(!layout.drama);
      assert.equal(layout.title, passage.title);
      assert.equal(joinPassage(layout), passage.text);
      assert.equal(layout.paragraphs.map((p) => p.raw).join("\n\n"), passage.text);
      assert.ok(!readingLayout(input).story);
      assert.ok(!readingLayout(input, { allowStory: false }).story);
      const changed = question({ ...entry, text: entry.text + "!" }, q.prompt, q.format);
      assert.ok(!readingLayout(changed, { allowStory: true }).story);
      count++;
    }
    for (const q of bank.questions.filter((item) => item.passage === entry.key)) {
      if (entry.questions.some((item) => item.id === q.id)) continue;
      const input = question(entry, q[entry.language].prompt, q.format);
      assert.ok(!readingLayout(input, { allowStory: true })?.story, q.id);
    }
  }
  assert.equal(
    count,
    reviewed.reduce((n, e) => n + e.questions.length, 0),
  );
  assert.ok(count >= 52);
});

test("unknown questions, genres and modified titles keep the neutral layout", () => {
  const entry = reviewed[0];
  const q = entry.questions[0];
  assert.ok(
    !readingLayout(question(entry, "Unknown prompt", q.format), { allowStory: true }).story,
  );
  const changed = question({ ...entry, title: entry.title + "!" }, q.prompt, q.format);
  assert.ok(!readingLayout(changed, { allowStory: true }).story);
  const poem = question({ title: "Poem", text: "One line.\nAnother line." }, q.prompt, q.format);
  assert.ok(!readingLayout(poem, { allowStory: true }).story);
  assert.equal(readingLayout(question(entry, q.prompt, "spell"), { allowStory: true }), null);
});

test("storybook interface heading is bilingual", () => {
  assert.equal(chrome(0).storyBoard, "Short story");
  assert.equal(chrome(1).storyBoard, "Kortverhaal");
});
