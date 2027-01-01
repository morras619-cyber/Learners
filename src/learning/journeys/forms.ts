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
 *     "3 + 2") is drawn again with the next random numbers, so lessons never give answers away;
 *   - NO ANSWER IN THE PICTURE (review B1, 22 December 2026): the templates themselves no longer
 *     show an answer before the child answers (fixed at the source; bank-wide guard
 *     src/practice/picture-leaks.test.ts); the journey tests keep checking every journey kind;
 *   - no "1 oranges" or "There are 1." (review B2): stories and counting pictures with a 1
 *     are drawn again (the frozen catalogues have no singular; proposal in the report);
 *   - the file's content options (schema.ts: picture, only, worked, story) are applied here.
 *
 * Generator forms (D1-D3) are not here: they are code generators the registry already knows.
 */
import { z } from "zod";
import type { DxQuestion, Misconception } from "@/diagnosis/generators";
import { messagesFor, type Messages } from "@/i18n";
import { formatNumber as f, pick, type Rng } from "@/practice/numbers";
import { generateQuestion, isTemplateKey, TEMPLATES } from "@/practice/templates";
import { RAW_JOURNEYS } from "./files";

type Story = { en: string; af: string; op?: "+" | "−" };
type Options = {
  picture?: "plain" | "none";
  only?:
    | "crosses-ten"
    | "two-digit-factors"
    | "change"
    | "non-unit"
    | "two-digit-dividend"
    | "two-or-more-groups"
    | "past-99"
    | "change-prices"
    | "ten-or-more-groups"
    | "five-digits";
  story?: Story[];
  worked?: "break-second" | "steps" | "percent-change" | "inverse" | "percent-of" | "add-prices";
};
type RawForm = Options & {
  id: string;
  template?: string;
  params?: Record<string, unknown>;
  hint?: { en: string; af: string };
};
type RawJourney = {
  forms: RawForm[];
  lessonExamples?: string[];
  lessonQuestions?: string[][];
  lessonFacts?: string[];
};

/**
 * Whether a text works through a calculation ("3 + 2"), not as part of a longer one: never
 * inside "13 + 2", "3 + 25", "4 + 3 + 2", "3 + 2 + 1" or, with the app's spaced thousands,
 * "1 003 + 2" or "3 + 2 000".
 */
export function mentions(text: string, example: string): boolean {
  let pattern = PATTERNS.get(example);
  if (!pattern) {
    const e = example.replace(/[+×÷−]/g, "\\$&");
    const before = String.raw`(?<!\d)(?<!\d )(?<![+−×÷] )`;
    const after = String.raw`(?!\d)(?! \d{3}(?!\d))(?! [+−×÷] \d)`;
    pattern = new RegExp(`${before}${e}${after}`);
    PATTERNS.set(example, pattern);
  }
  // The app writes thousands with a no-break space (formatNumber): compare as plain spaces.
  return pattern.test(text.replace(/\u00a0/g, " "));
}
/** One pattern for each lesson calculation, made once. */
const PATTERNS = new Map<string, RegExp>();

/** The four ways to write one fact: "27 + 15 = 42" is also 15 + 27, 42 − 15 and 42 − 27. */
export function factFamily(fact: string): string[] {
  const [, x, op, y, z] = /^(\d+) ([+−×÷]) (\d+) = (\d+)$/.exec(fact)!;
  const [a, b, c] = op === "+" || op === "×" ? [x, y, z] : [z, y, x];
  const [join, undo] = op === "+" || op === "−" ? ["+", "−"] : ["×", "÷"];
  return [`${a} ${join} ${b}`, `${b} ${join} ${a}`, `${c} ${undo} ${a}`, `${c} ${undo} ${b}`];
}

/** Whether a question (or its worked step) is one the lessons answer: every part is in it. */
export const isLessonQuestion = (prompt: string, questions: readonly (readonly string[])[]) =>
  questions.some((parts) =>
    parts.every((p) =>
      new RegExp(`(?<!\\d)${p.replace(/[+.]/g, "\\$&")}(?!\\d)`).test(
        prompt.replace(/\u00a0/g, " "),
      ),
    ),
  );

