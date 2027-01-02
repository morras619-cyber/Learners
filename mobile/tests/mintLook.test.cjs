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
  const tables = []; // in the order of the file: every page, the practice page, the topic pages
  const known = {
    "react-native": { StyleSheet: { create: (styles) => (tables.push(styles), styles) } },
    "./displayTypography": { DISPLAY_SEMIBOLD: "Fredoka_600SemiBold" },
    "./SketchParts": {
      INK: "#115e55",
      INK_SOFT: "#3e5a55",
      OFF: {},
      OFF_TEXT: {},
      PAPER: "#fafaf6",
      TEXT: "#133f3a",
      useSketch: () => look,
    },
    "./softMint.cjs": require("../softMint.cjs"),
  };
  const module = { exports: {} };
  new Function("module", "exports", "require", code)(module, module.exports, (name) => known[name]);
  return { ...module.exports, tables, show: (value) => (look = value) };
}

test("switch off: the question pages keep exactly their own styles", () => {
  const { mintLook, practiceLook, topicLook, useLook: lookFor } = load();
  const old = { button: { minHeight: 48, backgroundColor: "gold" }, own: { padding: 3 } };
  for (const make of [mintLook, practiceLook, topicLook])
    assert.equal(lookFor(old, make(old)), old);
  assert.deepEqual(old, {
    button: { minHeight: 48, backgroundColor: "gold" },
    own: { padding: 3 },
  });
});

test("switch on: what a child taps is at least 48 high, and 64 for the youngest", () => {
  const { practiceLook, useLook: lookFor, show } = load();
  const old = { own: { padding: 3 } };
  const looks = practiceLook(old);
  for (const [grade, least] of [
    ["young", 64],
    ["middle", 48],
    ["senior", 48],
  ]) {
    show(grade);
    const s = lookFor(old, looks);
    assert.deepEqual(s.own, old.own, "a style without a new version stays");
    for (const name of ["button", "choice", "key", "check"]) {
      const { minHeight } = Object.assign({}, ...[s[name]].flat());
      assert.ok(minHeight >= least, `${grade} ${name}: ${minHeight}`);
    }
  }
});

test("every style name here is used by a page, so a misspelt one cannot keep the old style", () => {
  const { tables } = load();
  const mobile = path.join(__dirname, "..");
  const pages = fs
    .readdirSync(mobile)
    .filter((file) => file.endsWith(".js") && file !== "mintLook.js")
    .map((file) => fs.readFileSync(path.join(mobile, file), "utf8"));
  const using = (maker) => pages.filter((page) => maker.test(page));
  const users = [
    using(/from "\.\/mintLook"|useStyles \} from "\.\/LiveCheckup"/),
    using(/\bpracticeLook\(/),
    using(/\btopicLook\(/),
  ];
  assert.equal(tables.length, users.length);
  tables.forEach((table, i) => {
    assert.ok(Object.keys(table).length && users[i].length);
    for (const name of Object.keys(table))
      assert.ok(
        users[i].some((page) => new RegExp(`\\bs\\.${name}\\b`).test(page)),
        name,
      );
  });
});
