/**
 * What the evidence says, for parents and for the child's "next steps".
 *
 * Everything is worked out from the stored answers every time (nothing is labelled in the
 * database), using the rules in evidence.ts. Parents see a label only when there is enough
 * evidence, and always see WHY (how many answers, over how many days).
 */
import type { Db } from "@/db/client";
import { visibleStatuses } from "@/curriculum/status";
import { usable } from "@/evidence/corrections";
import { getChild } from "@/lib/learners";
import { toLanguage } from "@/i18n/languages";
import {
  RULES,
  earlierVerdict,
  misconceptionFindings,
  saDay,
  skillEvidence,
  type EarlierVerdict,
  type EvidenceAttempt,
  type SkillEvidence,
} from "./evidence";
import {
  checkupStatus,
  checkupTopicIds,
  EVIDENCE_KINDS,
  decidingRechecks,
  laterRecheckStatus,
  startSkillSession,
  topicContent,
  type Learner,
} from "./checkup";
import { questionTraits } from "./question-traits";
import { questionCouldShow } from "./could-show";
import { RIGHT_STORIES, storyApart, storyReading, type StoryReading } from "./stories";
import type { AnswerUse } from "@/learning/brain";
import { answerUses, lastTaught, loadTopicHistory } from "@/learning/fractions-brain";
import {
  changeAfterPractice,
  chooseSkills,
  howSure,
  overallWord,
  skillLoop,
  skillWord,
  wordHistory,
  type LoopSession,
  type SkillLoop,
} from "./progression";

/** At most this many skills are worked on at once (a short, clear list for the child). */
export const MAX_SKILLS_IN_PLAN = 2;

export type StepKind = "lesson" | "guided" | "independent" | "retest";
export type StepStatus = "done" | "next" | "later" | "tomorrow";
export type PlanStep = { kind: StepKind; status: StepStatus };
export type SkillPlan = {
  skillId: string;
  code: string;
  childName: string;
  childNameAf: string;
  name: string;
  steps: PlanStep[];
  /** Earlier-grade skills to warm up with in "practise with hints". */
  earlierSkillIds: string[];
  /** Which explanation the lesson step opens (2 = "Learn it another way"). */
  explanation: 1 | 2;
  /** Why this round, for a short kind note to the child. */
  why: "first" | "once_more" | "another_way" | "fell_back" | "go_back";
  /** "Go back a step": the skill this earlier skill is the step back for. */
  stepBackFor: { childName: string; childNameAf: string } | null;
};

/**
 * The check-up answers of one child and topic, each with how it may be used as evidence. The
 * classification is the Learning Brain's own (classifyAnswers, through answerUses), so this
 * report and the learning page read the same answers the same way (founder, 20 December 2026):
 * skill strength reads the child's own answers only; mix-ups also read WRONG answers given
 * straight after teaching, never right ones.
 *
 * An answer whose mark may not be used (#117, corrections.ts) is left out; where only the mix-up it
 * named was wrong, the mark stays and the answer speaks for or against no mix-up. A journey start
 * reads this too. Not covered: the stored score of "show what you learnt" (open question 574).
 */
