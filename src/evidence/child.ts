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
import { answerUsesOf, journeyTaught, questionKey } from "@/learning/fractions-brain";
import { LEVELS as LEVELS_OF_WORK, TOP_LEVEL } from "@/practice/levels";
import { computeMastery, RECENT_WINDOW, WEAK } from "@/practice/mastery";
import {
  afterABreak,
  classifyEvidence,
  isOwn,
  mayCountFor,
  type AnswerFact,
  type EvidenceClass,
  type Teaching,
} from "./classes";
import { questionOf, usable } from "./corrections";

export type EvidenceAnswer = AnswerFact & {
  kind: "practice" | "skill" | "journey" | "test";
  topicId: string;
  /** The subject it was asked in. A home language and the same language as a second one are two. */
  subject: string;
  /** The question's authored id, where it has one. */
  question: string | null;
  skillCode: string | null;
  how: EvidenceClass;
  /** No hint and no example before this first answer (a question met before may still be). */
  unaided: boolean;
  /**
   * Do the records say what this was? The question is still known, and the round kept its help (or
   * the help itself is on record).
   */
  traced: boolean;
  /**
   * The question had a mistake (corrections.ts), or the records no longer show which question it
   * was, so nobody can check that it had none. Its mark says nothing about the child: here `correct`
   * is null and there are no `tries`. It was still answered, and the stored row keeps its mark.
   * (Not knowing if there was help is something else: then the mark stands, and `traced` is false.)
   */
  withdrawn: boolean;
  /**
   * The mix-up it was taken to show may not be used (corrections.ts usable): as `withdrawn`, or only
   * that name was wrong, it is about the person, or the question is doubted.
   */
  mixUpOut: boolean;
  /** The difficulty level the question was asked at, where it was kept. */
  level: number | null;
  /** Later tries at the same question, after help: answers, but not one more question. */
  tries: { at: Date; correct: boolean }[];
  /** A question the child was shown before (a journey keeps its own record of that). */
  seenBefore: boolean;
  /** For the contract (classes.ts, mayCountFor). */
  laterCheck: boolean;
};
export const testAnswerId = (testId: string, index: number) => `${testId}:${index}`;

/**
 * The stored question is there, and is the one the child was shown, so "seen before" and "was it
 * corrected later" can be answered.
 */
const known = (
  questionId: string | null,
  question: { authoredKey: string | null } | null | undefined,
  shown: unknown,
) => {
  const x = (shown ?? {}) as { prompt?: unknown; authoredKey?: unknown };
  return (
    questionId !== null &&
    !!question &&
    typeof x.prompt === "string" &&
    (typeof x.authoredKey !== "string" || x.authoredKey === question.authoredKey)
  );
};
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
 * `only`: these topics' answers, where a page needs no others. A practice question belongs to one
 * topic, so its "seen before" and the teaching of the same work are still read whole. Not so for a
 * check-up question first met under a skill of ANOTHER topic: then `seenBefore` stays false. Its
 * `how` is right ("supported"): the Brain reads all check-ups. Ask for every topic where it matters.
 *
 * `until`: only what was finished by then, for looking back at a claim made at that moment. Help or
 * a lesson that was still open then has no time of its own; it was weighed when the claim was made.
 */
