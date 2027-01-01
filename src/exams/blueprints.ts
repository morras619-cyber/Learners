/**
 * Test blueprints (Stage 31a): how a school test or examination is put together for each
 * subject and grade, so practice tests (Stage 31d) can look like the real thing.
 *
 * - Every number in `data/exams/blueprints.json` comes from a cited source: an ATP formal
 *   assessment task (by topic code), a CAPS/KABV assessment section (by document and page), or
 *   an ANA past paper (style and length only). Where the source gives no number, the file says
 *   the number is the app's suggestion (`minutes.basis = "app_suggestion"`, or a note).
 * - Section marks always add up to the total. Mathematics sections carry the official CAPS/KABV
 *   content-area weight; the marks are that weight of the total, rounded.
 * - `scaleToTopics`: a practice test keeps only the sections that the chosen topics feed and
 *   shares the total among them in the same proportions (Stage 31d).
 * - `markedBy`: "app" (tap questions the app marks), "paper" (written on paper; the app does not
 *   mark it yet: docs/decisions/marking-other-subjects.md), "mixed" (school tests mix both; the
 *   app's practice test uses tap questions only).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";

export const BLUEPRINT_FILE = join(process.cwd(), "data", "exams", "blueprints.json");

const Text = z.object({ en: z.string().min(1).max(120), af: z.string().min(1).max(120) });

export const POOLS = [
  // languages: the term's topics of that skill area
  "reading",
  "visual",
  "summary",
  "language",
  // mathematics: the topics of that CAPS content area
  "maths_numbers",
  "maths_patterns",
  "maths_space_shape",
  "maths_measurement",
  "maths_data",
  // other subjects
  "topics",
  "earlier_term",
  "current_term",
  "ems_economy",
  "ems_financial_literacy",
  "ems_entrepreneurship",
] as const;
export type Pool = (typeof POOLS)[number];

const Section = z.object({
  key: z.string().regex(/^[a-z_]{1,20}$/),
  title: Text,
  marks: z.number().int().positive(),
  pool: z.enum(POOLS),
  markedBy: z.enum(["app", "paper", "mixed"]),
  weightPercent: z.number().int().positive().max(100).optional(),
});

const Source = z.object({
  kind: z.enum(["atp", "caps", "past_paper"]),
  /** For atp and caps: the exact title of a curriculum source document in the database. */
  document: z.string().min(1),
  pages: z.string().optional(),
  /** ATP formal assessment task rows (topics of kind "assessment") that state this test. */
  topicCodes: z.array(z.string().regex(/^[A-Z0-9-]+$/)).optional(),
  note: z.string().optional(),
});

const Level = z.object({ label: Text, percent: z.number().int().positive().max(100) });

export const SUBJECTS = [
  "MATH",
  "ENGHL",
  "ENGFAL",
  "AFRHL",
  "AFRFAL",
  "NST",
  "NS",
  "SSG",
  "SSH",
  "LS",
  "EMS",
  "TECH",
  "LO",
] as const;

