// Maintainer-only (MIF3.2R). Builds the D1 review data from the child-centred script: each
// scene's words in English and Afrikaans, its pictures, and the right answer computed by
// child-script.cjs. It refuses a lesson that breaks a child-centred rule. The output holds the
// answers: it is a review tool, copied only into a temporary review project and never into a
// learner build (scripts/review/mtl-boundary.test.ts).
const assert = require("node:assert/strict");
const { writeFileSync } = require("node:fs");
const path = require("node:path");
const { lessons, REVISION } = require("../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs");
const script = require("../../docs/specs/master-teaching-library/mif3/child-script.cjs");
// G5.1: the teacher's pose for each scene is authored in the lesson and checked here.
const poses = require("../../docs/specs/master-teaching-library/mif3/teacher-poses.cjs");

const LOCALES = ["en", "af"];
const pick = (text, locale) => (text ? text[locale] : undefined);

function scene(s, locale) {
  const d = s.do;
  const out = { id: s.id, phase: s.phase, pose: s.pose, say: pick(s.say, locale), show: s.show, kind: d.kind };
  if (d.kind === "ask")
    Object.assign(out, {
      options: d.options,
      answer: script.answerOf(d.question, s.show, d.options),
      right: pick(d.right, locale),
      reveal: pick(d.reveal, locale),
      help: { say: pick(d.help.say, locale), show: d.help.show, why: d.help.why },
      after: d.after ?? null,
    });
  if (d.kind === "makeTens") out.each = d.each.map((e) => pick(e, locale));
  if (script.DOING.includes(d.kind))
    Object.assign(out, { done: pick(d.done, locale), offer: pick(d.offer, locale), shown: pick(d.shown, locale) });
  // G5.1A: tap to count (and the picture once counted), tap the digits, build the number.
  if (d.kind === "tapCount") Object.assign(out, { total: script.countTotal(s.show), after: d.after ?? null });
  if (d.kind === "tapDigits") Object.assign(out, { tens: pick(d.tens, locale), ones: pick(d.ones, locale) });
  if (d.kind === "build") Object.assign(out, { target: d.target, over: pick(d.over, locale) });
  return out;
}

function task(t, locale) {
  return {
    id: t.id,
    say: pick(t.say, locale),
    show: t.show,
    form: t.form,
    // Typed on a number pad (the answer is the number), or picked from options (its index).
    type: Boolean(t.type),
    options: t.type ? null : t.options,
    answer: script.taskAnswer(t),
    // Which wrong option shows the r2 face-value mix-up (null when the question cannot).
    face: t.type ? null : script.faceValueOf(t.ask, t.options),
    // A typed number that shows tens and ones added (11 for 38), or null.
    added: script.addedOf(t),
  };
}

function build() {
  return {
    revision: REVISION,
    // The fixed poses of the lesson's response frames (right, help, reveal).
    responsePoses: poses.RESPONSE_POSES,
    lessons: lessons().map((l) => {
      const problems = script.validateLesson(l);
      assert.deepEqual(problems, [], `${l.lessonId} breaks a child-centred rule`);
      assert.deepEqual(poses.checkPoses(l), [], `${l.lessonId} breaks a teacher-pose rule`);
      const out = { lessonId: l.lessonId, intervention: l.intervention, strategyId: l.strategy, title: l.title };
      for (const locale of LOCALES)
        out[locale] = { scenes: l.scenes.map((s) => scene(s, locale)), tasks: l.tasks.map((t) => task(t, locale)) };
      return out;
    }),
  };
}

if (require.main === module) {
  const target = process.argv[2];
  assert.ok(target && path.isAbsolute(target), "usage: node d1-build.cjs /absolute/d1.json");
  writeFileSync(target, JSON.stringify(build()));
}
module.exports = { build };
