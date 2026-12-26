/**
 * DRAFT "Show me how" lessons that teach how, not only what to find (founder, 25 December 2026).
 * Five question kinds only, shown to the founder for feedback BEFORE any wider rollout. Every
 * other kind keeps its lesson from the template. Do not add kinds here without that approval.
 *
 * A lesson is a fresh, smaller example. It never uses the child's own answer; the last step goes
 * back to the child's question and says how to start, not what the answer is.
 */
import type { Step } from "../tutor";
import { showsAnswer } from "./own-answer";
import { howToAddSubtract } from "./add-subtract";
import { howToFractions } from "./fractions";
import type { HowTo, Setting } from "./kit";
import { howToNeighbours } from "./neighbours";
import { howToOrder } from "./order";
import { howToStory } from "./story";

const DRAFTS: Record<string, (s: Setting) => HowTo | null> = {
  "order-numbers": howToOrder,
  "number-neighbours": howToNeighbours,
  "add-subtract-within": howToAddSubtract,
  "add-subtract-fractions": howToFractions,
  "word-problem": howToStory,
};
export const HOW_TO_KINDS = Object.keys(DRAFTS);

const calm = (steps: Step[]): Step[] =>
  steps.map((s, i) => ({ ...s, mood: i === steps.length - 1 ? "happy" : "thinking" }));

/** The draft lesson for this kind of question, or null: then the template's own lesson is used. */
export function howToLesson(templateKey: string, s: Setting): HowTo | null {
  const make = Object.hasOwn(DRAFTS, templateKey) ? DRAFTS[templateKey] : null;
  if (!make) return null;
  // Never the child's own question, or their answer anywhere in the example: try other numbers.
  for (let i = 0; i < 40; i++) {
    const x = make(s);
    if (x && x.prompt !== s.own.prompt && !showsAnswer(x, s.own))
      return { ...x, steps: calm(x.steps), another: calm(x.another) };
  }
  return null;
}
