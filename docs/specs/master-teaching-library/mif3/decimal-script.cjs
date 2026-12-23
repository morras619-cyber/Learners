// MIF3.3 demonstration D2 (Grade 6 decimal fractions): the same child-centred rules as D1
// (child-script.cjs), for pictures of decimals. Every value is kept in HUNDREDTHS as a whole
// number (0,25 is 25; 0,5 is 50), so no rounding can creep in, and every right answer is
// computed from the pictures, never typed by an author.
//
// Scope (curriculum check, 21 December 2026; CAPS IP Mathematics 2011 p252, Grade 6 Term 2):
// decimals to two places only, written with the decimal comma. No thousandths, no rounding.
// Pure functions, no I/O.

const base = require("./child-script.cjs");

const PHASES = base.PHASES;
const PICTURES = ["grid", "grids", "dline", "dnum", "vs", "number"];

/** A decimal written with `p` places (1 or 2) and the decimal comma: dec(25) is "0,25". */
function dec(h, p = h % 10 === 0 ? 1 : 2) {
  const whole = Math.floor(h / 100);
  const part = String(h % 100).padStart(2, "0");
  return `${whole},${p === 1 ? part[0] : part}`;
}

/** A typed decimal ("0,45", ",45", "0,4", "0,40") in hundredths, or null if it is not one. */
function parseDec(text) {
  const m = /^(\d?),(\d{1,2})$/.exec(String(text).trim());
  if (!m) return null;
  return Number(m[1] || 0) * 100 + Number(m[2].padEnd(2, "0"));
}

/** The value a picture or answer stands for, in hundredths (a plain number is just a count). */
function valueOf(m) {
  switch (m.kind) {
    case "grid":
      return m.h;
    case "dnum":
      return m.h;
    case "dline":
      if (m.marks.length !== 1) throw new Error("a line with more than one dot has no single value");
      return m.marks[0];
    case "number":
      return m.n;
    default:
      throw new Error(`${m.kind} has no single value`);
  }
}

/** Decimal places a written number shows (0,5 shows 1; 0,50 and 0,25 show 2). */
const places = (m) => m.p ?? (m.h % 10 === 0 ? 1 : 2);

function targetOf(question, show, options) {
  switch (question.kind) {
    case "bigger":
      // "Which is bigger?": the option worth the most.
      return Math.max(...options.map(valueOf));
    case "which":
      return question.h;
    case "hundredths":
      // "How many hundredths is 0,3?": 30.
      return question.h;
    case "howMany":
    case "write":
      return valueOf(show);
    default:
      throw new Error(`unknown question ${question.kind}`);
  }
}

