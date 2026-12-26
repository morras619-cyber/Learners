const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const entries = require("../newspaperReview.json");
const fixtures = require("../newspaperPreviewFixtures.json");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");
const { newspaperParts, joinNewspaperParts, newspaperGeometry, newspaperFlow } = require("../newspaperPresentation.cjs");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const e = entries[0];
const flags = { allowNewspaper: true, newspaperAssetsReady: true };
const input = (q) => ({ type: "tap", prompt: q.prompt, tap: { format: q.format, passage: { title: e.title, text: e.text } } });

test("pilot source and all four question identities match frozen registry", () => {
  assert.equal(entries.length, 35);
  const registry = JSON.parse(read("docs/mobile/reading-genre-audit/rg2/enghl.json"));
  const r = registry.records.find((r) => r.passageId === e.passageId);
  assert.equal(r.genre, "newspaper");
  assert.equal(r.runtimeEligible, false);
  const bank = JSON.parse(read(e.source));
  assert.deepEqual({ title: e.title, text: e.text }, bank.passages[e.key].en);
  assert.deepEqual(e.questions.map((q) => q.id), r.questionIds);
  for (const q of e.questions) {
    const original = bank.questions.find((x) => x.id === q.id);
    assert.equal(q.prompt, original.en.prompt);
    assert.equal(q.format, original.format);
    const layout = readingLayout(input(q), flags);
    assert.equal(layout.newspaper.art, "bottleGarden");
    assert.equal(joinPassage(layout), e.text);
    assert.equal(joinNewspaperParts(newspaperParts(layout)), e.text);
    assert.ok(!layout.poetry && !layout.story && !layout.diary && !layout.illustration);
  }
});
test("no image assets, no permission, or changed source fail closed", () => {
  const q = input(e.questions[0]);
  assert.equal(readingLayout(q, { allowNewspaper: true }).newspaper, undefined);
  assert.equal(readingLayout(q, { newspaperAssetsReady: true }).newspaper, undefined);
  assert.equal(readingLayout({ ...q, prompt: q.prompt + "!" }, flags).newspaper, undefined);
  assert.equal(readingLayout({ ...q, tap: { ...q.tap, passage: { title: e.title, text: e.text + "!" } } }, flags).newspaper, undefined);
});
test("image/text layout remains readable and reflows at narrow widths or large text", () => {
  assert.equal(newspaperGeometry(358, 1).beside, true);
  assert.equal(newspaperGeometry(288, 1).beside, false);
  assert.equal(newspaperGeometry(358, 1.5).beside, false);
  for (const width of [288, 320, 328, 330, 343, 358, 375, 393, 430, 600, 688]) {
    for (const scale of [1, 1.1, 1.5]) {
      const g = newspaperGeometry(width, scale);
      assert.ok(g.frameWidth > 0 && g.frameWidth <= width - 28);
      assert.equal(g.bitmapWidth + 12, g.frameWidth);
      assert.ok(Math.abs(g.bitmapHeight - g.bitmapWidth * 656 / 546) <= 0.5);
      if (g.beside) {
        assert.equal(g.textWidth + g.gap + g.frameWidth, g.innerWidth);
        assert.ok(g.textWidth >= 150);
      } else {
        assert.equal(g.textWidth, g.innerWidth);
      }
    }
  }
  const renderer = read("mobile/NewspaperReading.js");
  assert.ok(renderer.includes('resizeMode="contain"'));
  assert.ok(!renderer.includes('resizeMode="cover"'));
  assert.ok(renderer.includes("width: bitmapWidth, height: bitmapHeight"));
  assert.ok(renderer.includes("width: frameWidth"));
  assert.ok(renderer.includes("width: textWidth"));
});
test("preview uses the exact photo-purpose question with no marking key", () => {
  assert.equal(fixtures.length, 35);
  const f = fixtures[0];
  const q = JSON.parse(read(e.source)).questions.find((q) => q.id === f.id);
  assert.equal(f.prompt, q.en.prompt);
  assert.deepEqual(f.options, Object.entries(q.en.options).map(([key, text]) => ({ key, text })));
  assert.ok(!("answer" in f));
  assert.ok(read("mobile/DiaryPreviewLauncher.js").includes("newspaperAssetsReady: newspaperReady"));
  assert.ok(read("mobile/LivePractice.js").includes("newspaperAssetsReady: newspaperReady"));
  assert.ok(read("mobile/ReadingComprehension.js").includes("<NewspaperPassage"));
});
test("newspaper reuses approved shared board, diary foliage and one verified illustration", () => {
  const reader = read("mobile/NewspaperReading.js");
  const assets = read("mobile/assets/reading/newspaper/index.js");
  assert.ok(reader.includes("<PoetryHeader"));
  assert.ok(reader.includes("foliage-left.webp"));
  assert.ok(reader.includes("category-news.webp"));
  assert.ok(assets.includes('require("./newspaper-bottle-garden.webp")'));
  assert.ok(!assets.includes("newspaper-board-en"));
  assert.ok(!reader.includes("boardEn"));
});

