const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const entries = require("../newspaperReview.json");
const fixtures = require("../newspaperPreviewFixtures.json");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");
const { newspaperParts, joinNewspaperParts, newspaperGeometry } = require("../newspaperPresentation.cjs");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const e = entries[0];
const flags = { allowNewspaper: true, newspaperAssetsReady: true };
const input = (q) => ({ type: "tap", prompt: q.prompt, tap: { format: q.format, passage: { title: e.title, text: e.text } } });

test("pilot source and all four question identities match frozen registry", () => {
  assert.equal(entries.length, 1);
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
        assert.ok(g.leadCount > 0);
      } else {
        assert.equal(g.leadCount, 0);
        assert.equal(g.textWidth, g.innerWidth);
      }
    }
  }
  assert.equal(newspaperGeometry(358, 1).leadCount, 1);
  const renderer = read("mobile/NewspaperReading.js");
  assert.ok(renderer.includes('resizeMode="contain"'));
  assert.ok(!renderer.includes('resizeMode="cover"'));
  assert.ok(renderer.includes("width: bitmapWidth, height: bitmapHeight"));
  assert.ok(renderer.includes("width: frameWidth"));
  assert.ok(renderer.includes("width: textWidth"));
});
test("preview uses the exact photo-purpose question with no marking key", () => {
  assert.equal(fixtures.length, 1);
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
