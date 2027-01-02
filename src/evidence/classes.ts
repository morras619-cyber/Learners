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
  (+a - +t < BRAIN_RULES.afterTeaching.withinHours * 3_600_000 ||
    // The first part only saves work: the same day is never 24 hours apart.
    (BRAIN_RULES.afterTeaching.sameDay && +a - +t < 86_400_000 && saDay(t) === saDay(a)));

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

/** Under each of these ids, everything that has it. */
function grouped<T>(xs: readonly T[], idsOf: (x: T) => readonly (string | null)[]) {
  const groups = new Map<string, T[]>();
  for (const x of xs)
    for (const id of new Set(idsOf(x))) {
      if (id === null) continue;
      const group = groups.get(id);
      if (group) group.push(x);
      else groups.set(id, [x]);
    }
  return (...ids: (string | null)[]): T[] => [
    ...new Set(ids.flatMap((id) => (id === null ? [] : (groups.get(id) ?? [])))),
  ];
}

/** Every answer of ONE child, with everything taught to that child. */
export function classifyEvidence(
  answers: readonly AnswerFact[],
  teaching: readonly Teaching[],
): Map<string, EvidenceClass> {
  const out = new Map<string, EvidenceClass>();
  // Only answers and teaching on the same objective or skill, or in the same sitting, matter to an
  // answer: read them in groups, so a child with years of answers is read as fast as a new one.
  const groups = grouped(answers, (a) => [a.objectiveId, a.skillId]);
  const lessons = grouped(teaching, (t) => [
    ...t.objectiveIds,
    t.skillId,
    t.wholeSession ? t.session : null,
  ]);

  const sorted = [...answers].sort((x, y) => +x.at - +y.at || x.index - y.index);
  for (const a of sorted) {
    if (a.base === "supported") {
      out.set(a.id, "supported");
      continue;
    }
    const near = lessons(a.objectiveId, a.skillId, a.session);
    const after = near.map((t) => taught(t, a));
    if (a.base === "after_teaching" || after.includes("after")) out.set(a.id, "after_teaching");
    else if (a.base === "not_known" || after.includes("unsure")) out.set(a.id, "not_known");
    else {
      const others = groups(a.objectiveId, a.skillId);
      const last = lastWork(a, others, near);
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

// ---------------------------------------------------------------------------------------
// THE CONTRACT (docs/specs/uei2-uei3-specification.md, section 4): what one answer may count for,
// the same for every subject.

/**
 * The version of this contract. A reader names it with every conclusion, so that an old one can
 * still be explained; it is not stored. Change a rule below only with a new version
 * (contract.test.ts holds the two together).
 */
export const EVIDENCE_RULES = "evidence-contract-1";

/**
 * "no": it may not be used for this. "not_known": it might have been, but the records cannot tell.
 * "its_journey": only the journey it belongs to decides. "teaching_only": it shows that teaching
 * happened, and nothing about what the child can do.
 */
export type May = "yes" | "no" | "not_known" | "its_journey";
export type CountsFor = {
  /**
   * Showing a difficulty, or (right, and the child's own) that one is over. "no" for a right answer
   * with help: it shows neither. The existing rule (difficultyIn) still reads it as right, so that
   * help is never turned into a wrong answer.
   */
  difficulty: May;
  /** Showing WHY: the mix-up behind it, by the existing check-up rule only. */
  reason: May;
  alone: May;
  remembered: May;
  /** May the Brain read it? */
  brain: May | "teaching_only";
};
export type ContractFact = {
  /** "skill": a check-up, or practice of one check-up skill. */
  kind: "practice" | "skill" | "journey" | "test";
  how: EvidenceClass;
  /** Null: waiting, not markable, or the question had a mistake. */
  correct: boolean | null;
  /** Do the records still show the question, and whether there was help? */
  traced: boolean;
  seenBefore: boolean;
  /** Asked as the later check of a skill. */
  laterCheck: boolean;
  skillId: string | null;
  /** The mix-up it names may not be used: corrected, about the person (FD-0124), or doubted. */
  mixUpOut: boolean;
};

const all = (x: "no" | "its_journey"): CountsFor => ({
  difficulty: x,
  reason: x,
  alone: x,
  remembered: x,
  brain: x,
});

export function mayCountFor(a: ContractFact): CountsFor {
  if (a.correct === null) return { ...all("no"), difficulty: "not_known" };
  if (a.kind === "journey") return all("its_journey");
  // A test leads to a fresh check; a question met before shows at most a good memory for it.
  if (a.kind === "test" || a.seenBefore) return all("no");

  const checkUp = a.kind === "skill";
  const helped = a.how === "supported" || a.how === "after_teaching";
  const unclear = !a.traced || a.how === "not_known";
  if (helped) {
    // Wrong even with help: the existing rules see it, but not in practice WITH hints of a skill.
    const seen = !a.correct && (!checkUp || a.how === "after_teaching");
    const difficulty = !seen ? "no" : a.traced ? "yes" : "not_known";
    return { ...all("no"), difficulty, brain: "teaching_only" };
  }
  const own = (may: boolean): May => (!may ? "no" : unclear ? "not_known" : "yes");
  return {
    // In everyday practice a wrong answer counts with help and without: then that need not be known.
    difficulty: a.traced && !a.correct && !checkUp ? "yes" : own(true),
    reason:
      checkUp && !a.mixUpOut && a.skillId === null ? "not_known" : own(checkUp && !a.mixUpOut),
    alone: own(true),
    // And only after a break: afterABreak (#106).
    remembered: own(checkUp && a.laterCheck),
    // Everyday practice not: question 609 is open.
    brain: own(checkUp),
  };
}

/** One answer is one piece of evidence, however many pages or lists it was read from. */
export const once = <T extends { id: string }>(answers: readonly T[]): T[] => [
  ...new Map(answers.map((a) => [a.id, a])).values(),
];

/**
 * Newer work of the child's own that goes against a conclusion: to be shown beside it, never
 * averaged away. `holds`: the rule behind the conclusion, asked again at the end of each round; the
 * conclusion began where it has held without a break since. `right`: would a right answer go
 * against it ("this is still hard"), or a wrong one ("can do it alone")?
 */
export function newerAgainst<A extends ContractFact & { id: string; session: string }>(
  answers: readonly A[],
  holds: (until: readonly A[]) => boolean,
  right: boolean,
): A[] {
  const ends = [...new Map(answers.map((a, i) => [a.session, i])).values()].sort((x, y) => x - y);
  let began: number | null = null;
  for (const end of ends) {
    if (!holds(answers.slice(0, end + 1))) began = null;
    else began ??= end;
  }
  if (began === null) return [];
  const since = began;
  return answers.filter(
    (a, i) => i > since && a.correct === right && mayCountFor(a).alone === "yes",
  );
}
