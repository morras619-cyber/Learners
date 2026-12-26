const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { instructionEntries, instructionsForQuestion, instructionParts, joinInstructionParts } = require("../instructionsPresentation.cjs");
const { readingLayout, parsePassage, joinPassage, chrome } = require("../readingPassage.cjs");
const fixtures = require("../instructionsPreviewFixtures.json");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root,p),"utf8");
const e = instructionEntries[0];
const input = (q) => ({type:"tap",prompt:q.prompt,tap:{format:q.format,passage:{title:e.title,text:e.text}}});
test("Instructions pilot is exact frozen source and preserves all three question routes", () => {
  const r = JSON.parse(read("docs/mobile/reading-genre-audit/rg2/enghl.json")).records.find((x)=>x.passageId===e.passageId);
  const bank = JSON.parse(read(e.source));
  assert.equal(r.genre,"instructions");
  assert.deepEqual({title:e.title,text:e.text},bank.passages[e.key].en);
  assert.equal(createHash("sha256").update(JSON.stringify([e.title,e.text])).digest("hex"),r.passageSha256);
  assert.deepEqual([...e.questions,...e.held].map((q)=>q.id).sort(),r.questionIds.slice().sort());
  for (const q of [...e.questions,...e.held]) {
    const source = bank.questions.find((x)=>x.id===q.id);
    assert.equal(q.format,source.format);
    assert.equal(q.prompt,source.en.prompt);
    const layout = readingLayout(input(q),{allowInstructions:true});
    assert.equal(!!layout.instructions,e.questions.includes(q));
    assert.equal(joinPassage(layout),e.text);
    assert.equal(readingLayout(input(q)).instructions,undefined);
    assert.equal(instructionsForQuestion({...input(q),prompt:q.prompt+"!"},true),null);
    assert.equal(instructionsForQuestion({...input(q),tap:{...input(q).tap,passage:{title:e.title,text:e.text+"!"}}},true),null);
  }
  const f = fixtures[0];
  const q = bank.questions.find((x)=>x.id===f.id);
  assert.equal(f.prompt,q.en.prompt);
  assert.deepEqual(f.options,Object.entries(q.en.options).map(([key,text])=>({key,text})));
  assert.ok(!("answer" in f));
});
test("Instructions formatting retains original numbers, text, materials and unnumbered passages",()=>{
  const parts = instructionParts(parsePassage({title:e.title,text:e.text}));
  assert.equal(parts[0].kind,"materials");
  assert.equal(parts[0].label,"You need:");
  assert.equal(parts[1].kind,"steps");
  assert.deepEqual(parts[1].rows.map((r)=>r.number),["1.","2.","3.","4.","5.","6."]);
  assert.equal(joinInstructionParts(parts),e.text);
  const variants = ["Jy benodig:\n- papier\n- gom\n\n2. Vou die papier.\n4) Plak dit vas.","First wash your hands.\nThen dry them.","Steps:\n1. Start.\n2. Stop."];
  for(const text of variants) assert.equal(joinInstructionParts(instructionParts(parsePassage({title:"Example",text}))),text);
  assert.equal(instructionParts(parsePassage({title:"Example",text:variants[1]}))[0].kind,"plain");
});
test("Instructions reuses the approved shared board, existing reading controls and practice gates",()=>{
  assert.equal(chrome(0).instructionsBoard,"Instructions");
  assert.equal(chrome(1).instructionsBoard,"Instruksies");
  const renderer = read("mobile/InstructionsReading.js");
  assert.ok(renderer.includes("<InformationHeader"));
  assert.ok(renderer.includes("row.number"));
  assert.ok(renderer.includes("row.body"));
  assert.ok(renderer.includes('backgroundColor: "#FFB84D"'));
  assert.ok(read("mobile/ReadingComprehension.js").includes("<InstructionsPassage layout={layout} />"));
  assert.ok(read("mobile/LivePractice.js").includes("allowInstructions: view.noHints === false && !view.help"));
  assert.ok(read("mobile/DiaryPreviewLauncher.js").includes("instructionFixtures.map"));
});
