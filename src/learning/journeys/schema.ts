/**
 * THE JOURNEY FILE FORMAT (data/journeys/<pack key>.json): one file declares one skill-gap
 * teaching journey as data, so a new curriculum skill needs a file, not new code. The
 * loader (load.ts) builds from it what the hand-written D1-D3 packs had: the check-up content
 * the database imports (skills, question kinds, lessons), the subject pack (skill-gap-pack.ts)
 * and the question kinds the registry knows. validate.ts checks every file at test time.
 *
 * A file declares:
 *   - the pack (key, label, grade, question-pool version) and its curriculum source document;
 *   - skills: the target skill (the gap taught) and its earlier ("step back") skill, each with
 *     its ATP objective codes, the page and the objective's own words, the number range and
 *     where the range comes from, and any transfer tags (decisions 270 and 273);
 *   - forms: the question kinds. Either an existing check-up generator by key (D1-D3, code in
 *     src/diagnosis/generators-d*.ts), or an existing PRACTICE TEMPLATE (src/practice/templates.ts
 *     and maths/) with fixed settings and a hint in English and Afrikaans. Code computes every
 *     answer either way: a file can never state an answer;
 *   - lessons: explanation A (1) and B (2, a different representation AND strategy), screens
 *     with the words in English and Afrikaans and a picture (the app's lesson pictures);
 *   - lessonExamples: the calculations the lessons work through, never asked as questions.
 *
 * Everything is DRAFT: a file cannot say "approved" (approval is a database status set by a
 * reviewer, never by a file). Internal identifiers stay as they are (founder, 22 December 2026).
 */
import { z } from "zod";
import { LessonStepSchema } from "@/diagnosis/import";

const CODE = z.string().regex(/^[A-Z0-9-]{3,20}$/);
/** Our own question-kind keys: lower case, never a frozen or existing generator key. */
const FORM_ID = z.string().regex(/^[a-z0-9-]{3,40}$/);
const Words = z.object({ en: z.string().min(2), af: z.string().min(2) });

