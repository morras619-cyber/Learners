// MIF3.2R child-centred teaching script: the rules every scene must meet, and the answers,
// always computed from the pictures (never typed by an author).
//
// Founder requirements (21 December 2026, docs/standards/child-centred-teaching.md): one idea
// per screen; one short, natural sentence from the mascot; one picture; then one arrow or two or
// three picture answers; "I show you, we do it together, you try"; help is simpler, never
// longer; after a second wrong answer, an explanation of why, never a bare answer.
// Pure functions, no I/O: the review builder and the tests use them.

const PHASES = ["show", "together", "try"];
const PICTURES = ["blocks", "line", "digits", "sticks", "beads", "number"];
/** Grades 1-3 GUIDELINE (founder, 21 December 2026): aim for this many words in what the mascot
 * says (numbers do not count). Flexible: natural language and clarity come first, so a longer
 * line is listed for review (longLines), not refused. */
const MAX_WORDS = 6;
/** The hard ceiling: past this a line is no longer "one clear instruction". Explanations of why
 * (after a second wrong answer) may use up to HARD_MAX_WORDS. */
const HARD_MAX_WORDS = 14;
const MAX_SENTENCES = 2;
/** Each lesson's later questions must span at least this many forms, with typed answers among
 * them: one right multiple-choice answer never shows understanding (founder). */
const MIN_FORMS = 2;

/** The number a picture or answer stands for. */
function valueOf(m) {
  switch (m.kind) {
    case "blocks":
    case "sticks":
    case "beads":
      return m.tens * 10 + m.loose;
    case "line":
      return m.big * 10 + m.small;
    case "digits":
      return Number(m.digits);
    case "number":
      return m.n;
    default:
      throw new Error(`unknown picture ${m.kind}`);
  }
}

/** What the right answer is worth, from the question and the picture on the board. */
function targetOf(question, show) {
  switch (question.kind) {
    case "which":
      return question.n;
    case "howMany":
      return valueOf(show);
    case "digit": {
      // "What does the 2 in 23 mean?": 2 tens, worth 20.
      const d = Math.floor(question.number / 10);
      return question.place === "tens" ? d * 10 : question.number % 10;
    }
    case "count":
      // "How many big jumps to 28?": the tens digit counts the jumps.
      return question.place === "tens" ? Math.floor(question.number / 10) : question.number % 10;
    default:
      throw new Error(`unknown question ${question.kind}`);
  }
}