async function evidenceAttempts(db: Db, learnerId: string, topicId: string, since?: Date) {
  const [rows, uses] = await Promise.all([
    db.attempt.findMany({
      where: {
        learnerProfileId: learnerId,
        skill: { topicId },
        ...(since ? { answeredAt: { gt: since } } : {}),
        practiceSession: { kind: { in: [...EVIDENCE_KINDS] } },
        // Answers owned by a teaching journey are that journey's evidence only (decision 2).
        skillJourneyId: null,
      },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        isCorrect: true,
        notSure: true,
        misconceptionCode: true,
        category: true,
        laterRecheck: true,
        answeredAt: true,
        diagnosticItemId: true,
        skill: { select: { id: true, code: true } },
        diagnosticItem: { select: { generatorKey: true } },
        practiceSession: { select: { kind: true } },
        id: true,
        practiceSessionId: true,
        questionIndex: true,
        questionId: true,
        question: { select: { authoredKey: true } },
        shown: true,
      },
    }),
    answerUses(db, learnerId, topicId),
  ]);
  // The questions exactly as made (each session's plan), so each answer counts only for the
  // mix-ups its own question could show (could-show.ts).
  const plans = new Map(
    (
      await db.practiceSession.findMany({
        where: {
          learnerProfileId: learnerId,
          id: { in: [...new Set(rows.map((r) => r.practiceSessionId))] },
        },
        select: { id: true, plan: true },
      })
    ).map((s) => [s.id, s.plan]),
  );

  return rows.flatMap((r) => {
    const may = usable(r, r.question, r.skill!.code);
    if (!may.mark) return [];
    const key = r.diagnosticItem?.generatorKey ?? "";
    return {
      skillId: r.skill!.id,
      kind: r.practiceSession.kind,
      session: r.practiceSessionId,
      laterRecheck: r.laterRecheck,
      id: r.id,
      // An answer the Brain did not classify (no category) is never counted as her own work.
      use: uses.get(r.id) ?? ("supported" as AnswerUse),
      attempt: {
        skillCode: r.skill!.code,
        itemId: r.diagnosticItemId ?? "",
        category: r.category!,
        correct: r.isCorrect,
        notSure: r.notSure,
        misconception: may.mixUp ? r.misconceptionCode : null,
        couldShow: may.mixUp
          ? questionCouldShow(
              plans.get(r.practiceSessionId),
              r.questionIndex,
              key,
              (r.shown as { correctAnswer?: unknown } | null)?.correctAnswer,
            )
          : [],
        multipleChoice: questionTraits(key).multipleChoice,
        at: r.answeredAt,
      } satisfies EvidenceAttempt,
    };
  });
}

/**
 * The live check-up's mix-up findings for one child and topic, exactly as the parent report
 * rates them ("possible", "likely" or "grown out of"). The shared teaching engine uses this to
 * start a journey only for a "likely" mix-up (founder decision B, 10 December 2026).
 */
export async function checkupMixUps(
  db: Db,
  learnerId: string,
  topicId: string,
  /** Only answers given after this moment (a later journey episode needs fresh evidence). */
  since?: Date,
) {
  const rows = await evidenceAttempts(db, learnerId, topicId, since);
  return misconceptionFindings(rows.filter(forMixUps).map((r) => r.attempt));
}

/**
 * What the live check-up OBSERVED about one skill (founder decision 268, 22 December 2026):
 * the skill's evidence state from the child's own answers (the same rules as the parent report,
 * evidence.ts), the mix-ups rated "likely" on it, and, when the skill needs help, whether the
 * gap may start in an earlier skill. Observations only: no cause is inferred here. A teaching
 * journey for a skill gap with no confirmed mix-up starts from this (store.ts).
 */
export async function checkupSkillGap(
  db: Db,
  learnerId: string,
  topicId: string,
  skillCode: string,
  /** Only answers given after this moment (a later journey episode needs fresh evidence). */
  since?: Date,
) {
  const rows = await evidenceAttempts(db, learnerId, topicId, since);
  const skill = await db.diagnosticSkill.findFirst({
    where: { code: skillCode, topicId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      earlier: { select: { earlierSkill: { select: { id: true, code: true } } } },
    },
  });
  const own = rows.filter((r) => r.use === "independent" && !storyApart(r.attempt));
  const mine = own.filter((r) => r.attempt.skillCode === skillCode).map((r) => r.attempt);
  const evidence = skillEvidence(mine);
  // Only when this skill needs help. The step back goes to the weakest earlier skill that is
  // actually below the threshold (`earlierSkill`); none when no earlier skill is.
  const gap = earlierGap(
    evidence.state === "needs_help"
      ? (skill?.earlier ?? []).map(({ earlierSkill: e }) => ({
          ...{ id: e.id, skill: e.code },
          attempts: own.filter((r) => r.skillId === e.id).map((r) => r.attempt),
        }))
      : [],
  );
  const earlierSkills = gap.skills;
  const [weakest] = gap.weak;
  const earlier = earlierSkills.length ? gap.verdict : null;
  const likely = misconceptionFindings(rows.filter(forMixUps).map((r) => r.attempt))
    .filter((f) => f.status === "likely" && f.skills.includes(skillCode))
    .map((f) => f.code);
  return {
    skill: skillCode,
    evidence,
    earlier,
    /** The earlier skill the gap may start in (the weakest below the threshold), if any. */
    earlierSkill: weakest?.skill ?? null,
    earlierSkills,
    likely,
    /** The first and last counted answer on the skill (South African dates). */
    from: mine.length ? saDay(mine[0].at) : null,
    to: mine.length ? saDay(mine.at(-1)!.at) : null,
  };
}
export type CheckupSkillGap = Awaited<ReturnType<typeof checkupSkillGap>>;

