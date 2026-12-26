/**
 * "Let's look at one together": one hands-on "Show me how" lesson on a question of a topic, offered
 * after a check-up when there is no next step yet (walk review of 26 December 2026, H1). It uses the
 * draft lessons that exist already (src/practice/how-to), so only where drafts are allowed.
 *
 * It is teaching, so the Brain must know of it: answers soon after it came "after teaching", and
 * "Remembers it" waits six days again (BRAIN_RULES.afterTeaching, teachingTimes). It is recorded the
 * way every opened lesson is (openLesson, MIF1.2): a `practice_sessions` row of kind "lesson" for
 * each skill it teaches, written before the child sees it, with no finish time. It is never an
 * answer, never "a lesson read", and nothing is said about how the check-up went. Which kind of
 * question it shows does not depend on the child's answers.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { learnerOptions } from "@/curriculum/browse";
import { saDay } from "@/diagnosis/evidence";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { BRAIN_RULES } from "@/learning/brain";
import { journeySkillIds } from "@/learning/engine/sitting";
import { howToLesson } from "./how-to";
import type { HandsOn } from "./how-to/act";
import type { Rng } from "./numbers";
import { practiceQuestionWhere } from "./session";
import { generateQuestion } from "./templates";
import type { Step } from "./tutor";

export type Together = {
  prompt: string;
  steps: Step[];
  another: Step[];
  handsOn: HandsOn;
  onesHeading?: string;
};
type Learner = Parameters<typeof learnerOptions>[0] &
  Parameters<typeof journeySkillIds>[1] & { id: string; language: string };
type Opts = { drafts: boolean; now?: Date };

/**
 * The one kind of lesson whose skills are known: adding and subtracting fractions (Grade 6). A
 * lesson that cannot be recorded for the right skill is not offered.
 */
const KIND = "add-subtract-fractions";
const SKILLS = ["FR6-ADDSUB", "FR6-EQUIV", "FR6-MIXED", "FR5-ADDSUB"] as const;

/** Every skill a sum like this teaches: the careful side, so no answer counts as unaided too soon. */
export function skillsTaught(prompt: string, answer: string): (typeof SKILLS)[number][] {
  const bottoms = new Set([...prompt.matchAll(/\d+\/(\d+)/g)].map((x) => x[1]));
  const wholes = /\d/.test(`${prompt} ${answer}`.replace(/\d+\/\d+/g, ""));
  return [
    "FR6-ADDSUB",
    // Different pieces are cut into equal amounts first; the same pieces are the earlier skill.
    bottoms.size > 1 ? "FR6-EQUIV" : "FR5-ADDSUB",
    ...(wholes ? (["FR6-MIXED"] as const) : []),
  ];
}

async function questionsOf(db: Db, learner: Learner, topicId: string) {
  return db.question.findMany({
    where: { ...practiceQuestionWhere(learner as never, [topicId], true), templateKey: KIND },
    orderBy: { id: "asc" },
    select: { params: true },
  });
}
const skillsOf = (db: Db, topicId: string) =>
  db.diagnosticSkill.findMany({
    where: { topicId, code: { in: [...SKILLS] } },
    select: { id: true, code: true },
  });

/**
 * A lesson ends with one or two steps that go back to the child's own question. Here there is no
 * question on the screen, so the lesson stops before them, when its example is worked out.
 */
export function exampleOnly(steps: Step[], own: string): Step[] {
  const back = steps.findIndex(
    ({ scene }) => scene.kind === "lines" && scene.lines[0]?.[0]?.text === own,
  );
  return steps.slice(0, back > 0 ? back : -1);
}

/** Every answer right, without help: there is nothing to look at together (third walk). */
async function allRight(db: Db, learnerId: string, sessionId: string) {
  const answers = await db.attempt.findMany({
    where: { practiceSessionId: sessionId, learnerProfileId: learnerId },
    select: { isCorrect: true, hintShown: true, exampleShown: true },
  });
  return answers.length > 0 && answers.every((a) => a.isCorrect && !a.hintShown && !a.exampleShown);
}

/**
 * The topic to look at together after THIS child's own check-up, or null: only on the day the
 * check-up was finished, never when every answer in it was right (that child goes straight on to
 * practice), and never beside a teaching journey, which teaches those skills itself.
 */
