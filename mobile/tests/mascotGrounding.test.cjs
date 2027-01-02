const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const {
  WELCOME_BASE, welcomeSink, MASCOT_BASE, SINK, BREATH, DESK, boxBottom, deskBottomPercent, slimBottom,
} = require("../mascotGrounding.cjs");

const root = path.join(__dirname, "..");
const blob = (file) => {
  const bytes = fs.readFileSync(path.join(root, file));
  return crypto.createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
};

test("STB1: grounding covers all ten mascots and was measured from the current portraits", () => {
  const source = fs.readFileSync(path.join(root, "mascotAssets.js"), "utf8");
  const names = [...source.matchAll(/^ {2}(\w+): \{$/gm)].map((m) => m[1]);
  assert.equal(names.length, 10);
  assert.deepEqual(Object.keys(MASCOT_BASE).sort(), names.sort());
  for (const [name, base] of Object.entries(MASCOT_BASE)) {
    assert.equal(
      blob(`assets/mascots/optimised/${name}-neutral.webp`),
      base.blob,
      `${name}: portrait changed, measure its transparent margin again`,
    );
    assert.ok(base.gap >= 0 && base.gap < 0.2 && base.half > 0 && base.half < 0.5);
  }
});

test("home: all ten welcoming buddies meet the card, measured from the current paintings", () => {
  assert.deepEqual(Object.keys(WELCOME_BASE).sort(), Object.keys(MASCOT_BASE).sort());
  for (const [name, base] of Object.entries(WELCOME_BASE)) {
    assert.equal(blob(`assets/mascots/poses/${name}/welcoming.webp`), base.blob, `${name}: measure again`);
    // The feet go 1 to 3 points behind the card at every size the home uses.
    for (const size of [106, 116, 139, 180, 206]) {
      const behind = welcomeSink(name, size) - base.gap * size;
      assert.ok(behind >= 1 && behind <= 3, `${name} ${size}`);
    }
  }
});

test("STB1: every mascot's visible body sits the same depth behind the ledge", () => {
  for (const [name, base] of Object.entries(MASCOT_BASE)) {
    // Visible bottom = box bottom + transparent gap; it must end SINK below the ledge.
    const visible = boxBottom(name) + base.gap;
    assert.ok(Math.abs(visible + SINK) < 1e-9, name);
  }
});

test("STB1: idle breathing never lifts a mascot off the ledge, even in the smallest box", () => {
  // The slim strip's 72-point box is the smallest; the full desk box is at least 0.38 x 320.
  for (const size of [72, 0.38 * 320, 0.38 * 550]) {
    assert.ok(SINK * size - BREATH >= 4, `size ${size}`);
  }
  for (const name of Object.keys(MASCOT_BASE)) {
    const points = -slimBottom(name, 72);
    assert.ok(points - MASCOT_BASE[name].gap * 72 >= SINK * 72 - 1, name);
  }
});

test("STB1: the full-desk offset is a proportion of the scene, not a per-phone number", () => {
  const area = (1 - DESK.ledge) * 1;
  for (const name of Object.keys(MASCOT_BASE)) {
    const pct = Number(deskBottomPercent(name).replace("%", "")) / 100;
    const box = (DESK.width * DESK.aspect) / area;
    assert.ok(Math.abs(pct - boxBottom(name) * box) < 1e-4, name);
  }
  const desk = fs.readFileSync(path.join(root, "PracticeDesk.js"), "utf8");
  assert.match(desk, /bottom: deskBottomPercent\(buddyName\(buddy\)\)/);
  assert.match(desk, /bottom: slimBottom\(buddyName\(buddy\), SLIM_BUDDY\)/);
  assert.doesNotMatch(desk, /bottom: "-6%"/);
  assert.match(desk, new RegExp(`width: "${DESK.width * 100}%", aspectRatio: 1`));
  assert.match(desk, new RegExp(`bottom: "${(DESK.ledge * 100).toFixed(1)}%"`));
});
