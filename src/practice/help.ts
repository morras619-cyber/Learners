/**
 * Help, then try again (Stage 49a): what happens after a wrong first answer in practice.
 *
 * 1. "again": a hint (or, in maths, "Show me how" with a similar example) and the SAME question
 *    again, with the wrong choice greyed out.
 * 2. "twin": if the second try is wrong too (or a second try would just be a guess), the app
 *    explains the question and gives a TWIN: the same kind of question, new numbers or another
 *    question on the same objective, to try alone.
 * 3. If the twin is wrong as well: the answer and its explanation, kindly. The ladder ends.
 *
 * Only the first try is evidence of what the child can do alone (mastery, levels, reports, XP
 * all use the first try, exactly as before). Tries after help are stored apart (help_tries).
 * The right answer never reaches the child's phone while a try is still open.
 *
 * These are pure rules; src/practice/session.ts applies them.
 */
import { stableText } from "@/lib/stable-text";
import type { Variant } from "./session";

export type HelpStep = "again" | "twin";

/** Tap formats answered with one tap: a wrong choice can be greyed out. */
export const ONE_TAP_FORMATS = ["choose_one", "best_explanation", "word_bank", "true_false"];

/** The open help step of a session (kept in the session's plan, on the server only). */
export type PendingHelp = {
  /** The question whose first try was wrong. */
  index: number;
  step: HelpStep;
  /** Step "again": the wrong first choice (an option key, or a choice's position in maths). */
  ruledOut: string[];
  /** Step "again": the child opened "Show me how" (maths). */
  exampleShown?: boolean;
  /** Step "twin": the twin question, with its answer (never sent to the phone). */
  twin?: { questionId: string; authoredKey?: string; templateKey?: string } & Variant;
};

/** Activities with help after a wrong answer. Memory and mastery challenges have none (49b). */
export const helpAllowed = (plan: { noHints?: boolean }) => !plan.noHints;

/**
 * The key a one-tap wrong answer rules out, or null when this kind of answer cannot be greyed
 * out (typed numbers, choose all, order, match, spelling, make the word).
 */
export function ruledOutKey(item: Variant, answer: string): string | null {
  if (item.type === "multiple_choice") return answer;
  if (item.type === "tap" && item.tap && ONE_TAP_FORMATS.includes(item.tap.format)) return answer;
  return null;
}

/** How many answers are still possible to tap, or null when there is no fixed list. */
function choicesLeft(item: Variant, ruledOut: string[]): number | null {
  if (item.type === "multiple_choice") return (item.choices?.length ?? 0) - ruledOut.length;
  if (item.type === "tap" && item.tap) {
    const n = item.tap.options.length;
    if (ONE_TAP_FORMATS.includes(item.tap.format)) return n - ruledOut.length;
    // Two things to put in order, or two pairs to match: the only other answer is the right one.
    if (item.tap.format === "order" || item.tap.format === "match") return n <= 2 ? 1 : null;
  }
  return null;
}

/**
 * After a wrong first try: "again" when trying the same question once more still needs
 * thinking, "twin" when it would only be a guess (true or false, or one choice left).
 */
export function firstHelpStep(item: Variant, ruledOut: string[]): HelpStep {
  const left = choicesLeft(item, ruledOut);
  return left !== null && left <= 1 ? "twin" : "again";
}

/** What the help ladder says about a try, as recorded (help_tries.help). */
export type HelpKind = "hint" | "example" | "none" | "explanation";

/** The help the child had before a try at this step. */
export function helpBefore(item: Variant, pending: PendingHelp): HelpKind {
  if (pending.step === "twin") return "explanation";
  if (pending.exampleShown) return "example";
  return item.type === "tap" && item.tap?.hint ? "hint" : "none";
}

/**
 * Is a question made by code a fair twin, not the same question in disguise? It must always be
 * a different question (other words or another picture). How strict the rest is:
 * - 2: a different answer, and not one of the original's choices (tapping the same place, or
 *   the choice just shown as right, cannot win);
 * - 1: a different answer;
 * - 0: only a different question (some kinds have few answers, e.g. "odd or even").
 * The caller tries the strictest first and relaxes only when no such twin turns up.
 */
export function isFairTwin(original: Variant, twin: Variant, strictness: 0 | 1 | 2): boolean {
  const sameQuestion =
    twin.prompt === original.prompt && stableText(twin.visual) === stableText(original.visual);
  if (sameQuestion) return false;
  if (strictness >= 1 && twin.answer === original.answer) return false;
  if (strictness >= 2 && original.choices?.includes(twin.answer)) return false;
  return true;
}

/** How strict to be on try number `n` of `tries` (most strict first). */
export const twinStrictness = (n: number, tries: number): 0 | 1 | 2 =>
  n < tries / 2 ? 2 : n < (tries * 3) / 4 ? 1 : 0;