/**
 * "The gap may start earlier" (evidence.ts rule 6), judged for EACH linked earlier skill on its own:
 * answers on one never speak for another. One rule for the report and for a journey start. `weak`:
 * the ones the gap may start in, the weakest first, in whatever order the links were read.
 */
export function earlierGap(
  earlier: readonly { id: string; skill: string; attempts: readonly EvidenceAttempt[] }[],
) {
  const skills = earlier.map(({ skill, attempts }) => ({
    skill,
    verdict: earlierVerdict(attempts),
    answers: attempts.length,
    right: attempts.filter((a) => a.correct).length,
  }));
  const weak = skills
    .map((e, i) => ({ ...e, id: earlier[i].id }))
    .filter((e) => e.verdict === "starts_earlier")
    .sort((a, b) => a.right / a.answers - b.right / b.answers || a.skill.localeCompare(b.skill));
  const verdict: EarlierVerdict = weak.length
    ? "starts_earlier"
    : skills.length > 0 && skills.every((e) => e.verdict === "earlier_fine")
      ? "earlier_fine"
      : "unknown";
  return { verdict, skills, weak };
}

/** Mix-up evidence: the child's own answers, and wrong answers straight after teaching. */
function forMixUps(r: { use: AnswerUse; attempt: EvidenceAttempt }) {
  return r.use === "independent" || (r.use === "after_teaching" && !r.attempt.correct);
}

