// Maintainer-only comparison. Read pinned authoring data locally, never stage
// this script or any authoring data (including private transitions) in Expo.
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const { frame } = require("./synthetic.cjs");
const revision = "4173e3917469ead69bd05d74c6a46aa302487e99";
const path = "docs/specs/master-teaching-library/mtl5b/fr-006.scissors-review-2.json";
const ref = revision + ":" + path;
const git = (...args) => execFileSync("git", args, { cwd: __dirname, encoding: "utf8" });
assert.equal(git("rev-parse", ref).trim(), "b5085bc7b099308a32fb1b73ee00ae36a7dbd54a");
const source = JSON.parse(git("show", ref));
assert.equal(source.releaseAllowed, false);
for (const [step, id] of Object.entries({
  cut1: "remove-0",
  cut2: "remove-1",
  return1: "restore-0",
  return2: "restore-1",
  checked: "restored",
})) {
  const authored = source.frames.find((x) => x.id === id);
  for (const locale of ["en", "af"]) {
    const display = frame(step, locale);
    for (const field of ["struggleId", "skillId", "lessonId", "lessonRevision"])
      assert.equal(display[field], source[field]);
    assert.equal(display.stepId, authored.stepId);
    assert.deepEqual(display.math, authored.math);
    for (const o of display.objects) {
      const model = authored.objects.find((x) => x.id === o.id);
      assert.equal(o.parts, model.parts);
      assert.deepEqual(
        o.slots.flatMap((p, i) => (p ? [i] : [])),
        model.occupied,
      );
    }
    // For continue, the author's "to" is private routing, not a physical destination.
    if (authored.action.kind === "moveOne") {
      for (const key of ["kind", "from", "to"])
        assert.equal(display.action[key], authored.action[key]);
    }
  }
  console.log(id, "aligned");
}
