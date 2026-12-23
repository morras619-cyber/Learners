// WUI3R (17 December 2026): refresh the mobile app's reviewed reading snapshots for passages whose
// text or linked questions integration changed (the RG2 records carrying `integrationReconciliation`).
// Run after reconcile-rg2.cjs, from the repository root:
//   node docs/integration/wui3r/refresh-reading-snapshots.cjs
// Rules:
// - Passage title and text come from the authoritative bank. Layout fields (subtype, art,
//   neutralHeader, ...) are kept, so the approved templates, illustrations and names stay.
// - Questions already reviewed keep their decision (eligible or held); only their prompt, options
//   and hint are refreshed from the bank. A question whose format changed is held instead.
// - Questions integration added after the presentation reviews are held (existing renderer)
//   until they get their own visual review.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const root = process.cwd();
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const writeJson = (p, v) => fs.writeFileSync(path.join(root, p), JSON.stringify(v, null, 2) + "\n");
const ADDED =
  "WUI3R: added on integration after the presentation review; existing renderer until reviewed";
const FORMAT = "WUI3R: question format changed on integration; existing renderer until reviewed";

const rg2 = "docs/mobile/reading-genre-audit/rg2/";
const changed = new Map(
  ["afrfal", "afrhl", "engfal", "enghl"]
    .flatMap((s) => readJson(rg2 + s + ".json").records)
    .filter((r) => r.integrationReconciliation)
    .map((r) => [r.passageId, r]),
);
const banks = new Map();
const bank = (p) => (banks.has(p) ? banks.get(p) : banks.set(p, readJson(p)).get(p));
const bankQuestion = (r, id) => {
  const src = r.questionSources.find((x) => x.id === id);
  if (!src) throw new Error(`${r.passageId}: ${id} is no longer linked in the bank`);
  return bank(src.source).questions.find((q) => q.id === id);
};
const report = [];

// Snapshot collections: entries carry passage text plus reviewed question lists.
const collections = [
  "mobile/drama-afrfal.json",
  "mobile/story-afrfal.json",
  "mobile/story-afrhl.json",
  "mobile/newspaperReview.json",
  "mobile/poetryReview.json",
];
const listsOf = (e) => ["questions", "held", "written"].filter((k) => Array.isArray(e[k]));
for (const file of collections) {
  const entries = readJson(file);
  for (const e of entries) {
    const r = changed.get(e.passageId);
    if (!r) continue;
    const p = bank(e.source).passages[e.key][e.language];
    const notes = [];
    if (e.title !== p.title || e.text !== p.text) notes.push("passage text");
    e.title = p.title;
    e.text = p.text;
    if ("passageSha256" in e) e.passageSha256 = r.passageSha256;
    const listed = new Set();
    for (const k of listsOf(e)) {
      const keep = [];
      for (const q of e[k]) {
        listed.add(q.id);
        const b = bankQuestion(r, q.id);
        if (q.prompt !== b[e.language].prompt) notes.push(`prompt ${q.id}`);
        q.prompt = b[e.language].prompt;
        if (q.format !== b.format) {
          if (!Array.isArray(e.held)) throw new Error(`${e.passageId}: format change for ${q.id}`);
          e.held.push({ id: q.id, format: b.format, prompt: q.prompt, reason: FORMAT });
          notes.push(`held ${q.id} (format)`);
          continue;
        }
        keep.push(q);
      }
      e[k] = keep;
    }
    // Story and drama entries list every linked question; new ones are held.
    if (Array.isArray(e.held))
      for (const x of r.questionSources)
        if (!listed.has(x.id)) {
          const b = bankQuestion(r, x.id);
          e.held.push({ id: x.id, format: b.format, prompt: b[e.language].prompt, reason: ADDED });
          notes.push(`held new ${x.id}`);
        }
    report.push(`${file} ${e.passageId}: ${notes.join(", ") || "no change"}`);
  }
  writeJson(file, entries);
}

// RG3 per-question visual decisions (newspaper and poetry): add held decisions for new questions.
const audits = {
  "docs/mobile/reading-genre-audit/rg3/newspaper-question-visual-audit.json": "held-existing",
  "docs/mobile/reading-genre-audit/rg3/poetry-question-visual-audit.json": "hold-existing",
};
for (const [file, holdStatus] of Object.entries(audits)) {
  const audit = readJson(file);
  for (const [passageId, r] of changed) {
    const existing = audit.decisions.filter((d) => d.passageId === passageId);
    if (!existing.length) continue;
    const known = new Set(existing.map((d) => d.questionId));
    let at = audit.decisions.indexOf(existing[existing.length - 1]) + 1;
    for (const x of r.questionSources) {
      if (known.has(x.id)) continue;
      const b = bankQuestion(r, x.id);
      const written = x.source.endsWith("-written.json");
      const status = written ? "written-path-unchanged" : holdStatus;
      audit.decisions.splice(at++, 0, {
        passageId,
        questionId: x.id,
        source: x.source,
        format: b.format,
        status,
        ...(written ? {} : { reason: ADDED }),
      });
      report.push(`${file} ${passageId}: ${status} ${x.id}`);
    }
    for (const d of existing)
      if (d.format !== bankQuestion(r, d.questionId).format)
        throw new Error(`${passageId}: format changed for ${d.questionId}`);
  }
  writeJson(file, audit);
}

// Preview fixtures copy prompt, options and hint from the bank.
for (const file of ["mobile/newspaperPreviewFixtures.json", "mobile/poetryPreviewFixtures.json"]) {
  const fixtures = readJson(file);
  for (const f of fixtures) {
    const r = [...changed.values()].find((x) => x.source === f.source && x.key === f.key);
    if (!r) continue;
    const b = bankQuestion(r, f.id)[f.language];
    const before = JSON.stringify(f);
    f.prompt = b.prompt;
    if (Array.isArray(f.options))
      f.options = Object.entries(b.options).map(([key, text]) => ({ key, text }));
    if ("hint" in f) f.hint = b.hint;
    report.push(`${file} ${f.id}: ${before === JSON.stringify(f) ? "no change" : "refreshed"}`);
  }
  writeJson(file, fixtures);
}

// BMR3 variants were second snapshots of integration's text. The main snapshots now hold that
// text, and two snapshots for one passage would make the exact matcher fall back, so retire them.
const variants = readJson("mobile/bmr3ReadingVariants.json");
for (const k of Object.keys(variants)) {
  for (const v of variants[k]) {
    const main = readJson(`mobile/${k}-${v.source.split("/")[2]}.json`).find(
      (x) => x.passageId === v.passageId,
    );
    if (main.text !== v.text || main.title !== v.title)
      throw new Error("Variant text differs from refreshed snapshot: " + v.passageId);
    for (const q of v.questions)
      if (
        !main.questions.some((x) => x.id === q.id && x.prompt === q.prompt && x.format === q.format)
      )
        throw new Error("Variant question not eligible in refreshed snapshot: " + q.id);
  }
  report.push(`mobile/bmr3ReadingVariants.json ${k}: retired ${variants[k].length} variants`);
  variants[k] = [];
}
writeJson("mobile/bmr3ReadingVariants.json", variants);
console.log(report.join("\n"));
