/**
 * The Learning Brain for Grade 6 fractions (Stage 49b): reads one child's learning history from
 * the database and asks the Brain (brain.ts) what it can conclude, skill by skill.
 *
 * Scope (founder, 8 December 2026): asked directly, Grade 6 only, as it has always been. Any other
 * area comes through topic-brain.ts, which asks the register (brain-scope.ts) first.
 *
 * Every query is scoped to one child, and the parent's view first checks that the child is in
 * the parent's family (getChild).
 */
import type { Db } from "@/db/client";
import { checkupTopicIds, topicContent, type Learner } from "@/diagnosis/topic-content";
import { getChild } from "@/lib/learners";
import { questionCouldShow } from "@/diagnosis/could-show";
import { questionTraits } from "@/diagnosis/question-traits";
import { storyApart } from "@/diagnosis/stories";
import {
  afterTeachingFlags,
  classifyAnswers,
  familiarFlags,
  activity,
  understandSkill,
  type ActivityKind,
  type AnswerUse,
  type HistoryAnswer,
  type HistoryHelpTry,
  type HistorySession,
  type SkillBrain,
  type SkillHistory,
} from "./brain";
import { closedByApp } from "@/learning/engine/own-work";
import { usable } from "@/evidence/corrections";
import type { SupportedScope } from "./brain-scope";

// ---------------------------------------------------------------------------------------
// The learning history, as the Brain reads it (MIF1.2). Read by the Brain below and by the
// check-up report (report.ts, through answerUses), so both classify the same answers with the
// same rule (founder, 20 December 2026: one authoritative evidence classification). Every query
// is scoped to one child (learnerId); callers check the family first.

export const ACTIVITY_KINDS: readonly ActivityKind[] = [
  "checkup",
  "guided",
  "independent",
  "retest",
];

type Shown = {
  prompt?: unknown;
  choices?: unknown;
  correctAnswer?: unknown;
  generatorKey?: unknown;
};

/**
 * The exact question as shown: same kind, words, choices and answer. A record that stored no
 * question (no kind and no words) cannot show that the question was seen before, so it gets
 * `unknown`, a key of its own (never familiar), instead of matching every other such record.
 */
export function questionKey(shown: unknown, unknown = ""): string {
  const s = (shown ?? {}) as Shown;
  if (unknown && s.generatorKey == null && s.prompt == null) return `unknown:${unknown}`;
  return JSON.stringify([
    s.generatorKey ?? null,
    s.prompt ?? null,
    s.choices ?? null,
    s.correctAnswer ?? null,
  ]);
}

/**
 * MIF1.2: a journey sitting is teaching for the Brain only if it taught: a lesson, a teaching
 * scene, a worked example or a help level for guided practice. A sitting that only checked (a
 * memory check, a check alone) is not teaching: it must not push back "Remembers it" (review
 * pass 2, finding 3).
 */
export function journeyTaught(plan: unknown): boolean {
  if (!plan || typeof plan !== "object") return false;
  const p = plan as Record<string, unknown>;
  return Boolean(p.lesson || p.scene || p.example || p.support);
}

type LoadedAnswer = HistoryAnswer & {
  skillId: string | null;
  sessionId: string;
  attemptId: string;
  /** May the mark be used (#117, corrections.ts)? If not, the answer was given and says nothing. */
  counts: boolean;
};

export type TopicHistory = {
  answers: LoadedAnswer[];
  familiar: boolean[];
  tries: (HistoryHelpTry & { skillId: string | null; attemptId: string; counts: boolean })[];
  sessions: {
    id: string;
    topicId: string;
    kind: string;
    skillId: string | null;
    startedAt: Date;
    completedAt: Date | null;
    plan: unknown;
  }[];
  before?: Date;
};

