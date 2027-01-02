/**
 * The questions of each day in counts: how many the child did alone (and how many of those were
 * right) and how many with help. "Alone" is the one independence rule, already decided on each
 * answer (src/evidence/classes.ts): nothing is judged here. A question counts once, on its
 * first try; tries after help are left out, so an answer given with help is never counted as alone.
 */
import type { Answer, Count, Tally } from "./parent-progress";
import { saDay } from "@/diagnosis/evidence";
import type { EvidenceClass } from "@/evidence/classes";

export const count = (xs: readonly Answer[]): Count => ({
  right: xs.filter((x) => x.correct).length,
  of: xs.length,
});
/** Questions, as in the bars: another try after help is not one more question (day-work.ts). */
export const tally = (all: readonly Answer[]): Tally => {
  const xs = all.filter((x) => !x.withdrawn);
  const leftOut = all.filter((x) => x.withdrawn && !x.again).length;
  return {
    own: count(xs.filter((x) => x.own && !x.again)),
    helped: count(xs.filter((x) => !x.own && !x.again)),
    after: xs.filter((x) => x.again && x.correct).length,
    kinds: {
      taught: count(xs.filter((x) => !x.again && x.how === "after_teaching")),
      later: count(xs.filter((x) => !x.again && x.own && x.how === "after_break")),
      unsure: xs.filter((x) => !x.again && x.how === "not_known").length,
    },
    ...(leftOut > 0 && { leftOut }),
  };
};

export type DayWork = {
  day: string;
  /** The subject's code. */
  subject: string;
  alone: number;
  /** Of the questions done alone: right. */
  right: number;
  /** Of the questions done alone: a written test answer the parent has not marked yet. */
  unmarked: number;
  helped: number;
  helpedRight: number;
  helpedUnmarked: number;
  /** Right on another try after help, at a question already counted: no question, only a fact. */
  after: number;
  /** Of the marked questions above: straight after teaching, and right. */
  taught: number;
  taughtRight: number;
  /** Alone after a break with no practice of it in between, and right. */
  later: number;
  laterRight: number;
  /** Counted "with help" because the records cannot tell. */
  unsure: number;
  /** Answered, but in none of the numbers above: the question had a mistake. */
  leftOut?: number;
  /** Of the marked questions above: a parent gave the marks (FD-0124). */
  byParent?: number;
};
type Answered = {
  at: Date;
  subject: string;
  own: boolean;
  correct: boolean | null;
  again?: true;
  how?: EvidenceClass;
  withdrawn?: true;
  byParent?: true;
};

export function workOf(answers: readonly Answered[]): DayWork[] {
  const by = new Map<string, DayWork>();
  for (const a of answers) {
    const day = saDay(a.at);
    const key = `${day} ${a.subject}`;
    const w = by.get(key) ?? {
      day,
      subject: a.subject,
      alone: 0,
      right: 0,
      unmarked: 0,
      helped: 0,
      helpedRight: 0,
      helpedUnmarked: 0,
      after: 0,
      taught: 0,
      taughtRight: 0,
      later: 0,
      laterRight: 0,
      unsure: 0,
    };
    if (a.withdrawn) {
      if (!a.again) w.leftOut = (w.leftOut ?? 0) + 1;
      by.set(key, w);
      continue;
    }
    if (a.again) {
      if (a.correct) w.after++;
    } else if (a.own) {
      w.alone++;
      if (a.correct) w.right++;
      if (a.correct === null) w.unmarked++;
    } else {
      w.helped++;
      if (a.correct) w.helpedRight++;
      if (a.correct === null) w.helpedUnmarked++;
    }
    if (a.byParent) w.byParent = (w.byParent ?? 0) + 1;
    if (!a.again && a.how === "not_known") w.unsure++;
    if (!a.again && a.correct !== null && a.how === "after_teaching") {
      w.taught++;
      if (a.correct) w.taughtRight++;
    }
    if (!a.again && a.correct !== null && a.own && a.how === "after_break") {
      w.later++;
      if (a.correct) w.laterRight++;
    }
    by.set(key, w);
  }
  return [...by.values()].sort((a, b) => a.day.localeCompare(b.day));
}

export type Counted = Tally & {
  unmarked: number;
  byParent?: number;
};
/**
 * The same questions as the bars, counted right and not: one number means one thing everywhere.
 * An answer that is not marked yet is neither, so it is counted apart and never looks wrong.
 */
export function countedOf(work: readonly Omit<DayWork, "day" | "subject">[]): Counted {
  const sum = (k: keyof Omit<DayWork, "day" | "subject">) =>
    work.reduce((n, w) => n + (w[k] ?? 0), 0);
  const leftOut = sum("leftOut");
  const byParent = sum("byParent");
  return {
    ...(leftOut > 0 && { leftOut }),
    ...(byParent > 0 && { byParent }),
    own: { right: sum("right"), of: sum("alone") - sum("unmarked") },
    helped: { right: sum("helpedRight"), of: sum("helped") - sum("helpedUnmarked") },
    after: sum("after"),
    unmarked: sum("unmarked") + sum("helpedUnmarked"),
    kinds: {
      taught: { right: sum("taughtRight"), of: sum("taught") },
      later: { right: sum("laterRight"), of: sum("later") },
      unsure: sum("unsure"),
    },
  };
}

/** So many finished tests the dashboard names; the test pages list them all. */
export const FINISHED_SHOWN = 5;
