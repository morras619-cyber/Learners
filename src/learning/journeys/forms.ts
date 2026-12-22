/**
 * The question kinds journey files make from the app's EXISTING practice templates
 * (src/practice/templates.ts and maths/): no new question engine. A template form is a template
 * with fixed settings from the file; this turns its question into a check-up question
 * (DxQuestion) so the check-up, the journeys and the marking use it like any other kind:
 *
 *   - CODE computes the answer (the template's); the file only chooses the settings;
 *   - the words are the template's own, in the child's language (en.ts, af.ts and the maths
 *     catalogues, unchanged); the hint is the file's, in that language;
 *   - a typed answer must be a whole number (the check-up marks digits only); choices keep the
 *     template's own wording as key and label;
 *   - no mix-up is ever credited (wrong: {}, reveals none): skill-gap journeys only (268);
 *   - a question that repeats a calculation a lesson works through (lessonExamples, e.g.
 *     "3 + 2") is drawn again with the next random numbers, so lessons never give answers away.
 *
 * Generator forms (D1-D3) are not here: they are code generators the registry already knows.
 */
import { z } from "zod";
import type { DxQuestion, Misconception } from "@/diagnosis/generators";
import { messagesFor, type Messages } from "@/i18n";
import type { Rng } from "@/practice/numbers";
import { generateQuestion, isTemplateKey, TEMPLATES } from "@/practice/templates";
import { RAW_JOURNEYS } from "./files";

type RawForm = {
  id: string;
  template?: string;
  params?: Record<string, unknown>;
  hint?: { en: string; af: string };
};
type RawJourney = { forms: RawForm[]; lessonExamples?: string[] };

/**
 * Whether a text works through a calculation ("3 + 2"), not as part of a longer one: never
 * inside "13 + 2", "3 + 25", "4 + 3 + 2", "3 + 2 + 1" or, with the app's spaced thousands,
 * "1 003 + 2" or "3 + 2 000".
 */
export function mentions(text: string, example: string): boolean {
  const e = example.replace(/[+×÷−]/g, "\\$&");
  const before = String.raw`(?<!\d)(?<!\d )(?<![+−×÷] )`;
  const after = String.raw`(?!\d)(?! \d{3}(?!\d))(?! [+−×÷] \d)`;
  return new RegExp(`${before}${e}${after}`).test(text);
}

/** How often a question is drawn again before giving up (a lesson example every time). */
const REDRAWS = 60;

export function templateQuestion(
  form: {
    id: string;
    template: string;
    params: Record<string, unknown>;
    hint: { en: string; af: string };
  },
  examples: readonly string[],
  rng: Rng,
  m: Messages,
): DxQuestion {
  if (!isTemplateKey(form.template))
    throw new Error(`${form.id}: unknown template ${form.template}`);
  const af = m === messagesFor("af");
  const hint = af ? form.hint.af : form.hint.en;
  for (let t = 0; t < REDRAWS; t++) {
    const q = generateQuestion(form.template, form.params, rng, m);
    const shown = `${q.prompt} | ${q.workedStep}`;
    if (examples.some((e) => mentions(shown, e))) continue;
    if (q.type === "numeric") {
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 9_999_999)
        throw new Error(`${form.id}: a typed answer must be a whole number (${q.answer})`);
      return {
        type: "numeric",
        prompt: q.prompt,
        answer: String(q.answer),
        wrong: {},
        hint,
        workedStep: q.workedStep,
        ...(q.visual ? { visual: q.visual } : {}),
      };
    }
    return {
      type: "multiple_choice",
      prompt: q.prompt,
      choices: q.choices.map((c) => ({ key: c, label: c })),
      answer: q.answer,
      wrong: {},
      hint,
      workedStep: q.workedStep,
      ...(q.visual ? { visual: q.visual } : {}),
    };
  }
  throw new Error(`${form.id}: every question repeats a lesson example`);
}

type JourneyGenerator = {
  type: DxQuestion["type"];
  description: string;
  params: z.ZodType;
  reveals: readonly Misconception[];
  generate: (p: never, rng: Rng, m: Messages) => DxQuestion;
};
const NONE: readonly Misconception[] = [];

/** Every template form of every journey file, by its id (ids are unique: validate.ts). */
export const JOURNEY_GENERATORS: Readonly<Record<string, JourneyGenerator>> = Object.fromEntries(
  (RAW_JOURNEYS as RawJourney[]).flatMap((j) =>
    j.forms
      .filter((f) => f.template)
      .map((f) => {
        const form = { id: f.id, template: f.template!, params: f.params ?? {}, hint: f.hint! };
        const g: JourneyGenerator = {
          type: isTemplateKey(form.template) ? TEMPLATES[form.template].type : "numeric",
          description: `Template ${form.template} with ${JSON.stringify(form.params)} (journey file).`,
          // The settings are fixed in the file: the check-up row carries none.
          params: z.object({}).strict(),
          reveals: NONE,
          generate: (_p, rng, m) => templateQuestion(form, j.lessonExamples ?? [], rng, m),
        };
        return [f.id, g] as const;
      }),
  ),
);