export async function evidenceOf(
  db: Db,
  learnerId: string,
  only?: readonly string[],
  until?: Date,
): Promise<EvidenceAnswer[]> {
  const mine = { learnerProfileId: learnerId };
  const inTopics = only && { topicId: { in: [...only] } };
  const answeredAt = until && { lte: until };
  const inSubject = { select: { subject: { select: { code: true } } } } as const;
  const [attempts, tests, rounds, sessions] = await Promise.all([
    db.attempt.findMany({
      where: {
        ...mine,
        answeredAt,
        ...(only && { OR: [{ objective: inTopics }, { skill: inTopics }] }),
      },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }, { practiceSessionId: "asc" }],
      select: {
        id: true,
        practiceSessionId: true,
        questionIndex: true,
        questionId: true,
        question: { select: { authoredKey: true } },
        shown: true,
        isCorrect: true,
        misconceptionCode: true,
        hintShown: true,
        exampleShown: true,
        answeredAt: true,
        objectiveId: true,
        skillId: true,
        laterRecheck: true,
        category: true,
        diagnosticItemId: true,
        diagnosticItem: { select: { generatorKey: true } },
        objective: { select: { topicId: true, topic: inSubject } },
        skill: { select: { topicId: true, code: true } },
        practiceSession: { select: { kind: true, startedAt: true } },
        helpTries: {
          select: {
            help: true,
            step: true,
            questionId: true,
            question: { select: { authoredKey: true } },
            shown: true,
            answeredAt: true,
            isCorrect: true,
            gaveUp: true,
          },
        },
      },
    }),
    db.practiceTestAnswer.findMany({
      where: { practiceTest: mine, answeredAt, ...inTopics },
      select: {
        practiceTestId: true,
        questionIndex: true,
        questionId: true,
        topicId: true,
        topic: inSubject,
        shown: true,
        isCorrect: true,
        misconceptionCode: true,
        marksAwarded: true,
        answeredAt: true,
      },
    }),
    roundsOf(db, learnerId),
    db.practiceSession.findMany({
      where: {
        ...mine,
        kind: { in: ["lesson", "guided", "journey"] },
        completedAt: until && { lte: until },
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
  const asked = new Map(
    (
      await db.question.findMany({
        where: { id: { in: [...new Set(tests.map((t) => t.questionId))] } },
        select: { id: true, objectiveId: true, authoredKey: true },
      })
    ).map((q) => [q.id, q]),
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

  // Check-up questions have names of their own: the Brain's own rule and key, over the same answers.
  const checkUps = attempts.filter(
    (a) => a.diagnosticItemId && !["practice", "journey"].includes(a.practiceSession.kind),
  );
  const asBrain = (a: (typeof attempts)[number]) => ({
    at: a.answeredAt,
    questionKey: questionKey(a.shown, a.id),
  });
  familiarFlags(
    checkUps.map(asBrain),
    checkUps.flatMap((a) =>
      a.helpTries.map((t) => ({
        at: t.answeredAt,
        questionKey: t.step === "twin" ? questionKey(t.shown) : asBrain(a).questionKey,
      })),
    ),
  ).forEach((met, i) => met && familiar.add(checkUps[i].id));

  const levelOf = (shown: unknown) => {
    const { level } = (shown ?? {}) as { level?: unknown };
    return typeof level === "number" ? level : null;
  };
  const usableIn = (a: (typeof attempts)[number]) => usable(a, a.question, a.skill?.code);
  const taken = (a: (typeof attempts)[number]) => !usableIn(a).mark;
  const tracedIn = (a: (typeof attempts)[number]) =>
    a.practiceSession.kind !== "practice" ||
    (known(a.questionId, a.question, a.shown) &&
      (rounds.kept.has(a.practiceSessionId) || a.hintShown || a.exampleShown));
  const baseOf = (a: (typeof attempts)[number]): AnswerFact["base"] => {
    const kind = a.practiceSession.kind;
    if (taken(a)) return "not_known";
    if (kind === "practice") {
      if (a.hintShown || a.exampleShown || familiar.has(a.id)) return "supported";
      return rounds.kept.has(a.practiceSessionId) && known(a.questionId, a.question, a.shown)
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
      correct: taken(a) ? null : a.isCorrect,
      withdrawn: taken(a),
      mixUpOut: !usableIn(a).mixUp,
      base: baseOf(a),
      unaided: !a.hintShown && !a.exampleShown,
      traced: tracedIn(a),
      level: levelOf(a.shown),
      topicId:
        a.practiceSession.kind === "practice"
          ? a.objective.topicId
          : (a.skill?.topicId ?? a.objective.topicId),
      subject: a.objective.topic.subject.code,
      question: questionOf(a.shown, a.question),
      seenBefore: familiar.has(a.id),
      laterCheck: a.laterRecheck,
      skillCode: a.skill?.code ?? null,
      tries: a.helpTries
        .filter(
          (t) =>
            !t.gaveUp &&
            !taken(a) &&
            // "Again" is the same question; a twin is a question of its own.
            (t.step !== "twin" || usable(t, t.question, a.skill?.code).mark),
        )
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
      const question = asked.get(t.questionId);
      const may = usable(t, question);
      const withdrawn = !may.mark;
      const isKnown = known(t.questionId, question, t.shown);
      return {
        id,
        at: t.answeredAt,
        session: t.practiceTestId,
        index: t.questionIndex,
        objectiveId: question?.objectiveId ?? null,
        skillId: null,
        correct: withdrawn || t.marksAwarded === null ? null : t.isCorrect,
        withdrawn,
        mixUpOut: !may.mixUp,
        // No help is given in a practice test.
        unaided: true,
        traced: isKnown,
        level: levelOf(t.shown),
        base: withdrawn
          ? ("not_known" as const)
          : familiar.has(id)
            ? ("supported" as const)
            : isKnown
              ? ("own" as const)
              : ("not_known" as const),
        topicId: t.topicId,
        subject: t.topic.subject.code,
        question: questionOf(t.shown, question),
        seenBefore: familiar.has(id),
        laterCheck: false,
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
  const unfinished = until
    ? []
    : rounds.opened.filter((o) => !answered.has(`${o.session}:${o.index}`));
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

/** For words about a skill (as-worded.ts): whose mark, and whose named mix-up, cannot be used. */
export const unusableIn = (evidence: readonly EvidenceAnswer[]) => ({
  mark: withdrawnIn(evidence),
  mixUp: new Set(evidence.flatMap((a) => (a.mixUpOut ? [a.id] : []))) as ReadonlySet<string>,
});

/** The answers whose mark cannot be used (`withdrawn`): never right, and never wrong. */
export const withdrawnIn = (evidence: readonly EvidenceAnswer[]): ReadonlySet<string> =>
  new Set(evidence.flatMap((a) => (a.withdrawn ? [a.id] : [])));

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
type DifficultyFact = Pick<
  EvidenceAnswer,
  "correct" | "how" | "traced" | "unaided" | "session" | "level"
>;

const underHalf = (xs: readonly DifficultyFact[]) => {
  const last = xs.slice(-RECENT_WINDOW);
  return last.filter((a) => a.correct).length < last.length * WEAK.belowAccuracy;
};
/** The newest rounds that together hold the newest ten answers, and never fewer than two rounds. */
function newestRounds(xs: readonly DifficultyFact[]) {
  const rounds: DifficultyFact[][] = [];
  for (const one of new Set(xs.map((a) => a.session).reverse())) {
    if (rounds.length >= WEAK.minSessions && rounds.flat().length >= RECENT_WINDOW) break;
    rounds.push(xs.filter((a) => a.session === one));
  }
  return rounds;
}
/**
 * The existing WEAK numbers (src/practice/mastery.ts), and never one bad round, also after good
 * ones. Either two of the newest rounds were each under half right, and those rounds alone hold the
 * six answers of the rule (a round with one wrong answer on this work is not a bad round); or,
 * whichever one round is left out, the newest answers that remain are still under half right. The
 * first is needed because good work from before would otherwise hide two bad rounds since.
 */
function weakAmong(xs: readonly DifficultyFact[]) {
  const recent = xs.slice(-RECENT_WINDOW);
  const { needsPractice } = computeMastery({
    attempts: xs.length,
    sessions: new Set(xs.map((a) => a.session)).size,
    recent: recent.map((a) => a.correct === true),
  });
  const bad = newestRounds(xs).filter(underHalf);
  return (
    needsPractice &&
    ((bad.length >= WEAK.minSessions && bad.flat().length >= WEAK.minAttempts) ||
      [...new Set(recent.map((a) => a.session))].every((one) =>
        underHalf(xs.filter((a) => a.session !== one)),
      ))
  );
}
/**
 * The same question about all answers, and about the harder ones alone: right answers on easier
 * questions must not hide what goes wrong on harder ones, as they must not end it (`canEndIt`).
 */
const weakInSeveralRounds = (xs: readonly DifficultyFact[]) =>
  weakAmong(xs) ||
  LEVELS_OF_WORK.some((l) => weakAmong(xs.filter((a) => a.level !== null && a.level >= l)));

/**
 * How hard the work was that went wrong: the hardest level at which, or above which, answers were
 * wrong in several rounds (the existing number of rounds), so one slip on a hard question does not
 * set it. Read from the answers that show the difficulty. Null: the records do not say.
 */
function levelOfDifficulty(xs: readonly DifficultyFact[]) {
  const seen = new Set(
    [null, ...new Set(xs.map((a) => a.session))].flatMap((one) =>
      xs.filter((a) => a.session !== one).slice(-RECENT_WINDOW),
    ),
  );
  const wrong = [...seen].filter((a) => !a.correct);
  return (
    [...LEVELS_OF_WORK]
      .reverse()
      .find(
        (l) =>
          new Set(wrong.flatMap((a) => (a.level !== null && a.level >= l ? [a.session] : [])))
            .size >= WEAK.minSessions,
      ) ?? null
  );
}

/**
 * Can this right answer show that a difficulty is over? Only the child's own work, on work at least
 * as hard as what went wrong: doing well on easier questions alone never shows more than that (the
 * existing rule of the levels, src/practice/mastery.ts). Where the records do not say how hard the
 * work was, only the top level is certainly hard enough, or an answer whose records say as little.
 * PROVISIONAL, on two points: that last one is a guess on both sides, and the same level is not the
 * same idea. Which questions test one idea has no approved list yet (WP02, WP03, WP05).
 */
const canEndIt = (a: DifficultyFact, hard: number | null) =>
  isOwn(a.how) &&
  (hard === null ? a.level === null || a.level === TOP_LEVEL : a.level !== null && a.level >= hard);

/**
 * Seen at the end of each round, oldest first. Once difficulty is there, a right answer with help,
 * straight after teaching, on a question met before, or on easier work shows progress, not that the
 * need is over: it is left out, and only answers that `canEndIt` do, by the same numbers. The level
 * stays the hardest one of this difficulty while it lasts: the app itself gives easier questions
 * after a wrong answer, and those must not make the need look smaller.
 */
function stillWeak(xs: readonly DifficultyFact[]) {
  const lastOf = new Map(xs.map((a, i) => [a.session, i]));
  let hard: number | null = null;
  let weak = false;
  let counted: DifficultyFact[] = [];
  xs.forEach((a, i) => {
    if (!weak || !a.correct || canEndIt(a, hard)) counted.push(a);
    if (lastOf.get(a.session) !== i) return;
    const now = weakInSeveralRounds(counted);
    if (weak && !now) counted = xs.slice(0, i + 1);
    const level = now ? levelOfDifficulty(counted) : null;
    hard = weak && now ? Math.max(hard ?? 0, level ?? 0) || null : level;
    weak = now;
  });
  return weak;
}

/**
 * Is there difficulty in several rounds of everyday practice on one objective? The answers
 * themselves decide, oldest first, never a stored flag:
 * - only first answers that are marked and `traced`; a try after help is not one more answer, and
 *   what the records cannot show proves nothing;
 * - asked twice: of the answers without a hint or example (what the stored flag counts), so that
 *   right answers with help do not hide it; and of all of them, so that a child who is still wrong
 *   WITH help is seen. Right with help is never counted as wrong.
 * It says that teaching is needed, not why, and nothing about what the child can do alone.
 */
export function difficultyIn(answers: readonly DifficultyFact[], storedFlag: boolean): Difficulty {
  const valid = answers.filter((a) => a.correct !== null && a.traced);
  if (stillWeak(valid.filter((a) => a.unaided)) || stillWeak(valid)) return "established";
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
 * Do the records show that the top level was reached? An answer at it, or the newest one a step
 * below: the stored level counts the climb itself (src/practice/session.ts).
 */
const reachedTop = (own: readonly EvidenceAnswer[]) =>
  own.slice(-RECENT_WINDOW).some((a) => a.level === TOP_LEVEL) ||
  own.at(-1)?.level === TOP_LEVEL - 1;

/**
 * The stored progress per objective, never higher than the child's OWN answers alone would give
 * (the same rules and numbers, src/practice/mastery.ts). It can only lower a level. The cautious
 * "needs practice" flag and the date last practised stay as stored, so no difficulty is hidden.
 * The one exception: where a question had a mistake, level and flag are worked out again from the
 * other answers (corrections.ts). Nothing stored changes.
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
  const roundsIn = (xs: readonly EvidenceAnswer[]) => new Set(xs.map((a) => a.session)).size;
  const masteryOf = (xs: readonly EvidenceAnswer[]) =>
    computeMastery({
      attempts: xs.length,
      sessions: roundsIn(xs),
      recent: xs.slice(-RECENT_WINDOW).map((a) => a.correct === true),
      // Work on easier questions, or with no level on record, is not "Strong".
      atTopLevel: xs.slice(-RECENT_WINDOW).some((a) => a.level === TOP_LEVEL),
    });
  return rows.map((r) => {
    const done = all.filter((a) => a.kind === "practice" && a.objectiveId === r.objectiveId);
    const mine = done.filter((a) => !a.withdrawn);
    const own = mine.filter((a) => mayCountFor(a).alone === "yes");
    // What was stored counted the marks of questions with a mistake. The same rule, asked again
    // without them: a wrong key must not leave a child "weak", nor "strong".
    const again = mine.length < done.length ? masteryOf(mine.filter((a) => a.unaided)) : null;
    // Where no other answer is left, nothing can settle a stored difficulty: "cannot tell".
    const flag = mine.length > 0 && again ? again.needsPractice : r.needsPractice;
    const level = again?.level ?? r.level;
    const stored = {
      objectiveId: r.objectiveId,
      topicId: r.objective.topicId,
      // Practised, so never "not started", whatever its answers can still show.
      level: level === "not_started" && r.level !== "not_started" ? "getting_started" : level,
      needsPractice: flag,
      difficulty: difficultyIn(mine, flag),
      practised: { answers: done.length, sessions: roundsIn(done) },
      sessions: r.sessionsCount,
      lastPractisedAt: r.lastPractisedAt,
    };
    // No answers to read, or a stored difficulty they cannot settle: started, and too early to
    // tell. Missing records never show that a child can do it, nor that a difficulty is over.
    if (mine.length === 0 || stored.difficulty === "cannot_tell")
      return {
        ...stored,
        level: r.level === "not_started" ? r.level : ("getting_started" as const),
        sessions: Math.min(r.sessionsCount, 1),
      };
    // All of it alone: exactly what the existing rule stored. But "strong" there means the top level
    // was reached, and an answer that kept no level cannot show that: then it is held as below.
    if (own.length === done.length && (stored.level !== "strong" || reachedTop(own))) return stored;
    const alone = masteryOf(own).level;
    // Practised, but never yet on their own: started, and too early to tell.
    const atMost = alone === "not_started" ? "getting_started" : alone;
    return {
      ...stored,
      level: LEVELS.indexOf(atMost) < LEVELS.indexOf(stored.level) ? atMost : stored.level,
      sessions: Math.min(r.sessionsCount, Math.max(1, roundsIn(own))),
    };
  });
}

/**
 * The objectives on which this round ended a difficulty: there without the round, gone with it. An
 * unfinished round takes no credit and gives none, but what goes wrong in it still counts against
 * saying that a difficulty is over.
 */
async function endedBy(db: Db, learnerId: string, sessionId: string, until?: Date) {
  const mine = { learnerProfileId: learnerId };
  const objectives = await db.objective.findMany({
    where: { attempts: { some: { ...mine, practiceSessionId: sessionId } } },
    select: { id: true, topicId: true },
  });
  const [all, finished] = await Promise.all([
    evidenceOf(db, learnerId, [...new Set(objectives.map((o) => o.topicId))], until),
    db.practiceSession.findMany({
      where: { ...mine, kind: "practice", completedAt: until ? { lte: until } : { not: null } },
      select: { id: true },
    }),
  ]);
  const done = new Set(finished.map((s) => s.id));
  const hard = (xs: readonly EvidenceAnswer[]) => difficultyIn(xs, false) === "established";
  return objectives
    .filter(({ id }) => {
      const work = all.filter((a) => a.kind === "practice" && a.objectiveId === id && !a.withdrawn);
      const others = work.filter((a) => a.session !== sessionId);
      return (
        (hard(others) || hard(others.filter((a) => done.has(a.session)))) &&
        !hard(work.filter((a) => a.session === sessionId || done.has(a.session))) &&
        !hard(work)
      );
    })
    .map((o) => o.id);
}
const storedImprovement = (plan: unknown) =>
  (plan as { improvedObjectiveIds?: string[] } | null)?.improvedObjectiveIds ?? [];

/**
 * Asked once, as a round is marked done, and kept with the round: on which objectives did this
 * round end a difficulty (`difficultyIn`: the child's own answers, on work as hard as what went
 * wrong)? Of two rounds open at the same time only the first to finish is credited. It says
 * improvement: not that the work is mastered or remembered.
 */
export async function difficultiesEndedBy(
  db: Db,
  learnerId: string,
  sessionId: string,
): Promise<string[]> {
  const ended = await endedBy(db, learnerId, sessionId);
  if (ended.length === 0) return ended;
  const mine = { learnerProfileId: learnerId };
  const { startedAt } = await db.practiceSession.findFirstOrThrow({
    where: { ...mine, id: sessionId },
    select: { startedAt: true },
  });
  const meanwhile = await db.practiceSession.findMany({
    where: { ...mine, kind: "practice", id: { not: sessionId }, completedAt: { gte: startedAt } },
    select: { plan: true },
  });
  const credited = new Set(meanwhile.flatMap((s) => storedImprovement(s.plan)));
  return ended.filter((id) => !credited.has(id));
}

/**
 * What may still be said of that, whenever the round is looked at: what was kept when it was done,
 * as long as the evidence up to that moment supports it. Work since then changes nothing; an answer
 * that was withdrawn or corrected does (#117).
 */
export async function improvedIn(db: Db, learnerId: string, sessionId: string): Promise<string[]> {
  const s = await db.practiceSession.findFirst({
    where: { id: sessionId, learnerProfileId: learnerId },
    select: { plan: true, completedAt: true },
  });
  const kept = storedImprovement(s?.plan);
  if (!s?.completedAt || kept.length === 0) return [];
  const ended = await endedBy(db, learnerId, sessionId, s.completedAt);
  return ended.filter((id) => kept.includes(id));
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
