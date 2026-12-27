/**
 * The stored facts of one child, read for the one classification (classes.ts). Read-only; nothing
 * is stored. Every query is one child's: callers check the family first (getChild) or pass the
 * signed-in child's own id.
 *
 * Each engine keeps its own rule and is asked for it, never copied:
 * - check-ups and skill practice: the Brain's classification (answerUsesOf);
 * - teaching journeys: the engine's own-work rule (ownWork);
 * - everyday practice and practice tests: a hint, an example, a question met before.
 * This file adds the one thing none of them sees: teaching in ANOTHER round, or on another
 * question of the round. The Brain itself is not changed by it.
 */
import type { Db } from "@/db/client";
import { saDay } from "@/diagnosis/evidence";
import { sameQuestionKey, type OwnProgress } from "@/exams/own-work";
import { familiarFlags } from "@/learning/brain";
import { ownWork, type SittingPlan } from "@/learning/engine/own-work";
import { answerUsesOf, journeyTaught } from "@/learning/fractions-brain";
import { computeMastery, RECENT_WINDOW, WEAK } from "@/practice/mastery";
import {
  afterABreak,
  classifyEvidence,
  isOwn,
  type AnswerFact,
  type EvidenceClass,
  type Teaching,
} from "./classes";

export type EvidenceAnswer = AnswerFact & {
  kind: "practice" | "skill" | "journey" | "test";
  topicId: string;
  skillCode: string | null;
  how: EvidenceClass;
  /** No hint and no example before this first answer (a question met before may still be). */
  unaided: boolean;
  /** Later tries at the same question, after help: answers, but not one more question. */
  tries: { at: Date; correct: boolean }[];
};
export const testAnswerId = (testId: string, index: number) => `${testId}:${index}`;

/** The stored question is there, so "seen before" can be answered. */
const known = (questionId: string | null, shown: unknown) =>
  questionId !== null && typeof (shown as { prompt?: unknown } | null)?.prompt === "string";

/** A journey sitting that gave a lesson, a scene or an example (not only the chance of a hint). */
const taughtIn = (plan: unknown) => {
  const p = (plan ?? {}) as SittingPlan & { lesson?: unknown; taught?: unknown };
  return Boolean(p.lesson || p.taught || p.example || p.scene?.done);
};
const lastEntry = (plan: unknown) =>
  ((plan as SittingPlan | null)?.items ?? []).findLastIndex((i) => i.purpose === "entry");
const withoutItsTeaching = (plan: SittingPlan, index: number): SittingPlan => ({
  ...plan,
  scene: null,
  items: plan.items?.map((x, i) =>
    i === index ? { ...x, ...(x.purpose === "after-explain" && { purpose: "check" }) } : {},
  ),
});

/**
 * Per everyday-practice round: was help recorded at all (rounds from before Stage 49a have no
 * `allowDraft` in their plan, and could open an example without a trace), and which help was opened
 * on a question that has no answer yet.
 */
async function roundsOf(db: Db, learnerId: string) {
  type Row = { id: string; kept: boolean; index: number | null; objectiveId: string | null };
  const rows = await db.$queryRaw<Row[]>`
    SELECT s.id::text AS id, jsonb_exists(s.plan, 'allowDraft') AS kept, o.i AS "index",
           s.plan->'items'->o.i->>'objectiveId' AS "objectiveId"
    FROM app.practice_sessions s
    LEFT JOIN LATERAL (
      SELECT x::int AS i FROM jsonb_array_elements_text(COALESCE(s.plan->'exampleBefore', '[]')) x
      UNION SELECT k::int FROM jsonb_object_keys(COALESCE(s.plan->'board', '{}')) k
      UNION SELECT (s.plan->'pending'->>'index')::int
        WHERE s.plan->'pending'->>'exampleShown' = 'true'
    ) o ON true
    WHERE s."learnerProfileId" = ${learnerId}::uuid AND s.kind = 'practice'`;
  return {
    kept: new Set(rows.flatMap((r) => (r.kept ? [r.id] : []))),
    opened: rows.flatMap((r) =>
      r.index !== null && r.objectiveId
        ? [{ session: r.id, index: r.index, objectiveId: r.objectiveId }]
        : [],
    ),
  };
}

/**
 * `only`: these topics' answers, where a page needs no others (a question belongs to one topic, so
 * "seen before" and the teaching of the same work are still read whole).
 */
