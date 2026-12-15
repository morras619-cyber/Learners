// BMR3: read-only verification of the reconciliation candidate against frozen source refs.
// Run in the repository with full Git history: node scripts/review/bmr3-reading.cjs
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const { readFileSync, writeFileSync } = require("node:fs");

const base = "628d0e5303c0ac99350f11caba66222c05f1c0c0";
const mobile = "5d975439fb430b56259ad658837d60cd752ae466";
const mobileFixed = "bec3061b3f9930262257eb3db850fbde11a42a80";
const candidate = "6f866c5516ab7e6dde7d762ff79224acebcd419f";
const subjects = ["afrfal", "afrhl", "engfal", "enghl"];
const bankPattern = /^data\/questions\/(afrfal|afrhl|engfal|enghl)\/grade[1-7](-written)?\.json$/;
const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
const paths = (ref) => git("ls-tree", "-r", "--name-only", ref).trim().split("\n");
const read = (ref, path) => JSON.parse(git("show", ref + ":" + path));
const canonical = (v) =>
  Array.isArray(v)
    ? v.map(canonical)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, canonical(v[k])]),
        )
      : v;
const equal = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
const hash = (v) => createHash("sha256").update(JSON.stringify(v), "utf8").digest("hex");
const banks = paths(mobile).filter((p) => bankPattern.test(p));
assert.equal(banks.length, 38);
assert.deepEqual(
  paths("HEAD")
    .filter((p) => bankPattern.test(p))
    .sort(),
  banks.slice().sort(),
);
const otherBanks = paths(base).filter(
  (p) => p.startsWith("data/questions/") && !bankPattern.test(p),
);
assert.deepEqual(
  paths("HEAD").filter((p) => p.startsWith("data/questions/") && !bankPattern.test(p)),
  otherBanks,
);
for (const p of otherBanks)
  assert.equal(git("rev-parse", "HEAD:" + p), git("rev-parse", base + ":" + p), p);

const old = new Map(banks.map((p) => [p, read(mobile, p)]));
const current = new Map();
let backendOnly = 0;
const wordingDifferences = [];
const missing = [];
for (const p of banks) {
  const b = read(base, p);
  const m = old.get(p);
  const c = JSON.parse(readFileSync(p, "utf8"));
  // Formatting-only changes are permitted; nothing in the candidate may change silently.
  assert.ok(equal(c, read(candidate, p)), "Unreviewed change to candidate: " + p);
  current.set(p, c);
  const ids = new Map(c.questions.map((q) => [q.id, q]));
  assert.equal(ids.size, c.questions.length, p + " duplicate IDs");
  for (const q of [...b.questions, ...m.questions]) {
    if (!ids.has(q.id)) missing.push({ source: p, id: q.id });
  }
  const original = new Map(b.questions.map((q) => [q.id, q]));
  const snapshots = new Map(m.questions.map((q) => [q.id, q]));
  for (const q of c.questions) {
    if (!snapshots.has(q.id)) {
      assert.ok(equal(q, original.get(q.id)), "Backend-only question altered: " + q.id);
      backendOnly++;
    } else if (!equal(q, snapshots.get(q.id))) {
      wordingDifferences.push({ source: p, id: q.id });
    }
  }
}
assert.deepEqual(missing, []);
assert.equal(backendOnly, 107);
assert.equal(wordingDifferences.length, 93);

const records = subjects.flatMap(
  (s) => read(mobile, "docs/mobile/reading-genre-audit/rg2/" + s + ".json").records,
);
assert.equal(records.length, 847);
const changedPassages = [];
const changedQuestionSets = [];
const registeredQuestions = new Set();
function passage(b, r) {
  return b.get(r.source)?.passages?.[r.key]?.[r.language];
}
function question(b, source, id) {
  return b.get(source)?.questions.find((q) => q.id === id);
}
for (const r of records) {
  const prior = passage(old, r);
  const next = passage(current, r);
  assert.ok(prior && next, r.passageId);
  assert.equal(hash([prior.title, prior.text]), r.passageSha256, r.passageId);
  const qs = r.questionSources.map(({ source, id }) => {
    const q = question(old, source, id);
    assert.ok(q && !registeredQuestions.has(id), id);
    registeredQuestions.add(id);
    return { source, question: q };
  });
  assert.equal(hash(qs), r.questionSetSha256, r.passageId);
  const newQs = r.questionSources.map(({ source, id }) => {
    const q = question(current, source, id);
    assert.ok(q && q.passage === r.key, "Broken passage link: " + id);
    return { source, question: q };
  });
  if (hash([next.title, next.text]) !== r.passageSha256) changedPassages.push(r.passageId);
  if (hash(newQs) !== r.questionSetSha256) changedQuestionSets.push(r.passageId);
}
assert.equal(registeredQuestions.size, 3867);
assert.equal(changedPassages.length, 10);

