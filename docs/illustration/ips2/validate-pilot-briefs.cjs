// IPS2.3: verify proposed briefs against the generated, read-only IPS1 catalogue.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const dir = process.argv[2];
if (!dir) throw Error("Pass the IPS1 output folder");
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");
const master = read(path.join(dir, "master-catalogue.json"));
const production = read(path.join(dir, "production-catalogue.json"));
const briefs = read("docs/illustration/ips2/pilot-scene-briefs.json");
const pilot = production.records.filter((r) => r.wave === "P1");
assert.equal(briefs.version, "IPS2.3-v1");
assert.equal(briefs.planVersion, production.version);
assert.equal(briefs.records.length, 10);
assert.equal(pilot.length, 10);
assert.equal(new Set(briefs.records.map((r) => r.id)).size, 10);
let questions = 0,
  writtenBank = 0,
  conditional = 0,
  deferred = 0;
for (let i = 0; i < pilot.length; i++) {
  const p = pilot[i],
    b = briefs.records[i],
    r = master.rows.find((r) => r.id === p.id);
  assert.ok(r);
  for (const k of [
    "id",
    "priority",
    "title",
    "textSha256",
    "exactContentSha256",
    "linkedQuestionCount",
    "sharingGroup",
    "sharingStatus",
  ])
    assert.deepEqual(b[k], p[k], k + " " + p.id);
  assert.equal(b.sourceText, r.text);
  assert.equal(hash(b.sourceText), p.textSha256);
  assert.equal(hash(JSON.stringify([b.title, b.sourceText])), p.exactContentSha256);
  assert.equal(b.questions.length, p.linkedQuestionCount);
  assert.equal(
    hash(JSON.stringify(b.questions)),
    p.questionSetSha256,
    "Stale question snapshot " + p.id,
  );
  assert.ok(b.questions.every((q) => q.payload));
  assert.deepEqual(
    b.questions.map((q) => ({ file: q.file, id: q.id, language: q.language })),
    p.linkedQuestionIds,
  );
  assert.equal(b.briefStatus, "founder-review-pending");
  assert.equal(b.assetId, null);
  assert.equal(b.preAnswerArtApproved, false);
  assert.deepEqual(b.approvedQuestionIds, []);
  for (const k of [
    "concept",
    "characters",
    "environment",
    "composition",
    "camera",
    "lighting",
    "exclude",
    "rationale",
  ])
    assert.ok(typeof b.brief[k] === "string" && b.brief[k].trim(), k + " " + p.id);
  assert.ok(
    ["conditional-pre-answer-motif", "conditional-pre-answer-scene", "defer-pre-answer"].includes(
      b.brief.decision,
    ),
  );
  if (p.sharingStatus === "blocked-pre-answer") assert.equal(b.brief.decision, "defer-pre-answer");
  if (b.brief.decision === "defer-pre-answer") deferred++;
  else conditional++;
  questions += b.questions.length;
  writtenBank += b.questions.filter((q) => q.file.endsWith("-written.json")).length;
}
assert.equal(questions, 57);
assert.equal(writtenBank, 5);
assert.equal(conditional, 7);
assert.equal(deferred, 3);
console.log(
  "IPS2_3_SUMMARY=" +
    JSON.stringify({
      briefs: 10,
      questions,
      writtenBank,
      conditional,
      deferred,
      approvedAssets: 0,
      approvedQuestionIds: 0,
    }),
);