/** A change story with the two prices and the amount paid, in that order. */
const CHANGE_STORY = /^[^{}\d]*\{a\}[^{}\d]*\{b\}[^{}\d]*\{p\}[^{}\d]*$/;
/** A story with {f} and {n} once each and no number of its own. */
const STORY = /^(?=[^{]*\{[fn]\}[^{]*\{[fn]\}[^{]*$)(?=.*\{f\})(?=.*\{n\})\D+$/;

/** A story with the two numbers of its sum, {x} op {y}, once each in either order. */
const SUM_STORY = /^(?=[^{]*\{[xy]\}[^{]*\{[xy]\}[^{]*$)(?=.*\{x\})(?=.*\{y\})\D+$/;

const LessonVisual = LessonStepSchema.shape.visual.unwrap();

export const JourneySkillSchema = z.object({
  code: CODE,
  kind: z.enum(["target", "earlier"]),
  gradeLabel: z.string().min(1),
  name: z.string().min(3),
  description: z.string().min(10),
  childName: z.string().min(3),
  childNameAf: z.string().min(3),
  objectiveCodes: z.array(z.string().min(1)).min(1),
  earlier: z.array(CODE),
  learnAfter: z.array(CODE).default([]),
  workOnNext: z.string().min(20),
  tryTogether: z.string().min(20),
  /** Where the skill comes from: the ATP page of its first objective, and that objective's words. */
  source: z.object({
    page: z.number().int().positive(),
    quote: z.string().min(5),
    /** The document the page and quote are in, when it is not the file's own (an earlier
     * skill from another grade's ATP, review C3, 22 December 2026). */
    document: z.string().min(5).optional(),
  }),
  /** The biggest number a child may see for this skill, and the document words behind it. */
  range: z.object({ max: z.number().int().positive(), basis: z.string().min(10) }),
  /** Question kinds tagged as a genuinely new application (transfer), each with its reason. */
  transfer: z.array(z.object({ form: z.string(), note: z.string().min(20) })).default([]),
});

/** Templates whose worked step ends in one sum with two numbers. */
const SUM_TEMPLATES = ["word-problem", "measure-story"];
/** Templates told as a story with two numbers, {x} and {y}. */
const XY_TEMPLATES = [...SUM_TEMPLATES, "multiply"];

export const JourneyFormSchema = z
  .object({
    id: FORM_ID,
    skill: CODE,
    category: z.enum(["conceptual", "procedural", "application"]),
    objectiveCode: z.string().min(1),
    use: z.enum(["practice", "recheck"]).default("practice"),
    /** An existing check-up generator (D1-D3), used as it is. */
    generator: z.string().min(1).optional(),
    /** Or an existing practice template with fixed settings. */
    template: z.string().min(1).optional(),
    params: z.record(z.string(), z.unknown()).default({}),
    /** Shown before answering in "practise with hints" (template forms only). */
    hint: Words.optional(),
    /**
     * Template forms only, all applied in the journey layer (forms.ts), never in the frozen
     * templates (review 22 December 2026). Content choices, not counts or scheduling:
     *   - picture "plain": the template's picture without its highlighted place (a check must
     *     not point at the answer); "none": no picture;
     *   - only: draw again until the question is of this sort ("crosses-ten": the ones cross a
     *     ten, 8 + 5 or 14 − 6; "two-digit-factors": a × story with both numbers 10 or more);
     *   - worked "break-second": the worked step breaks the second number into tens and ones
     *     (234 × 12 = 234 × 10 + 234 × 2 = 2 340 + 468 = 2 808), for multiply forms; "steps":
     *     the template's own tutor steps, where its worked step only states the answer;
     *     "percent-change": a percentage increase or decrease worked to the new amount; "inverse":
     *     the inverse operation as the way to find or check (□ − 2 093 = 6 266: □ = 6 266 + 2 093);
     *     "percent-of": a percentage of an amount through a fraction or 10% (25% = 1/4. 8 ÷ 4 = 2.);
     *   - only "change": percentage questions that increase or decrease an amount, not "x% of y";
     *   - only "non-unit": a fraction of a number that needs more than one part (3/4, never 1/4),
     *     of a number bigger than the denominator, so dividing by the denominator alone, or copying
     *     the numerator, is never right (audit, 25 December 2026);
     *     "two-digit-dividend": a division (a fact or a story) of 10 or more with an answer of 2 or
     *     more; "two-or-more-groups": a times-table fact that never says "1 groups of 7";
     *     "past-99": at least one number is bigger than 99; "change-prices": change from two
     *     prices of R40 or more each, more than R99 together; "ten-or-more-groups": a division
     *     with an answer of 10 or more; "five-digits": both numbers of the sum are 10 000 or more;
     *   - beyondLink: why this kind may go past the question-template file's sample range for
     *     its objective (for teacher review).
     */
    picture: z.enum(["plain", "none"]).optional(),
    only: z
      .enum([
        "crosses-ten",
        "two-digit-factors",
        "change",
        "non-unit",
        "two-digit-dividend",
        "two-or-more-groups",
        "past-99",
        "change-prices",
        "ten-or-more-groups",
        "five-digits",
      ])
      .optional(),
    /**
     * A "fraction of a number" question told as a short story: one of these is drawn, and {f}
     * and {n} become the fraction and the whole number. A money question about change is told
     * the same way, with things that can cost these prices: {a} and {b} are the prices, {p} the
     * amount paid. A word sum or a measuring sum ("sum-story") names its sign, and is told only
     * for a sum with that sign: {x} and {y} are its numbers, {x} + {y} or {x} − {y}. A plain
     * multiplication ("multiply") is told as {y} equal groups of {x}, for numbers past the word
     * sum template's limit of 100. The template still computes the answer.
     */
    story: z
      .array(Words.extend({ op: z.enum(["+", "−"]).optional() }))
      .min(1)
      .max(6)
      .optional(),
    worked: z
      .enum(["break-second", "steps", "percent-change", "inverse", "percent-of", "add-prices"])
      .optional(),
    beyondLink: z.string().min(20).optional(),
  })
  .refine((f) => !!f.generator !== !!f.template, {
    error: "a form names either a generator or a template, not both",
  })
  .refine((f) => !f.template || !!f.hint, { error: "a template form needs a hint (en and af)" })
  .refine((f) => !f.generator || (!f.picture && !f.only && !f.worked), {
    error: "picture, only and worked are for template forms",
  })
  .refine((f) => !f.story || ["fraction-of", "money", ...XY_TEMPLATES].includes(f.template ?? ""), {
    error: "story is for fraction-of, money, word-problem, measure-story and multiply forms",
  })
  .refine(
    (f) =>
      (f.story ?? []).every((w) =>
        [w.en, w.af].every((x) =>
          (f.template === "money"
            ? CHANGE_STORY
            : XY_TEMPLATES.includes(f.template ?? "")
              ? SUM_STORY
              : STORY
          ).test(x),
        ),
      ),
    {
      error:
        "a story needs {f} and {n} (money: {a}, {b}, {p}; sums: {x}, {y}) once each, in both languages, and no other number",
    },
  )
  .refine(
    (f) =>
      !f.story ||
      !SUM_TEMPLATES.includes(f.template ?? "") ||
      ((f.params.ops as string[] | undefined) ?? []).every((op) =>
        f.story!.some((w) => w.op === op),
      ),
    { error: "a sum told as a story needs a story for each sign it can have" },
  )
  .refine((f) => !f.generator || f.id === f.generator, {
    error: "a generator form's id is the generator key",
  });

export const ScreenSchema = z.object({
  en: z.string().min(2).max(400),
  af: z.string().min(2).max(400),
  picture: LessonVisual.optional(),
  /** Only where the picture has words of its own (a table's labels). */
  pictureAf: LessonVisual.optional(),
});

export const JourneyLessonSchema = z.object({
  skill: CODE,
  explanation: z.union([z.literal(1), z.literal(2)]),
  /** What the child looks at (A and B must differ). */
  representation: z.string().min(5),
  /** How the child thinks it through (A and B must differ). */
  strategy: z.string().min(5),
  screens: z.array(ScreenSchema).min(2).max(12),
});

export const JourneyFileSchema = z.object({
  format: z.literal("journey-1"),
  status: z.literal("draft"),
  pack: z.object({
    key: z.string().regex(/^grade[1-7]-[a-z0-9-]+$/),
    label: z.string().min(10),
    grades: z.array(z.number().int().min(1).max(7)).length(1),
    poolVersion: z.string().min(3),
  }),
  curriculumVersion: z.string().min(1),
  topicCode: z.string().min(1),
  /** The ATP (or CAPS) document the pages refer to, as the topic map names it. */
  source: z.object({
    document: z.string().min(5),
    year: z.string().min(4),
    file: z.string(),
    /** Why this document is the one for the curriculum version label (review C1). */
    labelNote: z.string().min(10),
  }),
  note: z.string().min(10),
  skills: z.array(JourneySkillSchema).min(1),
  forms: z.array(JourneyFormSchema).min(1),
  lessonExamples: z
    .array(z.string().regex(/^\d{1,3}(?: \d{3})*(?: [+−×÷] \d{1,3}(?: \d{3})*)+$/))
    .default([]),
  /**
   * Whole questions the lessons answer that are not one calculation, as parts that must all be
   * in the question or its worked step ("3x + 10"; "7, 11, 15, 19"): never asked.
   */
  lessonQuestions: z.array(z.array(z.string().min(3)).min(1)).optional(),
  /**
   * Every one-step result the lessons show, in words or in a picture ("27 + 15 = 42"): no
   * question uses it, nor the same fact turned around (15 + 27, 42 − 15, 42 − 27).
   */
  lessonFacts: z.array(z.string().regex(/^\d+ [+−×÷] \d+ = \d+$/)).optional(),
  lessons: z.array(JourneyLessonSchema).min(2),
  /** Open questions for the teacher reviewers (never shown to children or parents). */
  teacherReview: z.array(z.string().min(10)).default([]),
});

export type JourneyFile = z.infer<typeof JourneyFileSchema>;
export type JourneyForm = z.infer<typeof JourneyFormSchema>;
export type JourneySkill = z.infer<typeof JourneySkillSchema>;
