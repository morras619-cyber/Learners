const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const e = require("../informationReview.json")[0];
const fixture = require("../informationPreviewFixtures.json")[0];
const { readingLayout, joinPassage, chrome } = require("../readingPassage.cjs");
const { informationParts, joinInformationParts, informationGeometry, informationLeadCount, informationReviewFacts } = require("../informationPresentation.cjs");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const input = (q) => ({type:"tap", prompt:q.prompt, tap:{format:q.format, passage:{title:e.title,text:e.text}}});
const flags = {allowInformation:true, informationAssetsReady:true};
test("Baobab source, headings, description and all four question decisions reconcile with frozen registry", () => {
  const bank = JSON.parse(read(e.source));
  const reg = JSON.parse(read("docs/mobile/reading-genre-audit/rg2/enghl.json")).records.find((r) => r.passageId === e.passageId);
  assert.equal(reg.genre, "information");
  assert.deepEqual({title:e.title,text:e.text}, bank.passages[e.key].en);
  assert.deepEqual([...e.questions,...e.held].map((q)=>q.id).sort(), [...reg.questionIds].sort());
  for (const q of e.questions) {
    const source = bank.questions.find((s)=>s.id===q.id);
    assert.equal(q.prompt,source.en.prompt);
    assert.equal(q.format,source.format);
    const layout = readingLayout(input(q),flags);
    assert.equal(layout.information.art,"baobab");
    const parts = informationParts(layout);
    assert.deepEqual(parts.sections.map((s)=>s.heading),e.headings);
    assert.equal(parts.picture.text,"a huge tree with a thick grey trunk. Its short, bare branches look like roots.");
    assert.equal(joinInformationParts(parts),e.text);
    assert.equal(joinPassage(layout),e.text);
    assert.equal(readingLayout(input(q),{allowInformation:true}).information,undefined);
    assert.equal(readingLayout({...input(q),prompt:q.prompt+"!"},flags).information,undefined);
    for (const fact of informationReviewFacts(parts)) assert.ok(e.text.includes(fact));
  }
  for (const q of e.held) {
    const source=bank.questions.find((s)=>s.id===q.id);
    assert.equal(readingLayout(input({prompt:source.en.prompt,format:source.format}),flags).information,undefined);
  }
  assert.equal(fixture.prompt,bank.questions.find((q)=>q.id===fixture.id).en.prompt);
  assert.ok(!("answer" in fixture));
});
test("responsive 5:4 illustration frame and whole-section flow", () => {
  for(const w of [288,320,328,358,361,393,430,600,688]) for(const scale of [1,1.1,1.5]) {
    const g=informationGeometry(w,scale);
    assert.ok(g.frameWidth<=w-28);
    assert.equal(g.bitmapWidth+12,g.frameWidth);
    assert.ok(Math.abs(g.bitmapHeight-g.bitmapWidth*480/600)<=0.5);
    if(g.beside) {
      assert.equal(g.textWidth+g.gap+g.frameWidth,g.innerWidth);
      assert.ok(g.textWidth>=150);
    }
  }
  assert.equal(informationGeometry(358,1).beside,true);
  assert.equal(informationGeometry(358,1.5).beside,false);
  assert.equal(informationLeadCount([90,210,340,480],180,4),2);
  assert.equal(informationLeadCount([90,210,340,480],100,4),1);
  assert.equal(informationLeadCount([90,210,340,480],470,4),4);
  assert.equal(informationLeadCount([],180,4),1);
});
test("native information reuses shared header and keeps key facts confined to explicit design review", () => {
  const renderer=read("mobile/InformationReading.js");
  const reader=read("mobile/ReadingComprehension.js");
  assert.ok(renderer.includes("<PoetryHeader"));
  assert.ok(renderer.includes('resizeMode="contain"'));
  assert.ok(renderer.includes("designReview && <KeyFacts"));
  assert.ok(reader.includes("<InformationPassage"));
  assert.ok(!reader.includes("designReview"));
  assert.ok(read("mobile/DiaryPreviewLauncher.js").includes("designReview"));
  assert.ok(read("mobile/LivePractice.js").includes("informationAssetsReady: informationReady"));
  assert.equal(chrome(0).informationBoard,"Information");
  assert.equal(chrome(1).informationBoard,"Inligting");
});
