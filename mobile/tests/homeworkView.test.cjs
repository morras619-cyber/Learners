const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const h = require("../homeworkView.cjs");

test("the child's boxes become one answer, as on the website", () => {
  assert.equal(h.answerText("whole", [" 37 "]), "37");
  assert.equal(h.answerText("remainder", ["12", "3"]), "12 r 3");
  assert.equal(h.answerText("remainder", ["12", ""]), "12");
  assert.equal(h.answerText("fraction", ["1", "3", "4"]), "1 3/4");
  assert.equal(h.answerText("fraction", ["", "3", "4"]), "3/4");
  assert.equal(h.answerText("fraction", ["2", "", ""]), "2");
  assert.equal(h.answerText("fraction", ["", "", ""]), "");
  for (const boxes of Object.values(h.BOXES)) assert.ok(boxes.length <= 3);
});

test("a sign goes in where the child is typing, and never past the limit", () => {
  assert.equal(h.insertSign("2413", { start: 2, end: 2 }, "+", 40), "24+13");
  assert.equal(h.insertSign("24", null, "×", 40), "24×");
  assert.equal(h.insertSign("24-13", { start: 2, end: 3 }, "−", 40), "24−13");
  assert.equal(h.insertSign("1234", { start: 4, end: 4 }, "+", 4), "1234");
});

test("replies are checked; a kind 'not now' is always readable", () => {
  const no = { version: 1, ok: false, say: "Finish it first." };
  for (const view of [h.readView, h.exampleView, h.markView]) {
    assert.equal(view(no), no);
    for (const wrong of [null, {}, { version: 1, ok: true }, { version: 2, ok: false, say: "x" }])
      assert.throws(() => view(wrong), /invalid_response/);
  }
  const read = { version: 1, ok: true, shown: "24 + 13", answer: "whole" };
  assert.equal(h.readView(read), read);
  assert.throws(() => h.readView({ ...read, answer: "essay" }), /invalid_response/);
  const example = { version: 1, ok: true, prompt: "?", steps: [{ say: "a", lines: [] }], topic: null };
  assert.equal(h.exampleView(example), example);
  assert.throws(() => h.exampleView({ ...example, steps: [] }), /invalid_response/);
  assert.throws(() => h.homeworkView({ version: 1, words: {}, signs: [], maxLength: 40 }));
});

test("the homework screen stores nothing on the phone", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "LiveHomework.js"), "utf8");
  assert.ok(!/SecureStore|AsyncStorage|deviceStorage|console\./.test(source));
});

test("the button back to what is still open: only a whole, known offer", () => {
  const no = { version: 1, ok: false, say: "You still have a check-up open." };
  const open = { kind: "checkup", id: "s", topicId: "t", subjectCode: "MATH", label: "Finish it now" };
  assert.equal(h.openDoor({ ...no, open }), open);
  assert.ok(h.openDoor({ ...no, open: { ...open, kind: "test", topicId: null } }));
  for (const wrong of [undefined, null, {}, { ...open, kind: "x" }, { ...open, topicId: null }, { ...open, label: "" }])
    assert.equal(h.openDoor({ ...no, open: wrong }), null);
  assert.equal(h.openDoor({ version: 1, ok: true, open }), null);
});
