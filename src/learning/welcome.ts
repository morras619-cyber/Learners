/**
 * THE CHILD'S WELCOME (founder, 18 December 2026): a new child picks a buddy, says which subjects
 * they enjoy and which feel hard, answers a few questions, plays for a bit, sees around the app and
 * is invited back tomorrow.
 *
 * What the child SAYS is not evidence. The Brain weighs answers, with how sure it is
 * (src/diagnosis/evidence.ts); a tapped "this feels hard" adds nothing to a mix-up, a mastery, a
 * "needs help" or anything a parent is told. A child may tap a subject for fun, or out of
 * shyness, so we never trust it on its own. It does one job: it says WHERE TO LOOK FIRST. The
 * first questions go to a subject the child says feels hard, and the answers then decide. That is
 * how day one already gives an indication without guessing:
 *
 *   - says hard, answers show a difficulty: the Brain teaches it (the evidence did that);
 *   - says hard, answers go well: nothing is claimed; the Brain keeps looking as usual;
 *   - says fine, answers show a difficulty: the evidence still wins.
 *
 * Tapping every subject (more than three) is refused, so "hard" stays a real pick. Deterministic
 * rules, not machine learning; a later knowledge-tracing model may only try the picks as a
 * starting guess offline, in shadow (docs/specs/stage-49-learning-brain.md section 22).
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Learner } from "@/diagnosis/checkup";
import { checkupTopicIds } from "@/diagnosis/report";
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import { classTopicIds } from "@/lib/class-topics";
import { AVATAR_KEYS } from "@/lib/avatars";
import { hasPracticeQuestions } from "@/practice/session";

export const WELCOME = {
  /** Grades 1-3 need the buddy's words read aloud first (read-aloud is not approved yet). */
  minGrade: 4,
  /** At most three of each: "everything is hard" is not a pick. */
  maxPicks: 3,
  /** A child added this recently still gets the welcome after practising. */
  newForDays: 7,
} as const;

/** A signed-in child, with what the curriculum filters need. */
type Child = Learner & { language: string; homeLanguage: string; artForms: string[] };

/**
 * Who gets the welcome: Grade 4 or above, not finished yet, and new: never practised, or added in
 * the last week (so a welcome cut short after the first questions carries on next time).
 */
export async function needsWelcome(db: Db, learner: Learner, now = new Date()) {
  if (learner.gradeNumber < WELCOME.minGrade) return false;
  const row = await db.learnerProfile.findUnique({
    where: { id: learner.id },
    select: { welcomedAt: true, createdAt: true },
  });
  if (!row || row.welcomedAt) return false;
  if (now.getTime() - row.createdAt.getTime() < WELCOME.newForDays * 86_400_000) return true;
  return (await db.practiceSession.count({ where: { learnerProfileId: learner.id } })) === 0;
}

/** What the child picked so far (to carry on a welcome cut short). */
export async function welcomeSaid(db: Db, learner: Learner) {
  const row = await db.learnerProfile.findUnique({
    where: { id: learner.id },
    select: { avatarKey: true, saysEnjoys: true, saysHard: true },
  });
  return {
    avatarKey: row?.avatarKey ?? null,
    enjoys: row?.saysEnjoys ?? [],
    hard: row?.saysHard ?? [],
  };
}

/** The child's own subjects (the same list as their home page), to pick from. */
export async function welcomeSubjects(db: Db, learner: Child, allowDraftContent: boolean) {
  const { subjects } = await subjectsForGrade(db, learnerOptions(learner, allowDraftContent));
  return subjects.map((s) => ({ code: s.code, name: s.name }));
}

const Code = z.string().regex(/^[A-Z]{2,10}$/);
export const WelcomePicks = z
  .object({
    avatarKey: z.enum(AVATAR_KEYS),
    enjoys: z.array(Code).max(WELCOME.maxPicks),
    hard: z.array(Code).max(WELCOME.maxPicks),
  })
  .strict()
  .refine((v) => new Set(v.enjoys).size === v.enjoys.length)
  .refine((v) => new Set(v.hard).size === v.hard.length);

/**
 * Saves the buddy and the two picks. Only the child's own subjects are accepted; a subject in
 * both lists is fine ("I enjoy it and it is hard" is a real answer). Returns false when refused.
 */
export async function saveWelcomePicks(
  db: Db,
  learner: Child,
  raw: unknown,
  allowDraftContent: boolean,
) {
  const input = WelcomePicks.safeParse(raw);
  if (!input.success) return false;
  const own = new Set((await welcomeSubjects(db, learner, allowDraftContent)).map((s) => s.code));
  const { avatarKey, enjoys, hard } = input.data;
  if (![...enjoys, ...hard].every((c) => own.has(c))) return false;
  await db.learnerProfile.update({
    where: { id: learner.id },
    data: { avatarKey, saysEnjoys: enjoys, saysHard: hard },
  });
  return true;
}

/**
 * WHERE TO LOOK FIRST: the topics in the subjects the child says feel hard come first, in the
 * child's own order; everything else keeps its order. Pure, so it is easy to check.
 */
export function lookFirst<T extends { subjectCode: string }>(items: T[], saysHard: string[]) {
  const rank = (code: string) => {
    const i = saysHard.indexOf(code);
    return i === -1 ? saysHard.length : i;
  };
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => rank(a.item.subjectCode) - rank(b.item.subjectCode) || a.i - b.i)
    .map((x) => x.item);
}

