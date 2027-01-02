// Maintainer-only (MIF3.3). Builds the D2 review data (Grade 6 decimal fractions) from the
// script: each scene's words in English and Afrikaans, its pictures, and the right answer
// computed by decimal-script.cjs. It refuses a lesson that breaks a rule. The output holds the
// answers: it is a review tool, copied only into a temporary review project and never into a
// learner build (scripts/review/mtl-boundary.test.ts).
const assert = require("node:assert/strict");
const { writeFileSync } = require("node:fs");
const path = require("node:path");
const { lessons, REVISION } = require("../../docs/specs/master-teaching-library/mif3/d2-decimals.cjs");
const script = require("../../docs/specs/master-teaching-library/mif3/decimal-script.cjs");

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
      help: { say: pick(d.help.say, locale), show: d.help.show, why: d.help.why },
      after: d.after ?? null,
    });
  if (d.kind === "shade" || d.kind === "place")
    Object.assign(out, { target: d.target, done: pick(d.done, locale), offer: pick(d.offer, locale), shown: pick(d.shown, locale) });
  return out;
}

function task(t, locale) {
  const mix = t.type ? { longer: null, shorter: null } : script.mixUpsOf(t.ask, t.options);
  return {
    id: t.id,
    say: pick(t.say, locale),
    show: t.show,
    form: t.form,
    // Typed (the answer is the value in hundredths) or picked from options (its index). A
    // "write" question is typed as a decimal on a pad with a comma key.
    type: Boolean(t.type),
    pad: t.type && t.ask.kind === "write" ? "decimal" : t.type ? "whole" : null,
    options: t.type ? null : t.options,
    answer: script.taskAnswer(t),
    // Which wrong option fits "pick the longer" (DEC-001) or "pick the shorter" (DEC-002).
    longer: mix.longer,
    shorter: mix.shorter,
    // The CAPS-noted slip for a written decimal (12 hundredths as 0,012), or null.
    zeroSlip: script.zeroSlipOf(t),
  };
}

function build() {
  return {
    revision: REVISION,
    lessons: lessons().map((l) => {
      const problems = script.validateLesson(l);
      assert.deepEqual(problems, [], `${l.lessonId} breaks a rule`);
      const out = { lessonId: l.lessonId, intervention: l.intervention, strategyId: l.strategy, title: l.title };
      for (const locale of LOCALES)
        out[locale] = { scenes: l.scenes.map((s) => scene(s, locale)), tasks: l.tasks.map((t) => task(t, locale)) };
      return out;
    }),
  };
}

if (require.main === module) {
  const target = process.argv[2];
  assert.ok(target && path.isAbsolute(target), "usage: node d2-build.cjs /absolute/d2.json");
  writeFileSync(target, JSON.stringify(build()));
}
module.exports = { build };
