/**
 * THE SHARED SKILL STEP (UEI4 to UEI10, issue #6, FD-0127): where one kind of question stands after
 * the app taught it. Pure: it reads answers the one evidence reader (child.ts) already classified and
 * the rounds that are already stored. It adds no evidence, no threshold and nothing that is kept.
 *
 *   taught -> asked again alone, on another day -> asked once more after a real break
 *
 * A "skill" is the kind of question the lesson was about, inside one topic (practice/lesson-first.ts,
 * `kindOf`), so the same steps hold for every subject. They choose only the NEXT STEP. Whether a
 * difficulty is over stays with `difficultyIn` and the planner's `pastHelp`; nothing here enters the
 * Brain, and no word for a child or parent ("can do it", "remembers it") may be taken from it.
 *
 * The numbers are the learning loop's own (diagnosis/evidence.ts RULES, diagnosis/progression.ts):
 * `recheckOutcome` after the questions alone, `retentionDue` and `afterABreak` before the later ones,
 * `retentionOutcome` after them. A check that cannot be read says so ("not_known").
 */
import { RULES, saDay } from "@/diagnosis/evidence";
import { recheckOutcome, retentionDue, retentionOutcome } from "@/diagnosis/progression";
import { BRAIN_RULES } from "@/learning/brain";
import { daysBetween } from "@/lib/calendar";
import type { Level } from "@/practice/levels";
import { kindIn } from "@/practice/skill-kinds";
import type { EvidenceAnswer } from "./child";
import { afterABreak, isOwn } from "./classes";

/** How many questions each check asks. */
export const CHECK_SIZE = {
  alone: RULES.recheck.questions,
  later: RULES.retention.questions,
} as const;
export type CheckStep = keyof typeof CHECK_SIZE;

export type LoopAnswer = Pick<
  EvidenceAnswer,
  | "session"
  | "topicId"
  | "index"
  | "at"
  | "objectiveId"
  | "correct"
  | "how"
  | "unaided"
  | "seenBefore"
> & {
  /** The kind of question it was; null: not known. */
  about: string | null;
  /** Somebody doubts the question (doubted-questions.ts). */
  doubted: boolean;
  /** It had only two answers, so a right one can be a guess (practice/one-of-two.ts). */
  ofTwo?: boolean;
  /** Its kind without the task, and when a lesson was opened with this question, if one was. */
  lesson?: { kind: string; at: readonly Date[] };
  /** When the child tried again after help on this question, or was shown the answer: teaching. */
  helped?: readonly Date[];
};

export type LoopRound = {
  id: string;
  topicId: string;
  at: Date;
  finished: boolean;
  /** What its lesson, or the check, was about. */
  kind: string | null;
} & (
  | {
      step: "help";
      /**
       * The kind of its lesson without its task, also where that lesson may not start a check: what
       * was explained ends a break, whichever setting of the kind it was about.
       */
      about?: string | null;
      /** The level of the question the lesson was about. */
      level: Level;
      /** The lesson was really opened. */
      opened: boolean;
      /** The child's answers after it went well (planner/own-work.ts, `helpWentWell`). */
      wentWell: boolean;
      /** The way that was really on its screen (planner/plan.ts, HELP_WAYS). */
      way: string | null;
      /** The planner offered it: the topic was hard. Else the child chose a lesson by themselves. */
      offered: boolean;
    }
  | { step: CheckStep }
);

export type SkillState =
  /** A lesson was about it. Nothing to ask alone yet: not today, or the help did not go well yet. */
  | "taught"
  | "alone_due"
  /** Enough right alone; the later questions wait for their day. */
  | "alone_seen"
  | "later_due"
  | "later_seen"
  | "later_not_seen"
  /** A check whose answers cannot be read. Never told as good or bad, and not asked again. */
  | "not_known";

export type SkillPlace = {
  topicId: string;
  kind: string;
  state: SkillState;
  /** The level of the question the child was helped with: no check after it is easier. */
  level: Level;
  /** When this step was reached: the one that waited longest goes first. */
  since: Date;
  /** The parts of the topic the questions alone were about: the later ones ask the same. */
  objectives: string[];
  /** The questions alone were nearly enough: asked once more. */
  more?: true;
  /** A check did not go well enough (once more was nearly enough again): another way may help. */
  otherWay?: true;
  /** The planner offered the lesson it follows; not a lesson the child chose. */
  offered?: true;
  /** Then: every way whose check ended like that, since the last long pause (RULES.rounds). */
  tried?: string[];
  /** The questions alone were begun on an earlier day and left: still to ask, never a mark. */
  left?: true;
  /** A check begun today and not finished. */
  open?: string;
};

