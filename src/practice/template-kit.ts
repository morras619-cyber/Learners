/**
 * The building blocks every question template uses. Templates live in src/practice/templates.ts
 * (the Grade 4 originals) and src/practice/maths/ (Stage 23); this file has no templates itself.
 */
import type { BoardModel } from "./board";
import { z } from "zod";
import type { Rng } from "./numbers";
import { shuffle } from "./numbers";
import type { Visual } from "./visuals";
import type { Messages } from "@/i18n/en";

/**
 * A moving picture for one "Show me how" step (src/components/kids/anim/). Each kind is drawn
 * from these numbers alone, and plays when the step opens.
 */
export type Anim =
  /**
   * Equivalent fractions: n/d, each part cut into k smaller parts, so n/d = (n*k)/(d*k).
   * Phase 1 shows the question; phase 2 cuts the parts, counts them and fills the box.
   */
  { kind: "equivalent"; n: number; d: number; k: number; missing: "top" | "bottom"; phase: 1 | 2 };

/** One step of a simple "Show me how": a sentence, optionally a sum, a picture or a motion. */
export type TutorLine = { say: string; show?: string; visual?: Visual; anim?: Anim };

/**
 * The numbers behind a question, so the tutor (tutor.ts) can show how to work it out. Kept on
 * the server with the answer; never sent to the child's screen before they answer.
 */
export type Facts =
  | { kind: "count-on"; seq: number[]; step: number; forwards: boolean }
  | { kind: "compare-numbers"; a: number; b: number; bigger: boolean }
  | { kind: "odd-even"; n: number }
  | { kind: "place-value"; n: number; digit: number; place: number; words?: boolean }
  | { kind: "round-off"; n: number; unit: number; below: number; above: number }
  | { kind: "missing-addend"; a: number; total: number }
  | { kind: "add-zero"; n: number; zeroFirst: boolean }
  | { kind: "add"; a: number; b: number }
  | { kind: "subtract"; a: number; b: number }
  | { kind: "multiply"; a: number; b: number }
  | { kind: "multiple-of"; d: number; answer: number }
  | { kind: "factor-of"; n: number; answer: number }
  | { kind: "divide"; n: number; d: number; q: number }
  | { kind: "add-fractions"; a: number; b: number; d: number }
  /** Stage 23 templates: the explanation written as steps when the question is made. */
  | { kind: "steps"; steps: TutorLine[] };

type Common = {
  prompt: string;
  workedStep: string;
  visual?: Visual;
  facts: Facts;
  /**
   * Smart Teaching Board: the question's steps from its own numbers (src/practice/board.ts).
   * Server only, like the answer; checked against the answer before it is ever offered.
   */
  board?: BoardModel;
};

export type GeneratedQuestion =
  | ({ type: "numeric"; answer: number } & Common)
  | ({ type: "multiple_choice"; choices: string[]; answer: string /* one of choices */ } & Common);

export type Template<P extends z.ZodType> = {
  type: "numeric" | "multiple_choice";
  /** Plain description for admins. */
  description: string;
  params: P;
  /** `m`: the words in the child's language. Random choices never depend on the language. */
  generate: (params: z.infer<P>, rng: Rng, m: Messages) => GeneratedQuestion;
  /**
   * Settings for difficulty levels 1 and 2 (level 3 always uses the ATP settings). Must never go
   * past the ATP settings. Without it, a plain min/max range is made smaller (levels.ts).
   */
  easier?: (params: z.infer<P>, level: 1 | 2) => z.infer<P>;
};

export const define = <P extends z.ZodType>(t: Template<P>) => t;

export const range = z
  .object({ min: z.number().int().min(0), max: z.number().int().positive() })
  .refine((r) => r.min < r.max, { error: "min must be below max" });

/** Multiple-choice options: the answer plus distinct wrong options, shuffled. */
export function choicesWith(rng: Rng, answer: string, wrong: string[], count = 4): string[] {
  const distinct = [...new Set(wrong.filter((w) => w !== answer))];
  return shuffle(rng, [answer, ...shuffle(rng, distinct).slice(0, count - 1)]);
}
