// IPS1: read-only catalogue; never used to select runtime artwork.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const cp = require("node:child_process");
const out = process.argv[2];
if (!out) throw Error("Specify a report output folder");
fs.mkdirSync(out, { recursive: true });
const hash = (x) => crypto.createHash("sha256").update(x).digest("hex");
const count = (xs, key) =>
  xs.reduce((a, x) => {
    const k = key(x);
    a[k] = (a[k] || 0) + 1;
    return a;
  }, {});
const root = "data/questions";
const paths = fs
  .readdirSync(root)
  .sort()
  .flatMap((s) => {
    const dir = path.join(root, s);
    return fs.statSync(dir).isDirectory()
      ? fs
          .readdirSync(dir)
          .filter((f) => f.endsWith(".json"))
          .sort()
          .map((f) => path.join(dir, f))
      : [];
  });
const banks = new Map(paths.map((f) => [f, JSON.parse(fs.readFileSync(f, "utf8"))]));
const refs = new Map(),
  missing = [],
  inherited = [];
const idOf = (file, key, language) => JSON.stringify([file, key, language]);
for (const [file, bank] of banks) {
  for (const q of bank.questions || []) {
    if (typeof q.passage !== "string") continue;
    const sibling = file.replace(/-written\.json$/, ".json");
    const source = Object.hasOwn(bank.passages || {}, q.passage)
      ? file
      : sibling !== file && Object.hasOwn(banks.get(sibling)?.passages || {}, q.passage)
        ? sibling
        : null;
    if (!source) {
      missing.push({ file, id: q.id, key: q.passage });
      continue;
    }
    if (source !== file) inherited.push({ file, id: q.id, source, key: q.passage });
    for (const language of Object.keys(banks.get(source).passages[q.passage])) {
      const id = idOf(source, q.passage, language);
      if (!refs.has(id)) refs.set(id, []);
      refs.get(id).push({
        file,
        id: q.id,
        objective: q.objective || null,
        format: q.format || null,
        term: Number(/\bT([1-4])\b/.exec(q.id || "")?.[1]) || null,
        language,
        payload: q[language] || null,
        answer: q.answer ?? null,
        marks: q.marks ?? null,
      });
    }
  }
}
const pilot = require(path.resolve("mobile/storyReview.json"));
const reviewed = new Map(pilot.map((r) => [idOf(r.source, r.key, r.language), r]));
const extraPath = path.resolve("docs/illustration/ips1/review-decisions.json");
const extra = fs.existsSync(extraPath) ? JSON.parse(fs.readFileSync(extraPath, "utf8")) : [];
const extraMap = new Map(extra.map((r) => [idOf(r.source, r.key, r.language), r]));
const narrative =
  /(?:^|[-_])(?:story|stories|novel|novelle|verhaal|storie|kortverhaal|fable|fabel|folktale|volksverhaal|sprokie|fairytale)(?:$|[-_0-9])/i;
const other =
  /(?:^|[-_])(?:drama|play|toneel|toneelstuk|dialoog|dialogue|poem|poetry|gedig|poesie|poësie|rympie|rhyme|news|newspaper|koerant|koerantberig|nuus|berig|info|information|informational|inligting|inligtingsteks|weather|weer|report|verslag|letter|brief|diary|dagboek|email|epos|poster|plakkaat|advert|advertisement|advertensie|ad|notice|kennisgewing|instructions|instruksies|recipe|resep|form|vorm|graph|grafiek|table|tabel|cartoon|comic|strokiesprent|map|kaart|schedule|rooster|menu|spyskaart|interview|onderhoud|visual|visueel)(?:$|[-_0-9])/i;
const storyPrompt =
  /\b(?:story|stories|plot|main character|narrator|short story|novel|fable|folktale|fairy tale|storie|stories|verhaal|kortverhaal|hoofkarakter|karakters|verteller|novelle|fabel|volksverhaal|sprokie)\b/i;
const otherPrompt =
  /\b(?:poem|stanza|rhyme|newspaper|article|advertisement|recipe|stage direction|play script|letter|diary|gedig|strofe|rym|koerant|berig|advertensie|resep|verhoogaanwysing|toneelstuk|brief|dagboek)\b/i;
