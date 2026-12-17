// R1 inventory only: reads tracked question files, writes reports outside app data.
// Run: node docs/reading-r1/inventory.cjs /tmp/reading-r1
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const cp = require("node:child_process");
const out = process.argv[2];
if (!out) throw Error("Provide report output directory");
fs.mkdirSync(out, { recursive: true });
const root = "data/questions";
const hash = (value) => crypto.createHash("sha256").update(value).digest("hex");
const files = fs
  .readdirSync(root)
  .sort()
  .flatMap((subject) => {
    const folder = path.join(root, subject);
    return fs.statSync(folder).isDirectory()
      ? fs
          .readdirSync(folder)
          .filter((name) => name.endsWith(".json"))
          .sort()
          .map((name) => path.join(folder, name))
      : [];
  });
const count = (list, fn) => {
  const result = {};
  for (const item of list) {
    const key = fn(item);
    result[key] = (result[key] || 0) + 1;
  }
  return result;
};
const rules = {
  drama: /(?:^|[-_])(?:drama|play|toneel|toneelstuk|dialoog|dialogue)(?:$|[-_0-9])/i,
  story:
    /(?:^|[-_])(?:story|stories|novel|novelle|verhaal|storie|kortverhaal|fable|fabel|folktale|volksverhaal|sprokie|fairytale)(?:$|[-_0-9])/i,
  newspaper: /(?:^|[-_])(?:news|newspaper|koerant|koerantberig|nuus|berig)(?:$|[-_0-9])/i,
  poetry: /(?:^|[-_])(?:poem|poetry|gedig|poesie|poësie|rympie|rhyme)(?:$|[-_0-9])/i,
  information:
    /(?:^|[-_])(?:info|information|informational|inligting|inligtingsteks|weather|weer|report|verslag|fact|feite|factual)(?:$|[-_0-9])/i,
  correspondence: /(?:^|[-_])(?:letter|brief|diary|dagboek|email|e-pos|epos)(?:$|[-_0-9])/i,
  other:
    /(?:^|[-_])(?:poster|plakkaat|advert|advertisement|advertensie|ad|notice|kennisgewing|instructions|instruksies|recipe|resep|recipe|form|vorm|graph|grafiek|table|tabel|cartoon|comic|strokiesprent|map|kaart|schedule|rooster|menu|spyskaart|interview|onderhoud|persuade|oortuig|compare|vergelyk|visual|visueel)(?:$|[-_0-9])/i,
};
const supported = new Set([
  "choose_one",
  "best_explanation",
  "true_false",
  "word_bank",
  "choose_all",
  "order",
  "match",
]);
const { parsePassage, joinPassage } = require(path.resolve("mobile/readingPassage.cjs"));
const rows = [],
  bank = [],
  issues = [],
  inherited = [];
