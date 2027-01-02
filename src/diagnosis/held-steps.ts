/**
 * Founder decision #114: a planned "Learn it another way" whose lesson is held back
 * (curriculum/held-content.ts). Opening the first explanation again would only repeat what did not
 * help, so that step is left out and the round begins with its next one: practise with hints, then
 * alone, then show what you learnt. Which skill, which round and what counts stay the plan's own
 * (report.ts); nothing is decided or recorded here.
 */
import type { Db } from "@/db/client";
import { HELD_LESSONS } from "@/curriculum/held-content";
import { saDayStart, todayInSA } from "@/lib/calendar";
import { questionsLeftToday } from "@/learning/engine/daily-limit";
import type { TutorStep } from "@/learning/tutor";
import { startSkillSession, type Learner } from "./checkup";
import {
  startPlannedStep,
  topicDiagnosis,
  type PlannedStep,
  type SkillPlan,
  type StepKind,
} from "./report";

type Opts = { allowDraftContent: boolean; now?: Date };
/** `lessonHeld`: "another way" is not there now, so the child reads other words (held-lesson.ts). */
export type OpenPlan = SkillPlan & { lessonHeld?: true };

/** Is "Learn it another way" of this skill held back? */
export const otherWayHeld = (code: string) =>
  HELD_LESSONS.some((l) => l.skill === code && l.explanation === 2);

/**
 * "Learn it another way" was asked for, it is held back, and the lesson that came is the first one:
 * showing it would repeat what did not help. The website goes back to the topic, the phone refuses.
 */
export async function onlyRepeats(
  db: Db,
  skillId: string,
  asked: number,
  lesson: { explanation: number },
): Promise<boolean> {
  if (asked !== 2 || lesson.explanation !== 1) return false;
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { code: true },
  });
  return !!skill && otherWayHeld(skill.code);
}

/** The plans as they can be opened: a held "another way" gives way to the step after it. */
export async function withoutHeldLesson(
  db: Db,
  learnerId: string,
  plans: readonly SkillPlan[],
  now = new Date(),
): Promise<OpenPlan[]> {
  const out: OpenPlan[] = [];
  for (const p of plans) {
    const held =
      p.explanation === 2 &&
      otherWayHeld(p.code) &&
      p.steps.some((s) => s.kind === "lesson" && s.status !== "done");
    if (!held) {
      out.push(p);
      continue;
    }
    const rest = p.steps.filter((s) => s.kind !== "lesson");
    const first = rest.findIndex((s) => s.status !== "done");
    // As in the plan itself: "show what you learnt" waits for the day after practising.
    const practisedToday =
      rest[first]?.kind === "retest" &&
      (await db.practiceSession.count({
        where: {
          learnerProfileId: learnerId,
          skillId: p.skillId,
          kind: "independent",
          completedAt: { gte: saDayStart(todayInSA(now)) },
        },
      })) > 0;
    out.push({
      ...p,
      lessonHeld: true,
      steps: rest.map((s, i) =>
        i === first
          ? { ...s, status: practisedToday ? ("tomorrow" as const) : ("next" as const) }
          : s,
      ),
    });
  }
  return out;
}

/** This skill's plan when its "another way" is held back now, else null. */
async function heldPlan(db: Db, learner: Learner, topicId: string, skillId: string, opts: Opts) {
  const skill = await db.diagnosticSkill.findUnique({
    where: { id: skillId },
    select: { code: true },
  });
  if (!skill || !otherWayHeld(skill.code)) return null;
  const d = await topicDiagnosis(db, learner, topicId, opts);
  const mine = d?.plans.filter((p) => p.skillId === skillId) ?? [];
  const [plan] = await withoutHeldLesson(db, learner.id, mine, opts.now);
  return plan?.lessonHeld ? plan : null;
}

/**
 * The day's questions are used up (#99): no learning step opens until tomorrow, on the website or
 * the phone, also while a check-up is still open. A step the child is busy with is never cut off
 * here, and one left halfway opens tomorrow where it was. Always false where no daily limit applies.
 */
export async function stepsWaitToday(db: Db, learnerId: string, now?: Date) {
  const left = await questionsLeftToday(db, learnerId, now);
  return left !== null && left < 1;
}

/**
 * startPlannedStep, for the website and the phone. Asking for the held lesson (the home page's own
 * next step) opens the step that stands in its place. Nothing opens at the daily limit (#99).
 */
export async function startOpenStep(
  db: Db,
  learner: Learner,
  topicId: string,
  skillId: string,
  kind: StepKind,
  opts: Opts & { rng?: () => number },
): Promise<PlannedStep> {
  if (await stepsWaitToday(db, learner.id, opts.now)) return { ok: false, reason: "not_next" };
  const plan = await heldPlan(db, learner, topicId, skillId, opts);
  if (!plan) return startPlannedStep(db, learner, topicId, skillId, kind, opts);
  const next = plan.steps.find((s) => s.status === "next")?.kind;
  if (!next || next === "lesson" || (kind !== "lesson" && kind !== next))
    return { ok: false, reason: "not_next" };
  const r = await startSkillSession(db, learner, skillId, next, {
    ...opts,
    earlierSkillIds: plan.earlierSkillIds,
  });
  return r.ok
    ? { ok: true, kind: "session", sessionId: r.sessionId }
    : { ok: false, reason: "not_available" };
}

/** The tutor's step as the phone may offer it: never "Learn it another way" for a held lesson. */
export async function openTutorStep(
  db: Db,
  learner: Learner,
  step: TutorStep,
  opts: Opts,
): Promise<TutorStep | { kind: "topic"; topicId: string; subjectCode: string }> {
  if (step.kind !== "step" || step.step !== "lesson" || step.explanation !== 2) return step;
  const plan = await heldPlan(db, learner, step.topicId, step.skillId, opts);
  if (!plan) return step;
  const next = plan.steps.find((s) => s.status === "next")?.kind;
  if (next) return { ...step, step: next };
  // Done for today on this skill: everyday practice on its topic.
  const topic = await db.topic.findUniqueOrThrow({
    where: { id: step.topicId },
    select: { subject: { select: { code: true } } },
  });
  return { kind: "topic", topicId: step.topicId, subjectCode: topic.subject.code };
}
