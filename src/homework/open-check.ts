/**
 * What the child has open today that must be done without help, and the one door back to it.
 *
 * The rule itself stays as it was: while any of these is open, the Homework Helper waits, because
 * help now would spoil what the check shows. That counts from the first moment, also when nothing is
 * answered yet: a check-up asks earlier ideas and follow-up questions too (a fraction check-up can
 * ask division facts), so which sums it "could ask" cannot be decided safely from its topic.
 *
 * The door is offered only when finishing really is possible now: never into a topic the Brain
 * rests, a skill it holds, or a sitting the child stopped for today. With more than one thing open,
 * only when each of them can be finished; otherwise the way on would not bring the help back.
 */
import type { Db } from "@/db/client";
import { learnerOptions, topicTitles } from "@/curriculum/browse";
import { homeworkOpenFor } from "@/i18n/homework-open";
import { journeyCards } from "@/learning/engine/sitting";
import { stillAsksHeld } from "@/learning/planner/held-objectives";
import { challengeRests } from "@/learning/planner/practice-rests";
import { childTopicName } from "@/lib/topic-name";
import { startOfSaDay } from "@/practice/xp";

type Learner = {
  id: string;
  gradeNumber: number;
  language: string;
  homeLanguage: string;
  artForms: string[];
};
type Opts = { allowDraftContent: boolean; now?: Date };

/** Everything open today that waits for the child's own work, newest first. */
export async function openChecks(db: Db, childId: string, now: Date) {
  const open = {
    learnerProfileId: childId,
    completedAt: null,
    startedAt: { gte: startOfSaDay(now) },
  };
  const [sessions, tests] = await Promise.all([
    db.practiceSession.findMany({
      where: {
        ...open,
        OR: [
          { kind: { in: ["checkup", "independent", "retest", "journey"] } },
          { kind: "practice", activity: { in: ["memory", "mastery", "game_check"] } },
        ],
      },
      orderBy: { startedAt: "desc" },
      select: {
        id: true,
        kind: true,
        topicId: true,
        plan: true,
        skillId: true,
        topic: { select: { subject: { select: { code: true } } } },
        _count: { select: { attempts: true } },
      },
    }),
    db.practiceTest.findMany({
      where: open,
      orderBy: { startedAt: "desc" },
      select: {
        id: true,
        plan: true,
        subject: { select: { code: true } },
        _count: { select: { answers: true } },
      },
    }),
  ]);
  return { sessions, tests };
}

type Open = Awaited<ReturnType<typeof openChecks>>;
type Session = Open["sessions"][number];

/** "step" is a planned step (on my own, show what you learnt); the screens differ on the phone. */
export type OpenDoor = {
  kind: "checkup" | "step" | "journey" | "practice" | "test";
  id: string;
  href: string;
  topicId: string | null;
  subjectCode: string;
  /** What is open, in one line, and the button. */
  say: string;
  label: string;
};

const itemsOf = (plan: unknown) =>
  (plan as { items?: { objectiveId?: string }[] } | null)?.items ?? [];

async function sessionOpens(db: Db, learner: Learner, s: Session, opts: Opts): Promise<boolean> {
  if (!s.topicId) return false;
  const answered = s._count.attempts;
  // A journey plans its questions as it goes; its own card knows whether it can be carried on.
  if (s.kind !== "journey" && itemsOf(s.plan).length <= answered) return false;
  const { resting, heldObjectives } = await challengeRests(
    db,
    learner,
    { topicId: s.topicId },
    opts,
  );
  if (resting.has(s.topicId)) return false;
  if (s.kind === "journey")
    return (await journeyCards(db, learner, s.topicId, opts.now)).some(
      (c) => c.skillId === s.skillId && c.state === "resume",
    );
  if (s.kind === "practice") return !stillAsksHeld(s.plan, answered, heldObjectives);
  if (!s.skillId || heldObjectives.size === 0) return true;
  const objectives = await db.diagnosticSkillObjective.findMany({
    where: { skillId: s.skillId },
    select: { objectiveId: true },
  });
  return !objectives.some((o) => heldObjectives.has(o.objectiveId));
}

async function testOpens(db: Db, learner: Learner, t: Open["tests"][number], opts: Opts) {
  const left = itemsOf(t.plan).slice(t._count.answers);
  if (left.length === 0) return false;
  const ids = left.flatMap((i) => (i.objectiveId ? [i.objectiveId] : []));
  const topics = await db.objective.findMany({
    where: { id: { in: ids } },
    select: { topicId: true },
    distinct: ["topicId"],
  });
  for (const { topicId } of topics) {
    const { resting, heldObjectives } = await challengeRests(db, learner, { topicId }, opts);
    if (resting.has(topicId) || stillAsksHeld(t.plan, t._count.answers, heldObjectives))
      return false;
  }
  return true;
}

/** The one button that opens the newest of them, or null when not all can be finished now. */
export async function openDoor(db: Db, learner: Learner, opts: Opts): Promise<OpenDoor | null> {
  const { sessions, tests } = await openChecks(db, learner.id, opts.now ?? new Date());
  for (const s of sessions) if (!(await sessionOpens(db, learner, s, opts))) return null;
  for (const t of tests) if (!(await testOpens(db, learner, t, opts))) return null;
  const w = homeworkOpenFor(learner.language);
  const [s] = sessions;
  if (s?.topicId) {
    const titles = await topicTitles(
      db,
      [s.topicId],
      learnerOptions(learner, opts.allowDraftContent),
    );
    const title = childTopicName(learner)(titles.get(s.topicId) ?? "");
    const kind =
      s.kind === "checkup" || s.kind === "journey" || s.kind === "practice" ? s.kind : "step";
    // Check-ups and lessons choose the next question from the answers: no number is promised.
    const left =
      kind === "practice" || kind === "step" ? itemsOf(s.plan).length - s._count.attempts : null;
    const page = kind === "step" ? "checkup" : kind;
    return {
      kind,
      id: s.id,
      href: `/kids/${page}/${s.id}`,
      topicId: s.topicId,
      subjectCode: s.topic?.subject.code ?? "MATH",
      say: w.say(kind === "checkup" ? w.checkup : w.work, title),
      label: w.finish(left),
    };
  }
  const [t] = tests;
  return t
    ? {
        kind: "test",
        id: t.id,
        href: `/kids/test/${t.id}`,
        topicId: null,
        subjectCode: t.subject.code,
        say: w.say(w.test, ""),
        label: w.finish(itemsOf(t.plan).length - t._count.answers),
      }
    : null;
}
