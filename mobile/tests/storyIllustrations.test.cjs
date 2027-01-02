const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { readingLayout, joinPassage, READING_FORMATS } = require("../readingPassage.cjs");
const { illustrationForQuestion } = require("../storyIllustrations.cjs");
const registry = require("../storyIllustrationRegistry.json");
const mobile = path.join(__dirname, "..");
const root = path.join(mobile, "..");
const hash = (value) => createHash("sha256").update(value).digest("hex");
const input = (e, q) => ({
  type: "tap",
  prompt: q.prompt,
  tap: { format: q.format, passage: { title: e.title, text: e.text } },
});

// FD-0129 (1 January 2027): questions added later keep the existing renderer, without a picture,
// until they get their own visual review.
const later = new Set(
  JSON.parse(
    fs.readFileSync(
      path.join(root, "docs/mobile/reading-genre-audit/rg2/later-additions.json"),
      "utf8",
    ),
  ).questions.flatMap((r) => r.questionSources.map((q) => q.id)),
);

test("registered approved files, current source text and supported tap questions", () => {
  assert.ok(registry.length >= 10);
  assert.equal(new Set(registry.map((e) => e.filename)).size, registry.length);
  const folder = path.join(mobile, "assets", "story-illustrations");
  assert.deepEqual(fs.readdirSync(folder).sort(), registry.map((e) => e.filename).sort());
  const component = fs.readFileSync(path.join(mobile, "StoryReading.js"), "utf8");
  let count = 0;
  for (const e of registry) {
    const b = JSON.parse(fs.readFileSync(path.join(root, e.source), "utf8"));
    const p = b.passages[e.key][e.language];
    assert.equal(e.title, p.title);
    assert.equal(e.text, p.text);
    assert.equal(hash(JSON.stringify([p.title, p.text])), e.exactContentSha256);
    const onPassage = b.questions.filter(
      (q) => q.passage === e.key && READING_FORMATS.has(q.format),
    );
    const sourceQs = onPassage.filter((q) => !later.has(q.id));
    for (const q of onPassage.filter((x) => later.has(x.id))) {
      const held = input(e, { format: q.format, prompt: q[e.language].prompt });
      assert.equal(readingLayout(held, { allowIllustration: true })?.illustration, undefined, q.id);
    }
    assert.deepEqual(
      e.questions,
      sourceQs.map((q) => ({
        id: q.id,
        prompt: q[e.language].prompt,
        format: q.format,
      })),
    );
    const image = fs.readFileSync(path.join(folder, e.filename));
    assert.equal(hash(image), e.sha256);
    assert.equal(image.length, e.bytes);
    assert.ok(image.length <= 153600);
    assert.equal(image.toString("ascii", 0, 4), "RIFF");
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
    assert.ok(component.includes('require("./assets/story-illustrations/' + e.filename + '")'));
    for (const q of e.questions) {
      const question = input(e, q);
      const layout = readingLayout(question, { allowIllustration: true });
      assert.equal(layout.story, true, q.id);
      assert.equal(layout.illustration, e.filename, q.id);
      assert.equal(joinPassage(layout), e.text);
      assert.equal(layout.title, e.title);
      assert.equal(readingLayout(question).illustration, undefined);
      assert.equal(
        readingLayout(question, { allowStory: true, allowIllustration: false }).illustration,
        undefined,
      );
      count++;
    }
  }
  assert.equal(
    count,
    registry.reduce((n, e) => n + e.questions.length, 0),
  );
  assert.ok(count >= 52);
});

test("unknown or altered content and unsupported formats never select a wrong banner", () => {
  for (const e of registry) {
    const q = e.questions[0];
    assert.equal(illustrationForQuestion(input(e, q), false), null);
    for (const changed of [
      input({ ...e, title: e.title + "!" }, q),
      input({ ...e, text: e.text + "!" }, q),
      input(e, { ...q, prompt: "Unreviewed question" }),
      input(e, { ...q, format: "spell" }),
    ]) {
      assert.equal(illustrationForQuestion(changed, true), null);
      assert.ok(!readingLayout(changed, { allowIllustration: true })?.illustration);
    }
  }
  assert.equal(illustrationForQuestion(null, true), null);
});

test("banner stays between live title and paragraphs; normal reading only; no answer API change", () => {
  const story = fs.readFileSync(path.join(mobile, "StoryReading.js"), "utf8");
  const frame = fs.readFileSync(path.join(mobile, "ReadingComprehension.js"), "utf8");
  const practice = fs.readFileSync(path.join(mobile, "LivePractice.js"), "utf8");
  const title = story.indexOf("{layout.title}");
  const banner = story.search(/<StoryBanner\s+key=/);
  const paragraphs = story.indexOf("layout.paragraphs.map");
  assert.ok(title >= 0 && title < banner && banner < paragraphs);
  assert.ok(story.includes("width: imageSize.width, height: imageSize.height"));
  assert.ok(story.includes("onError={() => setFailed(true)}"));
  assert.ok(frame.includes("<StoryPassage layout={layout} imageSize={imageSize} />"));
  assert.ok(practice.includes("allowIllustration: view.noHints === false"));
});
