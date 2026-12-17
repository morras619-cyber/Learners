/**
 * Format of the TEACHING hidden set (T1, founder 10 December 2026: "Add a new hidden set,
 * written independently as before, before any engine rule is tuned").
 *
 * Written by an independent author who has not seen the teaching engine. The author sets each
 * made-up learner's hidden response to teaching, and, from their own educational judgement,
 * what a sound teaching process should conclude about that learner. The file is sealed (SHA-256)
 * and run once, after the engine is built.
 *
 * Internal development and testing only. Made-up learners; no real child.
 */
import { z } from "zod";
import { MISCONCEPTIONS } from "@/diagnosis/generators";
import { RESPONSES, type TeachProfile } from "./learner";

const yesNo = z.enum(["yes", "no"]);

export const teachLearnerSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]{2,40}$/),
    response: z.enum(RESPONSES),
    code: z.enum(MISCONCEPTIONS),
    slip: z.number().min(0).max(0.2),
    guesses: z.number().min(0).max(1),
    mixUpShows: z.number().min(0).max(1),
    stepsNeeded: z.number().int().min(2).max(8).optional(),
    forgetAfterDays: z.number().int().min(2).max(10).optional(),
    learnsWhenHelpFades: z.boolean().optional(),
    /** What a sound teaching process should conclude (the author's judgement). */
    expect: z
      .object({
        /** Within about three weeks of teaching, should the learner reach understanding alone? */
        reachesIndependent: yesNo,
        /** Should a parent or teacher be called in? */
        referral: z.enum(["needed", "not needed"]),
        /** Should Learners find that the learner forgot, and teach again? */
        forgetsAndNeedsReteaching: yesNo,
        /** From teach-4 (optional): if explanation B is tried, does B itself cause the
         * improvement (rather than the learner improving anyway)? */
        explanationBHelps: yesNo.optional(),
        note: z.string().max(400),
      })
      .strict(),
  })
  .strict();

export const teachSetSchema = z
  .object({
    set: z.string().regex(/^teach-\d+$/),
    author: z.string().min(3),
    writtenOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    seeds: z.array(z.number().int().min(1).max(1_000_000)).min(1).max(5),
    learners: z.array(teachLearnerSchema).min(20).max(120),
  })
  .strict()
  .superRefine((s, ctx) => {
    const ids = new Set<string>();
    for (const [i, l] of s.learners.entries()) {
      if (ids.has(l.id))
        ctx.addIssue({ code: "custom", path: ["learners", i, "id"], message: "repeated id" });
      ids.add(l.id);
    }
    for (const r of RESPONSES)
      if (!s.learners.some((l) => l.response === r))
        ctx.addIssue({ code: "custom", path: ["learners"], message: `no learner of type ${r}` });
  });
export type TeachSet = z.infer<typeof teachSetSchema>;
export type TeachSetLearner = z.infer<typeof teachLearnerSchema>;

/** Settings not given take these values. */
export function toProfile(l: TeachSetLearner): TeachProfile {
  return {
    id: l.id,
    response: l.response,
    code: l.code,
    slip: l.slip,
    guesses: l.guesses,
    mixUpShows: l.mixUpShows,
    stepsNeeded: l.stepsNeeded ?? 4,
    forgetAfterDays: l.forgetAfterDays ?? 5,
    learnsWhenHelpFades: l.learnsWhenHelpFades ?? false,
  };
}

/** Counts only (safe to print without revealing the set). */
export function teachSummary(s: TeachSet) {
  const byType = Object.fromEntries(
    RESPONSES.map((r) => [r, s.learners.filter((l) => l.response === r).length]),
  );
  return { learners: s.learners.length, seeds: s.seeds.length, byType };
}
