/**
 * Grade profiles (founder, 10 December 2026): for one grade and subject, what the official
 * documents say children are taught, term by term, in a form the automatic checks and the
 * writing agents can use. Data lives in data/curriculum/profiles/*.json; this file only says what
 * a profile must look like.
 *
 * Rules (founder decisions, docs/open-questions.md 109-112):
 *  - Nothing is invented. Every value cites a document in docs/sources/, its PDF page and the
 *    exact words. A value the documents do not give is null ("unspecified"), never guessed.
 *  - "At least" is a minimum, never a maximum: it is recorded as `min`, not `max`.
 *  - CAPS gives the requirements and year-end outcomes; the ATP gives the term sequence where it
 *    clearly states one. Where they genuinely disagree, both are kept and the disagreement is
 *    listed in `conflicts` for a human to decide. Nothing is silently chosen.
 *  - Profiles start as "draft"; only a teacher review and the founder make them "approved".
 */
import { readFileSync } from "node:fs";
import { z } from "zod";

/** One place in an official document. `page` is the PDF page (the register gives the offset). */
export const CitationSchema = z
  .object({
    source: z.string().regex(/^[\w.-]+\.pdf$/, "a file name in docs/sources/"),
    page: z.number().int().positive(),
    quote: z.string().trim().min(3),
  })
  .strict();
export type Citation = z.infer<typeof CitationSchema>;

/**
 * A number limit for one skill. `max`: the largest number the documents set for it (null when
 * none is stated). `min`: an "at least" value (a minimum, never a ceiling). Every number given
 * must be backed by at least one citation.
 */
export const LimitSchema = z
  .object({
    max: z.number().int().positive().nullable(),
    min: z.number().int().positive().nullable().default(null),
    cites: z.array(CitationSchema),
    note: z.string().optional(),
  })
  .strict()
  .refine((l) => (l.max === null && l.min === null) || l.cites.length > 0, {
    error: "a limit needs a citation",
  })
  .refine((l) => l.max === null || l.min === null || l.min <= l.max, {
    error: "min is bigger than max: they must describe the same skill",
  });
export type Limit = z.infer<typeof LimitSchema>;

/** The number skills the Foundation Phase documents give separate ranges for. */
export const NUMBER_SKILLS = [
  "count",
  "countObjects",
  "readSymbols",
  "writeSymbols",
  "writeNames",
  "order",
  "addSubtract",
  "multiply",
  "divide",
  "mentalMaths",
] as const;
export type NumberSkill = (typeof NUMBER_SKILLS)[number];

const NumberLimits = z.object(
  Object.fromEntries(NUMBER_SKILLS.map((k) => [k, LimitSchema])) as Record<
    NumberSkill,
    typeof LimitSchema
  >,
);

export const FractionsSchema = z
  .object({
    /** Taught this term at all. */
    taught: z.boolean(),
    /** The parts named, in the documents' words ("halves", "quarters", ...). */
    parts: z.array(z.string()),
    /** May children read or write fraction symbols ("1/2")? */
    symbols: z.enum(["not used", "used"]),
    cites: z.array(CitationSchema),
  })
  .strict();

export const TermProfileSchema = z
  .object({
    term: z.number().int().min(1).max(4),
    /** Per skill: the ATP term value where it gives one, otherwise the CAPS term value. */
    numbers: NumberLimits.strict(),
    fractions: FractionsSchema,
  })
  .strict();

export const ConflictSchema = z
  .object({
    topic: z.string().min(3),
    term: z.number().int().min(1).max(4).nullable(),
    /** What each document says, with its citation. */
    sides: z.array(CitationSchema).min(2),
    note: z.string().min(3),
  })
  .strict();

export const GradeProfileSchema = z
  .object({
    grade: z.number().int().min(1).max(7),
    subject: z.literal("MATHS"),
    status: z.enum(["draft", "in_review", "approved", "retired"]),
    /** Every document the citations use. */
    sources: z.array(z.string().regex(/^[\w.-]+\.pdf$/)).min(1),
    /** CAPS year-end expectations (the same skills). */
    year: NumberLimits.strict(),
    terms: z.array(TermProfileSchema).length(4),
    conflicts: z.array(ConflictSchema),
    /** Anything the researchers could not settle from the documents. */
    unresolved: z.array(z.string()),
  })
  .strict()
  .superRefine((p, ctx) => {
    const cites: Citation[] = [
      ...Object.values(p.year).flatMap((l) => l.cites),
      ...p.terms.flatMap((t) => [
        ...Object.values(t.numbers).flatMap((l) => l.cites),
        ...t.fractions.cites,
      ]),
      ...p.conflicts.flatMap((c) => c.sides),
    ];
    for (const c of cites) {
      if (!p.sources.includes(c.source)) {
        ctx.addIssue({ code: "custom", message: `${c.source} is not listed in "sources"` });
      }
    }
    p.terms.forEach((t, i) => {
      if (t.term !== i + 1) ctx.addIssue({ code: "custom", message: "terms must be 1, 2, 3, 4" });
    });
  });
export type GradeProfile = z.infer<typeof GradeProfileSchema>;

export function readGradeProfile(path: string): GradeProfile {
  return GradeProfileSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}
