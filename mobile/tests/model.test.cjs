const test = require("node:test");
const assert = require("node:assert/strict");
// The sample questions load only with preview tools on, as in the preview app (A-SAF-2).
process.env.EXPO_PUBLIC_PREVIEW_TOOLS = "1";
const { centres, questions } = require("../model.cjs");
test("unique centres and bilingual labels", () => {
  assert.equal(new Set(centres.map((c) => c[0])).size, 6);
  for (const c of centres) assert.ok(c[2] && c[3] && c[4] && c[5]);
});
test("sample fraction answer keys", () => {
  assert.deepEqual(
    questions.map((q) => q.choices[q.correct]),
    ["2/4", "3/4", "1/2"],
  );
  for (const q of questions) assert.equal(q.explain.length, 2);
});