/** How often a question is drawn again before giving up (a lesson example every time). */
const REDRAWS = 200;

type Generated = ReturnType<typeof generateQuestion>;
type Picture = NonNullable<Generated["visual"]>;

const CALC = /^(\d{1,3}(?: \d{3})*) ([+−×]) (\d{1,3}(?: \d{3})*) = □$/;
const num = (s: string) => Number(s.replace(/ /g, ""));
/** The two numbers and the sign of a plain "a + b = □" prompt, or null. */
function calcOf(prompt: string): { a: number; op: string; b: number } | null {
  const c = CALC.exec(prompt.replace(/\u00a0/g, " "));
  return c ? { a: num(c[1]), op: c[2], b: num(c[3]) } : null;
}
/** The numbers a story or worked step shows, as written ("1 003" is one number). */
const numbersIn = (t: string) =>
  (t.replace(/\u00a0/g, " ").match(/\d{1,3}(?: \d{3})+(?!\d)|\d+/g) ?? []).map(num);

/** "What is 50% of 668?" names the percentage first; "A price of R668 goes down by 50%" the
 * amount: only the second is a change (never told apart by the numbers: 10% of 10, 50% of 50). */
const percentFirst = (prompt: string) => /^\D*\d+%/.test(prompt);

/** The sum at the end of a worked step: "... number sentence: 859 323 − 92 516 = 766 807." */
function sumOf(step: string): { x: number; op: string; y: number } | null {
  const c = /(\d{1,3}(?: \d{3})*) ([+−]) (\d{1,3}(?: \d{3})*) = [\d ]+\.?$/.exec(
    step.replace(/\u00a0/g, " "),
  );
  return c ? { x: num(c[1]), op: c[2], y: num(c[3]) } : null;
}

/** Whether a question passes the file's "only" option and the singular rule (B2). */
function wanted(template: string, q: Generated, only: Options["only"]): boolean {
  if (template === "word-problem" && numbersIn(q.prompt).includes(1)) return false;
  if (template === "count-objects" && q.type === "numeric" && q.answer === 1) return false;
  if (only === "crosses-ten") {
    const c = calcOf(q.prompt);
    if (!c) return false;
    return c.op === "+" ? (c.a % 10) + (c.b % 10) >= 10 : c.a % 10 < c.b % 10;
  }
  if (only === "change") return !percentFirst(q.prompt);
  if (only === "five-digits") {
    const c = sumOf(q.workedStep);
    return !!c && c.x >= 10_000 && c.y >= 10_000;
  }
  if (only === "non-unit") {
    // "60 ÷ 4 = 15, and 15 × 3 = 45.": the last factor is the numerator.
    const c = /= (\d+), .* × (\d+) = /.exec(q.workedStep);
    return !!c && Number(c[1]) >= 2 && Number(c[2]) >= 2;
  }
  if (only === "two-digit-dividend") {
    // The worked step of a fact or a story: "Write it as a number sentence: 72 ÷ 6 = 12."
    const c = /(\d+) ÷ \d+ = (\d+)\.$/.exec(q.workedStep);
    return !!c && Number(c[1]) >= 10 && Number(c[2]) >= 2 && Number(c[2]) === q.answer;
  }
  if (only === "two-or-more-groups")
    return !/^1 ×/.test(q.prompt) && !(q.prompt.includes("÷") && q.answer === 1);
  if (only === "change-prices") {
    const [a, b] = numbersIn(q.prompt);
    return a >= 40 && b >= 40 && a + b > 99;
  }
  if (only === "ten-or-more-groups") return Number(q.answer) >= 10;
  if (only === "past-99")
    return Math.max(...numbersIn(`${q.prompt} ${q.workedStep}`), Number(q.answer)) > 99;
  if (only === "two-digit-factors") {
    const c = /(\d+) × (\d+) = /.exec(q.workedStep.replace(/(\d)[ \u00a0](?=\d{3})/g, "$1"));
    return !!c && Number(c[1]) >= 10 && Number(c[2]) >= 10;
  }
  return true;
}

