const { test } = require("node:test");
const assert = require("node:assert/strict");
const { start, update } = require("../workshop.cjs");
const play = (...actions) => actions.reduce(update, start);
test("either half can be split first and the other stays interactive", () => {
  for (const side of ["gold", "cream"]) {
    const first = play(side);
    assert.equal(first.half, side);
    assert.equal(update(first, side), first);
    assert.deepEqual(update(first, side === "cream" ? "gold" : "cream"), play("next"));
    assert.deepEqual(update(first, "next"), play("next"));
  }
  assert.equal(play("next").phase, "explain");
});
test("matching requires a check, feedback resets on adjustment, and a retry can succeed", () => {
  for (let n = 0; n <= 8; n++) {
    const match = play("next", "next", ...Array(n).fill("more"));
    assert.equal(match.phase, "match");
    assert.equal(match.eighths, n);
    assert.equal(match.tip, null);
    const checked = update(match, "next");
    if (n === 6) {
      assert.equal(checked.phase, "complete");
      assert.equal(update(checked, "less"), checked);
    } else {
      assert.equal(checked.tip, n < 6 ? "short" : "long");
      assert.equal(update(checked, n < 6 ? "more" : "less").tip, null);
    }
    assert.deepEqual(update(checked, "restart"), start);
  }
  assert.equal(play("next", "next", "less").eighths, 0);
  assert.equal(
    play("next", "next", ...Array(10).fill("more"), "next", "less", "less", "next").phase,
    "complete",
  );
});
