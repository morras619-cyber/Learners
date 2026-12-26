const test = require("node:test");
const assert = require("node:assert/strict");
const { diagnosticAnswer, checkupView, checkupEnd } = require("../liveCheckup.cjs");
test("diagnostic choices use server keys, never option positions", () => {
  const q = { type: "multiple_choice", choices: [{ key: "yes", label: "Yes" }] };
  assert.deepEqual(diagnosticAnswer(q, "yes"), { answer: "yes" });
  assert.equal(diagnosticAnswer(q, "0"), null);
});
test("not sure is a separate response, not a guessed answer", () => {
  assert.deepEqual(diagnosticAnswer(null, "", true), { answer: "", notSure: true });
});
test("numeric and fraction inputs keep the server marking contract", () => {
  assert.deepEqual(diagnosticAnswer({ type: "numeric" }, "42"), { answer: "42" });
  assert.equal(diagnosticAnswer({ type: "numeric" }, "1/2"), null);
  assert.deepEqual(diagnosticAnswer({ type: "fraction" }, "2 3/4"), { answer: "2 3/4" });
  assert.equal(diagnosticAnswer({ type: "fraction" }, "2"), null);
  assert.deepEqual(diagnosticAnswer({ type: "fraction", allowWhole: true }, "2"), { answer: "2" });
});
test("check-up view accepts server follow-ups and rejects foreign or teaching sessions", () => {
  const data = {
    version: 1,
    sessionId: "s",
    topicId: "t",
    kind: "checkup",
    help: null,
    index: 12,
    total: 14,
    completed: false,
    current: { type: "numeric" },
  };
  assert.equal(checkupView(data, "s", "t"), data);
  assert.throws(() => checkupView(data, "other", "t"));
  assert.throws(() => checkupView({ ...data, kind: "guided" }, "s", "t"));
  assert.throws(() => checkupView({ ...data, help: {} }, "s", "t"));
  assert.equal(
    checkupView({ ...data, completed: true, index: 14, current: null }, "s", "t").completed,
    true,
  );
});
test("the end of a check-up uses the server's words and leads on to practice only when offered", () => {
  const view = {
    end: { title: "Check-up finished!", lines: ["Thank you! Your answers help me teach you."] },
    practise: { label: "Now practise: Fractions", subjectCode: "MATH" },
  };
  assert.deepEqual(checkupEnd(view, 0), { ...view.end, practise: view.practise, stop: "Stop for now" });
  assert.equal(checkupEnd({ ...view, practise: undefined }, 0).practise, null);
  assert.equal(checkupEnd({ practise: { label: "" } }, 1).practise, null);
  // An older server: no words about how it went, and no promise.
  assert.deepEqual(checkupEnd({}, 1), {
    title: "Klaar!",
    lines: [],
    practise: null,
    stop: "Stop vir eers",
  });
});
