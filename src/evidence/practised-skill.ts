/**
 * ONE SKILL IN EVERYDAY PRACTICE, for any subject (UEI3, section 4 of the specification). IN
 * SIMULATION ONLY: whether ordinary practice may say this to anybody is open (question 609), so
 * nothing in the app reads this file (practised-skill.test.ts checks that).
 *
 * It decides nothing of its own. What an answer may count for: the contract (classes.ts). Whether
 * there is a difficulty: the existing rule (difficultyIn). How many questions a later check needs:
 * the existing rule (RULES.retention). Which skill a question belongs to: one reviewed list, kept
 * with the questions and never with the answers. Pure: no database.
 */
import { z } from "zod";
import { RULES } from "@/diagnosis/evidence";
import { difficultyIn, type EvidenceAnswer } from "./child";
import { EVIDENCE_RULES, mayCountFor, newerAgainst, once } from "./classes";

const text = z.string().trim().min(1);
export const practisedSkillSchema = z
  .strictObject({
    skill: text,
    version: z.int().positive(),
    /** Nobody but a teacher can make it more than a proposal. */
    status: z.enum(["draft", "teacher-reviewed"]),
    /** One subject. A home language and the same language as a second one are never pooled. */
    subject: text,
    /** Per objective its questions: the authored ids. */
    objectives: z.record(text, z.array(text).min(1)),
  })
  .refine(
    (s) => {
      const all = Object.values(s.objectives).flat();
      return all.length > 0 && new Set(all).size === all.length;
    },
    { message: "a question belongs to one objective, once" },
  );
export type PractisedSkill = z.infer<typeof practisedSkillSchema>;

export type SkillConclusion = {
  skill: string;
  says: "still_hard" | "not_known";
  /** Everyday practice never shows why. */
  reason: "not_known";
  rules: typeof EVIDENCE_RULES;
  /** The stored answers it was read from. */
  from: string[];
  /** Newer answers of the child's own that go against it. */
  but: string[];
};

/** `evidence`: one child's, oldest first, as the one reader gives it. */
export function practisedSkill(
  evidence: readonly EvidenceAnswer[],
  skill: PractisedSkill,
): SkillConclusion {
  const questions = new Set(Object.values(skill.objectives).flat());
  const read = once(evidence).filter(
    (a) =>
      a.kind === "practice" &&
      a.subject === skill.subject &&
      a.question !== null &&
      questions.has(a.question) &&
      !a.seenBefore &&
      mayCountFor(a).difficulty !== "not_known",
  );
  // Over the whole skill, and on each objective alone: one way of spelling can be right on every
  // question of one objective and wrong on all of another.
  const hard = (xs: readonly EvidenceAnswer[]) =>
    [xs, ...Map.groupBy(xs, (a) => a.objectiveId).values()].some(
      (some) => difficultyIn(some, false) === "established",
    );
  const still = hard(read);
  return {
    skill: skill.skill,
    says: still ? "still_hard" : "not_known",
    reason: "not_known",
    rules: EVIDENCE_RULES,
    from: read.map((a) => a.id),
    but: still ? newerAgainst(read, hard, true).map((a) => a.id) : [],
  };
}

/**
 * The questions this child has not been shown yet, one objective after the other, so that whatever
 * is taken from the front is drawn from all of them. `shown`: everything ever on the child's screen,
 * also after help and in tests.
 */
export function newQuestions(skill: PractisedSkill, shown: ReadonlySet<string>): string[] {
  const left = Object.values(skill.objectives).map((ids) => ids.filter((id) => !shown.has(id)));
  return Array.from({ length: Math.max(...left.map((ids) => ids.length)) }, (_, i) =>
    left.flatMap((ids) => (i < ids.length ? [ids[i]] : [])),
  ).flat();
}

export type LaterCheck =
  | { ask: string[] }
  | {
      /** None left at all; fewer than the rule needs; or enough, but not from enough objectives. */
      refused: "no_new_question" | "too_few_new_questions" | "not_across_objectives";
      left: number;
    };

/**
 * The questions for a later check, or an honest no. A question met before would only show that the
 * child remembers the answer, so without enough new ones, drawn across the objectives, nothing is asked and
 * nothing may be said about remembering.
 */
export function laterCheckFor(skill: PractisedSkill, shown: ReadonlySet<string>): LaterCheck {
  const left = newQuestions(skill, shown);
  const ask = left.slice(0, RULES.retention.questions);
  const from = Object.values(skill.objectives);
  const drawn = from.filter((ids) => ids.some((id) => ask.includes(id))).length;
  if (left.length === 0) return { refused: "no_new_question", left: 0 };
  if (ask.length < RULES.retention.questions)
    return { refused: "too_few_new_questions", left: left.length };
  if (drawn < Math.min(ask.length, from.length))
    return { refused: "not_across_objectives", left: left.length };
  return { ask };
}
