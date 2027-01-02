const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { transformSync } = require("esbuild");

// The look of the question pages, loaded without a phone: only the styles matter here.
function load() {
  const file = path.join(__dirname, "..", "mintLook.js");
  const code = transformSync(fs.readFileSync(file, "utf8"), { format: "cjs", loader: "jsx" }).code;
  let look = false;
  const known = {
    "react-native": { StyleSheet: { create: (styles) => styles } },
    "./displayTypography": { DISPLAY_SEMIBOLD: "Fredoka_600SemiBold" },
    "./SketchParts": { INK: "#115e55", INK_SOFT: "#3e5a55", OFF: {}, OFF_TEXT: {}, TEXT: "#133f3a", useSketch: () => look },
    "./softMint.cjs": require("../softMint.cjs"),
  };
  const module = { exports: {} };
  new Function("module", "exports", "require", code)(module, module.exports, (name) => known[name]);
  return { ...module.exports, show: (value) => (look = value) };
}

test("switch off: the question pages keep exactly their own styles", () => {
  const { mintLook, practiceLook, topicLook, useLook } = load();
  const old = { button: { minHeight: 48, backgroundColor: "gold" }, own: { padding: 3 } };
  for (const make of [mintLook, practiceLook, topicLook]) assert.equal(useLook(old, make(old)), old);
  assert.deepEqual(old, { button: { minHeight: 48, backgroundColor: "gold" }, own: { padding: 3 } });
});

test("switch on: what a child taps is at least 48 high, and 64 for the youngest", () => {
  const { practiceLook, useLook, show } = load();
  const old = { own: { padding: 3 } };
  const looks = practiceLook(old);
  for (const [grade, least] of [["young", 64], ["middle", 48], ["senior", 48]]) {
    show(grade);
    const s = useLook(old, looks);
    assert.deepEqual(s.own, old.own, "a style without a new version stays");
    for (const name of ["button", "choice", "key", "check"]) {
      const { minHeight } = Object.assign({}, ...[s[name]].flat());
      assert.ok(minHeight >= least, `${grade} ${name}: ${minHeight}`);
    }
  }
});
