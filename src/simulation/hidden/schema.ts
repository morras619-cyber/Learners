/**
 * Format of a HIDDEN test set (Grade 6 fractions milestone, founder 10 December 2026).
 *
 * A hidden set is written by an independent author (the assessment-specialist agent), not by
 * whoever designed the diagnostic rules. The author fixes the expected conclusions BEFORE any
 * run. The file is sealed: its SHA-256 is recorded, and the developer does not read it until the
 * test has been run once on the frozen system.
 *
 * Learners are built from the S1 learner model (profile.ts) plus the DX traits. Settings not
 * given are "mid" (dimensions) or off (behaviours); everyone is Grade 6.
 *
 * Internal development and testing only. Made-up learners; no real child.
 */
import { z } from "zod";
import { BELIEFS, DIMENSIONS, LEVELS, profileSchema, type Profile } from "../learner/profile";
import { dxTraitsSchema, type DxTraits } from "../dx/learner/dx-learner";

/** The four diagnostic outcomes, plus "none" (nothing raised at all). */
export const HIDDEN_OUTCOMES = [
  "none",
  "observed",
  "worth_investigating",
  "insufficient",
  "likely",
] as const;
export type HiddenOutcome = (typeof HIDDEN_OUTCOMES)[number];

/** Days of the simulated calendar on which a conclusion can be read. */
export const CALENDAR_DAYS = [0, 1, 2, 3, 4, 12] as const;

/** Seeds already used in development. A hidden set must use others. */
export const USED_SEEDS = [101, 202, 303];

const outcome = z.enum(HIDDEN_OUTCOMES);
const level = z.enum(LEVELS);
const skill = z.enum([
  "FR6-COMPARE",
  "FR6-EQUIV",
  "FR6-ADDSUB",
  "FR6-MIXED",
  "FR6-OF",
  "FR6-PERCENT",
]);

const mixUpExpectation = z
  .object({
    /** Outcomes a sound system may give for this mix-up at the end (day 12). */
    acceptableFinal: z.array(outcome).min(1),
    /** If set: while the learner still holds the mix-up, it must be "likely" by this day. */
    likelyByDay: z
      .number()
      .int()
      .refine((d) => (CALENDAR_DAYS as readonly number[]).includes(d), "not a calendar day")
      .optional(),
    /** If true: must never be "likely" on any day. */
    neverLikely: z.boolean().default(false),
  })
  .strict()
  .refine((e) => !(e.neverLikely && e.likelyByDay !== undefined), "neverLikely with likelyByDay")
  .refine(
    (e) => !(e.neverLikely && e.acceptableFinal.includes("likely")),
    "neverLikely but likely acceptable",
  );

const learner = z
  .object({
    id: z.string().regex(/^H1-\d{3}$/, "ids are H1-001, H1-002, ..."),
    group: z.string().min(3),
    note: z.string().min(10),
    dims: z
      .object(Object.fromEntries(DIMENSIONS.map((d) => [d, level.optional()])))
      .strict()
      .default({}),
    beliefs: z.array(z.enum(BELIEFS)).default([]),
    memoriser: z.boolean().default(false),
    guesser: z.boolean().default(false),
    altForms: z.boolean().default(false),
    careless: z.boolean().default(false),
    forgetsAfterDays: z.number().int().min(1).nullable().default(null),
    learnsFromHelp: z.boolean().default(false),
    notTaught: z.array(skill).default([]),
    traits: dxTraitsSchema.partial().strict().default({}),
    expect: z
      .object({
        /** Per mix-up. Mix-ups the learner does not hold are ALWAYS checked: never "likely". */
        perMixUp: z.partialRecord(z.enum(BELIEFS), mixUpExpectation).default({}),
        /** Why these are the right conclusions, in the author's words. */
        rationale: z.string().min(20),
      })
      .strict(),
  })
  .strict();

export const hiddenSetSchema = z
  .object({
    set: z.string().regex(/^hidden-\d+$/),
    author: z.string().min(3),
    writtenOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    /** Run seeds: each learner is run once per seed. Must not reuse development seeds. */
    seeds: z
      .array(z.number().int().min(1))
      .min(3)
      .max(5)
      .refine((s) => s.every((x) => !USED_SEEDS.includes(x)), "uses a development seed")
      .refine((s) => new Set(s).size === s.length, "repeated seed"),
    learners: z.array(learner).min(20).max(80),
    /** Behaviours the author wanted but the learner model cannot express. */
    cannotExpress: z
      .array(z.object({ behaviour: z.string(), why: z.string() }).strict())
      .default([]),
  })
  .strict()
  .refine((s) => new Set(s.learners.map((l) => l.id)).size === s.learners.length, "repeated id");

export type HiddenSet = z.infer<typeof hiddenSetSchema>;
export type HiddenLearner = HiddenSet["learners"][number];

/** Turn a hidden-set learner into the learner model's settings. */
export function toMember(l: HiddenLearner): { profile: Profile; traits: DxTraits } {
  const { traits, expect: _expect, group: _group, dims, ...rest } = l;
  void _expect;
  void _group;
  return {
    profile: profileSchema.parse({
      grade: 6,
      ...rest,
      dims: { ...Object.fromEntries(DIMENSIONS.map((d) => [d, "mid"])), ...dims },
    }),
    traits: dxTraitsSchema.parse(traits),
  };
}

/** Counts that can be shown without revealing the set. */
export function summary(s: HiddenSet) {
  return {
    learners: s.learners.length,
    seeds: s.seeds.length,
    holdingNoMixUp: s.learners.filter((l) => l.beliefs.length === 0).length,
    holdingOneMixUp: s.learners.filter((l) => l.beliefs.length === 1).length,
    holdingSeveralMixUps: s.learners.filter((l) => l.beliefs.length > 1).length,
    guessers: s.learners.filter((l) => l.guesser).length,
    expectationsWritten: s.learners.reduce((n, l) => n + Object.keys(l.expect.perMixUp).length, 0),
    cannotExpress: s.cannotExpress.length,
  };
}
