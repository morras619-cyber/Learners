const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const variants = require("../bmr3ReadingVariants.json");
const { storyEntries, storyEntryForQuestion } = require("../storyPresentation.cjs");
const { dramaEntries, dramaForQuestion } = require("../dramaPresentation.cjs");

// BMR3 kept second snapshots of integration's reading text while mobile and integration had
// separate question banks. WUI3R (17 December 2026) unified the banks and moved that text into
// the main snapshots, so the variants are retired: a second snapshot of the same passage would
// make the exact matcher find two entries and fall back to the plain renderer.
test("BMR3: variants are retired once the main snapshots hold integration's text", () => {
  assert.deepEqual(variants, { story: [], drama: [] });
});

test("BMR3: every main story and drama snapshot matches the authoritative bank exactly once", () => {
  const root = path.join(__dirname, "../..");
  const banks = new Map();
  const bank = (p) => banks.get(p) ?? banks.set(p, JSON.parse(fs.readFileSync(path.join(root, p), "utf8"))).get(p);
  let count = 0;
  for (const [entries, match, flag] of [
    [storyEntries, (q) => storyEntryForQuestion(q, true)?.passageId, "story"],
    [dramaEntries, (q) => (dramaForQuestion(q, true) ? "drama" : null), "drama"],
  ]) {
    for (const e of entries) {
      const p = bank(e.source).passages[e.key][e.language];
      assert.deepEqual({ title: e.title, text: e.text }, { title: p.title, text: p.text }, e.passageId);
      for (const q of e.questions) {
        const input = { type: "tap", prompt: q.prompt, tap: { format: q.format, passage: { title: e.title, text: e.text } } };
        assert.equal(match(input), flag === "story" ? e.passageId : "drama", q.id);
        count++;
      }
    }
  }
  assert.equal(count, 1458 + 91);
});
