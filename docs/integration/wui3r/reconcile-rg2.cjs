// WUI3R (17 December 2026): reconcile the RG2 reading registry with integration's authoritative
// question bank on the unified candidate. Run once from the repository root:
//   node docs/integration/wui3r/reconcile-rg2.cjs
// - Records whose passage text or linked questions changed on integration get new fingerprints.
//   Genre, subtype, illustration and review history are kept; the previous fingerprints are kept
//   under `integrationReconciliation` so the change is traceable.
// - Passages that integration added and RG2 never classified go to rg2/integration-additions.json,
//   classified here and marked pending independent review. They are not runtime-eligible.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const root = process.cwd();
const dir = "docs/mobile/reading-genre-audit/rg2";
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const hash = (v) => crypto.createHash("sha256").update(JSON.stringify(v), "utf8").digest("hex");
const blob = (p) => execFileSync("git", ["hash-object", p], { cwd: root }).toString().trim();
const subjects = ["afrfal", "engfal", "enghl", "afrhl"];
const BATCH = "WUI3R-integration-reconciliation";

const paths = subjects.flatMap((s) =>
  fs
    .readdirSync(path.join(root, "data/questions", s))
    .filter((n) => /^grade[1-7](?:-written)?\.json$/.test(n))
    .map((n) => "data/questions/" + s + "/" + n),
);
const banks = new Map(paths.map((p) => [p, read(p)]));
// Same linking rule as rg2/verify.cjs.
const linked = new Map();
for (const [source, bank] of banks)
  for (const q of bank.questions || []) {
    if (!q.passage) continue;
    const target = bank.passages?.[q.passage] ? source : source.replace("-written", "");
    const k = JSON.stringify([target, q.passage]);
    if (!linked.has(k)) linked.set(k, []);
    linked.get(k).push({ source, question: q });
  }
const questionFields = (source, key) => {
  const qs = linked.get(JSON.stringify([source, key])) ?? [];
  // Keep the registry's convention: multiple-choice/tap questions first, then written.
  const main = qs.filter((x) => !x.source.endsWith("-written.json"));
  const written = qs.filter((x) => x.source.endsWith("-written.json"));
  const ordered = [...main, ...written];
  return {
    questionIds: main.map((x) => x.question.id),
    writtenQuestionIds: written.map((x) => x.question.id),
    questionSources: ordered.map((x) => ({ source: x.source, id: x.question.id })),
    questionSetSha256: hash(ordered),
  };
};

const changed = [];
const registered = new Set();
for (const s of subjects) {
  const file = dir + "/" + s + ".json";
  const reg = read(file);
  let touched = false;
  for (const r of reg.records) {
    registered.add(JSON.stringify([r.source, r.key, r.language]));
    const p = banks.get(r.source).passages[r.key][r.language];
    const passageSha256 = hash([p.title, p.text]);
    // Keep the recorded question order when the set is unchanged; otherwise rebuild it.
    const current = linked.get(JSON.stringify([r.source, r.key])) ?? [];
    const byKey = new Map(current.map((x) => [JSON.stringify([x.source, x.question.id]), x]));
    const sameSet =
      current.length === r.questionSources.length &&
      r.questionSources.every((q) => byKey.has(JSON.stringify([q.source, q.id])));
    const q = sameSet
      ? {
          questionIds: r.questionIds,
          writtenQuestionIds: r.writtenQuestionIds,
          questionSources: r.questionSources,
          questionSetSha256: hash(
            r.questionSources.map((x) => byKey.get(JSON.stringify([x.source, x.id]))),
          ),
        }
      : questionFields(r.source, r.key);
    const textChanged = passageSha256 !== r.passageSha256 || p.title !== r.title;
    const questionsChanged = q.questionSetSha256 !== r.questionSetSha256;
    if (!textChanged && !questionsChanged) continue;
    const before = new Set(r.questionSources.map((x) => x.id));
    r.integrationReconciliation = {
      batch: BATCH,
      reason:
        "Integration is the authoritative question bank (founder, 17 December 2026). Genre and subtype re-checked against the new text and kept.",
      passageTextChanged: textChanged,
      questionSetChanged: questionsChanged,
      addedQuestionIds: q.questionSources.map((x) => x.id).filter((id) => !before.has(id)),
      previousTitle: r.title,
      previousSourceBlobSha: r.sourceBlobSha,
      previousPassageSha256: r.passageSha256,
      previousQuestionSetSha256: r.questionSetSha256,
    };
    Object.assign(r, q, { title: p.title, passageSha256, sourceBlobSha: blob(r.source) });
    changed.push(r.passageId);
    touched = true;
  }
  // Written as plain JSON; run prettier on the rg2 folder afterwards.
  if (touched) fs.writeFileSync(path.join(root, file), JSON.stringify(reg, null, 2) + "\n");
}