export async function togetherTopic(db: Db, learner: Learner, sessionId: string, o: Opts) {
  if (!o.drafts) return null;
  const done = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learner.id, kind: "checkup" },
    select: { topicId: true, completedAt: true },
  });
  if (!done?.topicId || !done.completedAt) return null;
  if (saDay(done.completedAt) !== saDay(o.now ?? new Date())) return null;
  if (await allRight(db, learner.id, sessionId)) return null;
  const skills = await skillsOf(db, done.topicId);
  if (skills.length < SKILLS.length) return null;
  if ((await questionsOf(db, learner, done.topicId)).length === 0) return null;
  const inJourney = await journeySkillIds(db, learner, done.topicId);
  return skills.some((s) => inJourney.has(s.id)) ? null : done.topicId;
}

/** Was this child's lesson on the topic already opened today? Then the screen goes on from it. */
export async function lookedTogether(db: Db, learnerId: string, topicId: string, now = new Date()) {
  const row = await db.practiceSession.findFirst({
    where: {
      learnerProfileId: learnerId,
      topicId,
      kind: "lesson",
      startedAt: { gte: new Date(`${saDay(now)}T00:00:00+02:00`), lte: now },
      plan: { equals: { together: true } },
    },
    select: { id: true },
  });
  return row !== null;
}

/** A lesson and the skills it teaches. Nothing is recorded here: openTogether does that. */
export async function lookTogether(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { rng?: Rng } = {},
): Promise<{ lesson: Together; teaches: string[] } | null> {
  const rng = opts.rng ?? Math.random;
  const questions = await questionsOf(db, learner, topicId);
  const m = messagesFor(learner.language);
  const h = howToMessagesFor(learner.language);
  const grade = learner.gradeNumber;
  // A few kinds of sum have no lesson of their own yet: then another question is tried.
  for (let i = 0; i < 40 && questions.length > 0; i++) {
    const { params } = questions[Math.floor(rng() * questions.length)];
    const q = generateQuestion(KIND, params, rng, m);
    const lesson = howToLesson(KIND, {
      own: {
        prompt: q.prompt,
        choices: "choices" in q ? q.choices : undefined,
        answer: String(q.answer),
        says: [],
      },
      params,
      grade,
      rng,
      m,
      h,
    });
    if (!lesson) continue;
    return {
      lesson: {
        prompt: lesson.prompt,
        steps: exampleOnly(lesson.steps, q.prompt),
        another: exampleOnly(lesson.another, q.prompt),
        // No answer to give away: every question in the example may be asked.
        handsOn: { grade, ask: true },
        ...(grade <= 3 ? { onesHeading: h.onesLetter } : {}),
      },
      teaches: skillsTaught(lesson.prompt, lesson.answer),
    };
  }
  return null;
}

/**
 * Open the lesson: recorded first, then shown. Opened again on the same day within the teaching
 * window, a skill gets no second row (as openLesson does).
 */
export async function openTogether(
  db: Db,
  learner: Learner,
  sessionId: string,
  o: Opts & { rng?: Rng },
): Promise<Together | null> {
  const now = o.now ?? new Date();
  const topicId = await togetherTopic(db, learner, sessionId, { ...o, now });
  const found = topicId && (await lookTogether(db, learner, topicId, o));
  if (!found) return null;
  const window = now.getTime() - BRAIN_RULES.afterTeaching.withinHours * 3600_000;
  const today = new Date(`${saDay(now)}T00:00:00+02:00`).getTime();
  const plan = { together: true };
  const had = await db.practiceSession.findMany({
    where: {
      learnerProfileId: learner.id,
      topicId,
      kind: "lesson",
      startedAt: { gte: new Date(Math.max(today, window)), lte: now },
      plan: { equals: plan },
    },
    select: { skillId: true },
  });
  const skills = (await skillsOf(db, topicId)).filter(
    (s) => found.teaches.includes(s.code) && !had.some((x) => x.skillId === s.id),
  );
  await db.practiceSession.createMany({
    data: skills.map((s) => ({
      learnerProfileId: learner.id,
      topicId,
      skillId: s.id,
      kind: "lesson" as const,
      startedAt: now,
      plan,
    })),
  });
  return found.lesson;
}
