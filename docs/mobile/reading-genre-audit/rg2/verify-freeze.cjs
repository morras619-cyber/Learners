// RG2C classification freeze guard. No dependencies or runtime side effects.
"use strict";
require("./verify.cjs");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const read = (p) => JSON.parse(fs.readFileSync(path.join(__dirname, p), "utf8"));
const root = path.resolve(__dirname, "../../../..");
const hash = (v) => crypto.createHash("sha256").update(JSON.stringify(v), "utf8").digest("hex");
const freeze = read("RG2C-freeze.json");
const summary = read("summary.json");
assert.equal(freeze.version, "RG2C-v1");
const all = [];
for (const [subject, expected] of Object.entries(freeze.subjects)) {
  const records = read(subject + ".json").records;
  assert.equal(records.length, expected.passages, subject);
  assert.equal(
    records.reduce((n, r) => n + r.questionSources.length, 0),
    expected.questions,
    subject,
  );
  assert.equal(
    hash(records.map((r) => [r.passageId, r.genre, r.subtype, r.components ?? null])),
    expected.classificationSha256,
    "Classification drift: " + subject,
  );
  for (const r of records) {
    assert.equal(r.verification, "targeted_genre_reviewed", r.passageId);
    assert.equal(r.runtimeEligible, false, r.passageId);
    assert.ok(r.semanticDecision, r.passageId);
    if (r.genre === "mixed") {
      const p = JSON.parse(fs.readFileSync(path.join(root, r.source), "utf8")).passages[r.key][
        r.language
      ];
      const cs = r.components;
      assert.ok(Array.isArray(cs) && cs.length >= 2, r.passageId);
      if (cs.every((c) => Number.isInteger(c.startParagraph) && Number.isInteger(c.endParagraph))) {
        let next = 0;
        const paragraphs = p.text.split("\n\n");
        for (const c of cs) {
          assert.equal(c.startParagraph, next, r.passageId);
          assert.ok(c.endParagraph >= next && c.endParagraph < paragraphs.length, r.passageId);
          next = c.endParagraph + 1;
        }
        assert.equal(next, paragraphs.length, r.passageId);
      } else {
        let previous = -1;
        for (const c of cs) {
          assert.equal(typeof c.label, "string", r.passageId);
          const pos = p.text.indexOf(c.label);
          assert.ok(pos > previous, r.passageId);
          previous = pos;
        }
      }
    }
  }
  all.push(...records);
}
const genres = {};
for (const r of all) genres[r.genre] = (genres[r.genre] ?? 0) + 1;
assert.equal(all.length, freeze.totals.passages);
assert.equal(new Set(all.map((r) => r.passageId)).size, freeze.totals.passages);
assert.equal(
  new Set(all.flatMap((r) => r.questionSources.map((q) => q.id))).size,
  freeze.totals.questions,
);
assert.equal(Object.keys(genres).length, freeze.totals.primaryGenres);
assert.equal(all.filter((r) => r.genre === "mixed").length, freeze.totals.mixedRecords);
assert.deepEqual(genres, summary.genreCounts);
assert.equal(summary.remainingSemanticPassages, 0);
assert.equal(summary.remainingSemanticQuestions, 0);
assert.equal(summary.rg2b.primaryGenreChanges.length, freeze.totals.primaryCorrections);
assert.equal(summary.rg2b.subtypeChanges.length, freeze.totals.subtypeRefinements);
assert.equal(Object.keys(summary.rg2b.questionContentFlags).length, freeze.totals.contentFlags);
console.log("RG2C classification freeze verified:", freeze.version, freeze.totals);
