const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const read = (name) => fs.readFileSync(path.join(__dirname, "..", name), "utf8");

test("approved Wraggies PNG assets are byte-exact, transparent and retain the original dimensions", () => {
  for (const [name, sha] of [
    ["Wraggies-Hero-Logo.png", "eb99defd4a44cab8344f86a9c56f6ac73f44223d"],
    ["Wraggies-Wordmark.png", "529ffe09e735df08ae904f98251bf79ef502be56"],
  ]) {
    const bytes = fs.readFileSync(path.join(__dirname, "../assets/brand", name));
    const hash = crypto.createHash("sha1");
    hash.update("blob " + bytes.length + "\0");
    hash.update(bytes);
    assert.equal(hash.digest("hex"), sha);
    assert.equal(bytes.readUInt32BE(16), 1774);
    assert.equal(bytes.readUInt32BE(20), 887);
    assert.equal(bytes[25], 6);
  }
});

test("both connected and local app paths render the approved brand without removing controls", () => {
  const logo = read("BrandLogo.js");
  assert.ok(logo.includes('require("./assets/brand/Wraggies-Hero-Logo.png")'));
  assert.ok(logo.includes('require("./assets/brand/Wraggies-Wordmark.png")'));
  assert.ok(logo.includes('resizeMode: "contain"'));
  assert.ok(logo.includes("accessibilityLabel={label}"));
  for (const name of ["App.js", "LiveLearner.js"]) {
    const source = read(name);
    assert.ok(source.includes("<BrandWordmark />"), name);
    assert.ok(!source.includes(">Learners</Text>"), name);
  }
  assert.ok(read("MobileAccess.js").includes("<BrandHero />"));
  assert.ok(read("DiaryPreviewLauncher.js").includes("<BrandHero />"));
  assert.ok(read("LiveLearner.js").includes("onPress={onLogout}"));
  assert.ok(read("MobileAccess.js").includes("onPress={login}"));
});


test("account card and logo share a compact responsive group", () => {
  const access = read("MobileAccess.js");
  const logo = read("BrandLogo.js");
  assert.match(access, /<View style=\{s\.accountGroup\}>\s*<BrandHero \/>\s*<View style=\{s\.card\}>/);
  assert.match(access, /accountGroup: \{[^}]*gap: 0/);
  assert.match(logo, /heroFrame: \{[^}]*aspectRatio: 2/);
  assert.match(logo, /hero: \{[^}]*height: "100%"/);
});

test("mobile action screens share the Wraggies gold and teal identity", () => {
  for (const name of ["MobileAccess.js", "App.js", "LiveLearner.js", "AdventureHome.js", "LiveLearningCentre.js", "LearningCentre.js", "QuestionScreen.js", "LivePractice.js", "SubjectOverview.js", "DiaryPreviewLauncher.js", "PreviewConnection.js", "LiveCheckup.js", "LessonScreen.js", "SubjectCarousel.js", "ReadingComprehension.js", "OpenPractice.js", "FractionExplorer.js"]) {
    const source = read(name);
    assert.ok(source.includes('import { WRAGGIES } from "./brandTheme";'), name);
    if (name === "AdventureHome.js") {
      // The dashboard delegates branded surfaces to the reusable native component system.
      assert.match(source, /import \{ GoldButton, WoodenSign, GradePlaque, premium,[^}]*\} from "\.\/PremiumUI";/);
      assert.match(source, /mission: \{ \.\.\.premium\.tealPanel, zIndex: 1 \}/);
      assert.match(source, /start: \{ \.\.\.premium\.goldButton \}/);
      assert.match(source, /<GoldButton onPress=/);
      const ui = read("PremiumUI.js");
      assert.match(ui, /import \{ WRAGGIES \} from "\.\/brandTheme";/);
      assert.match(ui, /goldButton: \{\s*backgroundColor: WRAGGIES\.gold/);
      assert.match(ui, /tealPanel: \{\s*backgroundColor: WRAGGIES\.teal/);
      assert.match(ui, /plaque: \{[^}]*backgroundColor: WRAGGIES\.gold/);
    } else {
      assert.ok(/WRAGGIES\.(gold|teal|softGold)/.test(source), name);
    }
  }
  const theme = read("brandTheme.js");
  assert.match(theme, /gold: "#FDCB7E"/);
  assert.match(theme, /teal: "#075353"/);
  const questions = read("QuestionScreen.js");
  assert.ok(questions.includes("#D5EDDA"));
  assert.ok(questions.includes("#FBE0D9"));
});
