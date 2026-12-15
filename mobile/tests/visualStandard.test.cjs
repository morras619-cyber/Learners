const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const read = (name) => fs.readFileSync(path.join(__dirname, "..", name), "utf8");
test("approved dashboard source, core geometry and rendered art stay unchanged during PC1", () => {
  const baseline = JSON.parse(read("wraggies-dashboard-baseline.json"));
  for (const [file, expected] of Object.entries(baseline.files)) {
    // Shared modules are historical references, not permanently frozen APIs.
    if (!/^mobile\/(AdventureHome\.js|premiumGeometry\.cjs|brandTheme\.js|assets\/premium\/)/.test(file)) continue;
    const bytes = fs.readFileSync(path.join(__dirname, "..", file.slice(7)));
    const actual = crypto.createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
    assert.equal(actual, expected, file + " — update only after explicit home approval");
  }
});
test("practice centre retains actual curriculum, warning and unfinished sessions below subject selection", () => {
  const live = read("LiveLearningCentre.js");
  const subject = live.indexOf("<SubjectCarousel");
  const resume = live.indexOf("<OpenPractice");
  assert.ok(subject >= 0 && resume > subject);
  assert.match(live, /<PracticeCentreHeading lang=\{lang\} grade=\{profile.gradeNumber\}/);
  assert.match(live, /Prototype - content not yet teacher-reviewed/);
  assert.match(live, /onOpen=\{\(x\) => S\(x.code\)\}/);
  assert.match(read("LearningCentre.js"), /<PracticeCentreHeading lang=\{lang\} grade=\{grade\}/);
  assert.match(read("OpenPractice.js"), /onOpen\(round.sessionId\)/);
  assert.match(read("OpenPractice.js"), /round.index\}\/\{round.total/);
});
test("subject art and gold action face preserve single press target and swipe navigation", () => {
  const carousel = read("SubjectCarousel.js");
  assert.match(carousel, /<GraphicBackdrop source=\{graphics.gold\}/);
  assert.match(carousel, /i === index \? onOpen\(item\) : go\(i\)/);
  assert.match(carousel, /snapToInterval=\{step\}/);
  assert.match(carousel, /subjectArtKey\(item.code\)/);
  const face = carousel.slice(carousel.indexOf("function SubjectActionFace"), carousel.indexOf("const s = StyleSheet.create"));
  assert.doesNotMatch(face, /<Pressable|<GoldButton/);
  assert.match(read("PracticeCentreHeading.js"), /source=\{graphics.hanging\}/);
});