/** Index of the one right option. Throws unless exactly one option is worth the target. */
function answerOf(question, show, options) {
  const target = targetOf(question, show);
  const hits = options.map((o, i) => (valueOf(o) === target ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) throw new Error(`${hits.length} options are worth ${target}`);
  return hits[0];
}

/** The option that shows the r2 face-value mix-up (PV_DIGIT_FACE): the tens digit read as
 * ones. Only "what does the digit mean" questions can show it. */
function faceValueOf(question, options) {
  if (question.kind !== "digit" || question.place !== "tens") return null;
  const face = Math.floor(question.number / 10);
  const i = options.findIndex((o) => valueOf(o) === face);
  return i >= 0 ? i : null;
}

const words = (text) =>
  text
    .replace(/[’']/g, "")
    .split(/[^\p{L}]+/u)
    .filter(Boolean);
const numbersIn = (text) => (text.match(/\d+/g) ?? []).map(Number);
const sentences = (text) => text.split(/[.!?]+/).filter((s) => s.trim()).length;

/** Every number a picture shows, for the range check. */
function numbersOf(m) {
  const out = [valueOf(m)];
  if (m.digits) out.push(Number(m.digits));
  if (m.kind === "line") out.push(m.end);
  return out;
}

function checkPicture(m, where, max, problems) {
  if (!PICTURES.includes(m.kind)) problems.push(`${where}: unknown picture ${m.kind}`);
  for (const n of numbersOf(m))
    if (!(Number.isInteger(n) && n >= 0 && n <= max)) problems.push(`${where}: ${n} is outside 0 to ${max}`);
  if (m.kind === "line" && valueOf(m) > m.end) problems.push(`${where}: jumps go past the end of the line`);
  if (m.light && !m.digits && m.kind !== "digits") problems.push(`${where}: a glow needs its digit on screen`);
  if (m.count === "on" && !(m.loose > 0 || m.small > 0)) problems.push(`${where}: nothing to count on`);
  if (m.count === "all" && !(m.kind === "line" && m.big + m.small > 0)) problems.push(`${where}: "all" counts the jumps on a line`);
}

/** G5.1A: the screens where the child acts (taps the picture, the blocks or the digits, or
 * builds the number). Help is only offered on them, and the teacher points or encourages. */
const DOING = ["makeTens", "tapEach", "tapCount", "tapDigits", "build"];

/** How many things a counting picture counts, one per tap (0 when there is nothing to count). */
function countTotal(m) {
  if (m.kind === "blocks") return m.count === "ones" || m.count === "on" ? m.loose : m.count === "tens" ? m.tens : 0;
  if (m.kind === "line") return m.count === "on" ? m.small : m.count === "tens" ? m.big : m.count === "all" ? m.big + m.small : 0;
  return 0;
}

/** The rules for the three G5.1A doing screens. Every number they say is checked against the
 * picture, so a slip cannot teach a wrong number. */
function checkDoing(s, where, max, problems) {
  const d = s.do;
  const v = valueOf(s.show);
  if (d.kind === "tapCount") {
    if (!countTotal(s.show)) problems.push(`${where}: tap-counting needs something to count`);
    checkSay(d.done, `${where} done`, problems);
    if (d.done && !numbersIn(d.done.en).includes(v)) problems.push(`${where}: done must name ${v}`);
    if (d.after) {
      checkPicture(d.after, `${where} after`, max, problems);
      if (valueOf(d.after) !== v) problems.push(`${where}: the picture after counting must still show ${v}`);
      if (d.after.count || d.after.anim) problems.push(`${where}: the picture after counting stays still`);
    }
  } else if (d.kind === "tapDigits") {
    const tens = Math.floor(v / 10);
    const ones = v % 10;
    if (!(s.show.digits === String(v) && tens > 0 && ones > 0)) problems.push(`${where}: tapping digits needs a two-digit number on the picture`);
    checkSay(d.tens, `${where} tens`, problems);
    checkSay(d.ones, `${where} ones`, problems);
    checkSay(d.done, `${where} done`, problems);
    const has = (say, ns) => say && ns.every((n) => numbersIn(say.en).includes(n));
    if (!has(d.tens, [tens, tens * 10])) problems.push(`${where}: the tens line must name ${tens} and ${tens * 10}`);
    if (!has(d.ones, [ones])) problems.push(`${where}: the ones line must name ${ones}`);
    if (!has(d.done, [tens * 10, ones, v])) problems.push(`${where}: done must name ${tens * 10}, ${ones} and ${v}`);
  } else if (d.kind === "build") {
    const empty = (s.show.kind === "blocks" && s.show.tens === 0 && s.show.loose === 0) || (s.show.kind === "line" && s.show.big === 0 && s.show.small === 0);
    if (!empty) problems.push(`${where}: building starts from an empty picture`);
    if (!(Number.isInteger(d.target) && d.target > 0 && d.target <= max)) problems.push(`${where}: target ${d.target} is outside 1 to ${max}`);
    if (s.show.digits !== String(d.target)) problems.push(`${where}: the number to build must be on the picture`);
    if (s.show.kind === "line" && d.target > s.show.end) problems.push(`${where}: ${d.target} is past the end of the line`);
    checkSay(d.done, `${where} done`, problems);
    checkSay(d.over, `${where} over`, problems);
  }
  checkOffer(d, where, problems);
}

function checkSay(say, where, problems) {
  for (const lang of ["en", "af"]) {
    const text = say?.[lang];
    if (!text) {
      problems.push(`${where}: no ${lang}`);
      continue;
    }
    if (words(text).length > HARD_MAX_WORDS) problems.push(`${where} ${lang}: more than ${HARD_MAX_WORDS} words`);
    if (sentences(text) > MAX_SENTENCES) problems.push(`${where} ${lang}: more than ${MAX_SENTENCES} sentences`);
  }
  // A translation slip shows up as a different number.
  if (say?.en && say?.af && numbersIn(say.en).join() !== numbersIn(say.af).join())
    problems.push(`${where}: English and Afrikaans name different numbers`);
}

function checkQuestion(q, show, options, where, max, problems) {
  if (!(options.length >= 2 && options.length <= 3)) problems.push(`${where}: needs 2 or 3 answers`);
  options.forEach((o, i) => checkPicture(o, `${where} answer ${i + 1}`, max, problems));
  const values = options.map(valueOf);
  if (new Set(values).size !== values.length) problems.push(`${where}: two answers are worth the same`);
  try {
    answerOf(q, show, options);
  } catch (e) {
    problems.push(`${where}: ${e.message}`);
  }
}

/** Help is offered, never forced: the child taps for it, and Wraggies says what it shows. */
function checkOffer(d, where, problems) {
  checkSay(d.offer, `${where} offer`, problems);
  checkSay(d.shown, `${where} shown`, problems);
}

/** The answer to a later question: the right option, or the number to type. */
function taskAnswer(t) {
  return t.type ? valueOf(t.show) : answerOf(t.ask, t.show, t.options);
}

/** A typed number that shows the tens-and-ones mix-up: the digits added (11 for 38). */
function addedOf(t) {
  if (!t.type || !(t.show.tens > 0 && t.show.loose > 0)) return null;
  return t.show.tens + t.show.loose;
}

/** Lines longer than the guideline, for a reviewer to read (not an error). */
function longLines(lesson, locale = "en") {
  const out = [];
  const look = (say, where) => say && words(say[locale]).length > MAX_WORDS && out.push(`${where}: ${say[locale]}`);
  for (const s of lesson.scenes) {
    look(s.say, s.id);
    const d = s.do;
    for (const k of ["right", "reveal", "done", "offer", "shown", "tens", "ones", "over"]) look(d[k], `${s.id} ${k}`);
    look(d.help?.say, `${s.id} help`);
    (d.each ?? []).forEach((e, i) => look(e, `${s.id} ten ${i + 1}`));
  }
  return out;
}

/** Every rule a lesson breaks, as plain sentences. Empty means it passes. */
function validateLesson(lesson, { max = 50 } = {}) {
  const problems = [];
  const ids = new Set();
  let phase = 0;
  lesson.scenes.forEach((s, n) => {
    const where = `${lesson.lessonId} ${s.id}`;
    if (ids.has(s.id)) problems.push(`${where}: repeated id`);
    ids.add(s.id);
    const p = PHASES.indexOf(s.phase);
    if (p < 0) problems.push(`${where}: unknown phase ${s.phase}`);
    if (p < phase) problems.push(`${where}: goes back from "${PHASES[phase]}" to "${s.phase}"`);
    phase = Math.max(phase, p);
    checkSay(s.say, where, problems);
    checkPicture(s.show, where, max, problems);
    const d = s.do;
    if (d.kind === "ask") {
      checkQuestion(d.question, s.show, d.options, where, max, problems);
      checkSay(d.right, `${where} right`, problems);
      checkSay(d.reveal, `${where} reveal`, problems);
      checkSay(d.help?.say, `${where} help`, problems);
      if (d.help?.show) checkPicture(d.help.show, `${where} help`, max, problems);
      else problems.push(`${where}: help needs a picture`);
      // After a second wrong answer Wraggies explains why, while a picture demonstrates it.
      if (d.help?.why) {
        checkPicture(d.help.why, `${where} why`, max, problems);
        if (!d.help.why.count && !d.help.why.anim) problems.push(`${where}: the why picture must demonstrate (count or move)`);
      } else problems.push(`${where}: no why picture`);
      if (d.after) checkPicture(d.after, `${where} after`, max, problems);
    } else if (d.kind === "makeTens") {
      if (s.show.kind !== "blocks" || s.show.tens !== 0 || s.show.loose < 10)
        problems.push(`${where}: making tens needs at least 10 loose blocks`);
      else if (d.each.length !== Math.floor(s.show.loose / 10))
        problems.push(`${where}: one line for each ten made`);
      d.each.forEach((e, i) => checkSay(e, `${where} ten ${i + 1}`, problems));
      checkSay(d.done, `${where} done`, problems);
      checkOffer(d, where, problems);
    } else if (d.kind === "tapEach") {
      if (s.show.kind !== "blocks" || s.show.tens !== 0 || s.show.loose > 10)
        problems.push(`${where}: touch-counting needs up to 10 loose blocks`);
      checkSay(d.done, `${where} done`, problems);
      checkOffer(d, where, problems);
    } else if (["tapCount", "tapDigits", "build"].includes(d.kind)) {
      checkDoing(s, where, max, problems);
    } else if (d.kind === "finish") {
      if (n !== lesson.scenes.length - 1) problems.push(`${where}: finish must be last`);
    } else if (d.kind !== "next") problems.push(`${where}: unknown action ${d.kind}`);
  });
  if (lesson.scenes.at(-1)?.do.kind !== "finish") problems.push(`${lesson.lessonId}: no finish`);
  for (const ph of PHASES)
    if (!lesson.scenes.some((s) => s.phase === ph))
      problems.push(`${lesson.lessonId}: no "${ph}" part`);
  const tasks = lesson.tasks ?? [];
  for (const t of tasks) {
    const where = `${lesson.lessonId} ${t.id}`;
    checkSay(t.say, where, problems);
    checkPicture(t.show, where, max, problems);
    if (!t.form) problems.push(`${where}: no form`);
    if (t.type) {
      if (t.options) problems.push(`${where}: a typed answer has no options`);
      if (t.ask.kind !== "howMany") problems.push(`${where}: only "how many" can be typed`);
    } else checkQuestion(t.ask, t.show, t.options, where, max, problems);
  }
  if (tasks.length) {
    const forms = new Set(tasks.map((t) => t.form));
    if (forms.size < MIN_FORMS) problems.push(`${lesson.lessonId}: later questions need at least ${MIN_FORMS} forms`);
    if (!tasks.some((t) => t.type)) problems.push(`${lesson.lessonId}: later questions need a typed answer`);
  }
  return problems;
}

module.exports = {
  PHASES,
  DOING,
  countTotal,
  MAX_WORDS,
  HARD_MAX_WORDS,
  MIN_FORMS,
  valueOf,
  taskAnswer,
  addedOf,
  longLines,
  targetOf,
  answerOf,
  faceValueOf,
  validateLesson,
  words,
  // Shared with decimal-script.cjs (D2), so both demonstrations keep the same sentence rules.
  checkSay,
  checkOffer,
};