const rows = [];
for (const [file, bank] of banks) {
  for (const [key, variants] of Object.entries(bank.passages || {})) {
    for (const [language, p] of Object.entries(variants)) {
      if (typeof p.title !== "string" || typeof p.text !== "string")
        throw Error("Unexpected passage shape " + file + ":" + key);
      const id = idOf(file, key, language);
      const questions = refs.get(id) || [];
      const prompts = questions.map((q) => q.payload?.prompt || "");
      const signals = [];
      if (narrative.test(key)) signals.push("narrative-key");
      if (prompts.some((q) => storyPrompt.test(q))) signals.push("narrative-question");
      if (/(?:\bChapter\s+\d+|\bHoofstuk\s+\d+|\bshort story\b|\bkortverhaal\b)/i.test(p.title))
        signals.push("narrative-title");
      if (other.test(key)) signals.push("other-key");
      if (prompts.some((q) => otherPrompt.test(q))) signals.push("other-question");
      if (/^(?:CHARACTERS|KARAKTERS):\s/m.test(p.text)) signals.push("cast-list");
      if (/^(?:TEXT|TEKS)\s+[AB12]\s*:/im.test(p.text)) signals.push("multi-text");
      const positive = signals.some((s) => s.startsWith("narrative"));
      const negative = signals.some((s) => !s.startsWith("narrative"));
      let status =
        positive && negative
          ? "conflicting-signals"
          : positive
            ? "story-candidate"
            : negative
              ? "other-format-candidate"
              : "unclassified";
      let review = null;
      const prior = reviewed.get(id);
      if (prior) {
        if (prior.title !== p.title || prior.text !== p.text)
          throw Error("Stale R4.1 snapshot " + id);
        status = "confirmed-story";
        review = { basis: "R4.1 exact source review", characters: null, setting: null };
      }
      const manual = extraMap.get(id);
      if (manual) {
        if (manual.title !== p.title || manual.textSha256 !== hash(p.text))
          throw Error("Stale IPS1 review " + id);
        status = manual.status;
        review = manual;
      }
      rows.push({
        id,
        file,
        key,
        language,
        subject: bank.subject || file.split("/")[2],
        grade: Number(bank.grade) || Number(/grade(\d+)/.exec(file)?.[1]),
        terms: [...new Set(questions.map((q) => q.term).filter(Boolean))].sort(),
        title: p.title,
        text: p.text,
        textSha256: hash(p.text),
        exactContentSha256: hash(JSON.stringify([p.title, p.text])),
        status,
        signals,
        review,
        questionCount: questions.length,
        questions,
        artwork: { status: "not-created", approvedQuestionIds: [], sharedWith: [] },
      });
    }
  }
}
// IPS1.8: genre and banner eligibility are separate; eligibility is not art approval.
const allowedGenres = new Set([
  "confirmed-story",
  "confirmed-narrative-extract",
  "confirmed-other",
]);
for (const row of rows) {
  if (!extraMap.has(row.id) || !allowedGenres.has(row.status))
    throw Error("Unresolved IPS1.8 genre " + row.id);
  const explicit = row.review?.bannerScope;
  if (row.status === "confirmed-story") row.bannerScope = "candidate-standalone-story";
  else if (row.status === "confirmed-other") row.bannerScope = "deferred-other-format";
  else {
    if (
      !["candidate-prose-extract", "deferred-diary-extract"].includes(explicit) ||
      !row.review?.preliminarySceneCaution
    )
      throw Error("Unresolved extract scope " + row.id);
    row.bannerScope = explicit;
  }
  if (explicit && explicit !== row.bannerScope) throw Error("Inconsistent banner scope " + row.id);
}
const bannerCandidates = rows.filter((r) =>
  ["candidate-standalone-story", "candidate-prose-extract"].includes(r.bannerScope),
);
const exact = new Map(),
  bodies = new Map(),
  titles = new Map(),
  variants = new Map();
for (const row of rows) {
  for (const [map, k] of [
    [exact, row.exactContentSha256],
    [bodies, row.textSha256],
    [titles, row.title.trim().toLowerCase()],
    [variants, JSON.stringify([row.file, row.key])],
  ]) {
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(row);
  }
}
const groups = [...exact].map(([hash, rs]) => ({
  hash,
  members: rs.map((r) => r.id),
  statuses: [...new Set(rs.map((r) => r.status))],
  title: rs[0].title,
  language: [...new Set(rs.map((r) => r.language))],
}));
const confirmedGroups = groups.filter((g) => g.statuses.includes("confirmed-story"));
const candidates = groups.filter((g) =>
  g.statuses.some((s) => ["story-candidate", "conflicting-signals", "confirmed-story"].includes(s)),
);
const duplicateGroups = groups.filter((g) => g.members.length > 1);
const titleCollisions = [...titles]
  .filter(([, rs]) => new Set(rs.map((r) => r.exactContentSha256)).size > 1)
  .map(([title, rs]) => ({
    title,
    members: rs.map((r) => ({ id: r.id, hash: r.exactContentSha256 })),
  }));