export async function loadTopicHistory(
  db: Db,
  learnerId: string,
  /** Only this topic's teaching and activity sessions; or several topics' at once. */
  topicId: string | readonly string[],
  opts: { before?: Date } = {},
): Promise<TopicHistory> {
  const [attempts, sessions] = await Promise.all([
    // Every fractions answer the child ever gave (all skills, all topics), so a question seen
    // anywhere counts as familiar.
    db.attempt.findMany({
      where: {
        learnerProfileId: learnerId,
        diagnosticItemId: { not: null },
        ...(opts.before && { answeredAt: { lt: opts.before } }),
      },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        id: true,
        skillId: true,
        practiceSessionId: true,
        questionIndex: true,
        questionId: true,
        question: { select: { authoredKey: true } },
        skill: { select: { code: true } },
        shown: true,
        isCorrect: true,
        notSure: true,
        misconceptionCode: true,
        category: true,
        hintShown: true,
        exampleShown: true,
        answeredAt: true,
        diagnosticItemId: true,
        diagnosticItem: { select: { generatorKey: true } },
        practiceSession: { select: { kind: true } },
        helpTries: {
          ...(opts.before && { where: { answeredAt: { lt: opts.before } } }),
          select: {
            step: true,
            questionId: true,
            question: { select: { authoredKey: true } },
            shown: true,
            isCorrect: true,
            gaveUp: true,
            answeredAt: true,
          },
        },
      },
    }),
    db.practiceSession.findMany({
      where: {
        learnerProfileId: learnerId,
        topicId: typeof topicId === "string" ? topicId : { in: [...topicId] },
        // MIF1.2: journey sittings teach too (their own answers are not Brain evidence).
        kind: { in: ["lesson", "journey", ...ACTIVITY_KINDS] },
        ...(opts.before && { startedAt: { lt: opts.before } }),
      },
      select: {
        id: true,
        topicId: true,
        kind: true,
        skillId: true,
        startedAt: true,
        completedAt: true,
        plan: true,
      },
    }),
  ]);

  // The questions exactly as made (each session's plan), so each answer counts only for the
  // mix-ups its own question could show (src/diagnosis/could-show.ts).
  const plans = new Map(
    (
      await db.practiceSession.findMany({
        where: {
          learnerProfileId: learnerId,
          id: { in: [...new Set(attempts.map((a) => a.practiceSessionId))] },
        },
        select: { id: true, plan: true },
      })
    ).map((s) => [s.id, s.plan]),
  );
  const answers: LoadedAnswer[] = [];
  const tries: TopicHistory["tries"] = [];
  for (const a of attempts) {
    const kind = a.practiceSession.kind;
    if (!(ACTIVITY_KINDS as readonly string[]).includes(kind) || !a.category) continue;
    const key = a.diagnosticItem?.generatorKey ?? "";
    const qKey = questionKey(a.shown, a.id);
    const may = usable(a, a.question, a.skill?.code);
    answers.push({
      attemptId: a.id,
      skillId: a.skillId,
      sessionId: a.practiceSessionId,
      at: a.answeredAt,
      activity: kind as ActivityKind,
      questionKey: qKey,
      form: a.diagnosticItemId ?? "",
      category: a.category,
      correct: a.isCorrect,
      notSure: a.notSure,
      counts: may.mark,
      misconception: may.mixUp ? a.misconceptionCode : null,
      couldShow: may.mixUp
        ? questionCouldShow(
            plans.get(a.practiceSessionId),
            a.questionIndex,
            key,
            (a.shown as { correctAnswer?: unknown } | null)?.correctAnswer,
          )
        : [],
      multipleChoice: questionTraits(key).multipleChoice,
      hintBefore: a.hintShown,
      exampleBefore: a.exampleShown,
    });
    for (const t of a.helpTries) {
      tries.push({
        skillId: a.skillId,
        attemptId: a.id,
        at: t.answeredAt,
        step: t.step,
        questionKey: t.step === "twin" ? questionKey(t.shown) : qKey,
        correct: t.isCorrect,
        gaveUp: t.gaveUp,
        sessionId: a.practiceSessionId,
        // "Again" is the same question; a twin is a question of its own.
        counts: may.mark && (t.step !== "twin" || usable(t, t.question, a.skill?.code).mark),
      });
    }
  }
  return { answers, familiar: familiarFlags(answers, tries), tries, sessions, before: opts.before };
}

/**
 * One skill's history, in the Brain's shape, with each answer's attempt id. An answer whose mark may
 * not be used is no evidence and is left out of `history`; that it was asked, and what was taught
 * around it, stays: a question seen is still familiar, and help is still help.
 */
