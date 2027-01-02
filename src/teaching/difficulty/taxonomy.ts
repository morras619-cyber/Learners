/**
 * MIF2: the maths difficulty taxonomy (data/curriculum/difficulties/maths-difficulty-taxonomy.json)
 * and its diagnostic coverage. Data and checks only: no app code reads it.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import { GENERIC, type Probe } from "./hypotheses";

export const TAXONOMY_FILE = "data/curriculum/difficulties/maths-difficulty-taxonomy.json";

const Kind = z.enum([
  "conceptual",
  "procedural",
  "missing-prerequisite",
  "fluency",
  "language",
  "isolated-error",
]);
const Band = z.enum(["foundation", "intermediate", "senior", "all"]);
const ProbeSchema = z.object({
  id: z.string().regex(/^[a-z]+(-[a-z0-9]+)+$/),
  grade: z.number().int().min(1).max(7),
  form: z.enum(["tap", "constructed"]),
  languageLoad: z.enum(["low", "high"]),
  question: z.string().min(3),
  answer: z.string().min(1),
  predicts: z.record(z.string(), z.string().min(3)),
  /** Why the question is kept out of use until it is complete (validation standard). */
  quarantined: z.string().min(10).optional(),
});
const SourceSchema = z.object({
  citation: z.string().min(20),
  doi: z.string().nullable().optional(),
  access: z.enum(["full-text", "abstract", "publisher-record", "not-reached"]),
  participants: z.unknown(),
  findingsRead: z.unknown(),
  limitations: z.unknown(),
  supports: z.string().min(10),
  checkedBy: z.literal("ai-agent"),
  humanVerified: z.literal(false),
});
const DifficultySchema = z.object({
  id: z.string().regex(/^[A-Z]{2,4}-\d{3}$/),
  title: z.string().min(10),
  kind: Kind.exclude(["isolated-error"]),
  underlyingReason: z.string().min(40),
  grades: z.array(z.number().int().min(1).max(7)).min(1),
  objectives: z.array(z.string()),
  relatedRegistryIds: z.array(z.string().regex(/^FR-\d{3}$/)).optional(),
  manifestations: z
    .array(
      z.object({ example: z.string().min(5), response: z.string(), basis: z.string().min(10) }),
    )
    .min(1),
  competingExplanations: z
    .array(
      z.object({
        id: z.string(),
        kind: Kind,
        why: z.string().min(10),
        separatedBy: z.array(z.string()).min(1),
      }),
    )
    .min(1),
  probes: z.array(ProbeSchema),
  probeRule: z.string().optional(),
  prerequisites: z.object({ objectives: z.array(z.string()), difficulties: z.array(z.string()) }),
  evidenceFor: z.array(z.string().min(10)).min(1),
  evidenceAgainst: z.array(z.string().min(10)).min(1),
  strategies: z
    .array(z.object({ band: Band, approach: z.string().min(20), basis: z.string().min(5) }))
    .min(1),
  sources: z.array(SourceSchema).min(1),
  doNotInfer: z.string().optional(),
  /** Developmental suitability: up to this grade the pattern is part of normal learning. */
  development: z.object({
    stillDevelopingUntilGrade: z.number().int().min(1).max(7).nullable(),
    note: z.string().min(20),
    basis: z.string().min(5),
  }),
  /** The same way of thinking in another topic (a lead to check, never evidence). */
  sameIdeaElsewhere: z.array(z.object({ id: z.string(), why: z.string().min(10) })).optional(),
});
export const TaxonomySchema = z.object({
  taxonomyVersion: z.string(),
  status: z.literal("draft"),
  verification: z.literal("ai-drafted-not-teacher-reviewed"),
  note: z.string().min(50),
  kinds: z.record(Kind, z.string()),
  difficulties: z.array(DifficultySchema).min(1),
});
export type Taxonomy = z.infer<typeof TaxonomySchema>;
export type Difficulty = z.infer<typeof DifficultySchema>;

export function readTaxonomy(path = TAXONOMY_FILE): Taxonomy {
  return TaxonomySchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

/** Every probe in the taxonomy, for the reader (a probe may serve several difficulties). */
export function allProbes(t: Taxonomy): Probe[] {
  return t.difficulties.flatMap((d) => d.probes.map((p) => ({ ...p, for: d.id })));
}

export type Coverage = {
  difficultyId: string;
  probes: number;
  constructedLowReading: number;
  /** Rivals (own and generic) at least one probe separates from this difficulty. */
  separable: string[];
  /** Rivals no probe can separate: the reader can only ever say "cannot tell apart yet". */
  notSeparable: string[];
  sourcesByAccess: Record<string, number>;
};

/** Which rivals the taxonomy's probes can tell apart from each difficulty (founder: report coverage). */
export function coverage(t: Taxonomy): Coverage[] {
  const probes = allProbes(t);
  return t.difficulties.map((d) => {
    const mine = probes.filter((p) => {
      const v = p.predicts[d.id];
      return v !== undefined && v !== "any" && v !== "correct";
    });
    const rivals = [
      ...new Set([...d.competingExplanations.map((c) => c.id), GENERIC.guess, GENERIC.language]),
    ];
    const separable = rivals.filter((r) =>
      mine.some((p) => {
        const rv =
          r === GENERIC.guess
            ? p.form === "tap"
              ? "any"
              : "other-wrong"
            : r === GENERIC.language
              ? p.languageLoad === "low"
                ? "correct"
                : "any"
              : p.predicts[r];
        return rv !== undefined && rv !== "any" && rv !== p.predicts[d.id];
      }),
    );
    const sourcesByAccess: Record<string, number> = {};
    for (const s of d.sources) sourcesByAccess[s.access] = (sourcesByAccess[s.access] ?? 0) + 1;
    return {
      difficultyId: d.id,
      probes: mine.length,
      constructedLowReading: mine.filter(
        (p) => p.form === "constructed" && p.languageLoad === "low",
      ).length,
      separable,
      notSeparable: rivals.filter((r) => !separable.includes(r)),
      sourcesByAccess,
    };
  });
}
