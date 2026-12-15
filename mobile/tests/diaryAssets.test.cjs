const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const folder = path.join(__dirname, "..", "assets", "reading", "diary");
const assets = [
  ["diary-sign-en.webp", 60016, "9ac203cac219223d8ec58981d8d873c422dfbc8aa608defa61e8246b8aa4eff9"],
  ["diary-sign-af.webp", 60646, "2bfe48b0d11d2126c957968fcfed17ca0e9ca6ba49658bd9fd01ae832dd22d21"],
  [
    "diary-binding-ring.webp",
    3696,
    "0407bf54381b4bdee28d78ec971d153351b76e357baab4f399ef8bcc7a682dfc",
  ],
  [
    "diary-paperclip.webp",
    13510,
    "d0382f69749161b5443c171cb757ef786dfd2bd41c0a201f23a071a7adeeadc2",
  ],
  ["diary-heart.webp", 11112, "56c7aa197a5c9559a00df0c6aa43680d333dbc5db88cbaa570366d9f96d10911"],
  [
    "diary-notebook-reference.webp",
    52022,
    "5a12f376fb6894b72ed72a56618e8182bc08e6d6b5eaf462dde09394b8a9362b",
  ],
];

test("all six D3 assets match the approved WebP bytes", () => {
  assert.deepEqual(
    fs
      .readdirSync(folder)
      .filter((name) => name.endsWith(".webp"))
      .sort(),
    assets.map(([name]) => name).sort(),
  );
  for (const [name, size, sha] of assets) {
    const data = fs.readFileSync(path.join(folder, name));
    assert.equal(data.length, size);
    assert.equal(createHash("sha256").update(data).digest("hex"), sha);
    assert.equal(data.toString("ascii", 0, 4), "RIFF");
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
  }
});

test("diary uses approved signs, rings and clip, not fixed page or placeholder artwork", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "DiaryReading.js"), "utf8");
  for (const name of [
    "diary-sign-en.webp",
    "diary-sign-af.webp",
    "diary-binding-ring.webp",
    "diary-paperclip.webp",
  ]) {
    assert.ok(source.includes(name));
  }
  assert.ok(!source.includes("diary-notebook-reference.webp"));
  assert.ok(!source.includes("diary-heart.webp"));
  assert.ok(source.includes("renderFrame="));
  assert.ok(source.includes("line.raw"));
});

test("diary retains the approved teal reading progress header", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "LivePractice.js"), "utf8");
  // Both real story banners and placeholders use the illustrated header, but diaries never do.
  assert.ok(source.includes("readingShown && (!!reading.illustration || reading.storyPlaceholder === true) && !reading.diary"));
  assert.ok(
    source.includes(
      'readingHeader: { paddingHorizontal: 16, paddingVertical: 4, backgroundColor: WRAGGIES.teal }',
    ),
  );
  assert.ok(source.includes('readingFill: { backgroundColor: WRAGGIES.gold }'));
  assert.ok(source.includes('import { WRAGGIES } from "./brandTheme";'));
  const theme = fs.readFileSync(path.join(__dirname, "..", "brandTheme.js"), "utf8");
  assert.match(theme, /teal: "#075353"/);
  assert.match(theme, /gold: "#FDCB7E"/);
  const preview = fs.readFileSync(path.join(__dirname, "..", "DiaryPreviewLauncher.js"), "utf8");
  assert.match(preview, /header: \{ backgroundColor: WRAGGIES\.teal,/);
  assert.match(preview, /fill: \{[^}]*backgroundColor: WRAGGIES\.gold/);
});
