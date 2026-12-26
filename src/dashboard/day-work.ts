/**
 * The questions of each day in counts: how many the child did alone (and how many of those were
 * right) and how many with help. "Alone" is the one independence rule, already decided on each
 * answer (own-work.ts, independence.ts): nothing is judged here. A question counts once, on its
 * first try; tries after help are left out, so an answer given with help is never counted as alone.
 */
import type { Tally } from "./parent-progress";
import { saDay } from "@/diagnosis/evidence";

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
};
type Answered = { at: Date; subject: string; own: boolean; correct: boolean | null; again?: true };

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
    };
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
    by.set(key, w);
  }
  return [...by.values()].sort((a, b) => a.day.localeCompare(b.day));
}

export type Counted = Tally & { unmarked: number };
/**
 * The same questions as the bars, counted right and not: one number means one thing everywhere.
 * An answer that is not marked yet is neither, so it is counted apart and never looks wrong.
 */
export function countedOf(work: readonly Omit<DayWork, "day" | "subject">[]): Counted {
  const sum = (k: keyof Omit<DayWork, "day" | "subject">) => work.reduce((n, w) => n + w[k], 0);
  return {
    own: { right: sum("right"), of: sum("alone") - sum("unmarked") },
    helped: { right: sum("helpedRight"), of: sum("helped") - sum("helpedUnmarked") },
    after: sum("after"),
    unmarked: sum("unmarked") + sum("helpedUnmarked"),
  };
}
