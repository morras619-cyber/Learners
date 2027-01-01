// Verify RG2A audit data against current checkout. Documentation only.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../../../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const hash = (v) => crypto.createHash("sha256").update(JSON.stringify(v), "utf8").digest("hex");
const auditDir = "docs/mobile/reading-genre-audit/rg2";
const subjects = ["afrfal", "engfal", "enghl", "afrhl"];
const frozenRecords = subjects.flatMap((s) => read(auditDir + "/" + s + ".json").records);
// WUI3R: passages added to the authoritative bank after the RG2C freeze. Registered (fingerprints
// checked below) and outside every presentation rollout. R0 (17 December 2026): ChatGPT accepted
// every genre and subtype; they stay off the new layouts until a separate visual review.
const additions = read(auditDir + "/integration-additions.json").records;
for (const r of additions) {
  assert.equal(r.verification, "targeted_genre_reviewed", r.passageId);
  assert.equal(r.review, "genre_reviewed_not_runtime_approved", r.passageId);
  assert.equal(r.independentGenreReview?.decision, "genre_and_subtype_accepted", r.passageId);
  assert.equal(r.runtimeEligible, false, r.passageId);
  assert.equal(r.visualReview, "not_started", r.passageId);
  assert.equal(r.illustration, null, r.passageId);
}
// FD-0127, FD-0129 (1 January 2027): content added later. New passages are sealed the same way and
// stay outside every rollout until an independent genre review accepts them. New questions on
// registered passages have their own seal, so the records above stay exactly as they were.
const later = read(auditDir + "/later-additions.json");
for (const r of later.passages) {
  assert.equal(r.verification, "later_addition_pending_review", r.passageId);
  assert.equal(r.review, "genre_classified_pending_independent_review", r.passageId);
  assert.equal(r.runtimeEligible, false, r.passageId);
  assert.equal(r.visualReview, "not_started", r.passageId);
  assert.equal(r.illustration, null, r.passageId);
}
const laterQuestions = new Map(later.questions.map((r) => [r.passageId, r]));
assert.equal(laterQuestions.size, later.questions.length);
const records = [...frozenRecords, ...additions, ...later.passages];
const sourcePaths = subjects.flatMap((s) =>
  fs
    .readdirSync(path.join(root, "data/questions", s))
    .filter((n) => /^grade[1-7](?:-written)?\.json$/.test(n))
    .map((n) => "data/questions/" + s + "/" + n),
);
assert.equal(sourcePaths.length, 38);
const banks = new Map(sourcePaths.map((p) => [p, read(p)]));
const ids = new Set(),
  identities = new Set(),
  qids = new Set();
const identity = (source, key, language) => JSON.stringify([source, key, language]);
const questionsByTarget = new Map();
for (const [source, bank] of banks) {
  for (const q of bank.questions || []) {
    if (!q.passage) continue;
    const target = bank.passages?.[q.passage] ? source : source.replace("-written", "");
    assert.ok(banks.get(target)?.passages?.[q.passage], "Unresolved question " + q.id);
    const k = JSON.stringify([target, q.passage]);
    if (!questionsByTarget.has(k)) questionsByTarget.set(k, new Map());
    const m = questionsByTarget.get(k);
    const qk = JSON.stringify([source, q.id]);
    assert.ok(!m.has(qk), "Duplicate question " + q.id);
    m.set(qk, { source, question: q });
  }
}
for (const r of records) {
  const i = identity(r.source, r.key, r.language);
  assert.ok(!ids.has(r.passageId) && !identities.has(i), "Duplicate " + r.passageId);
  ids.add(r.passageId);
  identities.add(i);
  const p = banks.get(r.source)?.passages?.[r.key]?.[r.language];
  assert.ok(p && p.title === r.title, r.passageId);
  assert.equal(hash([p.title, p.text]), r.passageSha256, r.passageId);
  const m = questionsByTarget.get(JSON.stringify([r.source, r.key]));
  const extra = laterQuestions.get(r.passageId);
  laterQuestions.delete(r.passageId);
  assert.ok(
    m && m.size === r.questionSources.length + (extra?.questionSources.length ?? 0),
    r.passageId,
  );
  const seen = new Set();
  for (const sealed of extra ? [r, extra] : [r]) {
    const qs = sealed.questionSources.map((q) => {
      const k = JSON.stringify([q.source, q.id]);
      assert.ok(m.has(k) && !seen.has(k), r.passageId + " " + q.id);
      seen.add(k);
      assert.ok(!qids.has(q.id), "Duplicate question ID " + q.id);
      qids.add(q.id);
      return m.get(k);
    });
    assert.equal(hash(qs), sealed.questionSetSha256, r.passageId);
  }
  assert.equal(r.runtimeEligible, false);
}
assert.equal(laterQuestions.size, 0, "Later questions on an unknown passage");
let sourceCount = 0;
for (const [source, bank] of banks)
  for (const [key, langs] of Object.entries(bank.passages || {}))
    for (const [language, p] of Object.entries(langs))
      if (typeof p?.text === "string") {
        sourceCount++;
        assert.ok(identities.has(identity(source, key, language)), source + " " + key);
      }
assert.equal(sourceCount, records.length);
// RG2C froze 847 passages and 3867 question IDs. WUI3R: integration adds 11 passages (27 questions)
// and 25 questions linked to existing passages.
assert.equal(frozenRecords.length, 847);
assert.equal(additions.length, 11);
// 1 January 2027: 21 later passages (56 questions) and 40 later questions on registered passages.
assert.equal(later.passages.length, 21);
assert.equal(qids.size, 3867 + 27 + 25 + 56 + 40);
const art = read("mobile/storyIllustrationRegistry.json");
for (const a of art) {
  const r = records.find(
    (r) => identity(r.source, r.key, r.language) === identity(a.source, a.key, a.language),
  );
  assert.ok(
    r && r.passageSha256 === a.exactContentSha256 && r.illustration === a.filename,
    a.filename,
  );
}
assert.equal(art.length, 31);
console.log("RG2A integrity verified:", {
  passages: records.length,
  genreReviewedNotRuntimeApproved: additions.length,
  laterPassagesPendingGenreReview: later.passages.length,
  questionIds: qids.size,
  artwork: art.length,
});
