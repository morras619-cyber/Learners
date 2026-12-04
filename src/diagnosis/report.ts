/**
 * What the evidence says, for parents and for the child's "next steps".
 *
 * Everything is worked out from the stored answers every time (nothing is labelled in the
 * database), using the rules in evidence.ts. Parents see a label only when there is enough
 * evidence, and always see WHY (how many answers, over how many days).
 */
import type { Db } from "@/db/client";
import { topicFilter } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import { getChild } from "@/lib/learners";
import { toLanguage } from "@/i18n/languages";
import {
  earlierVerdict,
  misconceptionFindings,
  saDay,
  skillEvidence,
  wordProblemFinding,
  type EarlierVerdict,
  type EvidenceAttempt,
  type SkillEvidence,
  type WordProblemFinding,
} from "./evidence";
import { checkupStatus, EVIDENCE_KINDS, topicContent, type Learner } from "./checkup";
import { GENERATORS, isGeneratorKey } from "./generators";
import { chooseSkills } from "./progression";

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
};

async function evidenceAttempts(db: Db, learnerId: string, topicId: string) {
  const rows = await db.attempt.findMany({
    where: {
      learnerProfileId: learnerId,
      skill: { topicId },
      practiceSession: { kind: { in: [...EVIDENCE_KINDS] } },
    },
    orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
    select: {
      isCorrect: true,
      notSure: true,
      misconceptionCode: true,
      category: true,
      answeredAt: true,
      diagnosticItemId: true,
      skill: { select: { id: true, code: true } },
      diagnosticItem: { select: { generatorKey: true } },
      practiceSession: { select: { kind: true } },
    },
  });
  return rows.map((r) => {
    const key = r.diagnosticItem?.generatorKey ?? "";
    const g = isGeneratorKey(key) ? GENERATORS[key] : null;
    return {
      skillId: r.skill!.id,
      kind: r.practiceSession.kind,
      attempt: {
        skillCode: r.skill!.code,
        itemId: r.diagnosticItemId ?? "",
        category: r.category!,
        correct: r.isCorrect,
        notSure: r.notSure,
        misconception: r.misconceptionCode,
        couldShow: g?.reveals ?? [],
        multipleChoice: g?.type === "multiple_choice",
        at: r.answeredAt,
      } satisfies EvidenceAttempt,
    };
  });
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
  const [topic, skillRows, rows, sessions, checkups, misconceptions] = await Promise.all([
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
      select: { kind: true, skillId: true, startedAt: true, completedAt: true },
    }),
    checkupStatus(db, learner.id, topicId, now),
    db.misconception.findMany({ where: { status: { in: statuses } } }),
  ]);
  const checkupDays = await db.practiceSession.findMany({
    where: { learnerProfileId: learner.id, topicId, kind: "checkup", completedAt: { not: null } },
    select: { completedAt: true },
  });

  const all = rows.map((r) => r.attempt);
  const bySkill = (id: string) => rows.filter((r) => r.skillId === id).map((r) => r.attempt);
  const language = toLanguage(learner.language);

  const skills = skillRows.map((s) => {
    const evidence = skillEvidence(bySkill(s.id));
    let earlier: { verdict: EarlierVerdict; names: string[] } | null = null;
    if (s.kind === "target" && evidence.state === "needs_help" && s.earlier.length > 0) {
      const ids = s.earlier.map((e) => e.earlierSkillId);
      const verdict = earlierVerdict(ids.flatMap(bySkill));
      earlier = {
        verdict,
        names: skillRows.filter((r) => ids.includes(r.id)).map((r) => r.name),
      };
    }
    // Before and after practising: answers before the first "practise with hints", and the
    // retests after it. Shown only with 3+ answers on each side.
    const firstGuided = sessions.find((x) => x.skillId === s.id && x.kind === "guided");
    let improvement: { before: Count; after: Count } | null = null;
    if (firstGuided) {
      const mine = rows.filter((r) => r.skillId === s.id);
      const before = count(mine.filter((r) => r.attempt.at < firstGuided.startedAt));
      const after = count(
        mine.filter((r) => r.kind === "retest" && r.attempt.at > firstGuided.startedAt),
      );
      if (before.answers >= 3 && after.answers >= 3) improvement = { before, after };
    }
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
      evidence,
      earlier,
      improvement,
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

  const plans = skillPlans(skills, sessions, now);
  return {
    topic,
    showsDraft: content.showsDraft,
    checkups: {
      finished: checkups.finishedCount,
      days: new Set(checkupDays.map((c) => saDay(c.completedAt!))).size,
      unfinished: !!checkups.unfinishedId,
      doneToday: checkups.doneToday,
    },
    skills,
    findings,
    wordProblems: wordProblemFinding(all) satisfies WordProblemFinding,
    notSure: all.filter((a) => a.notSure).length,
    answers: all.length,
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
  earlier: { verdict: EarlierVerdict } | null;
};

/**
 * The child's next steps: for at most 2 skills that need help (then still learning), chosen
 * by chooseSkills (progression.ts: the learning order comes first), in order: learn it (if there is a lesson), practise with hints, practise on my own, then show
 * what you learnt (from the next day, so it shows what stuck). Steps count from the last
 * retest of that skill, so a skill that still needs help after a retest starts a new round.
 */
export function skillPlans(
  skills: SkillSummary[],
  sessions: { kind: string; skillId: string | null; startedAt: Date; completedAt: Date | null }[],
  now: Date,
): SkillPlan[] {
  const chosen = chooseSkills(
    skills.map((s) => ({ ...s, state: s.evidence.state })),
    MAX_SKILLS_IN_PLAN,
  );

  return chosen.map((s) => {
    const mine = sessions.filter((x) => x.skillId === s.id && x.completedAt);
    const lastRetest = [...mine].reverse().find((x) => x.kind === "retest");
    const since = lastRetest?.completedAt ?? new Date(0);
    const doneSince = (kind: string) =>
      mine.filter((x) => x.kind === kind && x.completedAt! > since);
    const lesson = doneSince("lesson").length > 0;
    const guided = doneSince("guided").length > 0;
    const independent = doneSince("independent");
    const kinds: StepKind[] = s.hasLesson
      ? ["lesson", "guided", "independent", "retest"]
      : ["guided", "independent", "retest"];
    const done: Record<StepKind, boolean> = {
      lesson,
      guided,
      independent: independent.length > 0,
      retest: false,
    };
    let nextGiven = false;
    const steps = kinds.map((kind): PlanStep => {
      if (done[kind]) return { kind, status: "done" };
      if (nextGiven) return { kind, status: "later" };
      nextGiven = true;
      if (kind === "retest") {
        const lastPractice = independent[independent.length - 1].completedAt!;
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
      earlierSkillIds: s.earlier?.verdict === "starts_earlier" ? s.earlierSkillIds : [],
    };
  });
}

/** Topics of the child's grade that have check-ups (visible content only). */
export async function checkupTopicIds(db: Db, learner: Learner, allowDraftContent: boolean) {
  const statuses = visibleStatuses(allowDraftContent);
  const topics = await db.topic.findMany({
    where: {
      ...topicFilter({
        gradeNumber: learner.gradeNumber,
        allowDraftContent,
        homeLanguage: learner.homeLanguage ? toLanguage(learner.homeLanguage) : undefined,
        artForms: learner.artForms,
      }),
      diagnosticSkills: { some: { kind: "target", status: { in: statuses } } },
    },
    orderBy: { sortOrder: "asc" },
    select: { id: true },
  });
  return topics.map((t) => t.id);
}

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
