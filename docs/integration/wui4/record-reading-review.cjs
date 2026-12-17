#!/usr/bin/env node
// R0 (founder, 17 December 2026): ChatGPT independently reviewed the 11 integration-only
// Afrikaans FAL Grade 7 passages and accepted every proposed genre and subtype. Record that
// in the registry's own vocabulary. Presentation stays off: runtimeEligible false and no visual
// review until a separate visual approval. Idempotent; writes only when something changes.
const fs = require("node:fs");
const path = "docs/mobile/reading-genre-audit/rg2/integration-additions.json";
const doc = JSON.parse(fs.readFileSync(path, "utf8"));
const review = {
  reviewer: "ChatGPT (independent educational QA)",
  recordedBy: "Claude, on the founder's instruction",
  date: "2026-12-17",
  decision: "genre_and_subtype_accepted",
  note: "The founder's message reported 28 associated questions; the bank links 27 questions to these 11 passages (no written questions). Count difference recorded for ChatGPT to confirm; it does not change any classification.",
};
let changed = 0;
for (const r of doc.records) {
  const next = {
    ...r,
    review: "genre_reviewed_not_runtime_approved",
    verification: "targeted_genre_reviewed",
    runtimeEligible: false,
    visualReview: "not_started",
    independentGenreReview: review,
  };
  if (JSON.stringify(next) !== JSON.stringify(r)) changed++;
  Object.assign(r, next);
}
doc.version = "RG2-additions-v2";
const out = JSON.stringify(doc, null, 2) + "\n";
if (out !== fs.readFileSync(path, "utf8")) fs.writeFileSync(path, out);
console.log({ records: doc.records.length, changed });
