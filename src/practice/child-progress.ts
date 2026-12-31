/**
 * What the child sees in My Progress (LE7, #67 gap 10): what they can do on their own, what they
 * are still learning, and what we do not know yet. Never a score, a percentage or a weakness.
 *
 * It concludes nothing new. It reads two existing, cautious sources and says it in child words:
 * - Grade 6 fractions, skill by skill: the Learning Brain's own level (src/learning/brain.ts), held
 *   back where its answers came straight after teaching it cannot see (src/evidence/as-worded.ts);
 * - every other topic: the approved progress rules (mastery), from the child's own answers to
 *   questions new to them, not straight after teaching (src/evidence/child.ts);
 * - a skill that Wraggies teaches step by step: the teaching journey's own outcome (sitting.ts
 *   finishedWord), so weeks of lessons never read "nothing to show yet". In Grade 6 fractions the
 *   Brain cannot see those sittings: there the outcome counts only when it is "alone" and still
 *   stands, so one skill never has two statuses (question 580, FD-0110).
 * "On my own" is said only when EVERY part of the topic that can be practised is there.
 * Read-only, and only this child's records.
 */
import { learnerOptions, subjectsForGrade, topicsForSubject } from "@/curriculum/browse";
import { visibleStatuses } from "@/curriculum/status";
import type { Db } from "@/db/client";
import { asWorded } from "@/evidence/as-worded";
import {
  evidenceOf,
  howsOf,
  unusableIn,
  progressFromOwnWork,
  type Difficulty,
  type EvidenceAnswer,
} from "@/evidence/child";
import type { OwnProgress } from "@/exams/own-work";
import type { FractionsSkillBrain } from "@/learning/fractions-brain";
import { finishedWord } from "@/learning/engine/sitting";
import { historyOf, QUESTIONS_CHANGED } from "@/learning/engine/store";
import { getConfig } from "@/lib/config";
import { brainsOf, needsTeaching, skillState, type ProgressState } from "./brain-states";
import { WEAK } from "./mastery";
import { practiceQuestionWhere } from "./session";

export type { ProgressState };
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
  /** "Alone" by the teaching sittings, which the Brain does not see: its own flags are older. */
  fromTeaching?: true;
  /** Elsewhere: the skill a teaching journey is about, when the item is that skill. */
  taught: TaughtSkill["skill"] | null;
};
type TaughtSkill = {
  skill: { id: string; code: string; name: string; childName: string; childNameAf: string };
  topicId: string;
  state: "alone" | "learning";
  needsTeaching: boolean;
  /** The mix-ups its teaching was about. */
  mixUps: string[];
  draft: boolean;
};
export type LearningSubject = {
  code: string;
  name: string;
  items: LearningItem[];
  topicIds: string[];
};

/** One topic, from its objectives' progress. Null: not practised yet, so nothing is said. */
export function topicState(
  rows: readonly (OwnProgress & {
    difficulty?: Difficulty;
    practised?: { answers: number };
  })[],
  practisableObjectives: number,
): ProgressState | null {
  // Difficulty seen in several rounds is known, however little was done alone (#117, WP01).
  if (rows.some((r) => r.difficulty === "established")) return "learning";
  // A stored difficulty the records cannot settle: neither "needs help" nor "going well".
  if (rows.some((r) => r.difficulty === "cannot_tell")) return "unknown";
  const mine = rows.filter((r) => r.level !== "not_started");
  // Only ever tried with help: that is no level, but it was done, so the topic is not left out.
  if (mine.length === 0) return rows.some((r) => r.practised?.answers) ? "unknown" : null;
  if (mine.length >= practisableObjectives && mine.every((r) => r.level === "strong"))
    return "alone";
  // The existing rule for saying anything at all: at least two sessions, never one sitting.
  return Math.max(...mine.map((r) => r.sessions)) >= WEAK.minSessions ? "learning" : "unknown";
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
export async function learningProgress(
  db: Db,
  child: Child,
  /** `evidence`: this child's own, where the page has read it already. */
  opts: { allowDraftContent: boolean; evidence?: readonly EvidenceAnswer[] },
) {
  const options = learnerOptions(child, opts.allowDraftContent);
  const { subjects } = await subjectsForGrade(db, options);
  const lists = (
    await Promise.all(subjects.map((s) => topicsForSubject(db, s.code, options)))
  ).filter((x) => x !== null);
  const ids = lists.flatMap((l) => l.terms.flatMap((t) => t.topics.map((x) => x.id)));
  const evidence = opts.evidence ?? (await evidenceOf(db, child.id, ids));
  const hows = howsOf(evidence);
  const [rows, questions, brains, taught] = await Promise.all([
    progressFromOwnWork(db, child.id, ids, evidence),
    db.question.findMany({
      where: practiceQuestionWhere(child, ids, opts.allowDraftContent),
      select: { objectiveId: true, objective: { select: { topicId: true } } },
      distinct: ["objectiveId"],
    }),
    brainsOf(db, child, opts),
    taughtSkills(db, child.id, ids, opts.allowDraftContent),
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
      const skills = (brains.get(topic.id)?.skills ?? []).flatMap((brain) => {
        const s = asWorded(brain, hows, unusableIn(evidence));
        const state = skillState(s);
        return state
          ? [{ name: child.language === "af" ? s.childNameAf : s.childName, s, state }]
          : [];
      });
      if (skills.length > 0) {
        for (const { name, s, state } of skills) {
          const known = state !== "alone" && aloneByTeaching(s, taught);
          items.push({
            id: s.skillId,
            topicId: topic.id,
            title: name,
            state: known ? "alone" : state,
            needsTeaching: !known && needsTeaching(s, state),
            ...(known && { fromTeaching: true as const }),
            skill: s,
            taught: null,
          });
        }
        continue;
      }
      const lessons = taught.filter((x) => x.topicId === topic.id);
      const mine = rows.filter((r) => r.topicId === topic.id);
      const practised = topicState(mine, practisable.get(topic.id) ?? 0);
      // "On my own" is never said of a topic while one of its skills is still being taught.
      const state =
        practised === "alone" && lessons.some((x) => x.state !== "alone") ? "learning" : practised;
      if (state)
        items.push({
          id: topic.id,
          topicId: topic.id,
          title: topic.title,
          state,
          needsTeaching: state === "learning" && mine.some((r) => r.difficulty === "established"),
          skill: null,
          taught: null,
        });
      for (const x of lessons)
        items.push({
          id: x.skill.id,
          topicId: topic.id,
          title: child.language === "af" ? x.skill.childNameAf : x.skill.childName,
          state: x.state,
          needsTeaching: x.needsTeaching,
          skill: null,
          taught: x.skill,
        });
    }
    if (items.length > 0) showsDraft ||= l.showsDraft;
    showsDraft ||= taught.some((x) => x.draft && topicIds.includes(x.topicId));
    items.sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state));
    out.push({ code: l.subject.code, name: l.subject.name, items, topicIds });
  }
  return { subjects: out, showsDraft };
}

