/**
 * What a parent sees of one marked answer. It only names the marks that were already given: all of
 * them, none, some (a written answer), or none yet because it waits for the parent.
 */
export const ANSWER_STATES = ["right", "wrong", "partly", "waiting", "none"] as const;
export type AnswerState = (typeof ANSWER_STATES)[number];
export type Tally = Record<AnswerState, number>;

export function answerState(a: { correct: boolean; marksAwarded: number | null }): AnswerState {
  if (a.marksAwarded === null) return "waiting";
  if (a.correct) return "right";
  return a.marksAwarded > 0 ? "partly" : "wrong";
}

/** How many of each; `total`: of so many questions, so that the rest was not answered. */
export function tallyOf(states: readonly AnswerState[], total = states.length): Tally {
  const n = (s: AnswerState) => states.filter((x) => x === s).length;
  return {
    right: n("right"),
    wrong: n("wrong"),
    partly: n("partly"),
    waiting: n("waiting"),
    none: n("none") + Math.max(0, total - states.length),
  };
}
