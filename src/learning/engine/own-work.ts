/**
 * Which first tries of one journey sitting were the child's own, unaided work: the one rule
 * (src/learning/independence.ts), as brain.ts applies it. Guided practice is a supported
 * activity ("teaching, never proof", types.ts); a hint offered or opened, a worked example in
 * the sitting, teaching earlier in the same sitting, or a question asked before (repeat) also
 * makes a first try supported. Help tries are not attempts here.
 */
import { independence } from "@/learning/independence";

type PlanItem = {
  purpose?: string;
  hintBefore?: boolean;
  exampleShown?: boolean;
  repeat?: boolean;
};
export type SittingPlan = {
  items?: PlanItem[];
  scene?: { done?: boolean } | null;
  example?: unknown;
  extra?: boolean;
};
export type FirstTry = { questionIndex: number; hintShown: boolean; shown: unknown };

/** Teaching shown in the sitting, exposure included: an answer after it is never "alone". */
export const teachingShownIn = (plan: SittingPlan): boolean =>
  !!plan.scene?.done || (plan.items ?? []).some((i) => i.purpose === "after-explain");

export function ownWork(plan: SittingPlan, a: FirstTry): boolean {
  const item = plan.items?.[a.questionIndex];
  const shown = (a.shown ?? {}) as { exampleShown?: boolean };
  return independence({
    attempt: "first",
    hintBefore: a.hintShown || !!item?.hintBefore,
    exampleBefore: !!shown.exampleShown || !!item?.exampleShown || !!plan.example,
    supportedActivity: !item || item.purpose === "practice" || item.purpose === "extra-practice",
    familiar: !!item?.repeat,
    afterTeaching: teachingShownIn(plan),
  }).independent;
}