/** Everything about one child and one topic's check-ups. */
export async function topicDiagnosis(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean; now?: Date },
) {
  const now = opts.now ?? new Date();
  const content = await topicContent(db, learner, topicId, opts.allowDraftContent);
  if (!content) return null;
  const statuses = visibleStatuses(opts.allowDraftContent);
  const [topic, skillRows, rows, found, checkups, misconceptions] = await Promise.all([
    db.topic.findUniqueOrThrow({
      where: { id: topicId },
      select: { id: true, code: true, title: true, subject: { select: { name: true } } },
    }),
    db.diagnosticSkill.findMany({
      where: { id: { in: content.skills.map((s) => s.id) } },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        code: true,
        kind: true,
        gradeLabel: true,
        name: true,
        description: true,
        childName: true,
        childNameAf: true,
        workOnNext: true,
        tryTogether: true,
        earlier: { select: { earlierSkillId: true } },
        learnAfter: { select: { firstSkill: { select: { code: true } } } },
        lessons: { where: { status: { in: statuses } }, select: { language: true } },
      },
    }),
    evidenceAttempts(db, learner.id, topicId),
    db.practiceSession.findMany({
      where: {
        learnerProfileId: learner.id,
        topicId,
        kind: { in: ["lesson", "guided", "independent", "retest"] },
      },
      orderBy: { startedAt: "asc" },
      select: {
        kind: true,
        skillId: true,
        startedAt: true,
        completedAt: true,
        correctCount: true,
        _count: { select: { attempts: { where: RIGHT_STORIES } } },
      },
    }),
    checkupStatus(db, learner.id, topicId, now),
    db.misconception.findMany({ where: { status: { in: statuses } } }),
  ]);
  // The score of "show what you learnt", without a story that says nothing about the skill.
  const sessions = found.map(({ _count, ...x }) => ({
    ...x,
    correctCount: x.correctCount - _count.attempts,
  }));
  const checkupDays = await db.practiceSession.findMany({
    where: { learnerProfileId: learner.id, topicId, kind: "checkup", completedAt: { not: null } },
    select: { completedAt: true },
  });

  // Mix-ups read `rows` (own answers and wrong ones straight after teaching); everything else
  // reads the child's own answers only.
  const all = rows.filter(forMixUps).map((r) => r.attempt);
  const ownAttempts = rows.filter((r) => r.use === "independent").map((r) => r.attempt);
  // What is said of a skill. Where its word problems are read apart (stories.ts), without those.
  const own = rows.filter((r) => r.use === "independent" && !storyApart(r.attempt));
  const bySkill = (id: string) => own.filter((r) => r.skillId === id).map((r) => r.attempt);
  const language = toLanguage(learner.language);

  // When each skill was taught or helped: read only where a later check was asked.
  const taught = rows.some((r) => r.laterRecheck)
    ? await loadTopicHistory(db, learner.id, topicId)
    : null;

  const codeOf = new Map(skillRows.map((s) => [s.id, s.code]));
  const skills = skillRows.map((s) => {
    const evidence = skillEvidence(bySkill(s.id));
    let earlier: { verdict: EarlierVerdict; weak: string[]; names: string[] } | null = null;
    if (s.kind === "target" && evidence.state === "needs_help" && s.earlier.length > 0) {
      const ids = s.earlier.map((e) => e.earlierSkillId);
      const gap = earlierGap(
        ids.map((id) => ({ id, skill: codeOf.get(id) ?? "", attempts: bySkill(id) })),
      );
      const weak = gap.weak.map((e) => e.id);
      // Where the gap starts earlier, only the weak skills are named; else the ones looked at.
      const told = weak.length ? weak : ids;
      earlier = {
        verdict: gap.verdict,
        weak,
        names: skillRows.filter((r) => told.includes(r.id)).map((r) => r.name),
      };
    }
    // Before and after practising (spec 6.5): counted answers before the first "practise with
    // hints", and after it. Numbers only with enough on both sides; otherwise words only.
    const firstGuided = sessions.find((x) => x.skillId === s.id && x.kind === "guided");
    let change: ReturnType<typeof changeAfterPractice> = null;
    const mine = own.filter((r) => r.skillId === s.id);
    if (firstGuided) {
      const before = count(mine.filter((r) => r.attempt.at < firstGuided.startedAt));
      const afterRows = mine.filter((r) => r.attempt.at > firstGuided.startedAt);
      change = changeAfterPractice(before, {
        ...count(afterRows),
        days: new Set(afterRows.map((r) => saDay(r.attempt.at))).size,
      });
    }
    const passes = sessions
      .filter(
        (x) =>
          x.skillId === s.id &&
          x.kind === "retest" &&
          x.completedAt &&
          x.correctCount >= RULES.recheck.passRight,
      )
      .map((x) => x.completedAt!);
    // A later re-check that cannot be judged (laterRecheckStatus) decides no word in the past either.
    const judged = new Set(
      decidingRechecks(
        [
          ...Map.groupBy(
            rows.filter((r) => r.laterRecheck && r.skillId === s.id),
            (r) => r.session,
          ).values(),
        ].map((asked) =>
          asked.map((r) => ({
            ...r,
            at: r.attempt.at,
            own: r.use === "independent" && !storyApart(r.attempt),
          })),
        ),
        passes,
        (at) => taught && lastTaught(taught, s.id, at),
      ).map(([r]) => r.session),
    );
    const history = wordHistory(
      mine.map((r) => ({ ...r, laterRecheck: r.laterRecheck && judged.has(r.session) })),
      passes,
    );
    return {
      id: s.id,
      code: s.code,
      kind: s.kind,
      gradeLabel: s.gradeLabel,
      name: s.name,
      description: s.description,
      childName: s.childName,
      childNameAf: s.childNameAf,
      hasLesson: s.lessons.some((l) => l.language === language || l.language === "en"),
      earlierSkillIds: s.earlier.map((e) => e.earlierSkillId),
      learnAfter: s.learnAfter.map((l) => l.firstSkill.code),
      workOnNext: s.workOnNext,
      tryTogether: s.tryTogether,
      evidence,
      earlier,
      change,
      history,
    };
  });

  const described = new Map(misconceptions.map((m) => [m.code, m]));
  const skillName = (code: string) => skillRows.find((s) => s.code === code)?.name ?? code;
  const findings = misconceptionFindings(all)
    .filter((f) => f.status !== "possible" && described.has(f.code))
    .map((f) => {
      const d = described.get(f.code)!;
      return {
        ...f,
        name: d.name,
        parentText: d.parentText,
        doTogether: d.doTogether,
        skillNames: f.skills.map(skillName),
      };
    });

  const later = await laterRecheckStatus(
    db,
    learner.id,
    skills.filter((s) => s.kind === "target").map((s) => s.id),
    now,
  );
  const fellBack = new Map(
    later.filter((l) => l.outcome === "fell_back").map((l) => [l.skillId, l.lastAnsweredAt!]),
  );
  // FD-0067 3a (off unless B51_SLICE1): a skill whose teaching waits for an earlier one.
  const { waitingForEarlier } = await import("@/learning/engine/b51/earlier-first");
  const waiting = await waitingForEarlier(
    db,
    learner.id,
    skills.filter((s) => s.kind === "target"),
    now,
  );
  const { plans, loops } = skillPlans(skills, sessions, now, fellBack, waiting);
  const withLoop = skills.map((s) => {
    const laterRecheck = later.find((l) => l.skillId === s.id) ?? null;
    return {
      ...s,
      loop: loops.get(s.id)!,
      laterRecheck,
      // The word a parent sees (spec 5): "Learnt" needs the re-check a week later too.
      word: skillWord(s.evidence, laterRecheck?.outcome ?? null),
    };
  });
  const targets = withLoop.filter((s) => s.kind === "target");
  // Nothing is said of the stories apart beside a word that says the skill does not go well (a slip
  // at the re-check a week later).
  const { apart = [], notYet = [], ...together } = storyReading(ownAttempts);
  const goesWell = (code: string) =>
    targets.some((s) => s.code === code && (s.word === "strong" || s.word === "learnt"));
  const wordProblems: StoryReading = {
    ...together,
    ...(apart.some(goesWell) && { apart: apart.filter(goesWell) }),
    ...(notYet.some(goesWell) && { notYet: notYet.filter(goesWell) }),
  };
  // "What to work on next": ONE thing, the first skill of the child's next steps. A likely
  // mix-up on that skill explains it better than the general words.
  const nextPlan = plans[0];
  const nextSkill = nextPlan && withLoop.find((s) => s.id === nextPlan.skillId)!;
  const mixUp =
    nextSkill && findings.find((f) => f.status === "likely" && f.skills.includes(nextSkill.code));
  // How sure reads the answers the words above were read from, like the learning page.
  const counted = own.length;
  const countedDays = new Set(own.map((r) => saDay(r.attempt.at))).size;
  return {
    topic,
    showsDraft: content.showsDraft,
    checkups: {
      finished: checkups.finishedCount,
      days: new Set(checkupDays.map((c) => saDay(c.completedAt!))).size,
      unfinished: !!checkups.unfinishedId,
      doneToday: checkups.doneToday,
      dailyLimit: checkups.dailyLimit,
    },
    skills: withLoop,
    overall: overallWord(targets),
    sure: { word: howSure(counted, countedDays), answers: counted, days: countedDays },
    workOnNext: nextSkill
      ? {
          skillName: nextSkill.name,
          stepBack: nextPlan.stepBackFor !== null,
          text: nextSkill.workOnNext,
          mixUp: mixUp ? { name: mixUp.name, text: mixUp.parentText } : null,
          tryTogether: mixUp?.doTogether ?? nextSkill.tryTogether,
        }
      : null,
    /** Skills resting after 3 rounds without progress: "a teacher could help". */
    resting: targets.filter((s) => s.loop.phase === "paused").map((s) => s.name),
    findings,
    wordProblems,
    notSure: ownAttempts.filter((a) => a.notSure).length,
    answers: ownAttempts.length,
    plans,
  };
}
export type TopicDiagnosis = NonNullable<Awaited<ReturnType<typeof topicDiagnosis>>>;

