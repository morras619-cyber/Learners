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
  if (data.study !== null) {
    if (!["study", "review", "test_day"].includes(data.study?.kind)) bad();
    list(data.study.topics, (t) => text(t?.id) && text(t.title));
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
  return data;
}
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
  if (data.current?.type === "written" && !text(data.current.written?.prompt)) bad();
  return data;
}
function resultView(data, testId) {
  if (data?.version !== 1 || data.id !== testId) bad();
  if (data.kind === "check") return data;
  if (!Number.isInteger(data.marksAwarded) || !Number.isInteger(data.marksTotal)) bad();
  list(data.answers, (a) => Number.isInteger(a?.index) && typeof a.prompt === "string");
  if (data.after) list(data.after.lines, text);
  return data;
}
const STATES = ["alone", "learning", "unknown"];
function progressView(data) {
  if (data?.version !== 1) bad();
  list(data.subjects, (x) => text(x?.code) && text(x.name) && Array.isArray(x.items));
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
  testView,
  resultView,
  waitingMarks,
  progressView,
  whenWords,
  dayWords,
  toggle,
};
