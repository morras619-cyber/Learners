// Maintainer-only (MIF3.4). Builds the D3 review data (Grade 7 whole-number operations) from the
// script: each scene's words in English and Afrikaans, its pictures, and the right answer
// computed by operation-script.cjs. Every number a picture shows is computed there too and
// attached to the picture (calc), so the player only displays it. It refuses a lesson that breaks
// a rule. The output holds the answers: it is a review tool, copied only into a temporary review
// project and never into a learner build (scripts/review/mtl-boundary.test.ts).
const assert = require("node:assert/strict");
const { writeFileSync } = require("node:fs");
const path = require("node:path");
const { lessons, REVISION } = require("../../docs/specs/master-teaching-library/mif3/d3-operations.cjs");
const script = require("../../docs/specs/master-teaching-library/mif3/operation-script.cjs");
const poses = require("../../docs/specs/master-teaching-library/mif3/teacher-poses.cjs");

const LOCALES = ["en", "af"];
const pick = (text, locale) => (text ? text[locale] : undefined);

/** The picture with everything it displays worked out by the script. D2 grids need nothing. */
function pic(m) {
  if (!m || !script.OPS_KINDS.includes(m.kind)) return m ?? null;
  return { ...m, calc: script.calcOf(m) };
}

function scene(s, locale) {
  const d = s.do;
  const out = { id: s.id, phase: s.phase, pose: s.pose, say: pick(s.say, locale), show: pic(s.show), kind: d.kind };
  if (d.kind === "ask")
    Object.assign(out, {
      options: d.options.map(pic),
      answer: script.answerOf(d.question, s.show, d.options),
      right: pick(d.right, locale),
      reveal: pick(d.reveal, locale),
      help: { say: pick(d.help.say, locale), show: pic(d.help.show), why: pic(d.help.why) },
      after: null,
    });
  if (d.kind === "work" || d.kind === "shade")
    Object.assign(out, {
      target: d.target ?? null,
      // How many parts the child works out, one tap each (D3 "work").
      parts: d.kind === "work" ? script.partsOf(s.show).length : null,
      done: pick(d.done, locale),
      offer: pick(d.offer, locale),
      shown: pick(d.shown, locale),
    });
  return out;
}

function task(t, lesson, locale) {
  return {
    id: t.id,
    say: pick(t.say, locale),
    show: pic(t.show),
    form: t.form,
    // Typed (the answer is the value in hundredths, so 42 is 4200 and 5,75 is 575) or picked
    // from options (its index). One pad for the whole lesson, so the keys never hint at an answer.
    type: Boolean(t.type),
    pad: t.type ? lesson.pad : null,
    long: true,
    options: t.type ? null : t.options.map(pic),
    answer: script.taskAnswer(t),
    // Which catalogue pattern each wrong option (index) or typed value (hundredths) fits.
    mixUps: script.mixUpsOf(t),
  };
}

function build() {
  return {
    revision: REVISION,
    responsePoses: poses.RESPONSE_POSES,
    lessons: lessons().map((l) => {
      assert.deepEqual(script.validateLesson(l), [], `${l.lessonId} breaks a rule`);
      const out = { lessonId: l.lessonId, intervention: l.intervention, strategyId: l.strategy, difficulty: l.difficulty, title: l.title, representation: l.representation };
      for (const locale of LOCALES)
        out[locale] = { scenes: l.scenes.map((s) => scene(s, locale)), tasks: l.tasks.map((t) => task(t, l, locale)) };
      return out;
    }),
  };
}

if (require.main === module) {
  const target = process.argv[2];
  assert.ok(target && path.isAbsolute(target), "usage: node d3-build.cjs /absolute/d3.json");
  writeFileSync(target, JSON.stringify(build()));
}
module.exports = { build };
