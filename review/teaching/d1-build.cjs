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

const LOCALES = ["en", "af"];
const pick = (text, locale) => (text ? text[locale] : undefined);

function scene(s, locale) {
  const d = s.do;
  const out = { id: s.id, phase: s.phase, say: pick(s.say, locale), show: s.show, kind: d.kind };
  if (d.kind === "ask")
    Object.assign(out, {
      options: d.options,
      answer: script.answerOf(d.question, s.show, d.options),
      right: pick(d.right, locale),
      reveal: pick(d.reveal, locale),
      help: { say: pick(d.help.say, locale), show: d.help.show },
      after: d.after ?? null,
    });
  if (d.kind === "makeTens") Object.assign(out, { each: d.each.map((e) => pick(e, locale)), done: pick(d.done, locale) });
  if (d.kind === "tapEach") out.done = pick(d.done, locale);
  return out;
}

function task(t, locale) {
  return {
    id: t.id,
    say: pick(t.say, locale),
    show: t.show,
    options: t.options,
    answer: script.answerOf(t.ask, t.show, t.options),
    // Which wrong answer shows the r2 face-value mix-up (null when the question cannot).
    face: script.faceValueOf(t.ask, t.options),
  };
}

function build() {
  return {
    revision: REVISION,
    lessons: lessons().map((l) => {
      const problems = script.validateLesson(l);
      assert.deepEqual(problems, [], `${l.lessonId} breaks a child-centred rule`);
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
