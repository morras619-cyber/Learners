// A-SAF-2 (CAR1 SEC-20, NAV-03; handover rule 1.2): a store build has no sample learner, no local
// marking path and no answer data. The exported bundle itself is checked by
// scripts/review/store-bundle-scan.cjs in candidate-mobile-verification.yml; these tests pin the
// switches that keep the sample out.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const dir = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");

test("the app starts at real sign-in unless preview tools are on", () => {
  const index = read("index.js");
  assert.match(
    index,
    /process\.env\.EXPO_PUBLIC_PREVIEW_TOOLS === "1"\s*\?\s*require\("\.\/App"\)\.default\s*:\s*require\("\.\/StoreApp"\)\.default/,
  );
  assert.doesNotMatch(index, /import App from/);
  // Review finding 4: every local import of StoreApp.js, in any form, is a live module.
  const targets = [...read("StoreApp.js").matchAll(/(?:from|require\()\s*["'](\.\/[^"']+)["']/g)].map(
    (m) => m[1].replace(/^\.\//, ""),
  );
  assert.ok(targets.includes("MobileAccess"), targets.join(", "));
  const { DEV_ONLY } = require("../../scripts/review/store-bundle-scan.cjs");
  const sampleOnly = ["model.cjs", "daily.cjs", "previewProfile.cjs", "sampleQuestions.cjs", "sampleMissions.cjs"];
  for (const t of targets) {
    const names = [t, `${t}.js`, `${t}.cjs`, `${t}.json`];
    assert.ok(!names.some((n) => DEV_ONLY.includes(n) || sampleOnly.includes(n)), `StoreApp.js must not use ${t}`);
  }
});

test("the store app loads the same fonts as the sample app", () => {
  const fonts = (src) => src.match(/useFonts\(\{([\s\S]*?)\}\)/)[1].replace(/\s+/g, "");
  assert.equal(fonts(read("StoreApp.js")), fonts(read("App.js")));
});

test("every store and preview EAS profile leaves the sample out", () => {
  const eas = JSON.parse(read("eas.json"));
  assert.equal(eas.build.production.env.EXPO_PUBLIC_PREVIEW_TOOLS, "0");
  assert.equal(eas.build.preview.env.EXPO_PUBLIC_PREVIEW_TOOLS, "0");
});

test("without preview tools the sample questions and missions do not load", () => {
  const out = execFileSync(
    process.execPath,
    [
      "-e",
      `const m=require("./model.cjs");const d=require("./daily.cjs");` +
        `process.stdout.write(JSON.stringify({q:m.questions.length,c:m.centres.length,day:d.daily(),key:d.dayKey(new Date(2026,11,12))}))`,
    ],
    { cwd: dir, env: { ...process.env, EXPO_PUBLIC_PREVIEW_TOOLS: "0" } },
  ).toString();
  assert.deepEqual(JSON.parse(out), { q: 0, c: 6, day: null, key: "2026-12-12" });
});

test("the sample data lives only in its own preview-gated files", () => {
  for (const [file, gate] of [
    ["model.cjs", 'require("./sampleQuestions.cjs")'],
    ["daily.cjs", 'require("./sampleMissions.cjs")'],
  ]) {
    const src = read(file);
    assert.match(src, /process\.env\.EXPO_PUBLIC_PREVIEW_TOOLS === "1"/, file);
    assert.ok(src.includes(gate), file);
    assert.doesNotMatch(src, /correct:|\["2\/4", "1\/4", "3\/4"\]/, `${file} holds no answers`);
  }
});

// Review finding 2: the live learner always shows the live home (the sample mission screen in
// AdventureHome.js is only for live=false, which only the preview app renders).
test("the live learner renders the live home, never the sample one", () => {
  const live = read("LiveLearner.js");
  const homes = live.match(/<AdventureHome\b[^>]*>/g) || [];
  assert.ok(homes.length > 0);
  for (const h of homes) assert.match(h, /\blive\b/, h);
});

// Review finding 5: a file used only by development-only files is itself development-only, so a
// new preview file cannot be forgotten in the store-bundle scan's list.
test("every file used only by development-only files is on the development-only list", () => {
  const { DEV_ONLY } = require("../../scripts/review/store-bundle-scan.cjs");
  const devOnly = (f) => DEV_ONLY.includes(f) || /PreviewFixtures\.json$/.test(f);
  const files = fs.readdirSync(dir).filter((f) => /\.(js|cjs|json)$/.test(f));
  const resolve = (t) =>
    [t, `${t}.js`, `${t}.cjs`, `${t}.json`].find((n) => files.includes(n));
  const importers = new Map(files.map((f) => [f, []]));
  for (const f of files.filter((n) => /\.(js|cjs)$/.test(n))) {
    for (const m of read(f).matchAll(/(?:from|require\()\s*["']\.\/([^"'/]+)["']/g)) {
      const target = resolve(m[1]);
      if (target && target !== f) importers.get(target).push(f);
    }
  }
  const missed = files.filter((f) => {
    const by = importers.get(f);
    return !devOnly(f) && by.length > 0 && by.every(devOnly);
  });
  assert.deepEqual(missed, []);
});