/** The picture shown before answering, as the file asks ("plain": no highlighted place). */
export function pictureOf(
  visual: Picture | undefined,
  picture: Options["picture"],
): Picture | undefined {
  if (!visual || picture === "none") return undefined;
  if (picture === "plain" && "highlightPlace" in visual) {
    const rest: Record<string, unknown> = { ...visual };
    delete rest.highlightPlace;
    return rest as Picture;
  }
  return visual;
}

/** A worked step that teaches (B6): 234 × 12 = 234 × 10 + 234 × 2 = 2 340 + 468 = 2 808. */
export function breakSecond(prompt: string): string | null {
  const c = calcOf(prompt);
  if (!c || c.op !== "×") return null;
  const tens = c.b - (c.b % 10);
  const ones = c.b % 10;
  const [a, t, o] = [f(c.a), f(tens), f(ones)];
  if (!tens || !ones) return `${a} × ${f(c.b)} = ${f(c.a * c.b)}`;
  return `${a} × ${f(c.b)} = ${a} × ${t} + ${a} × ${o} = ${f(c.a * tens)} + ${f(c.a * ones)} = ${f(c.a * c.b)}`;
}

const BOX =
  /(?:^|\n)(□|\d{1,3}(?: \d{3})*) ([+−]) (□|\d{1,3}(?: \d{3})*) = (□|\d{1,3}(?: \d{3})*)$/;
/**
 * The inverse operation as the way to find or check an answer, in numerals only:
 *   "685 432 − 241 815 = □" -> "685 432 − 241 815 = 443 617. Check: 443 617 + 241 815 = 685 432."
 *   "□ − 2 093 = 6 266"     -> "□ = 6 266 + 2 093 = 8 359. Check: 8 359 − 2 093 = 6 266."
 */
export function inverseOf(q: Generated, af = false): string | null {
  if (q.type !== "numeric") return null;
  const c = BOX.exec(q.prompt.replace(/\u00a0/g, " "));
  if (!c) return null;
  const [, x, op, y, z] = c;
  const n = (s: string) => (s === "□" ? q.answer : num(s));
  const [a, b, total] = [n(x), n(y), n(z)];
  if ((op === "+" ? a + b : a - b) !== total) return null;
  const sum = `${f(a)} ${op} ${f(b)} = ${f(total)}`;
  const back = op === "+" ? `${f(total)} − ${f(b)} = ${f(a)}` : `${f(total)} + ${f(b)} = ${f(a)}`;
  if (z === "□") return `${sum}. ${af ? "Kontroleer" : "Check"}: ${back}.`;
  const found =
    x === "□"
      ? op === "+"
        ? `□ = ${f(total)} − ${f(b)} = ${f(a)}`
        : `□ = ${f(total)} + ${f(b)} = ${f(a)}`
      : op === "+"
        ? `□ = ${f(total)} − ${f(a)} = ${f(b)}`
        : `□ = ${f(a)} − ${f(total)} = ${f(b)}`;
  return `${found}. ${af ? "Kontroleer" : "Check"}: ${sum}.`;
}
/**
 * A percentage of an amount worked through a fraction or through 10% (review of batch 2, N3):
 *   "What is 25% of 8?"    -> "25% = 1/4. 8 ÷ 4 = 2."
 *   "What is 30% of 650?"  -> "10% of 650 is 65. 30% is 3 × 65 = 195."
 *   "What is 15% of 1 700?" -> "10% of 1 700 is 170. 5% is half of that, 85. 170 + 85 = 255."
 *   "What is 40% of 805?" -> "40% = 2/5. 805 ÷ 5 = 161. 2 × 161 = 322."
 * A percentage with a whole-number answer always has one of these ways.
 */
