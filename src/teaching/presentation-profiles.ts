/**
 * MIF1.1 (founder, 20 December 2026): how teaching is PRESENTED in each grade, Grades 1-7.
 * See docs/standards/wraggies-pedagogical-framework.md section 3.5.
 *
 * These are design defaults, not developmental limits. A default is where a lesson starts for
 * a child of that grade before Wraggies knows the child. Only the child's own choices (Read to
 * me, longer text) or the Brain's existing rules move it, never one session, never wrong answers
 * or time taken alone, and it is never shown to a parent as a reading judgement (framework 3.5). Nothing here limits what a child may see or sets an evidence threshold; the
 * Brain's rules stay authoritative. Every curriculum claim names its page; every other line is
 * labelled a Wraggies default.
 *
 * Nothing in the app reads this yet (MIF1.1 is data and rules only).
 */
import { z } from "zod";
import { MODES, MODELS } from "./intervention-record";

const Cite = z.object({
  source: z.enum(["CAPS FP", "CAPS IP", "CAPS SP", "educational-standards.md"]),
  page: z.string().min(1),
  quote: z.string().min(10),
});

const Profile = z.object({
  grade: z.number().int().min(1).max(7),
  band: z.enum(["foundation", "intermediate", "senior"]),
  /** Reading: a starting point that moves with the child, never a cap. */
  reading: z.object({
    instructionWordsDefault: z.number().int().min(3).max(40),
    sentencesPerStepDefault: z.number().int().min(1).max(4),
    readToMe: z.enum(["offered-first", "available"]),
    instructionAlsoAsPicture: z.boolean(),
    flexible: z.literal(true),
  }),
  /** Modes and models a first explanation usually starts with. */
  startingModes: z.array(z.enum(MODES)).min(1),
  models: z.array(z.enum(MODELS)).min(1),
  /** One idea per step is the standard for every grade (educational-standards.md section 6). */
  ideasPerStepDefault: z.literal(1),
  answerFormats: z.array(z.string().min(3)).min(1),
  vocabulary: z.string().min(10),
  feedbackTone: z.string().min(10),
  /** Where the profile rests on the curriculum; the rest is a Wraggies default. */
  sources: z.array(Cite).min(1),
  wraggiesDefaults: z.array(z.string().min(10)).min(1),
});
export type PresentationProfile = z.infer<typeof Profile>;

const FP_CONCRETE: z.infer<typeof Cite> = {
  source: "CAPS FP",
  page: "p.108",
  quote:
    "Learners move from using concrete apparatus to working abstractly with number symbols and number sentences.",
};
const FP_READING: z.infer<typeof Cite> = {
  source: "CAPS FP",
  page: "p.486",
  quote:
    "Assessment tasks in Mathematics need to include activities and exercises that are not language based, and not reading dependent",
};
const FP_TALK: z.infer<typeof Cite> = {
  source: "CAPS FP",
  page: "p.10",
  quote: "many opportunities 'to do, talk and record' their mathematical thinking",
};
const IP_MODELS: z.infer<typeof Cite> = {
  source: "CAPS IP",
  page: "p.72",
  quote:
    "Learners should not only work with one kind of model, because this can limit their understanding of fractions.",
};
const IP_WORDS: z.infer<typeof Cite> = {
  source: "CAPS IP",
  page: "p.72",
  quote:
    "Terminology like “3 over 4” should be avoided as it tends to encourage learners to think about each fraction as two different numbers",
};
const IP_REPS: z.infer<typeof Cite> = {
  source: "CAPS IP",
  page: "p.10",
  quote:
    "has a particular focus on the use of different, yet equivalent, representations to describe problems or relationships",
};
const SP_REASONS: z.infer<typeof Cite> = {
  source: "CAPS SP",
  page: "p.47",
  quote: "Learners should give reasons for their solutions.",
};
const SP_PROPS: z.infer<typeof Cite> = {
  source: "CAPS SP",
  page: "p.40",
  quote:
    "The properties of numbers should provide the motivation for why and how operations with numbers work.",
};
const STD_BANDS: z.infer<typeof Cite> = {
  source: "educational-standards.md",
  page: "1.1",
  quote:
    "The bands below are starting groupings, not labels. Children in the same grade differ a lot.",
};

const KIND = "Kind, specific and short; names what went well and the one thing to look at next.";