const sameBodyDifferentTitle = [...bodies]
  .filter(([, rs]) => new Set(rs.map((r) => r.exactContentSha256)).size > 1)
  .map(([hash, rs]) => ({ hash, members: rs.map((r) => r.id) }));
const bilingual = [...variants]
  .filter(([, rs]) => new Set(rs.map((r) => r.language)).size > 1)
  .map(([key, rs]) => ({
    key,
    members: rs.map((r) => r.id),
    status: "requires-equivalence-review",
  }));
const summary = {
  snapshot: cp.execSync("git rev-parse HEAD", { encoding: "utf8" }).trim(),
  files: paths.length,
  filesWithPassages: [...banks.values()].filter((b) => Object.keys(b.passages || {}).length).length,
  storedVariants: rows.length,
  uniqueExactTitleText: groups.length,
  uniqueExactBodies: bodies.size,
  duplicateGroups: duplicateGroups.length,
  duplicateRows: rows.length - groups.length,
  titleCollisionGroups: titleCollisions.length,
  sameBodyDifferentTitleGroups: sameBodyDifferentTitle.length,
  bilingualSameKeyGroups: bilingual.length,
  confirmedStoryRows: rows.filter((r) => r.status === "confirmed-story").length,
  confirmedStoryExactGroups: confirmedGroups.length,
  candidateExactGroupsIncludingConfirmed: candidates.length,
  byStatus: count(rows, (r) => r.status),
  byGrade: count(rows, (r) => r.grade),
  byLanguage: count(rows, (r) => r.language),
  linkedQuestionReferences: [...banks.values()].reduce(
    (n, b) => n + (b.questions || []).filter((q) => typeof q.passage === "string").length,
    0,
  ),
  questionVariantLinks: rows.reduce((n, r) => n + r.questionCount, 0),
  inheritedWrittenReferences: inherited.length,
  missingReferences: missing.length,
  missingLanguagePayloads: rows.reduce(
    (n, r) => n + r.questions.filter((q) => !q.payload).length,
    0,
  ),
  unreferencedVariants: rows.filter((r) => !r.questionCount).length,
  sourceHashes: Object.fromEntries(paths.map((f) => [f, hash(fs.readFileSync(f))])),
};
const manualSharing = require(path.resolve("docs/illustration/ips1/sharing-candidates.json"));
const pilotQueue = require(path.resolve("docs/illustration/ips1/pilot-queue.json"));
const rowIds = new Set(rows.map((r) => r.id));
if (extra.some((r) => !rowIds.has(idOf(r.source, r.key, r.language))))
  throw Error("Orphan review decision");
if (extraMap.size !== extra.length) throw Error("Duplicate review decision");
if (manualSharing.some((g) => g.members.some((id) => !rowIds.has(id))))
  throw Error("Orphan sharing candidate");
const sharingIds = new Set(),
  sharingMembers = new Set();
const validSharingStatus = new Set([
  "conditional-shared-scene-not-approved",
  "blocked-pre-answer",
  "out-of-scope",
]);
for (const group of manualSharing) {
  if (
    !group.id ||
    sharingIds.has(group.id) ||
    !validSharingStatus.has(group.status) ||
    group.members.length !== 2 ||
    new Set(group.members).size !== 2
  )
    throw Error("Invalid sharing group " + group.id);
  sharingIds.add(group.id);
  const members = group.members.map((id) => rows.find((r) => r.id === id));
  if (
    !group.reason ||
    !group.constraint ||
    !group.questionReview ||
    !Array.isArray(group.approvedQuestionIds) ||
    group.approvedQuestionIds.length !== 0
  )
    throw Error("Unapproved sharing group metadata " + group.id);
  if (
    !Array.isArray(group.textSha256) ||
    members.some((r, i) => r.textSha256 !== group.textSha256[i])
  )
    throw Error("Stale sharing evidence " + group.id);
  if (members.reduce((n, r) => n + r.questionCount, 0) !== group.linkedQuestionCount)
    throw Error("Stale sharing question count " + group.id);
  if (members.some((r) => sharingMembers.has(r.id)))
    throw Error("Overlapping sharing groups " + group.id);
  for (const r of members) sharingMembers.add(r.id);
  if (members.some((r) => bannerCandidates.includes(r) !== (group.status !== "out-of-scope")))
    throw Error("Sharing scope mismatch " + group.id);
}
summary.sharingByStatus = count(manualSharing, (g) => g.status);
summary.conditionalSharingGroups = manualSharing.filter(
  (g) => g.status === "conditional-shared-scene-not-approved",
).length;
summary.approvedSharingGroups = 0;
summary.provisionalCandidateArtworkCount = bannerCandidates.length;
summary.conditionalReuseScenarioCount = bannerCandidates.length - summary.conditionalSharingGroups;

