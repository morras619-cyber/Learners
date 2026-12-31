#!/usr/bin/env node
// A-SAF-1 (CAR1 CUR-11, open question 307(a)): what reaches a child's phone in a store build.
//
// The phone app ships everything Metro bundles into one JavaScript file. This scan reads that file
// (an `expo export --no-bytecode` bundle) and refuses it when it contains:
//   1. a held teaching lesson: any step text of a `skill_lesson` hold in
//      data/approval/hold-list.json that no unheld lesson shares;
//   2. a held question: the id of any `question` hold in the same list;
//   3. a superseded (retired) question id from a question bank;
//   4. a real answer key: a question-bank id followed, before the next id, by a marking field
//      (answer, mixUps, accept, points, model, marks). Phone reading entries carry the id, format
//      and prompt only; the server marks.
//   5. development-only code (A-SAF-2, CAR1 SEC-20 and NAV-03): the sample learner, its local
//      marking and its made-up answer data. With the bundle's source map (`--source-maps`) every
//      bundled module is checked against DEV_ONLY; without one the text markers below still apply.
// The rules come from the hold list and the banks, so a new hold is covered without editing this.
//
// Usage: node scripts/review/store-bundle-scan.cjs <bundle.js> [more bundles...]
// Exit 0 = clean; exit 1 = findings (printed). Test: scripts/review/store-bundle-scan.test.ts.
"use strict";
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..", "..");
const MIN_STEP = 25; // shorter step texts ("Well done!") are not distinctive enough to scan for

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function bankFiles(root) {
  const dir = path.join(root, "data", "questions");
  const out = [];
  for (const sub of fs.readdirSync(dir)) {
    const full = path.join(dir, sub);
    if (!fs.statSync(full).isDirectory()) continue;
    for (const f of fs.readdirSync(full)) if (f.endsWith(".json")) out.push(path.join(full, f));
  }
  return out;
}

/** Escape a literal for use inside a RegExp. */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The bundle's string literals as plain text. Minifiers write non-ASCII characters as escapes
 * (\u00d7 for the times sign as \\xd7, \u2212 as \\u2212, \u2019 as \\u2019) and escape quotes, so
 * held text is compared with the decoded bundle, not with the raw bytes (review finding 1).
 */
