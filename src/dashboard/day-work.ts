/**
 * The questions of each day in counts: how many the child did alone (and how many of those were
 * right) and how many with help. "Alone" is the one independence rule, already decided on each
 * answer (own-work.ts, independence.ts): nothing is judged here. A question counts once, on its
 * first try; tries after help are left out, so an answer given with help is never counted as alone.
 */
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
};
type Answered = { at: Date; subject: string; own: boolean; correct: boolean | null; again?: true };

export function workOf(answers: readonly Answered[]): DayWork[] {
  const by = new Map<string, DayWork>();
  for (const a of answers) {
    if (a.again) continue;
    const day = saDay(a.at);
    const key = `${day} ${a.subject}`;
    const w = by.get(key) ?? {
      day,
      subject: a.subject,
      alone: 0,
      right: 0,
      unmarked: 0,
      helped: 0,
    };
    if (a.own) {
      w.alone++;
      if (a.correct) w.right++;
      if (a.correct === null) w.unmarked++;
    } else w.helped++;
    by.set(key, w);
  }
  return [...by.values()].sort((a, b) => a.day.localeCompare(b.day));
}