if (pilotQueue.some((g) => !rows.some((r) => r.id === g.id && r.status === "confirmed-story")))
  throw Error("Invalid pilot story");
summary.manuallyReviewedRows = extra.length;
summary.bannerScopeByStatus = count(rows, (r) => r.bannerScope);
summary.bannerCandidateRows = bannerCandidates.length;
summary.bannerCandidateExactGroups = new Set(
  bannerCandidates.map((r) => r.exactContentSha256),
).size;
summary.bannerDeferredRows = rows.length - bannerCandidates.length;
summary.manualReviewByGrade = count(
  rows.filter((r) => extraMap.has(r.id)),
  (r) => r.grade,
);
summary.manualSharingCandidates = manualSharing.length;
summary.pilotQueueSize = pilotQueue.length;
// IPS1.10: frozen planning assignments; this is never a runtime artwork registry.
const plan = require(path.resolve("docs/illustration/ips1/production-plan.json"));
const byId = new Map(bannerCandidates.map((r) => [r.id, r]));
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortRows = (rs) => rs.sort((a, b) => a.grade - b.grade || cmpStr(a.id, b.id));
const pilotIds = new Set(pilotQueue.map((p) => p.id));
if (
  pilotQueue.length !== 10 ||
  pilotIds.size !== 10 ||
  pilotQueue.some((p, i) => p.priority !== i + 1 || p.status !== "brief-pending")
)
  throw Error("Invalid frozen pilot order");
const expectedWaves = [
  ["P1", pilotQueue.map((p) => byId.get(p.id))],
  [
    "P2",
    sortRows(
      bannerCandidates.filter(
        (r) =>
          !pilotIds.has(r.id) && r.grade <= 3 && r.bannerScope === "candidate-standalone-story",
      ),
    ),
  ],
  [
    "P3",
    sortRows(
      bannerCandidates.filter(
        (r) =>
          !pilotIds.has(r.id) && r.grade >= 4 && r.bannerScope === "candidate-standalone-story",
      ),
    ),
  ],
  [
    "P4",
    sortRows(
      bannerCandidates.filter(
        (r) => !pilotIds.has(r.id) && r.bannerScope === "candidate-prose-extract",
      ),
    ),
  ],
];
if (
  plan.version !== "IPS1.10-v1" ||
  plan.sourceSnapshot !== "a03816c2b6b6b5abb23e25e35db14cd7f1cba806" ||
  plan.waves.length !== 4 ||
  plan.records.length !== bannerCandidates.length ||
  new Set(plan.records.map((p) => p.id)).size !== plan.records.length
)
  throw Error("Invalid production plan coverage");
let priority = 0;
for (let wi = 0; wi < expectedWaves.length; wi++) {
  const [wave, rs] = expectedWaves[wi],
    declared = plan.waves[wi];
  if (
    declared.id !== wave ||
    declared.count !== rs.length ||
    declared.batches !== Math.ceil(rs.length / 10)
  )
    throw Error("Invalid wave totals " + wave);
  for (let i = 0; i < rs.length; i++) {
    const row = rs[i],
      p = plan.records[priority],
      g = manualSharing.find((g) => g.members.includes(row.id));
    priority++;
    const batch = wave + "-" + String(Math.floor(i / 10) + 1).padStart(2, "0");
    if (
      p.priority !== priority ||
      p.wave !== wave ||
      p.batch !== batch ||
      p.id !== row.id ||
      p.title !== row.title ||
      p.textSha256 !== row.textSha256 ||
      p.exactContentSha256 !== row.exactContentSha256 ||
      p.bannerScope !== row.bannerScope ||
      p.linkedQuestionCount !== row.questionCount ||
      p.sharingGroup !== (g?.id ?? null) ||
      p.sharingStatus !== (g?.status ?? null)
    )
      throw Error("Stale or misordered production assignment " + row.id);
    if (
      p.status !== "brief-pending" ||
      p.preAnswerArtApproved !== false ||
      p.assetId !== null ||
      !Array.isArray(p.approvedQuestionIds) ||
      p.approvedQuestionIds.length !== 0
    )
      throw Error("Premature artwork approval " + row.id);
  }
}
if (priority !== plan.records.length || rows.some((r) => r.questions.some((q) => !q.payload)))
  throw Error("Incomplete planning or question coverage");