export function skillHistory(
  t: TopicHistory,
  skillId: string,
): {
  history: SkillHistory;
  /**
   * The sessions, without the end of a sitting the app itself closed at a request (question 351):
   * that end is no sign the child was here. It stays in `history` as teaching time, the careful
   * side for evidence.
   */
  childEnded: HistorySession[];
  /** What the child DID: every answer and try, whether or not its mark may be used. */
  did: Pick<SkillHistory, "answers" | "helpTries">;
  familiar: boolean[];
  attemptIds: string[];
} {
  const all = t.answers.filter((a) => a.skillId === skillId);
  const idx = t.answers
    .map((a, i) => i)
    .filter((i) => t.answers[i].skillId === skillId && t.answers[i].counts);
  const mine = idx.map((i) => t.answers[i]);
  const tries = t.tries.filter((x) => x.skillId === skillId);
  // Practice with hints teaches on each day it was answered (brain.ts afterTeachingFlags). Where the
  // answer left out was the only sign of that day, the day is kept as a session. Only where it
  // matters: a session also restarts the wait for the later check, which an answer does not.
  const guided = all
    .filter((a) => !a.counts && a.activity === "guided")
    .map((a) => ({ kind: "guided" as const, startedAt: a.at, completedAt: null }));
  const sessionIds = new Set(all.map((a) => a.sessionId));
  const own = t.sessions
    .filter((x) => x.skillId === skillId || (x.kind === "checkup" && sessionIds.has(x.id)))
    .filter((x) => x.kind !== "journey" || journeyTaught(x.plan));
  const sessions: HistorySession[] = own.map((x) => ({
    kind: x.kind as HistorySession["kind"],
    startedAt: x.startedAt,
    completedAt: t.before && x.completedAt && x.completedAt >= t.before ? null : x.completedAt,
  }));
  const taught = (from: readonly LoadedAnswer[]) => {
    const flags = afterTeachingFlags(from, { sessions, helpTries: tries });
    return from.filter((a, i) => a.counts && flags[i]).length;
  };
  return {
    history: {
      answers: mine,
      // The help was given (it still teaches), but what the child did with it says nothing: the
      // Brain reads that as it reads an answer that was only shown.
      helpTries: tries.map((x) => (x.counts ? x : { ...x, correct: false, gaveUp: true })),
      sessions: guided.length && taught(all) > taught(mine) ? [...sessions, ...guided] : sessions,
    },
    did: { answers: all, helpTries: tries },
    childEnded: sessions.map((s, i) =>
      closedByApp(own[i].plan) ? { ...s, completedAt: null } : s,
    ),
    familiar: idx.map((i) => t.familiar[i]),
    attemptIds: mine.map((a) => a.attemptId),
  };
}

/**
 * When the skill was last taught, or its child last helped: what starts the wait for a later check
 * again in the Brain (brain.ts teachingTimes), and each answer given with a hint, an example or in
 * practice with hints (afterTeachingFlags). Null: never.
 */
export function lastTaught(t: TopicHistory, skillId: string, now: Date): Date | null {
  const { history, did } = skillHistory(t, skillId);
  const times = [
    ...history.sessions
      .filter((s) => s.kind === "lesson" || s.kind === "guided" || s.kind === "journey")
      .flatMap((s) => [s.startedAt, ...(s.completedAt ? [s.completedAt] : [])]),
    ...did.helpTries.map((x) => x.at),
    ...did.answers
      .filter((a) => a.activity === "guided" || a.hintBefore || a.exampleBefore)
      .map((a) => a.at),
  ].filter((at) => at <= now);
  return times.length ? new Date(Math.max(...times.map(Number))) : null;
}

/** Every question this child was ever shown in a check-up or skill practice (familiarFlags). */
export const questionsSeen = (t: TopicHistory): Set<string> =>
  new Set([...t.answers, ...t.tries].map((x) => x.questionKey));

/**
 * How each answer of the topic may be used as evidence, by attempt id: the Brain's own
 * classification (brain.ts classifyAnswers), never a second rule.
 */
export async function answerUses(
  db: Db,
  learnerId: string,
  topicId: string,
): Promise<Map<string, AnswerUse>> {
  return usesIn(await loadTopicHistory(db, learnerId, topicId));
}

/** The same, from one topic's history that was read already. */
export function usesIn(t: TopicHistory): Map<string, AnswerUse> {
  const uses = new Map<string, AnswerUse>();
  for (const skillId of new Set(t.answers.map((a) => a.skillId))) {
    if (!skillId) continue;
    const { history, familiar, attemptIds } = skillHistory(t, skillId);
    classifyAnswers(history, familiar).forEach((u, i) => uses.set(attemptIds[i], u));
  }
  return uses;
}

/**
 * The same, for skills of several topics, from one read of the child's history. Each skill is read
 * with its OWN topic's lessons and activities, exactly as answerUses does: with another topic's, an
 * answer given straight after a lesson would look like the child's own.
 */
export async function answerUsesOf(
  db: Db,
  learnerId: string,
  topicOfSkill: ReadonlyMap<string, string>,
): Promise<Map<string, AnswerUse>> {
  const uses = new Map<string, AnswerUse>();
  if (topicOfSkill.size === 0) return uses;
  const all = await loadTopicHistory(db, learnerId, [...new Set(topicOfSkill.values())]);
  for (const [skillId, topicId] of topicOfSkill) {
    const t = { ...all, sessions: all.sessions.filter((s) => s.topicId === topicId) };
    const { history, familiar, attemptIds } = skillHistory(t, skillId);
    classifyAnswers(history, familiar).forEach((u, i) => uses.set(attemptIds[i], u));
  }
  return uses;
}

// ---------------------------------------------------------------------------------------
// The Brain for Grade 6 fractions

/** The only grade connected without the register (brain-scope.ts). */
export const BRAIN_GRADES: readonly number[] = [6];

