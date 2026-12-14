// Approved reading artwork (docs/mobile/integration/18-reading-graphics-production-handoff.md).
// Checks the runtime files are the supplied ones, unchanged, and that the restricted pictures
// stay unused: the heritage picture must not stand in for a passage photo, and genre icons need
// a reliable genre from the server, which it does not send yet.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const mobile = path.join(__dirname, "..");
const folder = path.join(mobile, "assets", "reading");
const manifest = JSON.parse(
  fs.readFileSync(path.join(mobile, "..", "design", "reading-graphics", "manifest.json"), "utf8"),
);

// WebP header: RIFF....WEBP, then VP8X (extended, with canvas size) for these files.
function webpSize(buffer) {
  assert.equal(buffer.toString("ascii", 0, 4), "RIFF");
  assert.equal(buffer.toString("ascii", 8, 12), "WEBP");
  const chunk = buffer.toString("ascii", 12, 16);
  if (chunk === "VP8X") return [1 + buffer.readUIntLE(24, 3), 1 + buffer.readUIntLE(27, 3)];
  if (chunk === "VP8 ") return [buffer.readUInt16LE(26) & 0x3fff, buffer.readUInt16LE(28) & 0x3fff];
  if (chunk === "VP8L") {
    const bits = buffer.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
  }
  throw new Error("unknown WebP chunk " + chunk);
}

test("every runtime file matches the approved manifest (bytes and size)", () => {
  assert.equal(manifest.length, 9);
  assert.deepEqual(fs.readdirSync(folder).sort(), manifest.map((item) => item.file).sort());
  for (const item of manifest) {
    const buffer = fs.readFileSync(path.join(folder, item.file));
    assert.equal(buffer.length, item.bytes, item.file);
    assert.deepEqual(webpSize(buffer), [item.width, item.height], item.file);
  }
});

function sources(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory())
      return ["node_modules", "assets", "tests", "dist", ".expo"].includes(entry.name)
        ? []
        : sources(full);
    return /\.(js|cjs|mjs|jsx|ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

test("unapproved genre icons and the heritage picture remain unused", () => {
  const code = sources(mobile)
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  assert.ok(code.includes("assets/reading/reading-sign.webp"));
  assert.ok(code.includes("assets/reading/hint-bulb.webp"));
  for (const name of [
    "heritage-general",
    "category-news",
    "category-poetry",
    "category-weather",
  ])
    assert.ok(!code.includes(name), name + " must stay unused until approved for a context");
  const storyFiles = sources(mobile).filter((file) =>
    fs.readFileSync(file, "utf8").includes("category-story"),
  );
  assert.deepEqual(storyFiles, [path.join(mobile, "StoryReading.js")]);
});