const HOUR = 3_600_000;

/**
 * What a finished check's answers say. Null: too few of them may count, or the child worked on the
 * same parts somewhere else or opened a lesson there before the last answer, so nobody can tell.
 */
export function readCheck(
  check: Pick<LoopRound, "id" | "kind" | "topicId" | "at">,
  { answers, rounds }: { answers: readonly LoopAnswer[]; rounds: readonly LoopRound[] },
  size: number,
): { right: number; objectives: string[]; from: Date; to: Date } | null {
  const mine = answers.filter((a) => a.session === check.id).sort((x, y) => x.index - y.index);
  const counted = mine.filter(
    (a) =>
      a.about === check.kind &&
      a.correct !== null &&
      a.unaided &&
      !a.seenBefore &&
      !a.doubted &&
      !a.ofTwo &&
      isOwn(a.how),
  );
  if (counted.length < size) return null;
  const end = mine.at(-1)!.at;
  const during = (at: Date) => at >= check.at && at <= end;
  const parts = new Set(mine.map((a) => a.objectiveId));
  const elsewhere =
    answers.some(
      (a) =>
        a.session !== check.id &&
        parts.has(a.objectiveId) &&
        [a.at, ...(a.helped ?? [])].some(during),
    ) ||
    rounds.some(
      (r) => r.step === "help" && r.opened && r.topicId === check.topicId && during(r.at),
    );
  if (elsewhere) return null;
  return {
    right: counted.filter((a) => a.correct).length,
    objectives: [...new Set(counted.flatMap((a) => (a.objectiveId ? [a.objectiveId] : [])))],
    from: counted[0].at,
    to: counted.at(-1)!.at,
  };
}

/** When a lesson on this kind was opened in this topic, whichever of its settings it was about. */
export const lessonsOn = (
  place: { topicId: string; kind: string },
  { answers, rounds }: { answers: readonly LoopAnswer[]; rounds: readonly LoopRound[] },
): { at: Date; session: string }[] => [
  ...rounds.flatMap((r) =>
    r.step === "help" &&
    r.opened &&
    r.topicId === place.topicId &&
    (r.kind === place.kind || r.about === kindIn(place.kind))
      ? [{ at: r.at, session: r.id }]
      : [],
  ),
  ...answers.flatMap((a) =>
    a.topicId === place.topicId && a.lesson?.kind === kindIn(place.kind)
      ? a.lesson.at.map((at) => ({ at, session: a.session }))
      : [],
  ),
];