export async function evidenceOf(
  db: Db,
  learnerId: string,
  only?: readonly string[],
): Promise<EvidenceAnswer[]> {
  const mine = { learnerProfileId: learnerId };
  const inTopics = only && { topicId: { in: [...only] } };
  const [attempts, tests, rounds, sessions] = await Promise.all([
    db.attempt.findMany({
      where: { ...mine, ...(only && { OR: [{ objective: inTopics }, { skill: inTopics }] }) },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        id: true,
        practiceSessionId: true,
        questionIndex: true,
        questionId: true,
        shown: true,
        isCorrect: true,
        hintShown: true,
        exampleShown: true,
        answeredAt: true,
        objectiveId: true,
        skillId: true,
        category: true,
        diagnosticItemId: true,
        objective: { select: { topicId: true } },
        skill: { select: { topicId: true, code: true } },
        practiceSession: { select: { kind: true, startedAt: true } },
        helpTries: {
          select: {
            help: true,
            questionId: true,
            shown: true,
            answeredAt: true,
            isCorrect: true,
            gaveUp: true,
          },
        },
      },
    }),
    db.practiceTestAnswer.findMany({
      where: { practiceTest: mine, ...inTopics },
      select: {
        practiceTestId: true,
        questionIndex: true,
        questionId: true,
        topicId: true,
        shown: true,
        isCorrect: true,
        marksAwarded: true,
        answeredAt: true,
      },
    }),
    roundsOf(db, learnerId),
    db.practiceSession.findMany({
      where: {
        ...mine,
        kind: { in: ["lesson", "guided", "journey"] },
        ...(only && {
          skill: {
            OR: [inTopics!, { objectives: { some: { objective: inTopics } } }],
          },
        }),
      },
      select: {
        id: true,
        kind: true,
        skillId: true,
        startedAt: true,
        completedAt: true,
        plan: true,
        skill: { select: { objectives: { select: { objectiveId: true } } } },
      },
    }),
  ]);
  const objectives = new Map(
    (
      await db.question.findMany({
        where: { id: { in: [...new Set(tests.map((t) => t.questionId))] } },
        select: { id: true, objectiveId: true },
      })
    ).map((q) => [q.id, q.objectiveId]),
  );
  const uses = await answerUsesOf(
    db,
    learnerId,
    new Map(
      attempts.flatMap((a) =>
        a.skillId && a.skill && a.practiceSession.kind !== "journey"
          ? [[a.skillId, a.skill.topicId] as const]
          : [],
      ),
    ),
  );
  const plans = new Map(sessions.map((s) => [s.id, s.plan]));

  // Every time a question was on the child's screen, in practice, after help or in a test.
  const seen = [...attempts.flatMap((a) => [a, ...a.helpTries]), ...tests].flatMap((x) =>
    x.questionId ? [{ at: x.answeredAt, questionKey: sameQuestionKey(x.questionId, x.shown) }] : [],
  );
  const metBefore = (xs: { id: string; questionId: string | null; shown: unknown; at: Date }[]) => {
    // The Brain's own rule, asked question by question: over everything at once it is slow.
    const shownAt = Map.groupBy(seen, (x) => x.questionKey);
    const asked = Map.groupBy(
      xs.filter((x) => x.questionId),
      (x) => sameQuestionKey(x.questionId!, x.shown),
    );
    return new Set(
      [...asked].flatMap(([questionKey, same]) => {
        const flags = familiarFlags(
          same.map((x) => ({ at: x.at, questionKey })),
          shownAt.get(questionKey) ?? [],
        );
        return same.flatMap((x, i) => (flags[i] ? [x.id] : []));
      }),
    );
  };
  const familiar = metBefore([
    ...attempts
      .filter((a) => a.practiceSession.kind === "practice")
      .map((a) => ({ ...a, at: a.answeredAt })),
    ...tests.map((t) => ({
      ...t,
      id: testAnswerId(t.practiceTestId, t.questionIndex),
      at: t.answeredAt,
    })),
  ]);

  const baseOf = (a: (typeof attempts)[number]): AnswerFact["base"] => {
    const kind = a.practiceSession.kind;
    if (kind === "practice") {
      if (a.hintShown || a.exampleShown || familiar.has(a.id)) return "supported";
      return rounds.kept.has(a.practiceSessionId) && known(a.questionId, a.shown)
        ? "own"
        : "not_known";
    }
    if (kind === "journey") {
      const plan = (plans.get(a.practiceSessionId) ?? {}) as SittingPlan;
      if (ownWork(plan, a)) return "own";
      // The same rule without the sitting's own teaching: then that was the only help it had.
      return ownWork(withoutItsTeaching(plan, a.questionIndex), a) ? "after_teaching" : "supported";
    }
    const use = uses.get(a.id);
    return use === "independent" ? "own" : (use ?? "not_known");
  };

  const facts: Omit<EvidenceAnswer, "how">[] = [
    ...attempts.map((a) => ({
      id: a.id,
      at: a.answeredAt,
      session: a.practiceSessionId,
      index: a.questionIndex,
      objectiveId: a.objectiveId,
      skillId: a.skillId,
      correct: a.isCorrect,
      base: baseOf(a),
      unaided: !a.hintShown && !a.exampleShown,
      topicId:
        a.practiceSession.kind === "practice"
          ? a.objective.topicId
          : (a.skill?.topicId ?? a.objective.topicId),
      skillCode: a.skill?.code ?? null,
      tries: a.helpTries
        .filter((t) => !t.gaveUp)
        .map((t) => ({ at: t.answeredAt, correct: t.isCorrect })),
      kind:
        a.practiceSession.kind === "practice"
          ? ("practice" as const)
          : a.practiceSession.kind === "journey"
            ? ("journey" as const)
            : ("skill" as const),
    })),
    ...tests.map((t) => {
      const id = testAnswerId(t.practiceTestId, t.questionIndex);
      return {
        id,
        at: t.answeredAt,
        session: t.practiceTestId,
        index: t.questionIndex,
        objectiveId: objectives.get(t.questionId) ?? null,
        skillId: null,
        correct: t.marksAwarded === null ? null : t.isCorrect,
        // No help is given in a practice test.
        unaided: true,
        base: familiar.has(id)
          ? ("supported" as const)
          : known(t.questionId, t.shown)
            ? ("own" as const)
            : ("not_known" as const),
        topicId: t.topicId,
        skillCode: null,
        tries: [],
        kind: "test" as const,
      };
    }),
  ];

  const before = (session: string, index: number, startedAt: Date) =>
    attempts.findLast((a) => a.practiceSessionId === session && a.questionIndex < index)
      ?.answeredAt ?? startedAt;
  const startedAt = new Map(
    attempts.map((a) => [a.practiceSessionId, a.practiceSession.startedAt]),
  );
  const answered = new Set(attempts.map((a) => `${a.practiceSessionId}:${a.questionIndex}`));
  const unfinished = rounds.opened.filter((o) => !answered.has(`${o.session}:${o.index}`));
  for (const s of await db.practiceSession.findMany({
    where: { ...mine, id: { in: unfinished.map((o) => o.session) } },
    select: { id: true, startedAt: true },
  }))
    startedAt.set(s.id, s.startedAt);

  const teaching: Teaching[] = [
    ...attempts.flatMap((a): Teaching[] => {
      const at = {
        session: a.practiceSessionId,
        index: a.questionIndex,
        objectiveIds: [a.objectiveId],
        skillId: a.skillId,
      };
      const kind = a.practiceSession.kind;
      const steps = (a.shown as { boardSteps?: number } | null)?.boardSteps ?? 0;
      return [
        // "Show me how" or the steps of the teaching board, opened before the answer.
        ...(a.exampleShown || steps > 0
          ? [
              {
                ...at,
                from: before(at.session, at.index, a.practiceSession.startedAt),
                to: a.answeredAt,
              },
            ]
          : []),
        // A wrong answer in a round is always explained, with or without another try.
        ...(kind === "practice" && !a.isCorrect
          ? [{ ...at, from: a.answeredAt, to: a.answeredAt, help: true as const }]
          : []),
        ...a.helpTries.map((t) => ({
          ...at,
          from: a.answeredAt,
          to: t.answeredAt,
          ...(t.help !== "example" && { help: true as const }),
        })),
        // Practice with hints teaches on every day it is used (as in brain.ts).
        ...(kind === "guided" ? [{ ...at, from: a.answeredAt, to: a.answeredAt }] : []),
      ];
    }),
    ...unfinished.map((o) => ({
      session: o.session,
      index: o.index,
      objectiveIds: [o.objectiveId],
      skillId: null,
      from: before(o.session, o.index, startedAt.get(o.session)!),
      to: null,
    })),
    ...sessions.flatMap((s): Teaching[] => {
      if (s.kind === "journey" && !journeyTaught(s.plan)) return [];
      const gave = s.kind !== "journey" || taughtIn(s.plan);
      const at = {
        session: s.id,
        // Hints were only at hand: that is no teaching before the sitting's own questions.
        // The first look ("entry") comes before any lesson of the sitting.
        index: gave ? lastEntry(s.plan) : Infinity,
        objectiveIds: s.skill?.objectives.map((o) => o.objectiveId) ?? [],
        skillId: s.skillId,
        ...(s.kind === "journey" && gave && { wholeSession: true as const }),
      };
      return [s.startedAt, ...(s.completedAt ? [s.completedAt] : [])].map((t) => ({
        ...at,
        from: t,
        to: t,
      }));
    }),
  ];
  const how = classifyEvidence(facts, teaching);
  return facts.map((f) => ({ ...f, how: how.get(f.id)! }));
}