/**
 * True when the teaching sittings, which the Brain does not see, showed this skill alone and that
 * still stands. Not while the Brain likely sees a mix-up that no teaching was about: that one was
 * never settled, so the Brain's own flag stays.
 */
export function aloneByTeaching(
  s: Pick<FractionsSkillBrain, "skillId" | "evidence">,
  taught: readonly TaughtSkill[],
): boolean {
  const t = taught.find((x) => x.skill.id === s.skillId);
  return (
    t?.state === "alone" &&
    s.evidence.mixUps.every((m) => m.status !== "likely" || t.mixUps.includes(m.code))
  );
}

/**
 * The skills in these topics that Wraggies has taught this child step by step, each with what its
 * journeys themselves say (nothing is worked out again): "alone" only when every one ended with the
 * child still knowing it at the later check, and no check-up answer on it was wrong since (OQ447).
 * A grown-up is asked for until newer teaching began, or ended with a result of its own. Lessons
 * whose questions were changed afterwards still happened: that skill is being learned.
 */
export async function taughtSkills(
  db: Db,
  childId: string,
  topicIds: string[],
  allowDraftContent: boolean,
): Promise<TaughtSkill[]> {
  if (!getConfig().teachingEngine) return [];
  const rows = await db.skillJourney.findMany({
    where: {
      learnerProfileId: childId,
      skill: { topicId: { in: topicIds }, status: { in: visibleStatuses(allowDraftContent) } },
    },
    orderBy: [{ skill: { sortOrder: "asc" } }, { episode: "desc" }],
    include: {
      skill: {
        select: {
          id: true,
          code: true,
          name: true,
          childName: true,
          childNameAf: true,
          topicId: true,
          status: true,
        },
      },
    },
  });
  const missed = await db.attempt.findMany({
    where: {
      learnerProfileId: childId,
      skillId: { in: [...new Set(rows.map((r) => r.skillId))] },
      isCorrect: false,
      practiceSession: { kind: { not: "journey" } },
    },
    select: { skillId: true, answeredAt: true },
  });
  const out: TaughtSkill[] = [];
  for (const id of new Set(rows.map((r) => r.skillId))) {
    const all = rows.filter((r) => r.skillId === id);
    // The newest journey of each kind (its focus); the rows are newest first. One closed because its
    // questions changed ended with nothing said.
    const ends = all
      .filter((r, i) => all.findIndex((x) => x.focus === r.focus) === i)
      .map((r) => {
        const outcome = r.closedReason === QUESTIONS_CHANGED ? null : historyOf(r)?.outcome;
        const word = !outcome ? null : !r.open || outcome.referred ? finishedWord(outcome) : null;
        return { open: !!r.open, started: +r.startedOn, ended: +(r.finishedAt ?? 0), word };
      });
    const last = Math.max(...ends.map((e) => e.ended));
    const askedAt = ends.flatMap((e) =>
      e.word === "grown-up" ? [e.open ? Infinity : e.ended] : [],
    );
    const asked = askedAt.length > 0 ? Math.max(...askedAt) : null;
    // Newer teaching than the request, begun or ended with a result of its own.
    const since = ends.some((e) =>
      e.open ? e.started > asked! : e.word && e.word !== "grown-up" && e.ended > asked!,
    );
    const { topicId, status, ...skill } = all[0].skill;
    const alone =
      ends.every((e) => e.word === "alone") &&
      !missed.some((m) => m.skillId === id && +m.answeredAt > last);
    out.push({
      skill,
      topicId,
      state: alone ? "alone" : "learning",
      needsTeaching: asked !== null && !since,
      mixUps: all.flatMap((r) => (r.mixUp ? [r.mixUp] : [])),
      draft: status !== "approved",
    });
  }
  return out;
}