type Count = { answers: number; right: number };
const count = (xs: { attempt: EvidenceAttempt }[]): Count => ({
  answers: xs.length,
  right: xs.filter((x) => x.attempt.correct).length,
});

type SkillSummary = {
  id: string;
  code: string;
  kind: "target" | "earlier";
  name: string;
  childName: string;
  childNameAf: string;
  hasLesson: boolean;
  earlierSkillIds: string[];
  /** Skills to learn before this one (codes). */
  learnAfter: string[];
  evidence: SkillEvidence;
  /** `weak`: the earlier skills the gap may start in, each on its own answers. */
  earlier: { verdict: EarlierVerdict; weak: readonly string[] } | null;
};

type PlanSession = {
  kind: string;
  skillId: string | null;
  startedAt: Date;
  completedAt: Date | null;
  correctCount: number;
};

/**
 * The child's next steps (Stage 24d), at most 2 skills:
 *  1. skills already in a round (after a "show what you learnt"), in the learning order. A skill
 *     whose round is "go back a step" shows its earlier-grade skill instead, until that one is
 *     learnt;
 *  2. then skills chosen by chooseSkills (progression.ts), leaving out skills learnt for now and
 *     paused skills.
 * A round's steps: learn it (the second explanation after "not yet"), practise with hints,
 * practise on my own, then show what you learnt (from the next day). "Nearly" (3 of 5) and a
 * slip at the re-check a week later give a short round: practise on my own, then show again.
 */