function partOf(p: number, n: number, af: boolean): string {
  const part = (p * n) / 100;
  const ten = af ? `10% van ${f(n)} is ${f(n / 10)}.` : `10% of ${f(n)} is ${f(n / 10)}.`;
  if (100 % p === 0 && n % (100 / p) === 0)
    return `${p}% = 1/${100 / p}. ${f(n)} ÷ ${100 / p} = ${f(part)}.`;
  if (p % 10 === 0 && n % 10 === 0) return `${ten} ${p}% is ${p / 10} × ${f(n / 10)} = ${f(part)}.`;
  if (p === 15 && n % 20 === 0)
    return `${ten} 5% is ${af ? "die helfte daarvan" : "half of that"}, ${f(n / 20)}. ${f(n / 10)} + ${f(n / 20)} = ${f(part)}.`;
  let by = 100;
  while (p % by || 100 % by) by--;
  const [top, bottom] = [p / by, 100 / by];
  return `${p}% = ${top}/${bottom}. ${f(n)} ÷ ${bottom} = ${f(n / bottom)}. ${top} × ${f(n / bottom)} = ${f(part)}.`;
}
export function percentOf(q: Generated, af = false): string {
  if (q.type !== "numeric") return q.workedStep;
  const m = /(\d+)% (?:of|van) R?(\d{1,3}(?: \d{3})*)/.exec(q.prompt.replace(/\u00a0/g, " "));
  if (!m) return q.workedStep;
  const [p, n] = [Number(m[1]), num(m[2])];
  if ((p * n) / 100 !== q.answer) return q.workedStep;
  return partOf(p, n, af);
}

/**
 * A percentage increase or decrease worked to the end: how the part is found (partOf), then
 * "8 + 2 = 10." (or "8 − 2 = 6.").
 */
function percentChange(q: Generated, af: boolean): string {
  if (q.type !== "numeric" || percentFirst(q.prompt)) return q.workedStep;
  const [p, amount, part] = numbersIn(q.workedStep);
  if (amount === undefined || part === undefined) return q.workedStep;
  const found = partOf(p, amount, af);
  if (q.answer === amount + part) return `${found} ${f(amount)} + ${f(part)} = ${f(q.answer)}.`;
  if (q.answer === amount - part) return `${found} ${f(amount)} − ${f(part)} = ${f(q.answer)}.`;
  return q.workedStep;
}

/** The template's own tutor steps as one worked step ("Multiples of 6: 6, 12, 18 ..."), in
 * the child's language: for templates whose short worked step only states the answer. */
function stepsOf(q: Generated): string | null {
  const facts = (q as { facts?: { kind: string; steps?: { say: string; show?: string }[] } }).facts;
  if (facts?.kind !== "steps" || !facts.steps?.length) return null;
  return facts.steps.map((t) => (t.show ? `${t.say} ${t.show}` : t.say)).join(" ");
}

/** "What is 3/4 of 20?", a change question, a sum or a multiplication, as a story of the file: only
 * the numbers are filled in. */
function told({ prompt, workedStep }: Generated, rng: Rng, stories: Story[], af: boolean): string {
  const sum = stories[0].op ? sumOf(workedStep) : null;
  const story = pick(rng, sum ? stories.filter((s) => s.op === sum.op) : stories);
  const words = af ? story.af : story.en;
  if (sum) return words.replace("{x}", f(sum.x)).replace("{y}", f(sum.y));
  const times = calcOf(prompt);
  if (times) return words.replace("{x}", f(times.a)).replace("{y}", f(times.b));
  if (words.includes("{a}")) {
    const [a, b, p] = numbersIn(prompt);
    return words.replace("{a}", f(a)).replace("{b}", f(b)).replace("{p}", f(p));
  }
  const c = /^(?:What|Wat) is (.+) (?:of|van) (\d[\d \u00a0]*)\?$/.exec(prompt);
  if (!c) throw new Error(`not a fraction of a number: ${prompt}`);
  return words.replace("{f}", c[1]).replace("{n}", c[2]);
}