/** Every kind that was taught, one place for each topic and kind. */
export function skillPlaces(input: {
  answers: readonly LoopAnswer[];
  rounds: readonly LoopRound[];
  now: Date;
}): SkillPlace[] {
  const { answers, now } = input;
  const today = saDay(now);
  const rounds = [...input.rounds].sort((a, b) => +a.at - +b.at);
  const open = new Map(
    rounds.flatMap((r) =>
      r.step !== "help" && !r.finished && saDay(r.at) === today ? [[r.id, r] as const] : [],
    ),
  );
  const keyOf = (r: LoopRound) => `${r.topicId}|${r.kind}`;
  // A check that was begun today and can still go on is no work "in between".
  const past = answers.filter((a) => !open.has(a.session));
  const lastAnswer = (session: string, otherwise: Date) =>
    new Date(Math.max(+otherwise, ...past.flatMap((a) => (a.session === session ? [+a.at] : []))));

  /** Was there a real break before this moment: no work on these parts, and no lesson on the kind? */
  const rested = (place: SkillPlace, at: Date, but?: string) => {
    const work = [
      ...past.filter((a) => !!a.objectiveId && place.objectives.includes(a.objectiveId)),
      ...lessonsOn(place, { answers: past, rounds }),
    ].flatMap((x) => (x.at < at && x.session !== but ? [x.at] : []));
    const days = work.map(saDay);
    return !days.includes(saDay(at)) && afterABreak(saDay(at), days);
  };
  const keyFor = (p: SkillPlace) => `${p.topicId}|${p.kind}`;

  const places = new Map<string, SkillPlace>();
  /** Per kind: the ways whose check asked for another one, and the last lesson (pastHelp's pause). */
  const ways = new Map<string, { tried: Set<string>; last: string; now: string | null }>();
  for (const r of rounds) {
    if (!r.kind) continue;
    const { topicId, kind } = r;
    const before = places.get(keyOf(r));
    const put = (
      p: Omit<SkillPlace, "topicId" | "kind" | "objectives" | "level"> & { objectives?: string[] },
    ) => {
      const level = r.step === "help" ? r.level : before!.level;
      places.set(keyOf(r), { topicId, kind, level, objectives: [], ...p });
    };
    /** A check that did not go well enough: the way of the lesson before it is used. */
    const notEnough = () => {
      const w = ways.get(keyOf(r));
      if (w?.now) w.tried.add(w.now);
      return { otherWay: true as const, tried: [...(w?.tried ?? [])] };
    };
    if (r.step === "help") {
      if (!r.opened) continue;
      const w = ways.get(keyOf(r));
      const rested = w && daysBetween(w.last, saDay(r.at)) >= RULES.rounds.pauseDays;
      ways.set(keyOf(r), {
        tried: w && !rested ? w.tried : new Set(),
        last: saDay(r.at),
        now: r.way,
      });
      // A lesson the child chose by themselves later on takes nothing back; it only moves the break.
      const shownBefore =
        before && ["alone_seen", "later_seen", "not_known"].includes(before.state);
      if (shownBefore && !r.offered) continue;
      put({
        state: r.wentWell ? "alone_due" : "taught",
        since: lastAnswer(r.id, r.at),
        ...(r.offered && { offered: true as const }),
      });
    } else if (!before) continue;
    else if (!r.finished) {
      const begun = past.some((a) => a.session === r.id);
      if (begun && before.state === "alone_due") places.set(keyOf(r), { ...before, left: true });
    } else if (r.step === "alone") {
      const seen = readCheck(r, { answers, rounds }, CHECK_SIZE.alone);
      const outcome = seen && recheckOutcome(seen.right);
      if (!seen) put({ state: "not_known", since: lastAnswer(r.id, r.at) });
      else if (outcome === "learnt_for_now")
        put({ state: "alone_seen", since: seen.to, objectives: seen.objectives });
      // DRAFT, open question 621: RULES says "once more" and nothing about a second time. Nearly
      // enough twice is read here as "another way may help"; the founder or a teacher still decides.
      else if (outcome === "practise_once_more" && !before.more)
        put({ state: "alone_due", since: seen.to, more: true });
      else put({ state: "taught", since: seen.to, ...notEnough() });
    } else {
      const seen = readCheck(r, { answers, rounds }, CHECK_SIZE.later);
      if (!seen) put({ state: "not_known", since: lastAnswer(r.id, r.at) });
      // There was work in between after all: these answers are work too, so the wait starts again.
      else if (!rested(before, seen.from, r.id)) continue;
      else if (retentionOutcome(seen.right) === "learnt")
        put({ state: "later_seen", since: seen.to, objectives: seen.objectives });
      else
        put({
          state: "later_not_seen",
          since: seen.to,
          objectives: seen.objectives,
          ...notEnough(),
        });
    }
  }

  return [...places.values()].map((p) => {
    const mine = [...open.values()].find((r) => keyOf(r) === keyFor(p));
    const going = (step: CheckStep) => (mine?.step === step ? { open: mine.id } : {});
    if (p.state === "alone_due") {
      // Never on the day of the lesson, or of other work of the same kind.
      const latest = Math.max(
        +p.since,
        ...past.flatMap((a) => (a.topicId === p.topicId && a.about === p.kind ? [+a.at] : [])),
        ...lessonsOn(p, { answers: past, rounds }).map((x) => +x.at),
      );
      const fits =
        saDay(new Date(latest)) < today &&
        +now - latest >= BRAIN_RULES.afterTeaching.withinHours * HOUR;
      return fits ? { ...p, ...going("alone") } : { ...p, state: "taught" };
    }
    if (p.state === "alone_seen" && retentionDue(p.since, now) && rested(p, now))
      return { ...p, state: "later_due", ...going("later") };
    return p;
  });
}
