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
      // Only the approved display typography and preview press feedback import may differ.
      // Reverse just the font tokens and import; every other byte must still match.
      bytes = Buffer.from(bytes.toString("utf8")
        .replace('import { PopPressable as Pressable } from "./PopPressable";\n', "")
        .replace("  Image,\n  StyleSheet,", "  Image,\n  Pressable,\n  StyleSheet,")
        .replace('import { DISPLAY_BOLD, DISPLAY_SEMIBOLD } from "./displayTypography";\n', "")
        .replace(/fontFamily: DISPLAY_(?:BOLD|SEMIBOLD)/g, 'fontFamily: "NunitoSans_800ExtraBold"'));
    }
    const actual = crypto.createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
    assert.equal(actual, expected, file + " — update only after explicit home approval");
  }
});
test("practice centre retains actual curriculum, warning and unfinished sessions below subject selection", () => {
  const live = read("LiveLearningCentre.js");
  const subject = live.indexOf("<PracticeSubjectGrid");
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
  assert.match(read("PracticeCentreHeading.js"), /source=\{artwork\}/);
});

test("approved Fredoka display typography is enabled in all builds, with original educational typography intact", () => {
  const typography = read("displayTypography.js");
  assert.match(typography, /export const DISPLAY_BOLD = "Fredoka_700Bold";/);
  assert.match(typography, /export const DISPLAY_SEMIBOLD = "Fredoka_600SemiBold";/);
  assert.doesNotMatch(typography, /DISPLAY_TRIAL|EXPO_PUBLIC_PREVIEW_TOOLS/);
  assert.match(read("App.js"), /useFonts\(\{[\s\S]*?NunitoSans_800ExtraBold,\s*Fredoka_600SemiBold,\s*Fredoka_700Bold,/);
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

test("pop feedback is preview-only, respects reduced motion and keeps native press targets", () => {
  const pop = read("PopPressable.js");
  assert.match(pop, /process\.env\.EXPO_PUBLIC_PREVIEW_TOOLS === "1"/);
  assert.match(pop, /const enabled = POP_PREVIEW && motion && !disabled/);
  assert.match(pop, /useLearningMotion\(\)/);
  assert.match(pop, /Animated\.createAnimatedComponent\(Pressable\)/);
  assert.match(pop, /toValue: 0\.96, duration: 65, useNativeDriver: true/);
  assert.match(pop, /Animated\.spring\(scale, \{ toValue: 1/);
  assert.match(pop, /onPressIn\?\.\(event\)/);
  assert.match(pop, /onPressOut\?\.\(event\)/);
  assert.doesNotMatch(pop, /setTimeout|onPress=\{/);
  for (const file of ["AdventureHome.js", "PremiumUI.js", "LiveLearner.js", "SubjectCarousel.js", "OpenPractice.js"]) {
    assert.match(read(file), /import \{ PopPressable as Pressable \} from "\.\/PopPressable"/);
  }
});

test("PC1-A approved heading preserves dynamic title and grade, with safe image fallback", () => {
  const heading = read("PracticeCentreHeading.js");
  assert.match(heading, /require\("\.\/assets\/practice-centre\/practice-heading\.webp"\)/);
  assert.match(heading, /1100 \/ 608/);
  assert.match(heading, /style=\{\[s\.art, \{ width: boardWidth, height: boardHeight \}\]\}/);
  assert.match(heading, /artFrame: \{ overflow: "hidden", flexShrink: 0 \}/);
  assert.doesNotMatch(heading, /StyleSheet\.absoluteFillObject/);
  assert.match(heading, /Math\.round\(boardWidth \/ RATIO\)/);
  assert.match(heading, /source\?\.width > 1/);
  assert.match(heading, /fontScale <= 1\.25/);
  assert.match(heading, /t\("Practice Centre", "Oefensentrum"\)/);
  assert.match(heading, /t\("Grade", "Graad"\) \+ " " \+ grade/);
  assert.match(heading, /fontFamily: DISPLAY_BOLD/);
  assert.match(heading, /fontFamily: DISPLAY_SEMIBOLD/);
  const bytes = fs.readFileSync(path.join(__dirname, "../assets/practice-centre/practice-heading.webp"));
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  assert.equal(bytes.toString("ascii", 12, 16), "VP8X");
  assert.ok(bytes[20] & 0x10, "Heading must retain transparency");
  assert.equal(bytes.readUIntLE(24, 3) + 1, 1100);
  assert.equal(bytes.readUIntLE(27, 3) + 1, 608);
});
