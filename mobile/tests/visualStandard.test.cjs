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
    let bytes = fs.readFileSync(path.join(__dirname, "..", file.slice(7)));
    if (file === "mobile/AdventureHome.js") {
      // The only allowed deviation from the approved home is this explicit font trial.
      // Reverse just the font tokens and import; every other byte must still match.
      bytes = Buffer.from(bytes.toString("utf8")
        .replace('import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";\n', "")
        .replace(/fontFamily: DISPLAY_(?:BOLD|SEMIBOLD)/g, 'fontFamily: "NunitoSans_800ExtraBold"'));
    }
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

test("Fredoka trial is restricted to preview UI, with original educational typography intact", () => {
  const typography = read("displayTypography.js");
  assert.match(typography, /process\.env\.EXPO_PUBLIC_PREVIEW_TOOLS === "1"/);
  assert.match(typography, /"Fredoka_700Bold" : "NunitoSans_800ExtraBold"/);
  assert.match(typography, /"Fredoka_600SemiBold" : "NunitoSans_800ExtraBold"/);
  assert.match(read("App.js"), /DISPLAY_TRIAL \? \{ Fredoka_600SemiBold, Fredoka_700Bold \}/);
  assert.match(read("AdventureHome.js"), /greetingText: \{[\s\S]*?fontFamily: DISPLAY_BOLD/);
  assert.match(read("AdventureHome.js"), /startText: \{[^}]*fontFamily: DISPLAY_SEMIBOLD/);
  for (const file of ["LivePractice.js", "LiveCheckup.js", "ReadingComprehension.js", "QuestionScreen.js", "LessonScreen.js"]) {
    assert.doesNotMatch(read(file), /displayTypography|Fredoka_/);
  }
  const pkg = JSON.parse(read("package.json"));
  const lock = JSON.parse(read("package-lock.json"));
  assert.equal(pkg.dependencies["@expo-google-fonts/fredoka"], lock.packages[""].dependencies["@expo-google-fonts/fredoka"]);
  assert.equal(lock.packages["node_modules/@expo-google-fonts/fredoka"].version, "0.4.1");
});
