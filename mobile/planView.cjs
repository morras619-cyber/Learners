/**
 * Checks the replies behind the phone's calendar, study plan, Exam Centre and practice tests, and
 * works out only what the screen shows (words for a day, whether an answer can be sent). The
 * server plans, chooses and marks everything; a malformed reply throws "invalid_response".
 */
const { answerFor, supported } = require("./livePractice.cjs");
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const bad = () => {
  throw Error("invalid_response");
};
const text = (v) => typeof v === "string" && v.length > 0;
const list = (v, ok) => (Array.isArray(v) && v.every(ok) ? v : bad());
const dayNumber = (day) => Date.parse(day + "T00:00:00Z") / 86400000;

function calendarView(data) {
  if (data?.version !== 1 || !DAY.test(data.today) || !DAY.test(data.week)) bad();
  list(data.days, (d) => DAY.test(d?.day) && Array.isArray(d.events) && Array.isArray(d.suggested));
  for (const d of data.days) {
    list(d.events, (e) => text(e?.id) && text(e.kind) && text(e.title));
    list(d.suggested, (s) => text(s?.subjectName) && Array.isArray(s.topics));
  }
  if (data.days.length !== 7) bad();
  // An older server does not send the page's own words.
  if (data.page) {
    if (!text(data.page.weekTitle) || !text(data.page.emptyWeek)) bad();
    const soon = data.page.comingUp;
    if (soon) {
      if (!text(soon.title) || !text(soon.none)) bad();
      list(soon.events, (e) => text(e?.id) && text(e.kind) && text(e.title) && DAY.test(e.day));
    }
  }
  if (data.study !== null) {
    if (!["study", "review", "test_day"].includes(data.study?.kind)) bad();
    const topics = (xs) =>
      list(xs, (t) => text(t?.id) && text(t.title) && (!t.step || (text(t.step.title) && text(t.step.open?.kind))));
    topics(data.study.topics);
    // The other paper of a shared session, or one round for the next paper. An older server sends none.
    const { also } = data.study;
    if (also) {
      if (!text(also.testTitle) || !DAY.test(also.testDay) || !text(also.subjectName)) bad();
      topics(also.topics);
    }
  }
  return data;
}
function examsView(data) {
  if (data?.version !== 1 || !DAY.test(data.today)) bad();
  list(data.coming, (t) => text(t?.eventId) && text(t.title) && DAY.test(t.day));
  list(data.carryOn, (t) => text(t?.testId));
  list(data.done, (t) => text(t?.testId) && DAY.test(t.day));
  list(data.subjects, (s) => text(s?.code) && text(s.name));
  return data;
}
function examSubjectView(data) {
  if (data?.version !== 1 || !text(data.subject?.code) || !text(data.subject.name)) bad();
  list(data.terms, (t) => Number.isInteger(t?.number) && Array.isArray(t.topics));
  for (const t of data.terms) list(t.topics, (x) => text(x?.id) && text(x.title));
  // The practice exams (LE4.02). A server from before them sends no list: nothing is said then.
  if (data.exams !== undefined)
    list(data.exams, (e) => isTerm(e?.term) && text(e.title) && text(e.line));
  return data;
}
const isTerm = (n) => Number.isInteger(n) && n >= 1 && n <= 4;
const count = (n) => Number.isInteger(n) && n >= 0;
/** The start page of the practice exam that was asked for: what the paper is, before it starts. */
function examStartView(data, code, term) {
  if (
    data?.version !== 1 ||
    data.subjectCode !== code ||
    data.term !== term ||
    !text(data.title) ||
    !text(data.covers)
  )
    bad();
  const { carryOn, paper } = data;
  if (carryOn !== null && (!text(carryOn?.testId) || !text(carryOn.line))) bad();
  if (paper !== null) {
    if (![paper?.questions, paper?.marks, paper?.minutes].every(count)) bad();
    list(paper.sections, (s) => text(s?.title) && count(s.questions) && count(s.marks));
    list(paper.lines, text);
    // An older server sends these among the lines.
    if (paper.tips !== undefined) list(paper.tips, text);
  }
  if (!carryOn && !paper) bad();
  return data;
}
/**
 * What a test is called in a list, as on the website: a practice exam with its subject, a recorded
 * test by its own name, and a test on the child's own topics by its subject.
 */
const testName = (t, w) =>
  (isTerm(t.examTerm)
    ? [t.subjectName, t.title].filter(text).join(" · ")
    : t.title || t.subjectName) || w.test.title;
function testView(data, testId) {
  if (
    data?.version !== 1 ||
    data.id !== testId ||
    !Number.isInteger(data.index) ||
    !Number.isInteger(data.total) ||
    data.index < 0 ||
    data.index > data.total ||
    typeof data.completed !== "boolean" ||
    (!data.completed && !data.current)
  )
    bad();
  if (data.exam && !text(data.exam.title)) bad();
  if (data.current?.type === "written" && !text(data.current.written?.prompt)) bad();
  return data;
}
function resultView(data, testId) {
  if (data?.version !== 1 || data.id !== testId) bad();
  if (data.kind === "check") return data;
  if (!Number.isInteger(data.marksAwarded) || !Number.isInteger(data.marksTotal)) bad();
  list(data.answers, (a) => Number.isInteger(a?.index) && typeof a.prompt === "string");
  if (data.after) list(data.after.lines, text);
  if (data.exam && (!text(data.exam.title) || !isTerm(data.exam.term))) bad();
  return data;
}
const STATES = ["alone", "learning", "unknown"];
function progressView(data) {
  if (data?.version !== 1) bad();
  list(data.subjects, (x) => text(x?.code) && text(x.name) && Array.isArray(x.items));
  // An older server does not send what the child did lately.
  if (data.did && (!text(data.did.title) || !Array.isArray(data.did.lines) || !data.did.lines.every(text))) bad();
  for (const x of data.subjects)
    list(x.items, (i) => text(i?.id) && text(i.topicId) && STATES.includes(i.state) && text(i.says));
  return data;
}
/** Marks still waiting for a grown-up; said apart, never counted as wrong (as the website). */
const waitingMarks = (r) =>
  r.answers.reduce((sum, a) => sum + (a.markedBy === "waiting" ? a.marks : 0), 0);

/** "Today", "Tomorrow", "In 3 days" (as the website's whenWords). */
function whenWords(day, today, w) {
  const n = dayNumber(day) - dayNumber(today);
  return n === 0 ? w.today : n === 1 ? w.tomorrow : w.inDays(n);
}
const DAYS = [
  ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ["Sondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrydag", "Saterdag"],
];
const MONTHS = [
  ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ["Januarie", "Februarie", "Maart", "April", "Mei", "Junie", "Julie", "Augustus", "September", "Oktober", "November", "Desember"],
];
/** "Friday 12 March" (written out here: not every phone has Afrikaans dates built in). */
function dayWords(day, lang) {
  const d = new Date(day + "T00:00:00Z");
  const i = lang ? 1 : 0;
  return `${DAYS[i][d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[i][d.getUTCMonth()]}`;
}
/** Tick or untick a topic, at most `max` (the request stays small). */
function toggle(chosen, id, max = 40) {
  if (chosen.includes(id)) return chosen.filter((x) => x !== id);
  return chosen.length < max ? [...chosen, id] : chosen;
}
module.exports = {
  answerFor,
  supported,
  calendarView,
  examsView,
  examSubjectView,
  examStartView,
  testName,
  testView,
  resultView,
  waitingMarks,
  progressView,
  whenWords,
  dayWords,
  toggle,
};