/** One child's evidence, read once however many parts of a page ask for it. Make one per request. */
export type EvidenceReader = (learnerId: string) => Promise<EvidenceAnswer[]>;
export function evidenceReader(db: Db): EvidenceReader {
  const read = new Map<string, Promise<EvidenceAnswer[]>>();
  return (id) => {
    const known = read.get(id) ?? evidenceOf(db, id);
    read.set(id, known);
    return known;
  };
}

/** Per answer: what it can show. */
export const howsOf = (evidence: readonly EvidenceAnswer[]) =>
  new Map(evidence.map((a) => [a.id, a.how]));

/**
 * For any other part of the app that must know which answers are the child's own (the planner): the
 * ids of the attempts that may count towards "can do it alone". An attempt that is not in the set
 * was helped, came straight after teaching, was met before, or is not known: never read it as a
 * weakness. Call it with the topics you need: then only their answers are read.
 */
export async function ownAnswerIds(
  db: Db,
  learnerId: string,
  topicIds?: readonly string[],
): Promise<ReadonlySet<string>> {
  const all = await evidenceOf(db, learnerId, topicIds);
  return new Set(all.flatMap((a) => (a.kind !== "test" && isOwn(a.how) ? [a.id] : [])));
}

/** The day the words "alone" on the parent's pages began to leave out answers after teaching. */
export const COUNTED_SINCE = "2026-12-27";
/** Does this child have answers from before that day that were told as "alone" until then? */
export const countedDifferently = (evidence: readonly EvidenceAnswer[]) =>
  evidence.some(
    (a) =>
      saDay(a.at) < COUNTED_SINCE &&
      !isOwn(a.how) &&
      (a.base === "own" ||
        (a.base === "not_known" && (a.kind === "practice" || a.kind === "test"))),
  );