const registryPaths = paths(mobile).filter((p) =>
  /^mobile\/(storyIllustrationRegistry|diaryReview|poetryReview|newspaperReview|informationReview|instructionsReview|(?:story|drama|information)-(?:afrfal|afrhl|engfal|enghl))\.json$/.test(
    p,
  ),
);
const byId = new Map();
for (const [source, b] of current)
  for (const q of b.questions) {
    assert.ok(!byId.has(q.id), "Duplicate question ID: " + q.id);
    byId.set(q.id, { source, q });
  }
const runtimeMismatches = [];
const resolvedMismatches = [];
const variants = read(mobileFixed, "mobile/bmr3ReadingVariants.json");
const usedVariants = new Set();
let runtimeEntries = 0;
let runtimeQuestions = 0;
for (const path of registryPaths) {
  for (const entry of read(mobile, path)) {
    runtimeEntries++;
    const next = passage(current, entry);
    assert.ok(next, path + ":" + entry.key);
    const changed = next.title !== entry.title || next.text !== entry.text;
    for (const snap of entry.questions || []) {
      runtimeQuestions++;
      const match = byId.get(snap.id);
      assert.ok(match && match.q.passage === entry.key, snap.id);
      const q = match.q;
      const prompt = q[entry.language]?.prompt;
      if (changed || prompt !== snap.prompt || q.format !== snap.format) {
        const genre =
          path === "mobile/story-afrfal.json"
            ? "story"
            : path === "mobile/drama-afrfal.json"
              ? "drama"
              : null;
        const compatible =
          genre &&
          variants[genre].filter(
            (v) =>
              v.passageId === entry.passageId &&
              v.source === entry.source &&
              v.key === entry.key &&
              v.language === entry.language &&
              v.subtype === entry.subtype &&
              (v.art ?? null) === (entry.art ?? null) &&
              v.title === next.title &&
              v.text === next.text &&
              v.questions.some(
                (x) =>
                  x.id === snap.id &&
                  x.prompt === prompt &&
                  x.format === q.format &&
                  x.format === snap.format,
              ),
          );
        if (
          compatible &&
          compatible.length === 1 &&
          !(entry.held || []).some((h) => h.id === snap.id)
        ) {
          usedVariants.add(genre + ":" + entry.passageId + ":" + snap.id);
          resolvedMismatches.push({ registry: path, id: snap.id });
          continue;
        }
        runtimeMismatches.push({
          registry: path,
          source: entry.source,
          key: entry.key,
          id: snap.id,
          passageChanged: changed,
          promptChanged: prompt !== snap.prompt,
          formatChanged: q.format !== snap.format,
        });
      }
    }
  }
}
const variantCount = Object.entries(variants).reduce(
  (n, [genre, entries]) =>
    n +
    entries.reduce(
      (m, entry) =>
        m +
        entry.questions.reduce((k, q) => {
          assert.ok(
            usedVariants.has(genre + ":" + entry.passageId + ":" + q.id),
            "Unrecognised variant: " + q.id,
          );
          return k + 1;
        }, 0),
      0,
    ),
  0,
);
assert.equal(variantCount, 32);
assert.equal(usedVariants.size, variantCount);
const report = {
  base,
  mobile,
  mobileFixed,
  candidate,
  banks: banks.length,
  otherQuestionFilesUnchanged: otherBanks.length,
  registeredPassages: records.length,
  registeredQuestions: registeredQuestions.size,
  missing,
  backendOnly,
  wordingDifferences,
  changedPassages,
  changedQuestionSets,
  runtimeEntries,
  runtimeQuestions,
  runtimeMismatches,
  resolvedMismatches,
  status: runtimeMismatches.length
    ? "BLOCKED: exact-match snapshots require reviewed reconciliation"
    : "Exact-match checks passed; marking and hosted checks still required",
};
writeFileSync("bmr3-reading-report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (runtimeMismatches.length) process.exitCode = 1;