export function skillPlans(
  skills: SkillSummary[],
  sessions: PlanSession[],
  now: Date,
  fellBack: ReadonlyMap<string, Date> = new Map(),
  /** Skills whose teaching waits: the earlier skills to teach first, and since when (3a). */
  waiting: ReadonlyMap<string, readonly { id: string; since: Date }[]> = new Map(),
): { plans: SkillPlan[]; loops: Map<string, SkillLoop> } {
  const done = (id: string) =>
    sessions.filter(
      (x): x is PlanSession & { completedAt: Date } => x.skillId === id && !!x.completedAt,
    );
  const loops = new Map<string, SkillLoop>(
    skills.map((s) => [
      s.id,
      skillLoop({
        sessions: done(s.id).map((x): LoopSession => ({
          kind: x.kind as LoopSession["kind"],
          completedAt: x.completedAt,
          right: x.correctCount,
        })),
        state: s.evidence.state,
        earlier: s.earlier?.verdict ?? "unknown",
        fellBackAt: fellBack.get(s.id) ?? null,
        now,
      }),
    ]),
  );
  const byId = new Map(skills.map((s) => [s.id, s]));

  const plan = (
    s: SkillSummary,
    loop: Extract<SkillLoop, { phase: "learning" }>,
    stepBackFor: SkillSummary | null = null,
  ): SkillPlan => {
    const mine = done(s.id).filter((x) => x.completedAt > loop.start);
    const doneKind = (kind: string) => mine.filter((x) => x.kind === kind);
    const kinds: StepKind[] = loop.short
      ? ["independent", "retest"]
      : s.hasLesson
        ? ["lesson", "guided", "independent", "retest"]
        : ["guided", "independent", "retest"];
    const independent = doneKind("independent");
    let nextGiven = false;
    const steps = kinds.map((kind): PlanStep => {
      if (kind !== "retest" && doneKind(kind).length > 0) return { kind, status: "done" };
      if (nextGiven) return { kind, status: "later" };
      nextGiven = true;
      if (kind === "retest") {
        const lastPractice = independent[independent.length - 1].completedAt;
        if (saDay(lastPractice) === saDay(now)) return { kind, status: "tomorrow" };
      }
      return { kind, status: "next" };
    });
    return {
      skillId: s.id,
      code: s.code,
      name: s.name,
      childName: s.childName,
      childNameAf: s.childNameAf,
      steps,
      earlierSkillIds: stepBackFor ? [] : [...(s.earlier?.weak ?? [])],
      explanation: loop.explanation,
      why: stepBackFor ? "go_back" : loop.why,
      stepBackFor: stepBackFor
        ? { childName: stepBackFor.childName, childNameAf: stepBackFor.childNameAf }
        : null,
    };
  };

  const out: SkillPlan[] = [];
  const taken = new Set<string>();
  const firstRound = (start: Date): Extract<SkillLoop, { phase: "learning" }> => ({
    phase: "learning",
    why: "first",
    start,
    short: false,
    explanation: 1,
    roundsWithoutProgress: 0,
  });
  for (const t of skills.filter((s) => waiting.has(s.id))) {
    const [{ id, since }] = waiting.get(t.id)!;
    taken.add(t.id);
    const todo = byId.get(id);
    if (!todo || taken.has(todo.id)) continue;
    const l = loops.get(todo.id)!;
    out.push(plan(todo, l.phase === "learning" && l.start > since ? l : firstRound(since), t));
    taken.add(todo.id);
  }
  for (const t of skills.filter((s) => s.kind === "target")) {
    if (waiting.size && taken.has(t.id)) continue;
    const loop = loops.get(t.id)!;
    if (loop.phase === "learning" && loop.why !== "first") {
      out.push(plan(t, loop));
      taken.add(t.id);
    } else if (loop.phase === "go_back") {
      taken.add(t.id);
      // The weak earlier skill first, until it has been learnt since the step back.
      const earlier = (t.earlier?.weak ?? [])
        .map((id) => byId.get(id))
        .filter((e): e is SkillSummary => !!e);
      const todo = earlier.find((e) => {
        const l = loops.get(e.id)!;
        return !(l.phase === "learnt" && l.since > loop.start) && l.phase !== "paused";
      });
      if (todo) {
        const l = loops.get(todo.id)!;
        out.push(plan(todo, l.phase === "learning" ? l : firstRound(loop.start), t));
        taken.add(todo.id);
      } else {
        // Back from the step back: try the skill again, the other way.
        const since = Math.max(
          ...earlier.map((e) => {
            const l = loops.get(e.id)!;
            return l.phase === "learnt" ? l.since.getTime() : loop.start.getTime();
          }),
        );
        out.push(
          plan(t, {
            ...firstRound(new Date(since)),
            why: "another_way",
            explanation: 2,
            roundsWithoutProgress: loop.roundsWithoutProgress,
          }),
        );
      }
    }
  }

  const paused = new Set(
    skills.filter((s) => loops.get(s.id)!.phase === "paused").map((s) => s.code),
  );
  const rest = skills.filter((s) => !taken.has(s.id) && loops.get(s.id)!.phase !== "learnt");
  const chosen = chooseSkills(
    rest.map((s) => ({ ...s, state: s.evidence.state })),
    Math.max(0, MAX_SKILLS_IN_PLAN - out.length),
    paused,
  );
  for (const s of chosen) out.push(plan(s, firstRound(new Date(0))));
  return { plans: out.slice(0, MAX_SKILLS_IN_PLAN), loops };
}