export type FractionsSkillBrain = SkillBrain & {
  skillId: string;
  code: string;
  name: string;
  childName: string;
  childNameAf: string;
  /** The exact history and "seen before" flags the Brain read, so the Test view can give the
   * same answers to the next diagnosis engine (founder, 10 December 2026). Never shown. */
  input: { history: SkillHistory; familiar: boolean[]; now: Date };
};

export type FractionsBrain = {
  topic: { id: string; title: string };
  showsDraft: boolean;
  skills: FractionsSkillBrain[];
};

/**
 * Where no mix-up may be named, each code becomes "NOT_NAMED_1" and so on, before the Brain reads the
 * answers. So it still sees that the same mistake came back (that holds "can do it alone" back, here
 * and wherever the answers are read again), and no name can leave in any part of what it concludes.
 */
function withoutNames(h: SkillHistory): SkillHistory {
  const codes = new Map<string, string>();
  const hide = (code: string) => {
    if (!codes.has(code)) codes.set(code, `NOT_NAMED_${codes.size + 1}`);
    return codes.get(code)!;
  };
  const answers = h.answers.map((a) => ({
    ...a,
    misconception: a.misconception && hide(a.misconception),
    couldShow: a.couldShow.map(hide),
  }));
  return { ...h, answers };
}

/**
 * Where a skill and its word problems are read apart (stories.ts), a story's mark says nothing about
 * the skill. That it was asked, and the help and the teaching around it, stay (skillHistory).
 */
function storiesApart(t: TopicHistory, skill: { id: string; code: string }): TopicHistory {
  const story = (a: LoadedAnswer) =>
    a.skillId === skill.id && storyApart({ skillCode: skill.code, category: a.category });
  if (!t.answers.some(story)) return t;
  const ids = new Set(t.answers.filter(story).map((a) => a.attemptId));
  return {
    ...t,
    answers: t.answers.map((a) => (ids.has(a.attemptId) ? { ...a, counts: false } : a)),
    tries: t.tries.map((x) => (ids.has(x.attemptId) ? { ...x, counts: false } : x)),
  };
}

/** Everything the Brain concludes about one child's work on a topic, per target skill. */
export async function fractionsBrain(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: {
    allowDraftContent: boolean;
    now?: Date;
    before?: Date;
    /** What the register allows here (topic-brain.ts); without it, Grade 6 and every skill. */
    scope?: SupportedScope;
  },
): Promise<FractionsBrain | null> {
  const { scope } = opts;
  if (!scope && !BRAIN_GRADES.includes(learner.gradeNumber)) return null;
  const now = opts.now ?? new Date();
  const content = await topicContent(db, learner, topicId, opts.allowDraftContent);
  if (!content) return null;
  const [topic, skills, loaded] = await Promise.all([
    db.topic.findUniqueOrThrow({ where: { id: topicId }, select: { id: true, title: true } }),
    db.diagnosticSkill.findMany({
      where: {
        id: { in: content.skills.map((s) => s.id) },
        kind: "target",
        ...(scope?.skills && { code: { in: [...scope.skills] } }),
      },
      orderBy: { sortOrder: "asc" },
      select: { id: true, code: true, name: true, childName: true, childNameAf: true },
    }),
    loadTopicHistory(db, learner.id, topicId, { before: opts.before }),
  ]);

  return {
    topic,
    showsDraft: content.showsDraft,
    skills: skills.map((s) => {
      const {
        history: read,
        childEnded,
        did,
        familiar: familiarOwn,
      } = skillHistory(storiesApart(loaded, s), s.id);
      const history = scope?.mixUps === false ? withoutNames(read) : read;
      const brain = understandSkill(history, familiarOwn, now);
      return {
        skillId: s.id,
        code: s.code,
        name: s.name,
        childName: s.childName,
        childNameAf: s.childNameAf,
        ...brain,
        activity: activity({ ...did, sessions: childEnded }),
        input: { history, familiar: familiarOwn, now },
      };
    }),
  };
}

/** A parent's view: the Brain for THEIR child's Grade 6 fractions. Throws if not their child. */
export async function parentFractionsBrain(
  db: Db,
  parentId: string,
  childId: string,
  opts: { allowDraftContent: boolean; now?: Date },
) {
  const child = await getChild(db, parentId, childId);
  const learner: Learner = child;
  const topics: FractionsBrain[] = [];
  if (BRAIN_GRADES.includes(learner.gradeNumber)) {
    // Fractions only: other check-up topics (the D2 decimals draft) have no Brain wording yet.
    const ids = await checkupTopicIds(db, learner, opts.allowDraftContent);
    const fractions = await db.topic.findMany({
      where: { id: { in: ids }, code: "G6-T2-05" },
      select: { id: true },
    });
    const keep = new Set(fractions.map((t) => t.id));
    for (const id of ids.filter((i) => keep.has(i))) {
      const b = await fractionsBrain(db, learner, id, opts);
      if (b) topics.push(b);
    }
  }
  return { child, topics };
}