const productionCatalogue = plan.records.map((p) => {
  const row = byId.get(p.id);
  const orderedQuestions = [...row.questions].sort((a, b) =>
    cmpStr(JSON.stringify([a.file, a.id, a.language]), JSON.stringify([b.file, b.id, b.language])),
  );
  return {
    ...p,
    grade: row.grade,
    subject: row.subject,
    language: row.language,
    terms: row.terms,
    questionSetSha256: hash(JSON.stringify(orderedQuestions)),
    linkedQuestionIds: orderedQuestions.map((q) => ({
      file: q.file,
      id: q.id,
      language: q.language,
    })),
    sharingConstraint: manualSharing.find((g) => g.id === p.sharingGroup)?.constraint ?? null,
    preliminarySceneCaution: row.review?.preliminarySceneCaution ?? null,
  };
});
summary.productionPlanVersion = plan.version;
summary.productionAssignments = productionCatalogue.length;
summary.productionWaveCounts = count(productionCatalogue, (p) => p.wave);
summary.productionBatchCount = new Set(productionCatalogue.map((p) => p.batch)).size;
summary.productionLinkedQuestionCount = productionCatalogue.reduce(
  (n, p) => n + p.linkedQuestionCount,
  0,
);
summary.productionWrittenQuestionCount = bannerCandidates.reduce(
  (n, r) => n + r.questions.filter((q) => q.format === "written").length,
  0,
);
summary.productionPreAnswerApproved = 0;
summary.productionAssetCount = 0;
const result = {
  summary,
  rows,
  groups,
  duplicateGroups,
  titleCollisions,
  sameBodyDifferentTitle,
  bilingual,
  missing,
  inherited,
  manualSharing,
  pilotQueue,
  productionPlan: plan,
  productionCatalogue,
};
const write = (name, data) =>
  fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 2) + "\n");
write("master-catalogue.json", result);
write("summary.json", summary);
write(
  "story-production-queue.json",
  productionCatalogue.map((p) => ({ ...byId.get(p.id), planning: p })),
);
write("production-catalogue.json", {
  version: plan.version,
  waves: plan.waves,
  records: productionCatalogue,
});
write(
  "banner-deferred-catalogue.json",
  rows.filter((r) => !bannerCandidates.includes(r)),
);
write(
  "confirmed-story-catalogue.json",
  rows.filter((r) => r.status === "confirmed-story"),
);
write(
  "pilot-queue.json",
  pilotQueue.map((p) => ({ ...p, record: rows.find((r) => r.id === p.id) })),
);
write(
  "review-queue.json",
  rows
    .filter(
      (r) =>
        !["confirmed-story", "confirmed-other", "confirmed-narrative-extract"].includes(r.status),
    )
    .map((r) => ({
      id: r.id,
      title: r.title,
      text: r.text,
      status: r.status,
      signals: r.signals,
      hash: r.textSha256,
      questions: r.questions.map((q) => ({
        id: q.id,
        prompt: q.payload?.prompt,
        format: q.format,
      })),
    })),
);
const csvEscape = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
const cols = [
  "file",
  "key",
  "language",
  "grade",
  "terms",
  "title",
  "status",
  "bannerScope",
  "signals",
  "textSha256",
  "exactContentSha256",
  "questionCount",
];
fs.writeFileSync(
  path.join(out, "catalogue.csv"),
  cols.join(",") +
    "\n" +
    rows
      .map((r) => cols.map((k) => csvEscape(Array.isArray(r[k]) ? r[k].join(";") : r[k])).join(","))
      .join("\n") +
    "\n",
);
const { sourceHashes, ...short } = summary;
console.log("IPS_SUMMARY=" + JSON.stringify(short));
for (const r of rows)
  console.log(
    "IPS_ROW=" +
      JSON.stringify({
        id: r.id,
        title: r.title,
        status: r.status,
        bannerScope: r.bannerScope,
        hash: r.textSha256,
        exact: r.exactContentSha256,
        text: r.text,
        questions: r.questions.map((q) => q.payload?.prompt),
      }),
  );
if (missing.length || rows.some((r) => !r.questionCount)) throw Error("Unresolved passage linkage");