export { checkupTopicIds } from "./checkup";

/** A parent's view: every check-up topic of THEIR child. Throws if it is not their child. */
export async function parentDiagnosis(
  db: Db,
  parentId: string,
  childId: string,
  opts: { allowDraftContent: boolean; now?: Date },
) {
  const child = await getChild(db, parentId, childId);
  const learner: Learner = child;
  const ids = await checkupTopicIds(db, learner, opts.allowDraftContent);
  const topics = [];
  for (const id of ids) {
    const d = await topicDiagnosis(db, learner, id, opts);
    if (d) topics.push(d);
  }
  return { child, topics };
}

export type PlannedStep =
  | { ok: true; kind: "lesson"; skillId: string; explanation: 1 | 2 }
  | { ok: true; kind: "session"; sessionId: string }
  | { ok: false; reason: "not_next" | "not_available" };

/**
 * Open the child's NEXT step for a skill (spec 6.3: steps open in order, checked on the
 * server). Only a step the child's plan offers as "next" right now can be started: not a later
 * step, not "show what you learnt" on the same day as practising, not another child's skill.
 * A lesson is only opened (the page records it when read to the end).
 */
export async function startPlannedStep(
  db: Db,
  learner: Learner,
  topicId: string,
  skillId: string,
  kind: StepKind,
  opts: { allowDraftContent: boolean; now?: Date; rng?: () => number },
): Promise<PlannedStep> {
  const d = await topicDiagnosis(db, learner, topicId, opts);
  const plan = d?.plans.find((p) => p.skillId === skillId);
  const step = plan?.steps.find((s) => s.kind === kind);
  if (!plan || step?.status !== "next") return { ok: false, reason: "not_next" };
  if (kind === "lesson") {
    // A-B51-3 (G6; off unless B51_SLICE1): never an explanation that failed for this child.
    const { lessonWay } = await import("@/learning/engine/b51/guard");
    const way = await lessonWay(db, learner.id, skillId, plan.explanation);
    if (way === null) return { ok: false, reason: "not_available" };
    return { ok: true, kind: "lesson", skillId, explanation: way };
  }
  const r = await startSkillSession(db, learner, skillId, kind, {
    ...opts,
    earlierSkillIds: plan.earlierSkillIds,
  });
  return r.ok
    ? { ok: true, kind: "session", sessionId: r.sessionId }
    : { ok: false, reason: "not_available" };
}