test("metadata and caption are presentation-only and preserve the raw source", () => {
  const layout = readingLayout(input(e.questions[0]), flags);
  const parts = newspaperParts(layout);
  assert.equal(parts.location, "MTHATHA");
  assert.equal(parts.byline, "By Nomsa Khumalo");
  assert.equal(parts.captionText, "Learners water rows of spinach growing in cut plastic bottles.");
  assert.equal(joinNewspaperParts(parts), e.text);
  const renderer = read("mobile/NewspaperReading.js");
  assert.ok(renderer.includes("parts.location"));
  assert.ok(renderer.includes("parts.captionText"));
  assert.ok(renderer.includes('fontStyle: "italic"'));
  assert.ok(!renderer.includes("{parts.caption}"));
});

test("measured newspaper lines flow beside the picture, then continue at full width without losing text", () => {
  const body = ["First paragraph has four words.", "Second paragraph continues for several lines.", "Last paragraph."];
  const source = body.join("\n\n");
  const lines = ["First paragraph", "has four words.", "", "Second paragraph", "continues for", "several lines.", "", "Last paragraph."].map((text, i) => ({ text, y: i * 23, height: 23 }));
  const flow = newspaperFlow(body, lines, 115);
  assert.equal(flow.lead, "First paragraph has four words.\n\nSecond paragraph continues for");
  assert.equal(flow.lead + flow.rest, source);
  assert.equal(flow.measured, true);
  for (const height of [23, 46, 69, 92, 115, 138, 184, 230]) {
    const parts = newspaperFlow(body, lines, height);
    assert.equal(parts.lead + parts.rest, source);
  }
  const missing = newspaperFlow(body, [], 150);
  assert.equal(missing.lead + missing.rest, source);
  assert.ok(missing.lead.includes("Second paragraph"));
  const bad = newspaperFlow(body, [{ text: "bad", y: 0, height: 23 }], 150);
  assert.equal(bad.lead + bad.rest, source);
  assert.equal(bad.measured, false);
  assert.ok(read("mobile/NewspaperReading.js").includes("onTextLayout"));
});

test("all 35 newspaper records, 140 question decisions and fixed-size artwork slots match the frozen registry", () => {
  const audit = JSON.parse(read("docs/mobile/reading-genre-audit/rg3/newspaper-question-visual-audit.json"));
  const manifest = JSON.parse(read("mobile/assets/reading/newspaper/illustration-manifest.json"));
  const registries = ["enghl", "engfal", "afrhl", "afrfal"].flatMap((sub) =>
    JSON.parse(read("docs/mobile/reading-genre-audit/rg2/" + sub + ".json")).records.filter((r) => r.genre === "newspaper"));
  assert.equal(registries.length, 35);
  assert.equal(audit.decisions.length, 140);
  assert.equal(new Set(audit.decisions.map((d) => d.questionId)).size, 140);
  assert.equal(audit.decisions.filter((d) => d.status === "eligible").length, 110);
  assert.equal(audit.decisions.filter((d) => d.status === "held-existing").length, 10);
  assert.equal(audit.decisions.filter((d) => d.status === "written-path-unchanged").length, 20);
  assert.equal(manifest.dimensions.width, 546);
  assert.equal(manifest.dimensions.height, 656);
  assert.equal(manifest.passages.length, 35);
  assert.equal(new Set(manifest.passages.map((p) => p.filename)).size, 35);
  assert.equal(manifest.passages.filter((p) => p.status === "coming-soon").length, 34);
  assert.equal(fixtures.filter((f) => f.readingOnly).length, 6);
  let captionCount = 0;
  const { parsePassage } = require("../readingPassage.cjs");
  for (const entry of entries) {
    const r = registries.find((r) => r.passageId === entry.passageId);
    const bank = JSON.parse(read(entry.source));
    assert.deepEqual({title: entry.title, text: entry.text}, bank.passages[entry.key][entry.language]);
    assert.equal(r.runtimeEligible, false);
    const parsed = parsePassage({title: entry.title, text: entry.text});
    const parts = newspaperParts(parsed);
    assert.equal(joinNewspaperParts(parts), entry.text, entry.passageId);
    if (parts.captionText) captionCount++;
    assert.ok(parts.body.length);
    const decisions = audit.decisions.filter((d) => d.passageId === entry.passageId);
    assert.deepEqual(decisions.map((d) => d.questionId).sort(), r.questionSources.map((q) => q.id).sort());
    for (const d of decisions) {
      const q = JSON.parse(read(d.source)).questions.find((q) => q.id === d.questionId);
      const input = {type: "tap", prompt: q[entry.language].prompt, tap: {format: q.format, passage: {title:entry.title,text:entry.text}}};
      const l = readingLayout(input, flags);
      if (d.status === "eligible") {
        assert.equal(l.newspaper.art, entry.art);
        assert.equal(l.newspaper.language, entry.language);
        assert.equal(joinPassage(l), entry.text);
      } else {
        assert.equal(l?.newspaper, undefined);
      }
    }
    const f = fixtures.find((f) => f.source === entry.source && f.key === entry.key);
    assert.ok(f);
    const q = bank.questions.find((q) => q.id === f.id);
    assert.equal(f.prompt, q[entry.language].prompt);
    assert.ok(!("answer" in f));
    if (!f.readingOnly) assert.deepEqual(f.options, Object.entries(q[entry.language].options).map(([key,text])=>({key,text})));
  }
  assert.equal(captionCount, 9);
  const reader = read("mobile/NewspaperReading.js");
  assert.ok(reader.includes("Coming soon"));
  assert.ok(reader.includes("Binnekort"));
  assert.ok(reader.includes("width: bitmapWidth, height: bitmapHeight"));
});
