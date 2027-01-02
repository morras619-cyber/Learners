const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { storyEntries, storyEntryForQuestion } = require("../storyPresentation.cjs");
const { readingLayout, joinPassage } = require("../readingPassage.cjs");
const { bannerSize } = require("../illustratedReadingLayout.cjs");
const art = require("../storyIllustrationRegistry.json");
const root = path.join(__dirname, "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const hash = (value) => createHash("sha256").update(value).digest("hex");
// FD-0129 (1 January 2027): questions added to a registered passage later. They are sealed apart from
// the frozen registry and stay held until they get their own visual review.
const laterOn = new Map(JSON.parse(read("docs/mobile/reading-genre-audit/rg2/later-additions.json")).questions.map((r) => [r.passageId, r.questionSources]));
test("SS1–SS3: all 290 stories match the frozen registry, preserve source and retain question routes", () => {
  const subjects = ["enghl", "engfal", "afrhl", "afrfal"];
  const registry = subjects.flatMap((s) => JSON.parse(read("docs/mobile/reading-genre-audit/rg2/" + s + ".json")).records.filter((r) => r.genre === "story"));
  assert.equal(storyEntries.length, 290);
  assert.deepEqual(storyEntries.map((e) => e.passageId).sort(), registry.map((r) => r.passageId).sort());
  const banks = new Map();
  const bank = (p) => { if (!banks.has(p)) banks.set(p, JSON.parse(read(p))); return banks.get(p); };
  let eligible = 0, held = 0;
  for (const e of storyEntries) {
    const r = registry.find((x) => x.passageId === e.passageId);
    const later = laterOn.get(e.passageId) || [];
    const p = bank(e.source).passages[e.key][e.language];
    assert.deepEqual({ title: e.title, text: e.text }, p);
    assert.equal(hash(JSON.stringify([p.title, p.text])), r.passageSha256, e.passageId);
    assert.equal(e.art, r.illustration || null);
    assert.deepEqual([...e.questions, ...e.held].map((q) => q.id).sort(), [...new Set([...r.questionIds, ...r.writtenQuestionIds, ...later.map((q) => q.id)])].sort());
    for (const q of later) assert.ok(e.held.some((h) => h.id === q.id), q.id);
    for (const q of [...e.questions, ...e.held]) {
      const source = bank([...r.questionSources, ...later].find((x) => x.id === q.id).source).questions.find((x) => x.id === q.id);
      assert.equal(q.prompt, source[e.language].prompt);
      assert.equal(q.format, source.format);
      const input = { type: "tap", prompt: q.prompt, tap: { format: q.format, passage: { title: e.title, text: e.text } } };
      if (e.questions.includes(q)) {
        assert.equal(storyEntryForQuestion(input, true)?.passageId, e.passageId, q.id);
        const layout = readingLayout(input, { allowStory: true, allowIllustration: true });
        assert.equal(layout.story, true, q.id);
        assert.equal(joinPassage(layout), e.text);
        assert.equal(layout.illustration || null, e.art, q.id);
        assert.equal(!!layout.storyPlaceholder, !e.art, q.id);
        if (!e.art) assert.equal(layout.storyLanguage, e.language);
        assert.ok(!readingLayout(input)?.story);
        eligible++;
      } else {
        assert.equal(storyEntryForQuestion(input, true), null, q.id);
        assert.ok(!readingLayout(input, { allowStory: true })?.story, q.id);
        held++;
      }
    }
  }
  assert.equal(eligible, 1458);
  // WUI3R (17 Dec 2026): questions integration added later are held until they get a visual review.
  assert.equal(held, 80 + 7 + 16);
  assert.equal(storyEntries.filter((e) => e.art).length, 30);
  assert.equal(storyEntries.filter((e) => !e.art).length, 260);
  assert.deepEqual(storyEntries.filter((e) => e.art).map((e) => e.art).sort(), art.filter((e) => e.filename !== "g4-engfal-ayandas-diary-v01.webp").map((e) => e.filename).sort());
});
test("SS4: all approved short-story assets are 1440 x 720 WebP and keep original hashes", () => {
  for (const e of storyEntries.filter((x) => x.art)) {
    const registered = art.find((x) => x.filename === e.art);
    const image = fs.readFileSync(path.join(root, "mobile/assets/story-illustrations", e.art));
    assert.equal(hash(image), registered.sha256);
    assert.equal(image.length, registered.bytes);
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    const type = image.toString("ascii", 12, 16);
    let w, h;
    if (type === "VP8 ") { w = image.readUInt16LE(26) & 0x3fff; h = image.readUInt16LE(28) & 0x3fff; }
    else if (type === "VP8X") { w = image.readUIntLE(24, 3) + 1; h = image.readUIntLE(27, 3) + 1; }
    else if (type === "VP8L") { const packed = image.readUInt32LE(21); w = (packed & 0x3fff) + 1; h = ((packed >>> 14) & 0x3fff) + 1; }
    assert.deepEqual([w, h], [1440, 720], e.art);
  }
  for (const width of [288, 320, 360, 393, 430, 720]) {
    const size = bannerSize(width, 16);
    assert.equal(size.height * 2, size.width);
    assert.ok(size.width <= 480 && size.width <= width - 32 - 26);
  }
  assert.ok(read("mobile/StoryReading.js").includes('layout.storyLanguage === "af" ? "Binnekort" : "Coming soon"'));
  assert.ok(read("mobile/DiaryPreviewLauncher.js").includes("storyEntries.filter"));
});
