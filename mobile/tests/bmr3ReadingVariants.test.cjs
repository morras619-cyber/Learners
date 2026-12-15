const { test } = require("node:test");
const assert = require("node:assert/strict");
const variants = require("../bmr3ReadingVariants.json");
const { storyEntries } = require("../storyPresentation.cjs");
const { dramaEntries } = require("../dramaPresentation.cjs");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");

test("BMR3: reconciled backend variants use existing renderers without altering text or eligibility", () => {
  let count = 0;
  for (const [genre, entries] of Object.entries(variants)) {
    const source = genre === "story" ? storyEntries : dramaEntries;
    const flags = { allowStory: true, allowDrama: true };
    for (const entry of entries) {
      const old = source.find((x) => x.passageId === entry.passageId);
      assert.ok(old);
      for (const q of entry.questions) {
        assert.ok(old.questions.some((x) => x.id === q.id && x.format === q.format));
        assert.ok(!old.held.some((x) => x.id === q.id));
        const input = { type: "tap", prompt: q.prompt, tap: { format: q.format, passage: { title: entry.title, text: entry.text } } };
        const layout = readingLayout(input, flags);
        assert.equal(layout[genre], true, q.id);
        assert.equal(joinPassage(layout), entry.text);
        assert.ok(!readingLayout(input)?.[genre]);
        assert.ok(!readingLayout({ ...input, prompt: q.prompt + "!" }, flags)?.[genre]);
        assert.ok(!readingLayout({ ...input, tap: { ...input.tap, passage: { title: entry.title, text: entry.text + "!" } } }, flags)?.[genre]);
        count++;
      }
    }
  }
  assert.equal(count, 32);
});
