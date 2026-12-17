const test = require("node:test");
const assert = require("node:assert/strict");
const { items, initial, transition } = require("../questionPreview.cjs");
test("all preview fractions have exactly one equivalent choice", () => {
  for (const q of items) {
    const [a, b] = q.base.split("/").map(Number);
    const matches = q.choices
      .map((v, i) => {
        const [c, d] = v.split("/").map(Number);
        return a * d === b * c ? i : -1;
      })
      .filter((i) => i >= 0);
    assert.deepEqual(matches, [q.correct]);
    assert.equal(q.hint.length, 2);
    assert.equal(q.explain.length, 2);
  }
});
test("check requires selection and locks answer; help remains recorded", () => {
  let s = initial();
  assert.equal(transition(s, { type: "check" }), s);
  s = transition(s, { type: "unsure" });
  assert.equal(s.help, 2);
  s = transition(s, { type: "select", value: 0 });
  s = transition(s, { type: "check" });
  assert.equal(s.checked, true);
  assert.equal(transition(s, { type: "select", value: 1 }), s);
  assert.equal(transition(s, { type: "next" }).help, 0);
});
test("completion and restart", () => {
  let s = initial();
  for (const q of items) {
    s = transition(s, { type: "select", value: q.correct });
    s = transition(s, { type: "check" });
    s = transition(s, { type: "next" });
  }
  assert.equal(s.done, true);
  assert.deepEqual(transition(s, { type: "restart" }), initial());
});
