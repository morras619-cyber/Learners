#!/usr/bin/env node
// R0 (founder, 17 December 2026): ChatGPT independently reviewed the 11 integration-only
// Afrikaans FAL Grade 7 passages and accepted every proposed genre and subtype. Record that
// in the registry's own vocabulary. Presentation stays off: runtimeEligible false and no visual
// review until a separate visual approval. Founder, 17 December 2026: 27 linked questions accepted. Idempotent; writes only when something changes.
const fs = require("node:fs");
const path = "docs/mobile/reading-genre-audit/rg2/integration-additions.json";
const doc = JSON.parse(fs.readFileSync(path, "utf8"));
const review = {
  reviewer: "ChatGPT (independent educational QA)",
  recordedBy: "Claude, on the founder's instruction",
  date: "2026-12-17",
  decision: "genre_and_subtype_accepted",
  note: "The bank links 27 questions to these 11 passages (no written questions). The founder accepted 27 as the authoritative count on 17 December 2026; the earlier report of 28 is superseded.",
  linkedQuestions: 27,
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
// Compare content, not layout: the committed file is Prettier-formatted.
const current = JSON.stringify(JSON.parse(fs.readFileSync(path, "utf8")), null, 2) + "\n";
if (out !== current) fs.writeFileSync(path, out);
console.log({ records: doc.records.length, changed });
