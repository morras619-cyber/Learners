/**
 * THE IDEAS behind Grade 6 fractions (Stage 49b-2, plan section 3.2).
 *
 * DRAFT, for a qualified Grade 6 Mathematics teacher to check for accuracy and completeness
 * (founder decision 1; docs/review/stage-49b-teacher-review.md sections A and B). Nothing here
 * reaches a child or a parent until that review (plan 8.4).
 *
 * Teaching is organised by IDEA, not by mix-up. A mix-up can come from MORE THAN ONE idea:
 * `main` is the first guess, `also` lists other ideas it may come from. A diagnostic question
 * (an idea check) tries to tell them apart; this file never decides which one it is.
 */
import { MISCONCEPTIONS, type Misconception } from "@/diagnosis/generators";
import type { Category } from "@/diagnosis/evidence";

export const IDEAS = ["I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8"] as const;
export type Idea = (typeof IDEAS)[number];

/** Names for developers and the review document (child wording comes in part 49b-3). */
export const IDEA_NAMES: Record<Idea, string> = {
  I1: "What the top and bottom numbers mean",
  I2: "Same amount, different pieces (equivalence)",
  I3: "Only same-size pieces can be added or taken away",
  I4: "A mixed number is wholes and parts",
  I5: "A fraction of an amount",
  I6: "Per cent means out of 100",
  I7: "A part of the whole, not part to part",
  I8: "What the story asks (word problems)",
};

/** Ideas about what a fraction MEANS: case B ("the meaning is not there yet") rests on these. */
export const MEANING_IDEAS: readonly Idea[] = ["I1", "I7"];

/**
 * The more basic idea goes first when a check cannot tell two apart (plan 5.3): the order here.
 * I1 underlies the others; I8 (the story) comes last.
 */
export const BASIC_FIRST: readonly Idea[] = ["I1", "I7", "I2", "I3", "I4", "I5", "I6", "I8"];

export type IdeaLink = { main: readonly Idea[]; also: readonly Idea[] };

/** Every mix-up's possible ideas (plan 3.2; teacher review section B). */
export const MIX_UP_IDEAS: Record<Misconception, IdeaLink> = {
  ADDS_TOPS_AND_BOTTOMS: { main: ["I1"], also: ["I3", "I7"] },
  WHOLE_NUMBER_THINKING: { main: ["I1"], also: [] },
  FRACTION_UPSIDE_DOWN: { main: ["I1"], also: ["I5"] },
  EQUIV_ADDS_SAME_NUMBER: { main: ["I2"], also: [] },
  EQUIV_CHANGES_ONE_PART: { main: ["I2"], also: [] },
  NO_COMMON_DENOMINATOR: { main: ["I3"], also: ["I2"] },
  MIXED_DROPS_WHOLE: { main: ["I4"], also: [] },
  MIXED_SUBTRACTS_BACKWARDS: { main: ["I4"], also: [] },
  MIXED_CONVERSION: { main: ["I4"], also: [] },
  OF_DIVIDES_ONLY: { main: ["I5"], also: [] },
  OF_MULTIPLIES_BY_BOTTOM: { main: ["I5"], also: [] },
  OF_SWAPS_NUMBERS: { main: ["I5"], also: ["I1"] },
  PERCENT_FROM_DIGITS: { main: ["I6"], also: ["I1"] },
  PERCENT_AS_PLAIN_NUMBER: { main: ["I6"], also: [] },
  PART_TO_PART: { main: ["I7"], also: ["I1"] },
  STOPS_AFTER_FIRST_STEP: { main: ["I8"], also: [] },
  ANSWERS_A_DIFFERENT_QUESTION: { main: ["I8"], also: [] },
  WRONG_OPERATION: { main: ["I8"], also: [] },
};

/**
 * "How did you work it out?" choices, as codes (plan 4.1). The child-language wording is
 * written in part 49b-3. A reason only STARTS an idea being checked: it never confirms anything.
 */
export const REASON_IDEAS = {
  added_tops_and_bottoms: ["I1", "I3"],
  kept_the_bottom_number: ["I3", "I2"],
  counted_pieces: ["I1"],
  bigger_number_is_bigger: ["I1"],
  thought_about_piece_size: [],
  divided_by_bottom: ["I5"],
  multiplied_by_bottom: ["I5"],
  made_bottoms_same: [],
  wrote_the_digits_as_percent: ["I6", "I1"],
  worked_with_fraction_part: ["I4"],
  used_first_numbers_i_saw: ["I8"],
  guessed: [],
  /**
   * Founder decision 271 (22 December 2026): "I'm not sure", offered with the check-up reason
   * question. Points to no idea and is counted by nothing (docs/open-questions.md).
   */
  not_sure: [],
  /**
   * Decision 271 review (F1): neutral check-up choices that describe what the child did without
   * hinting which way is right. They point to no idea (observation only).
   */
  looked_at_top_numbers: [],
  looked_at_bottom_numbers: [],
  pictured_it: [],
  another_way: [],
} as const satisfies Record<string, readonly Idea[]>;
export type ReasonCode = keyof typeof REASON_IDEAS;
/** What the child chose; "skipped" is kept only so the question is not asked again soon. */
export type ReasonChosen = ReasonCode | "skipped";

export function isMixUp(code: string): code is Misconception {
  return (MISCONCEPTIONS as readonly string[]).includes(code);
}

export type Candidate = { idea: Idea; why: "main" | "also" | "reason" | "story" };

/**
 * The POSSIBLE ideas behind one wrong answer (plan 5.1 step 2), most likely first: the main
 * ideas of every mix-up the answer fits, then the also-possible ones, then ideas the child's
 * reason points to, then the story (I8) for a word problem. Each idea appears once.
 */
export function possibleIdeas(
  mixUps: readonly string[],
  category: Category,
  reason?: ReasonChosen,
): Candidate[] {
  const out: Candidate[] = [];
  const add = (idea: Idea, why: Candidate["why"]) => {
    if (!out.some((c) => c.idea === idea)) out.push({ idea, why });
  };
  const known = mixUps.filter(isMixUp);
  for (const m of known) for (const i of MIX_UP_IDEAS[m].main) add(i, "main");
  for (const m of known) for (const i of MIX_UP_IDEAS[m].also) add(i, "also");
  if (reason && reason !== "skipped") for (const i of REASON_IDEAS[reason]) add(i, "reason");
  if (category === "application") add("I8", "story");
  return out;
}