function decodeEscapes(text) {
  return text.replace(
    /\\(?:x([0-9a-fA-F]{2})|u\{([0-9a-fA-F]{1,6})\}|u([0-9a-fA-F]{4})|(['"\\/]))/g,
    (m, x, braced, u, ch) =>
      x
        ? String.fromCharCode(parseInt(x, 16))
        : braced
          ? String.fromCodePoint(parseInt(braced, 16))
          : u
            ? String.fromCharCode(parseInt(u, 16))
            : ch,
  );
}

function buildRules(root = ROOT) {
  const holdList = readJson(path.join(root, "data", "approval", "hold-list.json"));
  const holds = holdList.holds || [];
  const heldLessons = new Set(holds.filter((h) => h.kind === "skill_lesson").map((h) => h.key));
  const heldQuestions = holds.filter((h) => h.kind === "question").map((h) => h.key);

  // Every lesson source the phone could have copied from.
  const lessons = readJson(path.join(root, "data", "diagnostics", "grade6_fractions.json")).lessons;
  const key = (l) => `${l.skill}/${l.explanation}`;
  const unheldText = new Set();
  for (const l of lessons)
    if (!heldLessons.has(key(l))) for (const s of l.steps) unheldText.add(s.text);
  const heldSteps = [];
  for (const l of lessons) {
    if (!heldLessons.has(key(l))) continue;
    for (const s of l.steps)
      if (s.text.length >= MIN_STEP && !unheldText.has(s.text))
        heldSteps.push({ lesson: `${key(l)} ${l.language}`, text: s.text });
  }
  const missing = [...heldLessons].filter((k) => !lessons.some((l) => key(l) === k));

  const superseded = [];
  const bankIds = [];
  for (const f of bankFiles(root)) {
    let d;
    try {
      d = readJson(f);
    } catch {
      continue;
    }
    if (!d || typeof d !== "object" || Array.isArray(d)) continue;
    for (const s of d.superseded || []) superseded.push(s.id);
    for (const q of d.questions || []) if (q && typeof q.id === "string") bankIds.push(q.id);
  }
  return { heldSteps, heldQuestions, superseded, bankIds, missingLessons: missing };
}

/** An id as a whole token: not followed by more id characters (Q2 must not match Q2v2). */
function idPattern(ids) {
  if (ids.length === 0) return null;
  return new RegExp(`(?<![A-Za-z0-9-])(${ids.map(esc).join("|")})(?![A-Za-z0-9])`, "g");
}

// A marking field written as a key with a value (so "Explain why: ..." inside a prompt is not one).
const MARKING =
  /[{,\s"'](answers?|mixUps|accept|points|pointsEn|model|marks|why|correct)["']?\s*:\s*["'`[{\d]/;

// Phone files that only the sample learner and preview tools use (mobile/, relative paths).
const DEV_ONLY = [
  "App.js",
  "QuestionScreen.js",
  "questionPreview.cjs",
  "sampleQuestions.cjs",
  "sampleMissions.cjs",
  "LearningCentre.js",
  "LessonScreen.js",
  "lessonPreview.cjs",
  "lessonFixture.json",
  "DiaryPreviewLauncher.js",
  "PizzaShopPreview.js",
  "PreviewConnection.js",
  "previewTransport.cjs",
  "learningPreview.cjs",
  "pizzaBridge.cjs",
  "pizzaShopPreviewPayload.json",
  // The parent area (LE8.01): no way in until the parent's sign-in (#83) is reviewed and approved.
  "ParentArea.js",
  "ParentAreaPreview.js",
  "ParentParts.js",
  "ParentScreens.js",
  "parentSample.cjs",
  "parentView.cjs",
  "parentWords.cjs",
  "ParentSignIn.js",
  "parentApi.cjs",
  "parentSignInWords.cjs",
];
const DEV_ONLY_PATTERN = /PreviewFixtures\.json$/;
// Text that exists only in development-only files (the sample learner's and family's ids).
const DEV_ONLY_TEXT = ["demo-learner-1", "sample-zanele"];

/** Bundled app modules (mobile-relative) from a Metro source map, sectioned or plain. */
function mapModules(map) {
  const sources = map.sources || (map.sections || []).flatMap((s) => s.map.sources || []);
  return [
    ...new Set(
      sources
        .filter((s) => !s.includes("node_modules"))
        .map((s) => s.replace(/^.*\/mobile\//, "").replace(/^\//, "")),
    ),
  ];
}

function scanModules(modules) {
  return modules
    .filter((m) => DEV_ONLY.includes(m) || DEV_ONLY_PATTERN.test(m))
    .map((m) => `development-only module ${m}`);
}

function scanBundle(raw, rules) {
  const findings = [];
  const text = decodeEscapes(raw);
  for (const t of DEV_ONLY_TEXT)
    if (text.includes(t)) findings.push(`development-only text "${t}"`);
  for (const s of rules.heldSteps)
    if (text.includes(s.text)) findings.push(`held lesson ${s.lesson}: "${s.text.slice(0, 60)}"`);
  const held = idPattern(rules.heldQuestions);
  if (held) for (const m of text.matchAll(held)) findings.push(`held question ${m[1]}`);
  const sup = idPattern(rules.superseded);
  if (sup) for (const m of text.matchAll(sup)) findings.push(`superseded question ${m[1]}`);
  const bank = idPattern(rules.bankIds);
  if (bank) {
    const hits = [...text.matchAll(bank)];
    hits.forEach((m, i) => {
      // From the object the id sits in (the last "{" before it, or the previous id) to the next id.
      const prev = i > 0 ? hits[i - 1].index + hits[i - 1][0].length : 0;
      const open = text.lastIndexOf("{", m.index);
      const start = Math.max(prev, open >= 0 && m.index - open <= 400 ? open : m.index);
      const end = Math.min(i + 1 < hits.length ? hits[i + 1].index : text.length, m.index + 800);
      const window = text.slice(start, m.index) + " " + text.slice(m.index + m[0].length, end);
      const k = window.match(MARKING);
      if (k) findings.push(`answer key next to bank question ${m[1]} (${k[1]})`);
    });
  }
  return [...new Set(findings)];
}

module.exports = {
  buildRules,
  scanBundle,
  scanModules,
  mapModules,
  decodeEscapes,
  DEV_ONLY,
  MIN_STEP,
};

if (require.main === module) {
  const requireMap = process.argv.includes("--require-map");
  const files = process.argv.slice(2).filter((a) => a !== "--require-map");
  if (files.length === 0) {
    console.error("usage: node scripts/review/store-bundle-scan.cjs <bundle.js> [...]");
    process.exit(2);
  }
  const rules = buildRules();
  if (rules.missingLessons.length) {
    console.error(`hold list names lessons not in the source: ${rules.missingLessons.join(", ")}`);
    process.exit(2);
  }
  let bad = 0;
  for (const f of files) {
    const text = fs.readFileSync(f, "utf8");
    if (text.length < 100000) {
      console.error(`${f}: too small to be the app bundle (${text.length} bytes)`);
      process.exit(2);
    }
    const found = scanBundle(text, rules);
    const mapFile = f + ".map";
    if (fs.existsSync(mapFile)) {
      const modules = mapModules(readJson(mapFile));
      if (!modules.includes("index.js")) {
        console.error(`${mapFile}: does not list the app's index.js; not this app's map`);
        process.exit(2);
      }
      found.push(...scanModules(modules));
    } else if (requireMap) {
      console.error(`${f}: no source map (${mapFile}); export with --source-maps`);
      process.exit(2);
    }
    console.log(`${f}: ${found.length === 0 ? "clean" : found.length + " finding(s)"}`);
    for (const x of found) console.log("  " + x);
    bad += found.length;
  }
  console.log(
    `rules: ${rules.heldSteps.length} held lesson steps, ${rules.heldQuestions.length} held questions, ` +
      `${rules.superseded.length} superseded ids, ${rules.bankIds.length} bank ids`,
  );
  process.exit(bad ? 1 : 0);
}
