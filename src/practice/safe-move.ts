/** The tip after a first mistake (DRAFT, like the lessons it comes from). */
import { firstMove, turnsToYou } from "./first-move";
import { showsAnswer } from "./how-to/own-answer";
import type { Step } from "./tutor";

/** The first move for a child who may still try again: none at all if it says their answer. */
export function safeMove(steps: Step[], own: { prompt: string; answer: string }): string | null {
  // Usually the last step; a second one can follow it ("Not enough for one more round? Stop.").
  const yours = steps.slice(-2).find((s) => turnsToYou(s.say)) ?? steps[steps.length - 1];
  const move = firstMove(yours.say);
  // The lessons do not check their last step for the answer, so this line is checked by itself.
  const line = { prompt: move, answer: "", steps: [], another: [] };
  return showsAnswer(line, { ...own, says: [] }) ? null : move;
}
