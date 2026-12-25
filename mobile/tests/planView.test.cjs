const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const v = require("../planView.cjs");
const { WORDS } = require("../planWords.cjs");

const days = [2, 3, 4, 5, 6, 7, 8].map((n) => ({
  day: "2026-03-0" + n,
  holiday: false,
  events: [],
  suggested: [],
}));
const calendar = { version: 1, today: "2026-03-04", week: "2026-03-02", days, study: null };

test("a calendar reply is checked before it is shown", () => {
  assert.equal(v.calendarView(calendar), calendar);
  for (const wrong of [
    null,
    { ...calendar, version: 2 },
    { ...calendar, days: days.slice(1) },
    { ...calendar, days: [{ ...days[0], events: [{ id: "x" }] }, ...days.slice(1)] },
    { ...calendar, study: { kind: "exam_cram", topics: [] } },
  ])
    assert.throws(() => v.calendarView(wrong), /invalid_response/);
});

test("Exam Centre replies are checked", () => {
  const exams = { version: 1, today: "2026-03-04", coming: [], carryOn: [], done: [], subjects: [] };
  assert.equal(v.examsView(exams), exams);
  assert.throws(() => v.examsView({ ...exams, coming: [{ title: "No id" }] }), /invalid_response/);
  assert.throws(() => v.examSubjectView({ version: 1, subject: {} }), /invalid_response/);
});

test("a test view must belong to the test that was asked for", () => {
  const view = { version: 1, id: "t1", index: 0, total: 2, completed: false, current: { type: "tap" } };
  assert.equal(v.testView(view, "t1"), view);
  assert.throws(() => v.testView(view, "t2"), /invalid_response/);
  assert.throws(() => v.testView({ ...view, current: null }, "t1"), /invalid_response/);
  assert.throws(
    () => v.testView({ ...view, current: { type: "written" } }, "t1"),
    /invalid_response/,
  );
});

test("marks waiting for a grown-up are said apart; a check needs no marks", () => {
  const answers = [
    { index: 0, prompt: "a", marks: 1, markedBy: "app" },
    { index: 1, prompt: "b", marks: 4, markedBy: "waiting" },
  ];
  const result = { version: 1, id: "t", kind: "full", marksAwarded: 1, marksTotal: 5, answers };
  assert.equal(v.waitingMarks(v.resultView(result, "t")), 4);
  assert.ok(v.resultView({ version: 1, id: "t", kind: "check" }, "t"));
});

test("days in words, in both languages, without the phone's own date words", () => {
  assert.equal(v.dayWords("2026-03-04", 0), "Wednesday 4 March");
  assert.equal(v.dayWords("2026-03-04", 1), "Woensdag 4 Maart");
  assert.equal(v.whenWords("2026-03-04", "2026-03-04", WORDS[0]), "Today");
  assert.equal(v.whenWords("2026-03-05", "2026-03-04", WORDS[1]), "Môre");
  assert.equal(v.whenWords("2026-04-01", "2026-03-04", WORDS[0]), "In 28 days");
});

test("topics are ticked and unticked, and never more than the server takes", () => {
  assert.deepEqual(v.toggle(["a"], "b"), ["a", "b"]);
  assert.deepEqual(v.toggle(["a", "b"], "a"), ["b"]);
  assert.deepEqual(v.toggle(["a"], "b", 1), ["a"]);
});

test("the test screen never shows a countdown, a hint or a mark before the end", () => {
  const source = fs.readFileSync(path.join(__dirname, "..", "LiveTest.js"), "utf8");
  assert.ok(!/setInterval|setTimeout|startedAt|onHint|onExample/.test(source));
  const asking = source.slice(source.indexOf("view.index === 0"));
  assert.ok(!/correct|marksAwarded|rightAnswer/.test(asking));
});

test("a result with the server's own words is checked; without them it is as before", () => {
  const result = { version: 1, id: "t", kind: "full", marksAwarded: 1, marksTotal: 1, answers: [] };
  const after = { score: "1 out of 1", lines: ["You did the whole test without hints."] };
  assert.ok(v.resultView(result, "t"));
  assert.ok(v.resultView({ ...result, after }, "t"));
  assert.throws(() => v.resultView({ ...result, after: {} }, "t"), /invalid_response/);
});

test("My Progress: a list in words, never an unknown state", () => {
  const item = { id: "i", topicId: "t", title: "Fractions", state: "alone", says: "I can" };
  const data = { version: 1, none: null, subjects: [{ code: "MATH", name: "Maths", items: [item] }] };
  assert.equal(v.progressView(data), data);
  data.subjects[0].items = [{ ...item, state: "weak" }];
  assert.throws(() => v.progressView(data), /invalid_response/);
});