export const Blueprint = z
  .object({
    id: z.string().regex(/^[A-Z0-9-]+$/),
    subjects: z.array(z.enum(SUBJECTS)).min(1),
    grade: z.number().int().min(4).max(7),
    /** "en"/"af" for a language subject; "both" where the test is written in either language. */
    language: z.enum(["en", "af", "both"]),
    kind: z.enum(["test", "controlled_test", "exam"]),
    title: Text,
    writtenInTerms: z.array(z.number().int().min(1).max(4)).min(1),
    covers: Text,
    totalMarks: z.number().int().positive().max(200),
    minutes: z
      .object({
        value: z.number().int().positive().max(180),
        basis: z.enum(["official", "past_paper", "app_suggestion"]),
        note: z.string().optional(),
      })
      .optional(),
    sections: z.array(Section).min(1),
    scaleToTopics: z.boolean().optional(),
    /** Parts the school test has that are done on paper with no marks set apart for them. */
    onPaper: z.array(Text).optional(),
    cognitiveLevels: z.array(Level).optional(),
    sources: z.array(Source).min(1),
    note: z.string().optional(),
  })
  .superRefine((b, ctx) => {
    const sum = b.sections.reduce((s, x) => s + x.marks, 0);
    if (sum !== b.totalMarks) {
      ctx.addIssue({ code: "custom", message: `sections add up to ${sum}, not ${b.totalMarks}` });
    }
    const keys = b.sections.map((s) => s.key);
    if (new Set(keys).size !== keys.length) {
      ctx.addIssue({ code: "custom", message: "section keys repeat" });
    }
    const weighted = b.sections.filter((s) => s.weightPercent !== undefined);
    if (weighted.length > 0) {
      const w = weighted.reduce((s, x) => s + x.weightPercent!, 0);
      if (weighted.length !== b.sections.length || w !== 100) {
        ctx.addIssue({
          code: "custom",
          message: "weights must cover every section and add up to 100",
        });
      }
      for (const s of weighted) {
        if (Math.abs(s.marks - (b.totalMarks * s.weightPercent!) / 100) > 0.5) {
          ctx.addIssue({ code: "custom", message: `${s.key}: marks do not match the weight` });
        }
      }
    }
    if (b.cognitiveLevels && b.cognitiveLevels.reduce((s, x) => s + x.percent, 0) !== 100) {
      ctx.addIssue({ code: "custom", message: "cognitive levels must add up to 100" });
    }
    if (!b.sources.some((s) => s.kind === "atp" || s.kind === "caps")) {
      ctx.addIssue({ code: "custom", message: "needs an ATP or CAPS/KABV source" });
    }
    for (const s of b.sources) {
      if (s.kind === "atp" && !s.topicCodes?.length && !s.pages) {
        ctx.addIssue({ code: "custom", message: "an ATP source needs topic codes or a page" });
      }
    }
  });
export type Blueprint = z.infer<typeof Blueprint>;

export const BlueprintFile = z
  .object({
    version: z.string().min(1),
    status: z.literal("draft"),
    about: z.string().min(1),
    blueprints: z.array(Blueprint).min(1),
  })
  .superRefine((f, ctx) => {
    const ids = f.blueprints.map((b) => b.id);
    const dup = ids.find((id, i) => ids.indexOf(id) !== i);
    if (dup) ctx.addIssue({ code: "custom", message: `blueprint id repeats: ${dup}` });
  });

let cached: z.infer<typeof BlueprintFile> | null = null;
export function readBlueprints(path = BLUEPRINT_FILE) {
  if (path !== BLUEPRINT_FILE)
    return BlueprintFile.parse(JSON.parse(readFileSync(/* turbopackIgnore: true */ path, "utf8")));
  cached ??= BlueprintFile.parse(
    JSON.parse(readFileSync(/* turbopackIgnore: true */ path, "utf8")),
  );
  return cached;
}

/**
 * Does the school call this paper a controlled test? The official documents' own name decides, not
 * our `kind`: the Grade 7 languages write a "June controlled test" that we build as an exam (#102).
 */
export const isControlledTest = (title: string | undefined) =>
  /\bcontrolled test\b/i.test(title ?? "");

/** Blueprints for a subject and grade that a school writes in this term. */
export function blueprintsFor(subject: string, grade: number, term?: number) {
  return readBlueprints().blueprints.filter(
    (b) =>
      b.subjects.includes(subject as (typeof SUBJECTS)[number]) &&
      b.grade === grade &&
      (term === undefined || b.writtenInTerms.includes(term)),
  );
}

/**
 * The CAPS content area of a Grades 4-7 mathematics topic, from its title (CAPS Intermediate
 * Phase and KABV Senior Phase, section 2.7: the topics listed under each content area; number
 * sentences are under "Patterns, functions and algebra"). Null for anything else.
 */
export function mathsContentArea(title: string): Pool | null {
  const t = title.toUpperCase();
  if (/PATTERN|NUMBER SENTENCE|FUNCTIONS AND RELATIONSHIPS|ALGEBRA|EQUATION|GRAPHS/.test(t)) {
    return "maths_patterns";
  }
  if (/WHOLE NUMBERS|FRACTIONS|EXPONENTS|INTEGERS|FOUR BASIC OPERATIONS/.test(t)) {
    return "maths_numbers";
  }
  if (/PERIMETER|AREA|VOLUME|CAPACITY|LENGTH|MASS|TIME|TEMPERATURE/.test(t)) {
    return "maths_measurement";
  }
  if (/2D|3D|SHAPE|SYMMETRY|TRANSFORMATION|GEOMETR|POSITION|VIEWING OBJECTS/.test(t)) {
    return "maths_space_shape";
  }
  if (/DATA|PROBABILITY/.test(t)) return "maths_data";
  return null;
}
