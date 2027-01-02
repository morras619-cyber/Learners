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

const PAPER = { questions: 20, marks: 34, minutes: 40, sections: [], lines: ["Take your time."] };
const START = {
  version: 1,
  subjectCode: "MATH",
  term: 4,
  title: "End-of-year practice exam",
  covers: "Questions from the whole year's work",
  carryOn: null,
  paper: PAPER,
  showsDraft: true,
};

test("a subject's practice exams are checked; an older server sends none", () => {
  const subject = { version: 1, subject: { code: "MATH", name: "Maths" }, terms: [] };
  assert.equal(v.examSubjectView(subject), subject);
  const exam = { term: 4, title: "End-of-year practice exam", line: "Questions" };
  assert.ok(v.examSubjectView({ ...subject, exams: [] }));
  assert.ok(v.examSubjectView({ ...subject, exams: [exam] }));
  for (const exams of [null, [{ ...exam, term: 5 }], [{ ...exam, title: "" }], [{ term: 4 }]])
    assert.throws(() => v.examSubjectView({ ...subject, exams }), /invalid_response/);
});

test("a practice exam's start page must be the one asked for, and say what it is", () => {
  assert.equal(v.examStartView(START, "MATH", 4), START);
  const carryOn = { testId: "t", answered: 1, total: 20, line: "Carry on: 1 of 20 answered" };
  assert.ok(v.examStartView({ ...START, carryOn, paper: null }, "MATH", 4));
  for (const wrong of [
    null,
    { ...START, version: 2 },
    { ...START, term: 2 },
    { ...START, subjectCode: "NST" },
    { ...START, title: "" },
    { ...START, paper: null },
    { ...START, paper: undefined },
    { ...START, carryOn: { testId: "t" } },
    { ...START, paper: { ...PAPER, marks: "34" } },
    { ...START, paper: { ...PAPER, sections: [{ title: "Part 1" }] } },
    { ...START, paper: { ...PAPER, lines: [7] } },
  ])
    assert.throws(() => v.examStartView(wrong, "MATH", 4), /invalid_response/);
});

test("a practice exam in a list is named with its subject; no test is ever nameless", () => {
  const w = WORDS[0];
  const exam = { title: "June practice exam", subjectName: "Maths", examTerm: 2 };
  assert.equal(v.testName(exam, w), "Maths · June practice exam");
  assert.equal(v.testName({ ...exam, subjectName: null }, w), "June practice exam");
  // An older server: no examTerm.
  assert.equal(v.testName({ title: "June practice exam", subjectName: "Maths" }, w), "June practice exam");
  assert.equal(v.testName({ title: "Test 1", subjectName: "Maths", examTerm: null }, w), "Test 1");
  assert.equal(v.testName({ title: null, subjectName: "Maths", examTerm: null }, w), "Maths");
  assert.equal(v.testName({ title: null, subjectName: null, examTerm: null }, w), "Practice test");
});

test("a practice exam's question and result carry its name", () => {
  const view = { version: 1, id: "t1", index: 0, total: 2, completed: false, current: { type: "tap" } };
  assert.ok(v.testView({ ...view, exam: { title: "June practice exam", section: null, marks: 1 } }, "t1"));
  assert.throws(() => v.testView({ ...view, exam: {} }, "t1"), /invalid_response/);
  const result = { version: 1, id: "t", kind: "full", marksAwarded: 1, marksTotal: 1, answers: [] };
  assert.ok(v.resultView({ ...result, exam: { term: 2, title: "June practice exam" } }, "t"));
  assert.throws(() => v.resultView({ ...result, exam: { title: "x" } }, "t"), /invalid_response/);
});