const LEVELS: OwnProgress["level"][] = [
  "not_started",
  "getting_started",
  "building_confidence",
  "strong",
];
/** "cannot_tell": a difficulty was stored, and the records cannot confirm or refute it. */
export type Difficulty = "established" | "not_established" | "cannot_tell";
/**
 * Is there difficulty in several rounds of everyday practice on one objective? The answers
 * themselves decide, with the existing WEAK numbers (src/practice/mastery.ts), never a stored flag:
 * - only first answers that are marked, and whose question and help the records can show; a try
 *   after help is not one more answer, and what the records cannot show proves nothing;
 * - never one bad round, also after good ones: whichever one round is left out, the newest answers
 *   that remain are still under half right. (Counting rounds among the newest ten is not enough: a
 *   round has ten questions, so the newest one can fill them all.)
 * - asked twice: of the answers without a hint or example (what the stored flag counts), so that
 *   right answers with help do not hide it; and of all of them, so that a child who is still wrong
 *   WITH help is seen. Right with help is counted as right, never as wrong.
 * It says that teaching is needed. It says nothing about what the child can do alone.
 */
export function difficultyIn(
  answers: readonly Pick<EvidenceAnswer, "correct" | "base" | "unaided" | "session">[],
  storedFlag: boolean,
): Difficulty {
  const valid = answers.filter((a) => a.correct !== null && a.base !== "not_known");
  const seenIn = (xs: typeof valid) => {
    const recent = xs.slice(-RECENT_WINDOW);
    const { needsPractice } = computeMastery({
      attempts: xs.length,
      sessions: new Set(xs.map((a) => a.session)).size,
      recent: recent.map((a) => a.correct === true),
    });
    const underHalf = (ys: typeof xs) => {
      const last = ys.slice(-RECENT_WINDOW);
      return last.filter((a) => a.correct).length < last.length * WEAK.belowAccuracy;
    };
    return (
      needsPractice &&
      [...new Set(recent.map((a) => a.session))].every((one) =>
        underHalf(xs.filter((a) => a.session !== one)),
      )
    );
  };
  if (seenIn(valid.filter((a) => a.unaided)) || seenIn(valid)) return "established";
  const incomplete = answers.length === 0 || valid.length < answers.length;
  return storedFlag && incomplete ? "cannot_tell" : "not_established";
}