/** The check-up topics with their subject, in the order to look first: the class's topics first,
 * then the subjects the child says feel hard first (lookFirst). */
export async function checkupTopicsToLookAt(
  db: Db,
  learner: Learner,
  allowDraftContent: boolean,
  saysHard: string[],
) {
  const ids = await checkupTopicIds(db, learner, allowDraftContent);
  if (ids.length === 0) return [];
  const rows = await db.topic.findMany({
    where: { id: { in: ids } },
    select: { id: true, subject: { select: { code: true } } },
  });
  const code = new Map(rows.map((r) => [r.id, r.subject.code]));
  // The topic the child's class is on comes first in its subject, as for practice
  // (practiceTopic below; 22 December 2026): a check-up about what the class is doing now.
  const inClass = new Set((await classTopicIds(db, learner.id)).values());
  const ordered = [...ids.filter((id) => inClass.has(id)), ...ids.filter((id) => !inClass.has(id))];
  return lookFirst(
    ordered.map((id) => ({ topicId: id, subjectCode: code.get(id) ?? "" })),
    saysHard,
  );
}

export type WelcomeFirst =
  /** A short discovery check-up: the questions can find a mix-up. */
  | { kind: "checkup"; topicId: string; subjectCode: string }
  /** A practice round in a subject without a check-up yet: right or wrong, no mix-up claims. */
  | { kind: "practice"; topicId: string; subjectCode: string };

/**
 * The first few questions: a check-up in a subject the child says feels hard if one exists; else
 * practice in the first subject they say feels hard (the topic their class is on, else the
 * first topic with questions); else the first check-up; else practice in a subject they
 * enjoy. Null when there is nothing to answer.
 */
export async function welcomeFirst(
  db: Db,
  learner: Child,
  opts: { allowDraftContent: boolean; now?: Date },
): Promise<WelcomeFirst | null> {
  const says = await db.learnerProfile.findUnique({
    where: { id: learner.id },
    select: { saysHard: true, saysEnjoys: true },
  });
  const hard = says?.saysHard ?? [];
  const checkups = await checkupTopicsToLookAt(db, learner, opts.allowDraftContent, hard);
  const hardCheckup = checkups.find((c) => hard.includes(c.subjectCode));
  if (hardCheckup) return { kind: "checkup", ...hardCheckup };
  for (const code of hard) {
    const topicId = await practiceTopic(db, learner, code, opts);
    if (topicId) return { kind: "practice", topicId, subjectCode: code };
  }
  if (checkups[0]) return { kind: "checkup", ...checkups[0] };
  for (const code of says?.saysEnjoys ?? []) {
    const topicId = await practiceTopic(db, learner, code, opts);
    if (topicId) return { kind: "practice", topicId, subjectCode: code };
  }
  return null;
}

/**
 * The topic to practise in a subject: the one the child's class is on, else the first topic with
 * questions. (The school calendar, which would give this term, stays inactive on the candidate:
 * src/curriculum/cra-inactive.test.ts.)
 */
async function practiceTopic(
  db: Db,
  learner: Child,
  code: string,
  opts: { allowDraftContent: boolean },
) {
  const data = await topicsForSubject(db, code, learnerOptions(learner, opts.allowDraftContent));
  if (!data) return null;
  const inClass = (await classTopicIds(db, learner.id)).get(code);
  const all = data.terms.flatMap((t) => t.topics.map((topic) => topic.id));
  const order = [...all.filter((id) => id === inClass), ...all.filter((id) => id !== inClass)];
  for (const id of order) {
    if (await hasPracticeQuestions(db, learner, id, opts.allowDraftContent)) return id;
  }
  return null;
}

/**
 * The game after the first questions: the topic of today's answers with the most wrong ones (on
 * a tie, the latest). The phone opens its puzzles, or a practice round when it has none. Null
 * before the child has answered anything today.
 */
export async function welcomeGame(db: Db, learner: Learner, now = new Date()) {
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const attempts = await db.attempt.findMany({
    where: { learnerProfileId: learner.id, answeredAt: { gte: since } },
    select: {
      isCorrect: true,
      answeredAt: true,
      practiceSession: {
        select: { topicId: true, topic: { select: { subject: { select: { code: true } } } } },
      },
    },
    orderBy: { answeredAt: "asc" },
  });
  if (attempts.length === 0) return null;
  const topics = new Map<string, { wrong: number; last: number; subjectCode: string }>();
  for (const a of attempts) {
    const t = topics.get(a.practiceSession.topicId) ?? {
      wrong: 0,
      last: 0,
      subjectCode: a.practiceSession.topic.subject.code,
    };
    if (!a.isCorrect) t.wrong += 1;
    t.last = a.answeredAt.getTime();
    topics.set(a.practiceSession.topicId, t);
  }
  const [topicId, t] = [...topics.entries()].sort(
    (a, b) => b[1].wrong - a[1].wrong || b[1].last - a[1].last,
  )[0];
  return { topicId, subjectCode: t.subjectCode };
}

/** The welcome is over (the child may still look around). Safe to send twice. */
export async function finishWelcome(db: Db, learner: Learner, now = new Date()) {
  await db.learnerProfile.updateMany({
    where: { id: learner.id, welcomedAt: null },
    data: { welcomedAt: now },
  });
}
