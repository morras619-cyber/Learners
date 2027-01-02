const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { dramaEntries, dramaRows, dramaSegments } = require("../dramaPresentation.cjs");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const hash = (s) => createHash("sha256").update(s).digest("hex");
// FD-0129 (1 January 2027): questions added to a registered passage later. They are sealed apart from
// the frozen registry and stay held until they get their own visual review.
const laterOn = new Map(JSON.parse(read("docs/mobile/reading-genre-audit/rg2/later-additions.json")).questions.map((r) => [r.passageId, r.questionSources]));
test("DR1–DR3: all 31 drama passages and 148 linked questions reconcile with the frozen registry", () => {
  const registry = ["enghl", "engfal", "afrhl", "afrfal"].flatMap((s) => JSON.parse(read("docs/mobile/reading-genre-audit/rg2/" + s + ".json")).records.filter((r) => r.genre === "drama"));
  assert.equal(dramaEntries.length, 31);
  assert.deepEqual(dramaEntries.map((e) => e.passageId).sort(), registry.map((r) => r.passageId).sort());
  const banks = new Map();
  const bank = (p) => { if (!banks.has(p)) banks.set(p, JSON.parse(read(p))); return banks.get(p); };
  let eligible = 0, held = 0;
  for (const e of dramaEntries) {
    const r = registry.find((x) => x.passageId === e.passageId);
    const later = laterOn.get(e.passageId) || [];
    const p = bank(e.source).passages[e.key][e.language];
    assert.deepEqual({title:e.title, text:e.text}, p);
    assert.equal(hash(JSON.stringify([p.title,p.text])), r.passageSha256, e.passageId);
    assert.deepEqual([...e.questions,...e.held].map((q) => q.id).sort(), [...new Set([...r.questionIds,...r.writtenQuestionIds,...later.map((q) => q.id)])].sort());
    for (const q of later) assert.ok(e.held.some((h) => h.id === q.id), q.id);
    const rows = dramaRows(e.text);
    assert.equal(rows.map((x) => x.speaker+x.rest).join("\n"), e.text);
    for (const row of rows) {
      assert.equal(dramaSegments(row.rest).map((x) => x.text).join(""), row.rest);
      if (/^(SOUND|KLANKEFFEK):/.test(row.raw)) assert.equal(row.kind, "sound");
      if (/^(Karakters|KARAKTERS|CHARACTERS):/.test(row.raw)) assert.equal(row.kind, "cast");
      if (/^TONEEL \d+$/.test(row.raw)) assert.equal(row.kind, "stage");
      if (/^LEBO and KIM:/.test(row.raw)) assert.equal(row.kind, "speech");
    }
    for (const q of [...e.questions,...e.held]) {
      const original = bank([...r.questionSources,...later].find((x) => x.id===q.id).source).questions.find((x) => x.id===q.id);
      assert.equal(q.prompt, original[e.language].prompt);
      assert.equal(q.format, original.format);
      const input = {type:"tap",prompt:q.prompt,tap:{format:q.format,passage:{title:e.title,text:e.text}}};
      const layout = readingLayout(input,{allowDrama:true});
      if (e.questions.includes(q)) {
        assert.equal(layout.drama,true,q.id);
        assert.equal(joinPassage(layout),e.text);
        assert.ok(!readingLayout(input)?.drama);
        eligible++;
      } else {
        assert.ok(!layout?.drama,q.id);
        held++;
      }
    }
  }
  assert.equal(eligible,91);
  // WUI3R (17 Dec 2026): questions integration added later are held until they get a visual review.
  assert.equal(held,54 + 3 + 7);
  assert.equal(dramaEntries.filter((e) => e.subtype==="radio").length,4);
  assert.equal(dramaEntries.filter((e) => e.subtype==="multi_scene_stage").length,1);
});
test("DR2: exact source labels use the approved theatre renderer; no new content or audio", () => {
  const samples = ["Karakters: A, B","TONEEL 2","SOUND: Wind.","KLANKEFFEK: Wind.","LEBO and KIM: (together) Yes."];
  assert.deepEqual(dramaRows(samples.join("\n")).map((r)=>r.kind),["cast","stage","sound","sound","speech"]);
  const renderer = read("mobile/DramaReading.js");
  assert.ok(renderer.includes('row.kind === "sound"'));
  assert.ok(renderer.includes("curtain-top.webp"));
  assert.ok(renderer.includes("top: -6"));
  assert.ok(read("mobile/DiaryPreviewLauncher.js").includes("dramaEntries.filter"));
});