export type EvidenceProgress = OwnProgress & {
  objectiveId: string;
  difficulty: Difficulty;
  /** All first answers in everyday practice, with or without help, and their rounds. */
  practised: { answers: number; sessions: number };
};
/**
 * The stored progress per objective, never higher than the child's OWN answers alone would give
 * (the same rules and numbers, src/practice/mastery.ts). It can only lower a level. The cautious
 * "needs practice" flag and the date last practised stay as stored, so no difficulty is hidden.
 *
 * `difficulty` is read apart from `sessions` (#117, WP01, difficultyIn): too few answers alone to
 * say what the child CAN do does not undo a difficulty already seen. `needsPractice` stays the
 * stored flag, unchanged; pages and plans that speak of difficulty read `difficulty`.
 */
export async function progressFromOwnWork(
  db: Db,
  learnerId: string,
  topicIds: readonly string[],
  evidence?: readonly EvidenceAnswer[],
): Promise<EvidenceProgress[]> {
  const [rows, all] = await Promise.all([
    db.mastery.findMany({
      where: { learnerProfileId: learnerId, objective: { topicId: { in: [...topicIds] } } },
      select: {
        objectiveId: true,
        level: true,
        needsPractice: true,
        sessionsCount: true,
        lastPractisedAt: true,
        objective: { select: { topicId: true } },
      },
    }),
    evidence ?? evidenceOf(db, learnerId, topicIds),
  ]);
  return rows.map((r) => {
    const mine = all.filter((a) => a.kind === "practice" && a.objectiveId === r.objectiveId);
    const own = mine.filter((a) => isOwn(a.how));
    const stored = {
      objectiveId: r.objectiveId,
      topicId: r.objective.topicId,
      level: r.level,
      needsPractice: r.needsPractice,
      difficulty: difficultyIn(mine, r.needsPractice),
      practised: { answers: mine.length, sessions: new Set(mine.map((a) => a.session)).size },
      sessions: r.sessionsCount,
      lastPractisedAt: r.lastPractisedAt,
    };
    // No answers to read at all: nothing to hold the stored level against.
    if (own.length === mine.length) return stored;
    const sessions = new Set(own.map((a) => a.session)).size;
    const { level } = computeMastery({
      attempts: own.length,
      sessions,
      recent: own.slice(-RECENT_WINDOW).map((a) => a.correct === true),
    });
    // Practised, but never yet on their own: started, and too early to tell.
    const atMost = level === "not_started" ? "getting_started" : level;
    return {
      ...stored,
      level: LEVELS.indexOf(atMost) < LEVELS.indexOf(r.level) ? atMost : r.level,
      sessions: Math.min(r.sessionsCount, Math.max(1, sessions)),
    };
  });
}

/** Per practice test, the positions of the answers that are not the child's own new work. */
export async function notOwnInTests(
  db: Db,
  learnerId: string,
  testIds: readonly string[],
  evidence?: readonly EvidenceAnswer[],
) {
  const all = evidence ?? (await evidenceOf(db, learnerId));
  return new Map(
    testIds.map((id) => [
      id,
      new Map(
        all.flatMap((a) =>
          a.kind === "test" && a.session === id && !isOwn(a.how) ? [[a.index, a.how] as const] : [],
        ),
      ),
    ]),
  );
}

/**
 * Was there work on this skill shortly before a later check, so that "still remembers it" may not
 * be said of it (#106)? The Brain and the journeys look at their own answers and at teaching; this
 * also sees everyday practice and practice tests on the skill's objectives.
 * A journey's sittings are left out: its engine already holds its own memory checks to a break.
 */
export async function workedBeforeCheck(
  db: Db,
  evidence: readonly EvidenceAnswer[],
  skillIds: readonly string[],
): Promise<(skillId: string, day: string) => boolean> {
  const links = await db.diagnosticSkillObjective.findMany({
    where: { skillId: { in: [...skillIds] } },
    select: { skillId: true, objectiveId: true },
  });
  const days = new Map(
    skillIds.map((id) => {
      const of = new Set(links.flatMap((l) => (l.skillId === id ? [l.objectiveId] : [])));
      return [
        id,
        evidence.flatMap((a) =>
          a.kind !== "journey" &&
          (a.skillId ? a.skillId === id : a.objectiveId !== null && of.has(a.objectiveId))
            ? [saDay(a.at)]
            : [],
        ),
      ];
    }),
  );
  return (skillId, day) => !afterABreak(day, days.get(skillId) ?? []);
}