// Classification of the passages integration added after RG2 (read in full on 17 December 2026).
const additions = {
  "t1-stalletjie": ["AFRFAL-G7-CORE-T1-STALLETJIE-AF", "story", "short_narrative"],
  "t1-bal": ["AFRFAL-G7-CORE-T1-BAL-AF", "story", "short_narrative"],
  "t1-berig": ["AFRFAL-G7-CORE-T1-BERIG-AF", "newspaper", null],
  "t2-nuus": ["AFRFAL-G7-CORE-T2-NUUS-AF", "broadcast", "television_news_script"],
  "t2-spotprent": ["AFRFAL-G7-CORE-T2-SPOTPRENT-AF", "cartoon", null],
  "t2-aanlyn": ["AFRFAL-G7-CORE-T2-AANLYN-AF", "form", "online_application_form"],
  "t3-gedig": ["AFRFAL-G7-CORE-T3-GEDIG-AF", "poetry", null],
  "t3-jakkals": ["AFRFAL-G7-CORE-T3-JAKKALS-AF", "information", "contextual_cultural_exposition"],
  "t3-rubriek": ["AFRFAL-G7-CORE-T3-RUBRIEK-AF", "rubric", null],
  "t3-twiets": ["AFRFAL-G7-CORE-T3-TWIETS-AF", "social_media", "posts_with_notice_and_reply"],
  "t4-strooibiljet": ["AFRFAL-G7-CORE-T4-STROOIBILJET-AF", "notice", "event_flyer"],
};
const records = [];
for (const [source, bank] of banks)
  for (const [key, langs] of Object.entries(bank.passages || {}))
    for (const [language, p] of Object.entries(langs)) {
      if (typeof p?.text !== "string") continue;
      if (registered.has(JSON.stringify([source, key, language]))) continue;
      const a = additions[key];
      if (!a || source !== "data/questions/afrfal/grade7.json" || language !== "af")
        throw new Error("Unclassified passage: " + source + " " + key + " " + language);
      const [passageId, genre, subtype] = a;
      records.push({
        passageId,
        source,
        sourceBlobSha: blob(source),
        key,
        language,
        title: p.title,
        genre,
        subtype,
        review: "genre_classified_pending_independent_review",
        ...questionFields(source, key),
        existingReviewedTemplate: null,
        illustration: null,
        passageSha256: hash([p.title, p.text]),
        verification: "integration_reconciled_pending_review",
        runtimeEligible: false,
        semanticDecision:
          "Classified by Claude from integration's full passage text and linked questions during WUI3R; independent (ChatGPT) genre review still required before any presentation rollout.",
        semanticReviewBatch: BATCH,
        visualReview: "not_started",
      });
    }
const out = {
  version: "RG2-additions-v1",
  batch: BATCH,
  scope:
    "Passages present in integration's authoritative bank but absent from the RG2C freeze. Registered so the integrity check covers every passage. Not part of any genre rollout: they keep the existing reading renderer.",
  records: records.map(({ questionSetSha256, ...r }) => ({ ...r, questionSetSha256 })),
};
fs.writeFileSync(
  path.join(root, dir, "integration-additions.json"),
  JSON.stringify(out, null, 2) + "\n",
);
console.log({ changed: changed.length, additions: records.length });
console.log(changed.join("\n"));