const sources = new Map(files.map((file) => [file, JSON.parse(fs.readFileSync(file, "utf8"))]));
const references = new Map();
// Mirror written importer: written passages override the corresponding tap-file passages.
for (const [file, data] of sources) {
  const sibling = file.replace(/-written\.json$/, ".json");
  for (const q of data.questions || []) {
    if (typeof q.passage !== "string") continue;
    const own = Object.hasOwn(data.passages || {}, q.passage);
    const shared =
      !own && sibling !== file && Object.hasOwn(sources.get(sibling)?.passages || {}, q.passage);
    if (!own && !shared) {
      issues.push({ file, id: q.id, missing: q.passage });
      continue;
    }
    const origin = own ? file : sibling;
    if (shared) inherited.push({ file, id: q.id, source: origin, key: q.passage });
    const id = origin + ":" + q.passage;
    const refs = references.get(id) || [];
    refs.push(q);
    references.set(id, refs);
  }
}
for (const file of files) {
  const raw = fs.readFileSync(file);
  const data = JSON.parse(raw);
  const passages = data.passages || {};
  const questions = data.questions || [];
  if (!Array.isArray(questions)) throw Error("Unexpected questions field " + file);
  const links = new Map();
  for (const q of questions) {
    if (typeof q.passage !== "string") continue;
    const linked = links.get(q.passage) || [];
    linked.push(q);
    links.set(q.passage, linked);
  }
  bank.push({
    file,
    sha256: hash(raw),
    passageKeys: Object.keys(passages).length,
    questionCount: questions.length,
    linkedQuestions: questions.filter((q) => typeof q.passage === "string").length,
  });
  for (const [key, variants] of Object.entries(passages)) {
    for (const [language, p] of Object.entries(variants)) {
      const title = typeof p.title === "string" ? p.title : "";
      const body = typeof p.text === "string" ? p.text : "";
      const evidence = [];
      const keyHits = Object.keys(rules).filter((k) => rules[k].test(key));
      for (const hit of keyHits) evidence.push("key:" + hit);
      const cast = /^(?:CHARACTERS|KARAKTERS):\s/m.test(body);
      const explicitDrama =
        /\((?:a short play|short play|play|drama|toneel|toneelstuk|kort toneelstuk)\)\s*$/i.test(
          title,
        );
      if (cast && explicitDrama) evidence.push("explicit-title-and-cast:drama");
      if (/^(?:letter|brief|diary|dagboek)\s*:/i.test(title)) evidence.push("title:correspondence");
      if (/^(?:weather report|weerverslag)\b/i.test(title)) evidence.push("title:information");
      const structural = {
        cast,
        explicitDrama,
        byline: /^(?:By|Deur) [^\n]+$/m.test(body),
        pictureDescription: /(?:\[|\()(?:Photo|Picture|Foto|Prent|Image|Illustration):/i.test(body),
        multiText: /^(?:TEXT|TEKS)\s+[AB12]\s*:/im.test(body),
        dialogueLines: body.split("\n").filter((line) => /^[\p{Lu}][\p{Lu} .'-]*:/u.test(line))
          .length,
        lineBreaks: (body.match(/\n/g) || []).length,
        paragraphCount: body.split("\n\n").length,
      };
      const hits = new Set(keyHits);
      if (cast && explicitDrama) hits.add("drama");
      if (evidence.includes("title:correspondence")) hits.add("correspondence");
      if (evidence.includes("title:information")) hits.add("information");
      const proposal = structural.multiText
        ? "other"
        : hits.size === 1
          ? [...hits][0]
          : hits.size > 1
            ? "conflict"
            : "unknown";
      const layout = parsePassage(p);
      const linked = references.get(file + ":" + key) || [];
      rows.push({
        file,
        key,
        language,
        title,
        fields: Object.keys(p).sort(),
        textSha256: hash(body),
        characters: body.length,
        words: body.trim() ? body.trim().split(/\s+/u).length : 0,
        proposal,
        evidence,
        structural,
        parserEligible: !!layout,
        roundTrip: !!layout && joinPassage(layout) === body,
        currentDrama: !!layout?.script,
        linkedQuestionCount: linked.length,
        formats: count(linked, (q) => q.format || "unspecified"),
        supportedLinkedQuestionCount: linked.filter((q) => supported.has(q.format)).length,
        reviewRequired: true,
      });
    }
  }
}
const withPassages = bank.filter((f) => f.passageKeys > 0);
const summary = {
  sourceCommit: cp.execSync("git rev-parse HEAD", { encoding: "utf8" }).trim(),
  filesScanned: bank.length,
  filesWithPassages: withPassages.length,
  distinctPassageKeys: bank.reduce((n, f) => n + f.passageKeys, 0),
  languageVariants: rows.length,
  byLanguage: count(rows, (r) => r.language),
  bySubject: count(rows, (r) => r.file.split("/")[2]),
  byGrade: count(rows, (r) => r.file.match(/grade(\d+)/)?.[1] || "unknown"),
  candidateGenres: count(rows, (r) => r.proposal),
  fieldShapes: count(rows, (r) => r.fields.join(",")),
  parserEligible: rows.filter((r) => r.parserEligible).length,
  roundTrip: rows.filter((r) => r.roundTrip).length,
  currentDrama: rows.filter((r) => r.currentDrama).length,
  explicitDrama: rows.filter((r) => r.structural.explicitDrama && r.structural.cast).length,
  dramaCastOnly: rows.filter((r) => r.structural.cast && !r.structural.explicitDrama).length,
  photoDescriptions: rows.filter((r) => r.structural.pictureDescription).length,
  multiText: rows.filter((r) => r.structural.multiText).length,
  unreferencedVariants: rows.filter((r) => r.linkedQuestionCount === 0).length,
  linkedQuestions: bank.reduce((n, f) => n + f.linkedQuestions, 0),
  inheritedWrittenRefs: inherited.length,
  missingPassageRefs: issues.length,
  maxWords: Math.max(0, ...rows.map((r) => r.words)),
  maxCharacters: Math.max(0, ...rows.map((r) => r.characters)),
};
const samples = {};
for (const r of rows) {
  const k = r.proposal;
  if (!samples[k]) samples[k] = [];
  if (samples[k].length < 8)
    samples[k].push({ file: r.file, key: r.key, title: r.title, evidence: r.evidence });
}
const result = { summary, bank, rows, issues, inherited };
fs.writeFileSync(path.join(out, "inventory.json"), JSON.stringify(result, null, 2) + "\n");
fs.writeFileSync(
  path.join(out, "summary.json"),
  JSON.stringify({ summary, samples }, null, 2) + "\n",
);
console.log("R1_SUMMARY=" + JSON.stringify({ summary, samples }));
console.log(
  "R1_DRAMA_EXAMPLES=" +
    JSON.stringify(
      rows
        .filter((r) => r.proposal === "drama" || r.structural.cast)
        .map((r) => ({
          file: r.file,
          key: r.key,
          title: r.title,
          evidence: r.evidence,
          currentDrama: r.currentDrama,
          cast: r.structural.cast,
        })),
    ),
);
console.log("R1_REFERENCE_ISSUES=" + JSON.stringify(issues));
console.log(
  "R1_UNKNOWN_KEYS=" +
    JSON.stringify(
      count(
        rows.filter((r) => r.proposal === "unknown" || r.proposal === "conflict"),
        (r) => r.key.replace(/^t\d+-/, "").replace(/[-_]?\d+$/, ""),
      ),
    ),
);
if (rows.some((r) => r.parserEligible && !r.roundTrip)) throw Error("Passage round-trip failure");