/** "R59 + R72 = R131. R200 − R131 = R69 change.": both steps of a change question. */
function addPrices(q: Generated): string {
  const [a, b] = numbersIn(q.prompt);
  return `R${f(a)} + R${f(b)} = R${f(a + b)}. ${q.workedStep}`;
}

/** What a question gives away of a lesson: one of its sums, facts (as families) or questions. */
export function fromLesson(
  shown: string,
  examples: readonly string[],
  families: readonly string[],
  questions: readonly (readonly string[])[],
): string | null {
  const plain = shown.replace(/R(?=\d)/g, "");
  return (
    examples.find((e) => mentions(shown, e)) ??
    families.find((e) => mentions(plain, e)) ??
    (isLessonQuestion(shown, questions) ? "a lesson's own question" : null)
  );
}

export function templateQuestion(
  form: Options & {
    id: string;
    template: string;
    params: Record<string, unknown>;
    hint: { en: string; af: string };
  },
  examples: readonly string[],
  rng: Rng,
  m: Messages,
  lessonQuestions: readonly (readonly string[])[] = [],
  lessonFacts: readonly string[] = [],
): DxQuestion {
  if (!isTemplateKey(form.template))
    throw new Error(`${form.id}: unknown template ${form.template}`);
  const af = m === messagesFor("af");
  const hint = af ? form.hint.af : form.hint.en;
  for (let t = 0; t < REDRAWS; t++) {
    const q = generateQuestion(form.template, form.params, rng, m);
    if (!wanted(form.template, q, form.only)) continue;
    const workedStep =
      form.worked === "break-second"
        ? (breakSecond(q.prompt) ?? q.workedStep)
        : form.worked === "steps"
          ? (stepsOf(q) ?? q.workedStep)
          : form.worked === "percent-change"
            ? percentChange(q, af)
            : form.worked === "inverse"
              ? (inverseOf(q, af) ?? q.workedStep)
              : form.worked === "percent-of"
                ? percentOf(q, af)
                : form.worked === "add-prices"
                  ? addPrices(q)
                  : q.workedStep;
    const visual = pictureOf(q.visual, form.picture);
    const shown = `${q.prompt} | ${workedStep}`;
    if (fromLesson(shown, examples, lessonFacts, lessonQuestions)) continue;
    if (q.type === "numeric") {
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 9_999_999)
        throw new Error(`${form.id}: a typed answer must be a whole number (${q.answer})`);
      return {
        type: "numeric",
        prompt: form.story ? told(q, rng, form.story, af) : q.prompt,
        answer: String(q.answer),
        wrong: {},
        hint,
        workedStep,
        ...(visual ? { visual } : {}),
      };
    }
    return {
      type: "multiple_choice",
      prompt: q.prompt,
      choices: q.choices.map((c) => ({ key: c, label: c })),
      answer: q.answer,
      wrong: {},
      hint,
      workedStep,
      ...(visual ? { visual } : {}),
    };
  }
  throw new Error(`${form.id}: no question of the kind asked in ${REDRAWS} draws`);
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
  (RAW_JOURNEYS as RawJourney[]).flatMap((j) => {
    const families = (j.lessonFacts ?? []).flatMap(factFamily);
    return j.forms
      .filter((f) => f.template)
      .map((f) => {
        const form = {
          id: f.id,
          template: f.template!,
          params: f.params ?? {},
          hint: f.hint!,
          picture: f.picture,
          only: f.only,
          worked: f.worked,
          story: f.story,
        };
        const g: JourneyGenerator = {
          type: isTemplateKey(form.template) ? TEMPLATES[form.template].type : "numeric",
          description: `Template ${form.template} with ${JSON.stringify(form.params)} (journey file).`,
          // The settings are fixed in the file: the check-up row carries none.
          params: z.object({}).strict(),
          reveals: NONE,
          generate: (_p, rng, m) =>
            templateQuestion(
              form,
              j.lessonExamples ?? [],
              rng,
              m,
              j.lessonQuestions ?? [],
              families,
            ),
        };
        return [f.id, g] as const;
      });
  }),
);