export const PRESENTATION_PROFILES: PresentationProfile[] = [
  {
    grade: 1,
    band: "foundation",
    reading: {
      instructionWordsDefault: 6,
      sentencesPerStepDefault: 1,
      readToMe: "offered-first",
      instructionAlsoAsPicture: true,
      flexible: true,
    },
    startingModes: ["concrete", "picture"],
    models: ["set", "length"],
    ideasPerStepDefault: 1,
    answerFormats: ["tap a picture", "count and tap", "drag objects (or tap to place)"],
    vocabulary:
      "Everyday words, with the maths word beside a picture (more, less, the same / meer, minder, dieselfde).",
    feedbackTone: KIND,
    sources: [
      FP_CONCRETE,
      FP_READING,
      FP_TALK,
      {
        source: "CAPS FP",
        page: "p.110",
        quote: "Most of the time learners are engaged in part-part-whole activities.",
      },
      STD_BANDS,
    ],
    wraggiesDefaults: [
      "About six words per instruction to start, with a picture or icon of the instruction; shorter or longer as the child shows.",
      "Read to me offered first once recordings exist; until then every instruction is also shown as a picture or icon (open question: Term 1 with no written instruction at all).",
      "One idea per step; 3 or 4 picture options.",
    ],
  },
  {
    grade: 2,
    band: "foundation",
    reading: {
      instructionWordsDefault: 6,
      sentencesPerStepDefault: 1,
      readToMe: "offered-first",
      instructionAlsoAsPicture: true,
      flexible: true,
    },
    startingModes: ["concrete", "picture"],
    models: ["set", "length", "number-line", "area"],
    ideasPerStepDefault: 1,
    answerFormats: [
      "tap a picture",
      "tap a number",
      "drag objects (or tap to place)",
      "number line jump",
    ],
    vocabulary:
      "Maths words with a picture each time they appear; fraction names in words (1 half / 1 helfte).",
    feedbackTone: KIND,
    sources: [
      {
        source: "CAPS FP",
        page: "p.260",
        quote:
          "Learners in Grade 2 will continue to use concrete apparatus and other images to help establish number sense and to calculate.",
      },
      FP_READING,
      FP_TALK,
      STD_BANDS,
    ],
    wraggiesDefaults: [
      "About six words per instruction to start (the existing Grade 1-3 default, standards 1.1); longer as soon as the child shows they can.",
      "Pictures stay with numbers; symbols appear beside the picture, not instead of it.",
    ],
  },
  {
    grade: 3,
    band: "foundation",
    reading: {
      instructionWordsDefault: 6,
      sentencesPerStepDefault: 2,
      readToMe: "available",
      instructionAlsoAsPicture: true,
      flexible: true,
    },
    startingModes: ["picture", "symbol"],
    models: ["set", "length", "number-line", "area"],
    ideasPerStepDefault: 1,
    answerFormats: ["tap a number", "type a number", "number line jump", "tap a picture"],
    vocabulary:
      "Maths words with their meaning; fraction names in words (1 half, 2 thirds / 1 helfte, 2 derdes).",
    feedbackTone: KIND,
    sources: [
      {
        source: "CAPS FP",
        page: "p.340",
        quote:
          "work far less with concrete apparatus to represent addition and subtraction. By the end of the year learners should be able to add and subtract using pencil and paper methods.",
      },
      FP_READING,
      STD_BANDS,
    ],
    wraggiesDefaults: [
      "About six words per instruction to start (standards 1.1), longer as the child shows; the picture next to the number sentence, moving towards number sentences alone during the year.",
    ],
  },
  ...[4, 5, 6].map((grade): PresentationProfile => ({
    grade,
    band: "intermediate",
    reading: {
      instructionWordsDefault: grade === 4 ? 8 : 14,
      sentencesPerStepDefault: 2,
      readToMe: grade === 4 ? "offered-first" : "available",
      instructionAlsoAsPicture: grade === 4,
      flexible: true,
    },
    startingModes: ["picture", "symbol", "words"],
    models: ["area", "length", "number-line", "set", "bar", "table"],
    ideasPerStepDefault: 1,
    answerFormats: ["type a number", "type a fraction", "tap a choice", "place on a number line"],
    vocabulary:
      "Name the idea (the whole, equal parts) and say fractions in words before symbols alone (3 quarters / 3 kwarte).",
    feedbackTone: KIND,
    sources: [IP_MODELS, IP_WORDS, IP_REPS, STD_BANDS],
    wraggiesDefaults: [
      grade === 4
        ? "Grade 4 starts close to Grade 3 for reading (about eight words, Read to me offered first): many children change their language of learning this year (Wraggies default; teacher to confirm, open question on Term 1)."
        : "About fourteen words per instruction to start; shorter or longer as the child shows.",
      "At least two different models for every fraction idea; the method only with its reason.",
    ],
  })),
  {
    grade: 7,
    band: "senior",
    reading: {
      instructionWordsDefault: 18,
      sentencesPerStepDefault: 3,
      readToMe: "available",
      instructionAlsoAsPicture: false,
      flexible: true,
    },
    startingModes: ["symbol", "picture", "words"],
    models: ["number-line", "area", "bar", "table", "none"],
    ideasPerStepDefault: 1,
    answerFormats: ["type a number", "type an expression", "tap a choice", "choose a reason"],
    vocabulary:
      "Formal terms with their meaning the first time (integer, exponent, input and output values).",
    feedbackTone: KIND,
    sources: [SP_REASONS, SP_PROPS, STD_BANDS],
    wraggiesDefaults: [
      "About eighteen words per instruction to start; diagrams that carry the idea, not decoration.",
      "Reasons chosen from options (never free text for children), as in the existing rules.",
    ],
  },
];

export const PresentationProfilesSchema = z.array(Profile).length(7);
