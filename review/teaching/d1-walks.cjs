// Maintainer-only (MIF3.2). Builds the D1 review data: the three draft D1 lessons projected to
// renderer envelopes (mtl.review-frame/1 and mtl.review-independent/1), each accepted by
// envelope.cjs, with the branch to follow after each response so the reviewer can try the
// lesson as a child would. Like walks.cjs it reads private authoring material and is never
// copied into a review bundle; only its JSON output is, and only into a temporary review
// project. The output holds the routes and expected answers: it is a review tool, never part
// of a learner build (scripts/review/mtl-boundary.test.ts).
const assert = require("node:assert/strict");
const { writeFileSync } = require("node:fs");
const path = require("node:path");
const { projectFrame, projectIndependent } = require("../../docs/specs/master-teaching-library/mtl5b/consolidate.cjs");
const { lessons } = require("../../docs/specs/master-teaching-library/mif3/d1-place-value.cjs");
const { screenFor } = require("./d1Envelope.cjs");
const { applyAction, PHYSICAL } = require("./d1Transitions.cjs");

const LOCALES = ["en", "af"];
const strip = (models) => JSON.stringify(models.map(({ label, ...rest }) => rest));

function prepare(lesson) {
  return { ...lesson, independentTaskIds: lesson.tasks.map((t) => t.id) };
}

function buildLesson(raw, locale) {
  const lesson = prepare(raw);
  const index = new Map(lesson.frames.map((f, i) => [f.id, i]));
  const frames = lesson.frames.map((f) => {
    const env = projectFrame(lesson, f.id, locale);
    assert.ok(screenFor(env), `${lesson.lessonId}/${f.id}/${locale} rejected by the validator`);
    return env;
  });
  const go = lesson.frames.map((f, i) => {
    const r = f.route;
    if (r.kind === "finish") return { finish: true };
    if (r.kind === "next") {
      assert.ok(index.has(r.frameId), `${lesson.lessonId}/${f.id}: unknown next ${r.frameId}`);
      if (PHYSICAL.includes(f.action.kind))
        assert.equal(
          strip(lesson.frames[index.get(r.frameId)].models),
          strip(applyAction(f.models, frames[i].action)),
          `${lesson.lessonId}/${f.id}: the result of the action differs from ${r.frameId}`,
        );
      return { next: index.get(r.frameId) };
    }
    assert.equal(r.kind, "choice");
    const options = {};
    for (const c of f.action.choices)
      options[c.id] = index.get(c.id === r.correctOptionId ? r.onCorrect : r.onOther);
    assert.ok(Object.values(options).every((v) => v !== undefined), `${lesson.lessonId}/${f.id}: route`);
    return { options, unmarked: !!r.unmarked, expected: r.unmarked ? null : r.correctOptionId };
  });
  // Every frame can be reached from the entry frame.
  const seen = new Set();
  const visit = (i) => {
    if (seen.has(i)) return;
    seen.add(i);
    const g = go[i];
    if (g.next !== undefined) visit(g.next);
    if (g.options) Object.values(g.options).forEach(visit);
  };
  visit(index.get(lesson.entryFrame));
  assert.equal(seen.size, frames.length, `${lesson.lessonId}/${locale}: unreachable frames`);
  const tasks = lesson.tasks.map((t) => {
    const env = projectIndependent(lesson, t.id, locale);
    assert.equal(screenFor(env), "independent");
    // A mix-up can only be shown by an answer the child can actually give with this keypad.
    for (const [code, v] of Object.entries(t.shows)) {
      const typeable = t.response.input === "yes-no" ? ["yes", "no"].includes(v) : /^\d+$/.test(v);
      assert.ok(typeable && v !== t.response.answer, `${lesson.lessonId}/${t.id}: ${code} "${v}" cannot be shown`);
    }
    return { envelope: env, purpose: t.purpose, expected: t.response.answer, shows: t.shows };
  });
  return { entry: index.get(lesson.entryFrame), frames, go, tasks };
}

function build() {
  return {
    schema: "mif3.d1-review/1",
    reviewOnly: true,
    lessons: lessons().map((l) => {
      const out = { lessonId: l.lessonId, strategyId: l.strategyId, title: l.title };
      for (const locale of LOCALES) out[locale] = buildLesson(l, locale);
      return out;
    }),
  };
}

if (require.main === module) {
  const target = process.argv[2];
  assert.ok(target && path.isAbsolute(target), "usage: node d1-walks.cjs /absolute/d1.json");
  writeFileSync(target, JSON.stringify(build()));
}
module.exports = { build };
