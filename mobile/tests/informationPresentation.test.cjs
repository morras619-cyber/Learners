const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const e = require("../informationReview.json")[0];
const fixture = require("../informationPreviewFixtures.json")[0];
const { readingLayout, joinPassage, chrome } = require("../readingPassage.cjs");
const { informationParts, joinInformationParts, informationGeometry, informationCaption, informationFlow } = require("../informationPresentation.cjs");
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
    assert.equal(informationCaption(parts.picture.text), "A huge tree with a thick grey trunk. Its short, bare branches look like roots.");
  }
  for (const q of e.held) {
    const source=bank.questions.find((s)=>s.id===q.id);
    assert.equal(readingLayout(input({prompt:source.en.prompt,format:source.format}),flags).information,undefined);
  }
  assert.equal(fixture.prompt,bank.questions.find((q)=>q.id===fixture.id).en.prompt);
  assert.ok(!("answer" in fixture));
});
test("responsive 5:4 illustration frame", () => {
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
});
test("native information reuses shared header and omits facts panel and purple badge", () => {
  const renderer=read("mobile/InformationReading.js");
  const reader=read("mobile/ReadingComprehension.js");
  assert.ok(renderer.includes("<PoetryHeader"));
  assert.ok(renderer.includes('resizeMode="contain"'));
  assert.ok(!renderer.includes("KeyFacts"));
  assert.ok(!renderer.includes("infoBadge"));
  assert.ok(renderer.includes("informationCaption(parts.picture.text)"));
  assert.ok(renderer.includes("onTextLayout={onLines}"));
  assert.ok(renderer.includes("flowStart: { gap: 0"));
  assert.ok(renderer.includes("flow.rest[0]?.continuation && <Section section={flow.rest[0]} />"));
  assert.ok(reader.includes("<InformationPassage"));
  assert.ok(!reader.includes("designReview"));
  assert.ok(!read("mobile/DiaryPreviewLauncher.js").includes("Key facts design review"));
  assert.ok(read("mobile/LivePractice.js").includes("informationAssetsReady: informationReady"));
  assert.equal(chrome(0).informationBoard,"Information");
  assert.equal(chrome(1).informationBoard,"Inligting");
});

test("measured line flow fills the gap without orphaning a heading or losing source words", () => {
  const sections = [{ heading: "First", body: "First paragraph." }, { heading: "Second", body: "More text fits beside the picture." }];
  const measurements = [
    { top: 0, bottom: 65, bodyY: 30, lines: [{ text: "First paragraph.", y: 0, height: 23 }] },
    { top: 73, bottom: 180, bodyY: 30, lines: [
      { text: "More text fits", y: 0, height: 23 },
      { text: "beside the", y: 23, height: 23 },
      { text: "picture.", y: 46, height: 23 },
    ] },
  ];
  const f = informationFlow(sections, measurements, 130);
  assert.equal(f.lead.length, 2);
  assert.equal(f.lead[1].heading, "Second");
  assert.equal(f.lead[1].body, "More text fits beside the");
  assert.equal(f.rest[0].heading, "");
  assert.equal(f.rest[0].continuation, true);
  assert.equal(f.rest[0].body, " picture.");
  // If the next line starts below the picture, it belongs in full-width text.
  const beforeNextLine = informationFlow(sections, measurements, 124);
  assert.equal(beforeNextLine.lead[1].body, "More text fits");
  assert.equal(beforeNextLine.rest[0].body, " beside the picture.");
  assert.equal(f.lead[1].body + f.rest[0].body, sections[1].body);
  const noRoom = informationFlow(sections, measurements, 100);
  assert.equal(noRoom.lead.length, 1);
  assert.deepEqual(noRoom.rest, sections.slice(1));
  assert.deepEqual(informationFlow(sections, [], 130).rest, sections.slice(1));
  const invalid = informationFlow(sections, [measurements[0], {...measurements[1], lines: [{ text: "wrong", y: 0, height: 23 }]}], 130);
  assert.deepEqual(invalid.rest, sections.slice(1));
  assert.equal(informationCaption("Één boom."), "Één boom.");
  assert.equal(informationCaption(""), "");
});

test("all 79 frozen information passages reconcile exactly and preserve their assessment routes", () => {
  const { informationEntries, informationMetadata } = require("../informationPresentation.cjs");
  const { parsePassage } = require("../readingPassage.cjs");
  const registry = ["enghl", "engfal", "afrhl", "afrfal"].flatMap((subject) =>
    JSON.parse(read("docs/mobile/reading-genre-audit/rg2/" + subject + ".json")).records.filter((r) => r.genre === "information"));
  assert.equal(informationEntries.length, 79);
  assert.deepEqual(informationEntries.map((x) => x.passageId).sort(), registry.map((x) => x.passageId).sort());
  const bankCache = new Map();
  const bank = (p) => { if (!bankCache.has(p)) bankCache.set(p, JSON.parse(read(p))); return bankCache.get(p); };
  let eligible = 0, held = 0;
  for (const entry of informationEntries) {
    const r = registry.find((item) => item.passageId === entry.passageId);
    assert.deepEqual({ title: entry.title, text: entry.text }, bank(entry.source).passages[entry.key][entry.language]);
    assert.deepEqual([...entry.questions, ...entry.held].map((q) => q.id).sort(), [...new Set([...r.questionIds, ...r.writtenQuestionIds])].sort());
    const parsed = parsePassage({ title: entry.title, text: entry.text });
    assert.ok(parsed, entry.passageId);
    const parts = informationParts({ ...parsed, information: informationMetadata(entry) });
    assert.equal(joinInformationParts(parts), entry.text);
    for (const q of [...entry.questions, ...entry.held]) {
      const source = bank(r.questionSources.find((x) => x.id === q.id).source).questions.find((x) => x.id === q.id);
      const question = { type: "tap", prompt: source[entry.language].prompt, tap: { format: source.format, passage: { title: entry.title, text: entry.text } } };
      const layout = readingLayout(question, flags);
      if (entry.questions.includes(q)) { assert.equal(layout?.information?.art, entry.art, q.id); eligible++; }
      else { assert.equal(layout?.information, undefined, q.id); held++; }
    }
  }
  assert.equal(eligible, 297);
  assert.equal(held, 21);
  assert.equal(informationEntries.filter((entry) => entry.art === "baobab").length, 1);
  const renderer = read("mobile/InformationReading.js");
  assert.ok(renderer.includes('af ? "Binnekort" : "Coming soon"'));
  assert.ok(renderer.includes("process_diagram"));
  assert.ok(read("mobile/DiaryPreviewLauncher.js").includes("informationEntries.filter"));
});
