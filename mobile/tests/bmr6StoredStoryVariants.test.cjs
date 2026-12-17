const { test } = require("node:test");
const assert = require("node:assert/strict");
const variants = require("../bmr6StoredStoryVariants.json");
const { storyEntries } = require("../storyPresentation.cjs");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");

test("BMR6: only explicitly approved backend-trimmed story snapshots match", () => {
  assert.equal(variants.length, 3);
  let count = 0;
  for (const e of variants) {
    const original = storyEntries.find((x) => x.passageId === e.passageId);
    assert.ok(original);
    assert.equal(original.text, e.text + " ");
    assert.deepEqual({ ...original, text: e.text }, e);
    for (const q of e.questions) {
      const input = {
        type: "tap",
        prompt: q.prompt,
        tap: { format: q.format, passage: { title: e.title, text: e.text } },
      };
      const layout = readingLayout(input, { allowStory: true });
      assert.equal(layout.story, true, q.id);
      assert.equal(joinPassage(layout), e.text);
      assert.equal(readingLayout(input)?.story, undefined);
      for (const text of [e.text + "  ", e.text + "!", " " + e.text]) {
        assert.equal(readingLayout({ ...input, tap: { ...input.tap, passage: { title: e.title, text } } }, { allowStory: true })?.story, undefined);
      }
      assert.equal(readingLayout({ ...input, prompt: q.prompt + "!" }, { allowStory: true })?.story, undefined);
      count++;
    }
  }
  assert.equal(count, 22);
});
