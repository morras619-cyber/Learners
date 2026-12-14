const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const reviewed = require("../dramaReview.json");
const { dramaRows, dramaSegments } = require("../dramaPresentation.cjs");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");

const root = path.join(__dirname, "..", "..");
const asQuestion = (entry, prompt, format) => ({
  type: "tap",
  prompt,
  tap: { format, passage: { title: entry.title, text: entry.text } },
});

test("reviewed drama snapshots match source passages and allowed questions exactly", () => {
  assert.equal(reviewed.length, 14);
  let total = 0;
  for (const entry of reviewed) {
    const bank = JSON.parse(fs.readFileSync(path.join(root, entry.source), "utf8"));
    const passage = bank.passages[entry.key][entry.language];
    assert.equal(entry.title, passage.title);
    assert.equal(entry.text, passage.text);
    assert.ok(entry.questions.length);
    for (const question of entry.questions) {
      const original = bank.questions.find((q) => q.id === question.id);
      assert.equal(original.passage, entry.key);
      assert.equal(original[entry.language].prompt, question.prompt);
      assert.equal(original.format, question.format);
      const q = asQuestion(entry, question.prompt, question.format);
      const layout = readingLayout(q, { allowDrama: true });
      assert.equal(layout.drama, true, question.id);
      assert.equal(joinPassage(layout), entry.text);
      assert.equal(readingLayout(q).drama, undefined);
      assert.equal(readingLayout(q, { allowDrama: false }).drama, undefined);
      const changed = asQuestion(
        { ...entry, text: entry.text + "!" },
        question.prompt,
        question.format,
      );
      assert.equal(readingLayout(changed, { allowDrama: true }).drama, undefined);
      total++;
    }
    for (const q of bank.questions.filter((q) => q.passage === entry.key)) {
      if (entry.questions.some((approved) => approved.id === q.id)) continue;
      const layout = readingLayout(asQuestion(entry, q[entry.language].prompt, q.format), {
        allowDrama: true,
      });
      assert.ok(!layout?.drama, q.id);
    }
  }
  assert.equal(total, 43);
});

test("all dialogue pieces preserve the source exactly, including punctuation and line breaks", () => {
  for (const entry of reviewed) {
    const rows = dramaRows(entry.text);
    assert.equal(rows.map((r) => r.speaker + r.rest).join("\n"), entry.text);
    assert.ok(rows.some((r) => r.kind === "cast"));
    assert.ok(rows.some((r) => r.kind === "speech"));
    for (const row of rows) {
      assert.equal(
        dramaSegments(row.rest)
          .map((p) => p.text)
          .join(""),
        row.rest,
      );
    }
  }
});

test("unreviewed titles, prompts and other reading formats retain the existing layout", () => {
  const entry = reviewed[0];
  const q = asQuestion(entry, "Unknown question", "choose_one");
  assert.equal(readingLayout(q, { allowDrama: true }).drama, undefined);
  assert.equal(readingLayout(asQuestion(entry, "Unknown", "spell"), { allowDrama: true }), null);
  const other = asQuestion(
    { title: "A poem", text: "One line.\nAnother line." },
    "Read",
    "choose_one",
  );
  assert.equal(readingLayout(other, { allowDrama: true }).drama, undefined);
});

test("all nine drama assets match approved SHA-256 and exact byte counts", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, "design/reading-drama/manifest.json"), "utf8"),
  );
  const dir = path.join(root, manifest.runtimeDirectory);
  assert.deepEqual(fs.readdirSync(dir).sort(), manifest.assets.map((a) => a.file).sort());
  for (const item of manifest.assets) {
    const data = fs.readFileSync(path.join(dir, item.file));
    assert.equal(data.length, item.bytes, item.file);
    assert.equal(crypto.createHash("sha256").update(data).digest("hex"), item.sha256, item.file);
  }
});
