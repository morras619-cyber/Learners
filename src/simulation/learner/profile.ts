/**
 * SYNTHETIC LEARNER SIMULATION (S1), part 1 of 4: the learner generator.
 *
 * A simulated learner is a COMBINATION of independent settings, never a fixed type:
 *   - a grade (1-12; Learners itself only has content for 1-7),
 *   - ten developmental dimensions, each at a discrete level (low, mid, high), which are NOT
 *     derived from grade: a Grade 3 learner can have high abstract reasoning,
 *   - behaviour dials (beliefs, memorising, guessing, other valid answer forms, forgetting,
 *     careless slips).
 *
 * Everything here is made up for testing. No real child, account or record is involved.
 * Every rule about how a setting changes behaviour is a DECLARED ASSUMPTION (see learner.ts),
 * not a fact about children.
 *
 * Boundary (checked by a test): nothing in src/simulation/learner imports the Learners code
 * being tested. The learner reads questions and solves them with its own beliefs.
 */
import { z } from "zod";

export const LEVELS = ["low", "mid", "high"] as const;
export type Level = (typeof LEVELS)[number];

/** The founder's ten developmental dimensions (9 December 2026). */
export const DIMENSIONS = [
  "reading", // reading comprehension: understanding written instructions
  "vocabulary", // familiarity with subject words
  "abstract", // abstract reasoning: working with symbols beyond concrete examples
  "workingMemory", // holding several steps in mind
  "writtenExpression", // writing down an answer the way it was meant
  "verbalReasoning", // reasoning about statements ("Ayanda says ... Is that right?")
  "conceptual", // understanding why something works
  "procedural", // carrying out a learned method
  "transfer", // using knowledge in a different context (stories, new forms)
  "independence", // working without help
] as const;
export type Dimension = (typeof DIMENSIONS)[number];

/** Mistaken beliefs the learner can hold, named with Learners' mix-up vocabulary so results can be
 * compared. The learner's OWN code computes what each belief produces (beliefs.ts). */
export const BELIEFS = [
  "ADDS_TOPS_AND_BOTTOMS",
  "WHOLE_NUMBER_THINKING",
  "OF_MULTIPLIES_BY_BOTTOM",
  "EQUIV_ADDS_SAME_NUMBER",
  "PERCENT_AS_PLAIN_NUMBER",
  "MIXED_SUBTRACTS_BACKWARDS",
] as const;
export type Belief = (typeof BELIEFS)[number];

/** Which Grade 6 skill each belief belongs to (where it shows first). */
export const BELIEF_SKILL: Record<Belief, string> = {
  ADDS_TOPS_AND_BOTTOMS: "FR6-ADDSUB",
  WHOLE_NUMBER_THINKING: "FR6-COMPARE",
  OF_MULTIPLIES_BY_BOTTOM: "FR6-OF",
  EQUIV_ADDS_SAME_NUMBER: "FR6-EQUIV",
  PERCENT_AS_PLAIN_NUMBER: "FR6-PERCENT",
  MIXED_SUBTRACTS_BACKWARDS: "FR6-MIXED",
};

const level = z.enum(LEVELS);

export const profileSchema = z.object({
  id: z.string().min(1),
  /** Why this learner exists (for the report). */
  note: z.string().default(""),
  grade: z.number().int().min(1).max(12),
  dims: z.object(
    Object.fromEntries(DIMENSIONS.map((d) => [d, level])) as Record<Dimension, typeof level>,
  ),
  /** Mistaken beliefs held (each on its own skill). */
  beliefs: z.array(z.enum(BELIEFS)).default([]),
  /** Remembers answers to questions it has seen, without understanding new ones. */
  memoriser: z.boolean().default(false),
  /** When it does not know: guess (true) or tap "not sure" (false). */
  guesser: z.boolean().default(false),
  /** Writes right answers in other valid forms (6/8, 5/4, 1 2/4) instead of the simplest. */
  altForms: z.boolean().default(false),
  /** Careless slips on top of what procedural fluency gives. */
  careless: z.boolean().default(false),
  /** Days without practice after which understanding fades; null = does not forget. */
  forgetsAfterDays: z.number().int().min(1).nullable().default(null),
  /** Help (hints) lets it drop a mistaken belief for good (a declared learning rule). */
  learnsFromHelp: z.boolean().default(false),
  /** Skills this learner was never taught (gaps). */
  notTaught: z.array(z.string()).default([]),
});
export type Profile = z.infer<typeof profileSchema>;

/** What the learner TRULY is on one skill: the ground truth the evaluator compares with. Worked out
 * from the settings only, never from anything Learners concludes. */
export type SkillTruth = {
  skill: string;
  /** understands: knows why and how; procedure: knows the steps only; belief: holds a named
   * mistaken belief here; gap: not taught or neither concept nor procedure. */
  state: "understands" | "procedure" | "belief" | "gap";
  belief: Belief | null;
  /** Could do new questions of this skill alone, in other forms (the founder's proof of learning). */
  capableAlone: boolean;
  readingLimited: boolean;
  vocabularyLimited: boolean;
  memoriser: boolean;
  guesser: boolean;
  forgets: boolean;
  slipsOften: boolean;
};

export function skillTruth(p: Profile, skill: string): SkillTruth {
  const belief = p.beliefs.find((b) => BELIEF_SKILL[b] === skill) ?? null;
  const c = p.dims.conceptual;
  const pr = p.dims.procedural;
  let state: SkillTruth["state"];
  if (p.notTaught.includes(skill)) state = "gap";
  else if (belief) state = "belief";
  else if (c !== "low" && pr !== "low") state = "understands";
  else if (pr !== "low") state = "procedure";
  else state = "gap";
  const memoriser = p.memoriser;
  return {
    skill,
    state,
    belief,
    capableAlone:
      state === "understands" &&
      !memoriser &&
      p.dims.transfer !== "low" &&
      p.dims.independence !== "low",
    readingLimited: p.dims.reading === "low",
    vocabularyLimited: p.dims.vocabulary === "low",
    memoriser,
    guesser: p.guesser,
    forgets: p.forgetsAfterDays !== null,
    slipsOften: p.careless || p.dims.procedural === "low",
  };
}
