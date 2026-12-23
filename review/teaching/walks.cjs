// Maintainer-only (WUI5d). Builds the review storyboards for all eleven MTL5B.5 lessons by
// walking each lesson's authored routes at build time: the direct route and the coaching
// route. Only the reviewer chooses which storyboard to inspect; neither choices nor typed
// values select a route in the harness. Output contains renderer envelopes only
// (mtl.review-frame/1 and mtl.review-independent/1), each checked by envelope.cjs, and every
// physical action is checked against the next authored snapshot.
//
// This file reads the private library. It is never copied into the review bundle; only its
// JSON output is, and only into a temporary review project. Nothing here reaches mobile/ or src/.
const assert = require("node:assert/strict");
const { writeFileSync } = require("node:fs");
const path = require("node:path");
const {
  compile,
  projectFrame,
  projectIndependent,
} = require("../../docs/specs/master-teaching-library/mtl5b/consolidate.cjs");
const { screenFor } = require("./envelope.cjs");
const { applyAction, PHYSICAL } = require("./transitions.cjs");

const LOCALES = ["en", "af"];
const strip = (models) => JSON.stringify(models.map(({ label, ...rest }) => rest));

function walk(lesson, locale, coach) {
  const frames = [];
  const seen = new Set();
  let cursor = lesson.entryFrame;
  while (cursor) {
    assert.ok(!seen.has(cursor), `${lesson.lessonId}: loop at ${cursor}`);
    seen.add(cursor);
    const authored = lesson.frames.find((f) => f.id === cursor);
    assert.ok(authored, `${lesson.lessonId}: missing frame ${cursor}`);
    const frame = projectFrame(lesson, cursor, locale);
    assert.ok(screenFor(frame), `${lesson.lessonId}/${cursor}/${locale} rejected`);
    const previous = frames.at(-1);
    if (previous && PHYSICAL.includes(previous.action.kind))
      assert.equal(
        strip(frame.models),
        strip(applyAction(previous.models, previous.action)),
        `${lesson.lessonId}/${previous.frameId}: action result differs from ${cursor}`,
      );
    frames.push(frame);
    const route = authored.route;
    if (route.kind === "finish") break;
    cursor =
      route.kind === "choice" ? (coach ? route.onOther : route.onCorrect) : route.frameId;
    assert.ok(cursor, `${lesson.lessonId}/${authored.id}: route without target`);
  }
  for (const taskId of lesson.independentTaskIds) {
    const task = projectIndependent(lesson, taskId, locale);
    assert.equal(screenFor(task), "independent", `${lesson.lessonId}/${taskId}/${locale}`);
    frames.push(task);
  }
  return frames;
}

function build() {
  const lessons = compile().lessons.map((lesson) => {
    const out = { key: lesson.lessonId.replace(/^LESSON-|-A$/g, ""), lessonId: lesson.lessonId };
    for (const locale of LOCALES) {
      const direct = walk(lesson, locale, false);
      const coach = walk(lesson, locale, true);
      const covered = new Set([...direct, ...coach].map((f) => f.frameId ?? "task:" + f.taskId));
      assert.equal(
        covered.size,
        lesson.frames.length + lesson.independentTaskIds.length,
        `${lesson.lessonId}/${locale}: the two routes must reach every authored frame`,
      );
      out[locale] = { direct, coach };
    }
    return out;
  });
  return { schema: "mtl.review-walks/1", reviewOnly: true, lessons };
}

if (require.main === module) {
  const target = process.argv[2];
  assert.ok(target && path.isAbsolute(target), "usage: node walks.cjs /absolute/walks.json");
  writeFileSync(target, JSON.stringify(build()));
}
module.exports = { build, walk };
