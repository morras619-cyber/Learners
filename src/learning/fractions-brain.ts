/**
 * The Learning Brain for Grade 6 fractions (Stage 49b): reads one child's learning history from
 * the database and asks the Brain (brain.ts) what it can conclude, skill by skill.
 *
 * Scope (founder, 8 December 2026): Grade 6 fractions ONLY, until the foundation is validated.
 * Other grades and subjects are not connected, even where the code could serve them.
 *
 * Every query is scoped to one child, and the parent's view first checks that the child is in
 * the parent's family (getChild).
 */
import type { Db } from "@/db/client";
import { checkupTopicIds } from "@/diagnosis/report";
import { topicContent, type Learner } from "@/diagnosis/checkup";
import { GENERATORS, isGeneratorKey } from "@/diagnosis/generators";
import { getChild } from "@/lib/learners";
import {
  familiarFlags,
  understandSkill,
  type ActivityKind,
  type HistoryAnswer,
  type HistoryHelpTry,
  type HistorySession,
  type SkillBrain,
  type SkillHistory,
} from "./brain";

/** The only grade connected to the Brain for now. */
export const BRAIN_GRADES: readonly number[] = [6];

const ACTIVITY_KINDS: readonly ActivityKind[] = ["checkup", "guided", "independent", "retest"];

type Shown = {
  prompt?: unknown;
  choices?: unknown;
  correctAnswer?: unknown;
  generatorKey?: unknown;
};

/** The exact question as shown: same kind, words, choices and answer. */
export function questionKey(shown: unknown): string {
  const s = (shown ?? {}) as Shown;
  return JSON.stringify([
    s.generatorKey ?? null,
    s.prompt ?? null,
    s.choices ?? null,
    s.correctAnswer ?? null,
  ]);
}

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

/** Everything the Brain concludes about one child's fractions, per target skill. */
export async function fractionsBrain(
  db: Db,
  learner: Learner,
  topicId: string,
  opts: { allowDraftContent: boolean; now?: Date; before?: Date },
): Promise<FractionsBrain | null> {
  if (!BRAIN_GRADES.includes(learner.gradeNumber)) return null;
  const now = opts.now ?? new Date();
  const content = await topicContent(db, learner, topicId, opts.allowDraftContent);
  if (!content) return null;
  const [topic, skills, attempts, sessions] = await Promise.all([
    db.topic.findUniqueOrThrow({ where: { id: topicId }, select: { id: true, title: true } }),
    db.diagnosticSkill.findMany({
      where: { id: { in: content.skills.map((s) => s.id) }, kind: "target" },
      orderBy: { sortOrder: "asc" },
      select: { id: true, code: true, name: true, childName: true, childNameAf: true },
    }),
    // Every fractions answer the child ever gave (all skills, all topics), so a question seen
    // anywhere counts as familiar.
    db.attempt.findMany({
      where: {
        learnerProfileId: learner.id,
        diagnosticItemId: { not: null },
        ...(opts.before && { answeredAt: { lt: opts.before } }),
      },
      orderBy: [{ answeredAt: "asc" }, { questionIndex: "asc" }],
      select: {
        skillId: true,
        practiceSessionId: true,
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
          select: { step: true, shown: true, isCorrect: true, gaveUp: true, answeredAt: true },
        },
      },
    }),
    db.practiceSession.findMany({
      where: {
        learnerProfileId: learner.id,
        topicId,
        kind: { in: ["lesson", ...ACTIVITY_KINDS] },
        ...(opts.before && { startedAt: { lt: opts.before } }),
      },
      select: { id: true, kind: true, skillId: true, startedAt: true, completedAt: true },
    }),
  ]);

  const answers: (HistoryAnswer & { skillId: string | null; sessionId: string })[] = [];
  const tries: (HistoryHelpTry & { skillId: string | null })[] = [];
  for (const a of attempts) {
    const kind = a.practiceSession.kind;
    if (!(ACTIVITY_KINDS as readonly string[]).includes(kind) || !a.category) continue;
    const key = a.diagnosticItem?.generatorKey ?? "";
    const g = isGeneratorKey(key) ? GENERATORS[key] : null;
    const qKey = questionKey(a.shown);
    answers.push({
      skillId: a.skillId,
      sessionId: a.practiceSessionId,
      at: a.answeredAt,
      activity: kind as ActivityKind,
      questionKey: qKey,
      form: a.diagnosticItemId ?? "",
      category: a.category,
      correct: a.isCorrect,
      notSure: a.notSure,
      misconception: a.misconceptionCode,
      couldShow: g?.reveals ?? [],
      multipleChoice: g?.type === "multiple_choice",
      hintBefore: a.hintShown,
      exampleBefore: a.exampleShown,
    });
    for (const t of a.helpTries) {
      tries.push({
        skillId: a.skillId,
        at: t.answeredAt,
        step: t.step,
        questionKey: t.step === "twin" ? questionKey(t.shown) : qKey,
        correct: t.isCorrect,
        gaveUp: t.gaveUp,
      });
    }
  }
  const familiar = familiarFlags(answers, tries);
  const withFlag = answers.map((a, i) => ({ a, familiar: familiar[i] }));

  return {
    topic,
    showsDraft: content.showsDraft,
    skills: skills.map((s) => {
      const mine = withFlag.filter((x) => x.a.skillId === s.id);
      const sessionIds = new Set(mine.map((x) => x.a.sessionId));
      const mySessions: HistorySession[] = sessions
        .filter((x) => x.skillId === s.id || (x.kind === "checkup" && sessionIds.has(x.id)))
        .map((x) => ({
          kind: x.kind as HistorySession["kind"],
          startedAt: x.startedAt,
          completedAt:
            opts.before && x.completedAt && x.completedAt >= opts.before ? null : x.completedAt,
        }));
      const history: SkillHistory = {
        answers: mine.map((x) => x.a),
        helpTries: tries.filter((t) => t.skillId === s.id),
        sessions: mySessions,
      };
      const familiarOwn = mine.map((x) => x.familiar);
      const brain = understandSkill(history, familiarOwn, now);
      return {
        skillId: s.id,
        code: s.code,
        name: s.name,
        childName: s.childName,
        childNameAf: s.childNameAf,
        ...brain,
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
    for (const id of await checkupTopicIds(db, learner, opts.allowDraftContent)) {
      const b = await fractionsBrain(db, learner, id, opts);
      if (b) topics.push(b);
    }
  }
  return { child, topics };
}
