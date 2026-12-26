/**
 * WHAT ONE ANSWER CAN SHOW (FD-0098, gap 7): the one classification behind every claim made from a
 * child's answers. It adds no second evidence system and no number of its own:
 * - own work or not: the one independence rule (src/learning/independence.ts), already decided on
 *   each answer by the engine that asked the question, and "seen before" (brain.ts familiarFlags);
 * - how long "right after teaching" lasts: the Brain's window, BRAIN_RULES.afterTeaching;
 * - how long a break is: the Brain's later check, BRAIN_RULES.remembers.afterDays, and only
 *   without any work on that skill in between (FD-0096, #106).
 *
 * Worked out each time from stored facts. Nothing is stored, and no mark or answer changes: only
 * what we CONCLUDE from it. Time spent on an answer is never read. Pure: no database.
 */
import { saDay } from "@/diagnosis/evidence";
import { daysBetween } from "@/diagnosis/progression";
import { BRAIN_RULES } from "@/learning/brain";

export const EVIDENCE_CLASSES = [
  /** A hint, an example, a try after help, practice with hints, or a question met before. */
  "supported",
  /** Alone, but straight after teaching of the same skill: it shows the lesson was followed. */
  "after_teaching",
  /** Alone, on a new question, not straight after teaching. */
  "own",
  /** As "own", after a break with no work on that skill. Right: it was remembered. */
  "after_break",
  /**
   * Used in a new kind of task. NOT OBSERVED: only an experimental engine that is not switched on
   * asks such questions, so this is never given.
   */
  "transfer",
  /** A school result. Only what a parent entered, and there is nowhere to enter one yet. */
  "school",
  /** The records cannot tell. Never told as "alone". */
  "not_known",
] as const;
export type EvidenceClass = (typeof EVIDENCE_CLASSES)[number];

/** What Wraggies has no way to see today, so a page says that instead of staying silent. */
export const NOT_OBSERVED = ["transfer", "school"] as const satisfies readonly EvidenceClass[];

/** May this answer count towards "can do it alone"? */
export const isOwn = (c: EvidenceClass) => c === "own" || c === "after_break";

/** One first answer. `base`: what the engine that asked it already decided. */
export type AnswerFact = {
  id: string;
  at: Date;
  /** The round, sitting or test, and the place of the question in it. */
  session: string;
  index: number;
  objectiveId: string | null;
  /** The check-up skill, where the question has one. */
  skillId: string | null;
  /** Null: not marked yet. */
  correct: boolean | null;
  base: "own" | "supported" | "after_teaching" | "not_known";
};

/** One moment of teaching, on an objective or a skill. */
export type Teaching = {
  /** It happened between these two; `to` null: opened, and never answered since. */
  from: Date;
  to: Date | null;
  session: string;
  /** In that session only the questions after this one came after the teaching. */
  index: number;
  /** Help with one question covers its own session only (as in brain.ts); a lesson covers all. */
  help?: true;
  objectiveIds: readonly string[];
  skillId: string | null;
  /** Everything asked in that session is about what was taught there. */
  wholeSession?: true;
};

/** Is `a` still "right after" `t`: the same South African day, or within the hours after it? */
const rightAfter = (t: Date, a: Date) =>
  t <= a &&
  ((BRAIN_RULES.afterTeaching.sameDay && saDay(t) === saDay(a)) ||
    a.getTime() - t.getTime() < BRAIN_RULES.afterTeaching.withinHours * 3_600_000);

/** Two answers on the same work: the same skill where both have one, else the same objective. */
const sameWork = (a: AnswerFact, b: AnswerFact) =>
  a.skillId && b.skillId
    ? a.skillId === b.skillId
    : a.objectiveId !== null && a.objectiveId === b.objectiveId;

const about = (t: Teaching, a: AnswerFact) =>
  (t.wholeSession && t.session === a.session) ||
  (t.skillId && a.skillId
    ? t.skillId === a.skillId
    : a.objectiveId !== null && t.objectiveIds.includes(a.objectiveId));

function taught(t: Teaching, a: AnswerFact): "after" | "unsure" | null {
  if (!about(t, a)) return null;
  if (t.session === a.session)
    return t.index < a.index && rightAfter(t.to ?? t.from, a.at) ? "after" : null;
  if (t.help) return null;
  if (t.to && t.to <= a.at) return rightAfter(t.to, a.at) ? "after" : null;
  // Opened in another round (perhaps on another phone) at a moment nobody stored.
  return rightAfter(t.from, a.at) ? "unsure" : null;
}

/** The last work on the same skill before this answer's own sitting. */
function lastWork(a: AnswerFact, others: readonly AnswerFact[], teaching: readonly Teaching[]) {
  const sitting = (session: string, at: Date) => session === a.session && rightAfter(at, a.at);
  return Math.max(
    0,
    ...others.flatMap((b) =>
      b.id !== a.id && b.at <= a.at && sameWork(a, b) && !sitting(b.session, b.at) ? [+b.at] : [],
    ),
    ...teaching.flatMap((t) =>
      [t.from, t.to].flatMap((at) =>
        at && at <= a.at && about(t, a) && !sitting(t.session, at) ? [+at] : [],
      ),
    ),
  );
}

/** Every answer of ONE child, with everything taught to that child. */
export function classifyEvidence(
  answers: readonly AnswerFact[],
  teaching: readonly Teaching[],
): Map<string, EvidenceClass> {
  const out = new Map<string, EvidenceClass>();
  // Only answers on the same objective or skill matter to each other: read them in groups.
  const groups = new Map<string, AnswerFact[]>();
  const put = (key: string, a: AnswerFact) => {
    const group = groups.get(key);
    if (group) group.push(a);
    else groups.set(key, [a]);
  };
  for (const a of answers) {
    if (a.objectiveId) put(a.objectiveId, a);
    if (a.skillId) put(a.skillId, a);
  }
  const near = (a: AnswerFact) => [
    ...(groups.get(a.objectiveId ?? "") ?? []),
    ...(groups.get(a.skillId ?? "") ?? []),
  ];

  const sorted = [...answers].sort((x, y) => +x.at - +y.at || x.index - y.index);
  for (const a of sorted) {
    if (a.base === "supported") {
      out.set(a.id, "supported");
      continue;
    }
    const after = teaching.map((t) => taught(t, a));
    if (a.base === "after_teaching" || after.includes("after")) out.set(a.id, "after_teaching");
    else if (a.base === "not_known" || after.includes("unsure")) out.set(a.id, "not_known");
    else {
      const others = near(a);
      const last = lastWork(a, others, teaching);
      // Only what was once shown alone can be remembered.
      const shown = others.some(
        (b) => +b.at <= last && b.correct && sameWork(a, b) && isOwn(out.get(b.id) ?? "not_known"),
      );
      out.set(
        a.id,
        shown && daysBetween(new Date(last), a.at) >= BRAIN_RULES.remembers.afterDays
          ? "after_break"
          : "own",
      );
    }
  }
  return out;
}

/**
 * May "still remembers it" be said of a check on this day (#106)? Not when there was work on that
 * skill on a day shortly before it: then the check followed practice, not a break.
 */
export function afterABreak(day: string, workDays: readonly string[]): boolean {
  const at = (d: string) => new Date(`${d}T10:00:00Z`);
  return !workDays.some(
    (d) => d < day && daysBetween(at(d), at(day)) < BRAIN_RULES.remembers.afterDays,
  );
}
