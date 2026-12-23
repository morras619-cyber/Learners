const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parsePassage, joinPassage, scriptLines } = require("../readingPassage.cjs");

test("explicit drama styling preserves every character", () => {
  const text = "KARAKTERS: Mia, Kabelo\n\n(Mia staan op.)\nMIA: (sag) Hallo.\nKABELO: Ja.";
  const layout = parsePassage({ title: "Die antwoorde (toneel)", text });
  assert.equal(layout.script, true);
  assert.equal(joinPassage(layout), text);
  for (const p of layout.paragraphs) {
    assert.equal(
      scriptLines(p.text)
        .map((line) => line.speaker + line.rest)
        .join("\n"),
      p.text,
    );
  }
  assert.equal(scriptLines("(Mia staan op.)")[0].stage, true);
  assert.equal(scriptLines("MIA: (sag) Hallo.")[0].speaker, "MIA:");
  assert.equal(parsePassage({ title: "Story", text }).script, false);
});