function answerOf(question, show, options) {
  const target = targetOf(question, show, options);
  const hits = options.map((o, i) => (valueOf(o) === target ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) throw new Error(`${hits.length} options are worth ${target}`);
  return hits[0];
}

/**
 * For "which is bigger" between written decimals: the wrong option that shows each r2 rule.
 * longer: picked the smaller number because it has more digits (DEC-001, 0,25 > 0,3).
 * shorter: picked the smaller number because it has fewer digits (DEC-002, 0,3 > 0,45).
 */
function mixUpsOf(question, options) {
  if (question.kind !== "bigger") return { longer: null, shorter: null };
  const right = answerOf(question, null, options);
  const out = { longer: null, shorter: null };
  options.forEach((o, i) => {
    if (i === right || o.kind !== "dnum") return;
    if (places(o) > places(options[right])) out.longer = i;
    if (places(o) < places(options[right])) out.shorter = i;
  });
  return out;
}

/** The answer to a later question: the right option, or the number to type (in hundredths). */
function taskAnswer(t) {
  return t.type ? targetOf(t.ask, t.show, null) : answerOf(t.ask, t.show, t.options);
}

/** A typed decimal that shows the CAPS-noted slip "12 hundredths written as 0,012" (p252). */
function zeroSlipOf(t) {
  if (!t.type || t.ask.kind !== "write") return null;
  const h = valueOf(t.show);
  return h % 10 === 0 ? null : `0,0${String(h).padStart(2, "0")}`;
}

function numbersOf(m) {
  switch (m.kind) {
    case "grid":
      return [m.h, ...(m.ghost != null ? [m.ghost] : [])];
    case "grids":
      return [m.a.h, m.b.h];
    case "vs":
      return [m.a.h, m.b.h];
    case "dline":
      return m.marks;
    case "dnum":
      return [m.h];
    default:
      return [];
  }
}

function checkPicture(m, where, problems) {
  if (!PICTURES.includes(m.kind)) return problems.push(`${where}: unknown picture ${m.kind}`);
  for (const h of numbersOf(m))
    if (!(Number.isInteger(h) && h >= 0 && h <= 100)) problems.push(`${where}: ${h} hundredths is outside 0 to 1`);
  for (const d of [m, m.a, m.b].filter((x) => x && x.p != null))
    if (d.p === 1 && d.h % 10 !== 0) problems.push(`${where}: ${d.h} hundredths cannot be written with one place`);
  if (m.kind === "number" && !(Number.isInteger(m.n) && m.n >= 0 && m.n <= 100))
    problems.push(`${where}: ${m.n} is outside 0 to 100`);
  if (m.kind === "dline") {
    if (m.zoom != null && !(Number.isInteger(m.zoom) && m.zoom >= 0 && m.zoom <= 9))
      problems.push(`${where}: the magnified view must be one tenth`);
    // The magnified view must contain the dot it explains (to scale, never stretched).
    // (A magnified view with no dots at all simply shows the hundredths of that tenth.)
    if (m.zoom != null && m.marks.length && !m.marks.some((h) => h >= m.zoom * 10 && h <= m.zoom * 10 + 10))
      problems.push(`${where}: no dot inside the magnified tenth`);
    if (m.count === "on" && m.zoom == null) problems.push(`${where}: counting hundredths needs the magnified view`);
  }
  if (m.count && !["grid", "dline"].includes(m.kind)) problems.push(`${where}: only a grid or a line can count`);
  if (m.kind === "grid" && m.count === "on" && m.h % 10 === 0 && m.h > 0 && m.ghost == null)
    problems.push(`${where}: nothing to count on`);
}

function checkQuestion(q, show, options, where, problems) {
  if (!(options.length >= 2 && options.length <= 3)) problems.push(`${where}: needs 2 or 3 answers`);
  options.forEach((o, i) => checkPicture(o, `${where} answer ${i + 1}`, problems));
  const values = options.map((o) => {
    try {
      return valueOf(o);
    } catch (e) {
      problems.push(`${where}: ${e.message}`);
      return NaN;
    }
  });
  if (new Set(values).size !== values.length) problems.push(`${where}: two answers are worth the same`);
  try {
    answerOf(q, show, options);
  } catch (e) {
    problems.push(`${where}: ${e.message}`);
  }
}

/** Every rule a lesson breaks, as plain sentences. Empty means it passes. */
function validateLesson(lesson) {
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
    base.checkSay(s.say, where, problems);
    checkPicture(s.show, where, problems);
    const d = s.do;
    if (d.kind === "ask") {
      checkQuestion(d.question, s.show, d.options, where, problems);
      base.checkSay(d.right, `${where} right`, problems);
      base.checkSay(d.reveal, `${where} reveal`, problems);
      base.checkSay(d.help?.say, `${where} help`, problems);
      if (d.help?.show) checkPicture(d.help.show, `${where} help`, problems);
      else problems.push(`${where}: help needs a picture`);
      if (d.help?.why) {
        checkPicture(d.help.why, `${where} why`, problems);
        if (!d.help.why.count && !d.help.why.anim) problems.push(`${where}: the why picture must demonstrate (count or move)`);
      } else problems.push(`${where}: no why picture`);
    } else if (d.kind === "shade") {
      // The child shades whole tenths on an empty grid; Wraggies only offers help.
      if (s.show.kind !== "grid" || s.show.h !== 0) problems.push(`${where}: shading starts on an empty grid`);
      if (!(d.target > 0 && d.target <= 100 && d.target % 10 === 0)) problems.push(`${where}: shade whole tenths`);
      base.checkSay(d.done, `${where} done`, problems);
      base.checkOffer(d, where, problems);
    } else if (d.kind === "place") {
      // The child puts a dot on the magnified tenth (a hundredth, not a whole tenth).
      if (s.show.kind !== "dline" || s.show.zoom == null || s.show.marks.length) problems.push(`${where}: placing starts on an empty magnified line`);
      else if (!(d.target > s.show.zoom * 10 && d.target < s.show.zoom * 10 + 10)) problems.push(`${where}: the place must be inside the magnified tenth`);
      base.checkSay(d.done, `${where} done`, problems);
      base.checkOffer(d, where, problems);
    } else if (d.kind === "finish") {
      if (n !== lesson.scenes.length - 1) problems.push(`${where}: finish must be last`);
    } else if (d.kind !== "next") problems.push(`${where}: unknown action ${d.kind}`);
  });
  // South African maths writes the decimal comma (CAPS, KABV); a point would teach the wrong form.
  if (/\d\.\d/.test(JSON.stringify([lesson.scenes, lesson.tasks ?? []])))
    problems.push(`${lesson.lessonId}: a decimal point; write the decimal comma`);
  if (lesson.scenes.at(-1)?.do.kind !== "finish") problems.push(`${lesson.lessonId}: no finish`);
  for (const ph of PHASES)
    if (!lesson.scenes.some((s) => s.phase === ph)) problems.push(`${lesson.lessonId}: no "${ph}" part`);
  const tasks = lesson.tasks ?? [];
  for (const t of tasks) {
    const where = `${lesson.lessonId} ${t.id}`;
    base.checkSay(t.say, where, problems);
    checkPicture(t.show, where, problems);
    if (!t.form) problems.push(`${where}: no form`);
    if (t.type) {
      if (t.options) problems.push(`${where}: a typed answer has no options`);
      if (!["howMany", "write", "hundredths"].includes(t.ask.kind)) problems.push(`${where}: this question cannot be typed`);
    } else checkQuestion(t.ask, t.show, t.options, where, problems);
  }
  if (tasks.length) {
    if (new Set(tasks.map((t) => t.form)).size < base.MIN_FORMS)
      problems.push(`${lesson.lessonId}: later questions need at least ${base.MIN_FORMS} forms`);
    if (!tasks.some((t) => t.type)) problems.push(`${lesson.lessonId}: later questions need a typed answer`);
    // Neither shortcut may pass: "pick the longer" (DEC-001) and "pick the shorter" (DEC-002,
    // and the over-correction a lesson can teach) must each fail at least one compare question.
    const compares = tasks.filter((t) => !t.type && t.ask.kind === "bigger").map((t) => mixUpsOf(t.ask, t.options));
    if (compares.length >= 2) {
      if (!compares.some((m) => m.longer != null)) problems.push(`${lesson.lessonId}: "pick the longer" passes every compare`);
      if (!compares.some((m) => m.shorter != null)) problems.push(`${lesson.lessonId}: "pick the shorter" passes every compare`);
    }
  }
  return problems;
}

module.exports = {
  dec,
  parseDec,
  valueOf,
  targetOf,
  answerOf,
  mixUpsOf,
  taskAnswer,
  zeroSlipOf,
  validateLesson,
  words: base.words,
  MAX_WORDS: base.MAX_WORDS,
  HARD_MAX_WORDS: base.HARD_MAX_WORDS,
};
