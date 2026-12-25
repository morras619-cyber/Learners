/**
 * What the child sees in My Progress (LE7, #67 gap 10): what they can do on their own, what they
 * are still learning, and what we do not know yet. Never a score, a percentage or a weakness.
 *
 * It concludes nothing new. It reads two existing, cautious sources and says it in child words:
 * - Grade 6 fractions, skill by skill: the Learning Brain's own level (src/learning/brain.ts);
 * - every other topic: the approved progress rules (mastery), from the child's own answers to
 *   questions new to them (src/exams/own-work.ts).
 * "On my own" is said only when EVERY part of the topic that can be practised is there.
 * Read-only, and only this child's records.
 */
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import type { Db } from "@/db/client";
import { checkupTopicIds } from "@/diagnosis/checkup";
import { ownProgress, type OwnProgress } from "@/exams/own-work";
import type { SkillBrain } from "@/learning/brain";
import { BRAIN_GRADES, fractionsBrain, type FractionsSkillBrain } from "@/learning/fractions-brain";
import { WEAK } from "./mastery";
import { practiceQuestionWhere } from "./session";

export type ProgressState = "alone" | "learning" | "unknown";
export type ProgressItem = { id: string; topicId: string; title: string; state: ProgressState };
export type SubjectProgress = { code: string; name: string; items: ProgressItem[] };

/**
 * The same item for the parent's page (src/dashboard/parent-progress.ts), which reads this one
 * source too. The child's page never gets these extra parts.
 */
export type LearningItem = ProgressItem & {
  /** The existing cautious flags say more teaching or practice is needed: never one bad day. */
  needsTeaching: boolean;
  /** Grade 6 fractions: the Brain's own conclusions on this skill. */
  skill: FractionsSkillBrain | null;
};
export type LearningSubject = {
  code: string;
  name: string;
  items: LearningItem[];
  topicIds: string[];
};

/** One topic, from its objectives' progress. Null: not practised yet, so nothing is said. */
export function topicState(
  rows: readonly OwnProgress[],
  practisableObjectives: number,
): ProgressState | null {
  const mine = rows.filter((r) => r.level !== "not_started");
  if (mine.length === 0) return null;
  if (mine.length >= practisableObjectives && mine.every((r) => r.level === "strong"))
    return "alone";
  // The existing rule for saying anything at all: at least two sessions, never one sitting.
  return Math.max(...mine.map((r) => r.sessions)) >= WEAK.minSessions ? "learning" : "unknown";
}

/** One skill, from the Brain's level. Null: nothing done on it yet. */
export function skillState(
  b: Pick<SkillBrain, "activity" | "understanding">,
): ProgressState | null {
  const { level, pattern } = b.understanding;
  if (b.activity.questionsAnswered === 0) return null;
  if (level === "can_do_alone" || level === "remembers_it")
    return pattern === "pattern" ? "learning" : "alone";
  if (level === "getting_it" || pattern === "pattern") return "learning";
  return "unknown";
}

type Child = Parameters<typeof learnerOptions>[0] & { id: string; language: string };
const ORDER: ProgressState[] = ["alone", "learning", "unknown"];

/** What the child's own page may have: subjects with something to say, and no reasons. */
export async function childProgress(db: Db, child: Child, opts: { allowDraftContent: boolean }) {
  const { subjects, showsDraft } = await learningProgress(db, child, opts);
  return {
    subjects: subjects
      .filter((s) => s.items.length > 0)
      .map(({ code, name, items }): SubjectProgress => ({
        code,
        name,
        items: items.map(({ id, topicId, title, state }) => ({ id, topicId, title, state })),
      })),
    showsDraft,
  };
}

/** Every subject of the child, with what the existing rules can say about it (may be nothing). */
export async function learningProgress(db: Db, child: Child, opts: { allowDraftContent: boolean }) {
  const options = learnerOptions(child, opts.allowDraftContent);
  const { subjects } = await subjectsForGrade(db, options);
  const lists = (
    await Promise.all(subjects.map((s) => topicsForSubject(db, s.code, options)))
  ).filter((x) => x !== null);
  const ids = lists.flatMap((l) => l.terms.flatMap((t) => t.topics.map((x) => x.id)));
  const [rows, questions, brains] = await Promise.all([
    ownProgress(db, child.id, ids),
    db.question.findMany({
      where: practiceQuestionWhere(child, ids, opts.allowDraftContent),
      select: { objectiveId: true, objective: { select: { topicId: true } } },
      distinct: ["objectiveId"],
    }),
    brainsOf(db, child, opts),
  ]);
  const practisable = new Map<string, number>();
  for (const q of questions)
    practisable.set(q.objective.topicId, (practisable.get(q.objective.topicId) ?? 0) + 1);

  let showsDraft = false;
  const out: LearningSubject[] = [];
  for (const l of lists) {
    const items: LearningItem[] = [];
    const topicIds = l.terms.flatMap((t) => t.topics.map((x) => x.id));
    for (const topic of l.terms.flatMap((t) => t.topics)) {
      const skills = (brains.get(topic.id)?.skills ?? []).flatMap((s) => {
        const state = skillState(s);
        return state
          ? [{ name: child.language === "af" ? s.childNameAf : s.childName, s, state }]
          : [];
      });
      if (skills.length > 0) {
        for (const { name, s, state } of skills)
          items.push({
            id: s.skillId,
            topicId: topic.id,
            title: name,
            state,
            needsTeaching: state === "learning" && s.understanding.pattern === "pattern",
            skill: s,
          });
        continue;
      }
      const mine = rows.filter((r) => r.topicId === topic.id);
      const state = topicState(mine, practisable.get(topic.id) ?? 0);
      if (state)
        items.push({
          id: topic.id,
          topicId: topic.id,
          title: topic.title,
          state,
          needsTeaching: state === "learning" && mine.some((r) => r.needsPractice),
          skill: null,
        });
    }
    if (items.length > 0) showsDraft ||= l.showsDraft;
    items.sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state));
    out.push({ code: l.subject.code, name: l.subject.name, items, topicIds });
  }
  return { subjects: out, showsDraft };
}

/** The Learning Brain where it is connected: Grade 6 fractions only (founder scope). */
async function brainsOf(db: Db, child: Child, opts: { allowDraftContent: boolean }) {
  const out = new Map<string, NonNullable<Awaited<ReturnType<typeof fractionsBrain>>>>();
  if (!BRAIN_GRADES.includes(child.gradeNumber)) return out;
  const topics = await db.topic.findMany({
    where: {
      id: { in: await checkupTopicIds(db, child, opts.allowDraftContent) },
      code: "G6-T2-05",
    },
    select: { id: true },
  });
  for (const { id } of topics) {
    const b = await fractionsBrain(db, child, id, opts);
    if (b) out.set(id, b);
  }
  return out;
}
