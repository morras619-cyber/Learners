/**
 * MIF2 r2: CONTROLLED CONTRAST SETS for language-related difficulties, with an explicit check
 * that every set is mathematically equivalent. Inactive: no app code calls it; no set is
 * teacher-reviewed, so none is eligible for live use (tested).
 *
 * A contrast set asks the SAME mathematics (the same two numbers, the same operation, one step)
 * in five representations. How each is presented is fixed, so each comparison changes one thing:
 *  - numeric:    the bare calculation, read by the child ("7 - 4 = __");
 *  - visual:     a picture of the situation with the quantities as labels (never countable to
 *                the answer), and the everyday question read aloud;
 *  - everyday:   the story in everyday words, without the mathematical term, read aloud;
 *  - read-aloud: the story with the mathematical term, read aloud;
 *  - written:    exactly the read-aloud text, read by the child.
 * So: written vs read-aloud = the print; read-aloud vs everyday = the mathematical term;
 * everyday vs visual = the language of the story; numeric vs everything = the mathematics.
 *
 * What one set shows (first independent answers; a representation counts at its first sight):
 *  - numeric wrong: "the mathematics" (the representation explains nothing);
 *  - numeric right, written right: "no language difference";
 *  - numeric right, written wrong, and then
 *     - read-aloud right: "reading comprehension" (the print). It cannot separate decoding from
 *       understanding written language of learning and teaching;
 *     - read-aloud wrong, everyday right: "mathematical vocabulary" (the term), whatever the
 *       wrong answers were (r1 defect R4: a wrong operation here is the term's doing);
 *     - read-aloud and everyday wrong, visual right: "language of the story" (the words of the
 *       situation, heard or read, not only the term);
 *     - everyday AND visual answered with the other operation: "operation selection" (r1 defects
 *       R4 and R5: the picture form is read, and the everyday form must show it too);
 *     - otherwise no explanation, and the representations still needed are named.
 * One set is never more than "possible"; "likely" needs the same explanation in two sets on two
 * different days, not contradicted by sets showing no language difference. None of this is a
 * judgement of ability, and `confirmed` is always false.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import { saDay } from "@/diagnosis/evidence";
import { independence, type AnswerFacts } from "@/learning/independence";
import { POLICY_R2 } from "./reader";
import { CHECKS, eligible, type Mode, type ValidationRecord } from "./taxonomy";

export const CONTRAST_FILE = "data/curriculum/difficulties/r2/contrast-sets-r2.json";
export const WRONG_OPERATION = "OPS_WRONG_OPERATION";

export const REPRESENTATIONS = ["numeric", "visual", "everyday", "read-aloud", "written"] as const;
export type Representation = (typeof REPRESENTATIONS)[number];

const Text = z.object({ en: z.string().min(3), af: z.string().min(3) });
const CheckRecord = z.object({
  status: z.enum(["not-checked", "ai-checked", "failed", "teacher-approved"]),
  by: z.string().optional(),
  on: z.string().optional(),
  note: z.string().optional(),
});
const SetSchema = z.object({
  id: z.string().regex(/^cs-[a-z0-9-]+$/),
  grade: z.number().int().min(1).max(7),
  objective: z.string(),
  /** The manifestation a vocabulary finding belongs to (the term's own difficulty). */
  vocabularyManifestation: z.string(),
  math: z.object({
    operation: z.enum(["subtract", "add"]),
    a: z.number().int().min(0),
    b: z.number().int().min(0),
    steps: z.literal(1),
  }),
  answer: z.number().int(),
  wrongOperationAnswer: z.number().int(),
  term: Text,
  forms: z.object({
    numeric: Text,
    everyday: Text,
    written: Text,
    visual: Text.extend({
      picture: z.object({
        shows: z.array(z.number().int()).length(2),
        countable: z.literal(false),
        description: z.string().min(10),
      }),
    }),
  }),
  quarantined: z.string().min(10).optional(),
  validation: z.object(
    Object.fromEntries(CHECKS.map((c) => [c, CheckRecord])) as Record<
      (typeof CHECKS)[number],
      typeof CheckRecord
    >,
  ),
});
export const ContrastFileSchema = z.object({
  version: z.literal("MIF2-r2"),
  status: z.literal("draft"),
  verification: z.string().min(10),
  note: z.string().min(50),
  /** Mathematical terms a form without the term must not contain, per language. */
  terms: z.object({ en: z.array(z.string()).min(1), af: z.array(z.string()).min(1) }),
  /** The largest difference in word count allowed between the everyday and written forms. */
  maxWordDifference: z.number().int().min(0),
  sets: z.array(SetSchema).min(1),
});
export type ContrastFile = z.infer<typeof ContrastFileSchema>;
export type ContrastSet = ContrastFile["sets"][number];

export function readContrastFile(path = CONTRAST_FILE): ContrastFile {
  return ContrastFileSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

const numbersIn = (s: string) => (s.match(/\d+/g) ?? []).map(Number).sort((x, y) => x - y);
const words = (s: string) => s.split(/\s+/).filter((w) => /\p{L}|\d/u.test(w)).length;
/**
 * Whole words only ("verskil" does not match "verskillende"). A term written with " … " matches
 * its words in order with anything between them, for split verbs ("bly … oor").
 */
const has = (s: string, term: string) => {
  const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = term
    .toLowerCase()
    .split(" … ")
    .map((part) => esc(part.trim()))
    .join("(?![\\p{L}]).*?(?<![\\p{L}])");
  return new RegExp(`(?<![\\p{L}])${body}(?![\\p{L}])`, "u").test(s.toLowerCase());
};
const same = (x: number[], y: number[]) => x.length === y.length && x.every((v, i) => v === y[i]);

/**
 * Is the set mathematically equivalent across representations and languages, and does no form
 * reveal its own answer? Empty = it passes the code checks (an AI-level check, never teacher
 * review).
 */
export function contrastSetProblems(
  set: ContrastSet,
  file: Pick<ContrastFile, "terms" | "maxWordDifference">,
): string[] {
  const out: string[] = [];
  const { a, b, operation } = set.math;
  const compute = (op: "subtract" | "add") => (op === "subtract" ? a - b : a + b);
  if (set.answer !== compute(operation))
    out.push(`${set.id}: answer is not ${operation} of ${a}, ${b}`);
  const other = operation === "subtract" ? "add" : "subtract";
  if (set.wrongOperationAnswer !== compute(other))
    out.push(`${set.id}: wrong-operation answer is not ${other}`);
  if (set.answer < 0) out.push(`${set.id}: negative answer`);
  if (set.answer === set.wrongOperationAnswer)
    out.push(`${set.id}: the two operations give the same answer`);
  if ([a, b].includes(set.answer) || [a, b].includes(set.wrongOperationAnswer))
    out.push(
      `${set.id}: an answer equals one of the numbers given, so a copied number looks like an operation`,
    );
  const given = [a, b].sort((x, y) => x - y);
  for (const lang of ["en", "af"] as const) {
    const f = set.forms;
    for (const [name, text] of [
      ["numeric", f.numeric[lang]],
      ["everyday", f.everyday[lang]],
      ["written", f.written[lang]],
    ] as const)
      if (!same(numbersIn(text), given))
        out.push(`${set.id} ${lang} ${name}: numbers ${numbersIn(text)} are not exactly ${given}`);
    const visualNumbers = [...numbersIn(f.visual[lang]), ...f.visual.picture.shows].sort(
      (x, y) => x - y,
    );
    if (!same(visualNumbers, given))
      out.push(`${set.id} ${lang} visual: numbers are not exactly ${given}`);
    for (const [name, text] of Object.entries({
      numeric: f.numeric[lang],
      everyday: f.everyday[lang],
      written: f.written[lang],
      visual: f.visual[lang],
    }))
      for (const n of [set.answer, set.wrongOperationAnswer])
        if (numbersIn(text).includes(n))
          out.push(`${set.id} ${lang} ${name}: shows the answer ${n}`);
    if (!has(f.written[lang], set.term[lang]))
      out.push(`${set.id} ${lang}: written form lacks the term`);
    for (const t of file.terms[lang])
      for (const [name, text] of [
        ["everyday", f.everyday[lang]],
        ["visual", f.visual[lang]],
      ] as const)
        if (has(text, t)) out.push(`${set.id} ${lang} ${name}: contains the term "${t}"`);
    const d = Math.abs(words(f.everyday[lang]) - words(f.written[lang]));
    if (d > file.maxWordDifference)
      out.push(
        `${set.id} ${lang}: everyday and written differ by ${d} words (reading load not controlled)`,
      );
  }
  if (
    !same(
      [...set.forms.visual.picture.shows].sort((x, y) => x - y),
      given,
    )
  )
    out.push(`${set.id}: the picture does not show exactly the two numbers`);
  return out;
}

// ---------- Reading the child's answers ----------

export type ContrastAnswer = {
  at: Date;
  set: string;
  representation: Representation;
  /** "correct", OPS_WRONG_OPERATION, another error code, or "other-wrong". */
  response: string;
  facts: AnswerFacts;
};

export type LanguageExplanation =
  | "reading comprehension"
  | "mathematical vocabulary"
  | "language of the story"
  | "operation selection"
  | "the mathematics"
  | "no language difference";

/** Which manifestation each explanation belongs to (null: not a difficulty). */
export function manifestationFor(e: LanguageExplanation, set?: ContrastSet): string | null {
  if (e === "reading comprehension" || e === "language of the story") return "LANG-001";
  if (e === "mathematical vocabulary") return set?.vocabularyManifestation ?? "WP-001";
  if (e === "operation selection") return "OPS-001";
  return null;
}

export type SetReading = {
  set: string;
  day: string;
  explanation: LanguageExplanation | null;
  missing: Representation[];
};

export type ContrastReading = {
  explanation: LanguageExplanation | null;
  manifestation: string | null;
  stage: "no conclusion" | "possible" | "likely";
  sets: SetReading[];
  /** The representation (and set) that would best narrow the explanation next. */
  next: { set: string; representation: Representation } | null;
  confirmed: false;
  why: string[];
};

export function readSet(answers: readonly ContrastAnswer[]): SetReading {
  const first = new Map<Representation, ContrastAnswer>();
  const seen = new Set<Representation>();
  const inOrder = [...answers].sort((x, y) => x.at.getTime() - y.at.getTime());
  for (const a of inOrder) {
    // A representation counts at its first sight only (r1 defect R11).
    const isFirst = !seen.has(a.representation);
    seen.add(a.representation);
    if (isFirst && independence(a.facts).independent) first.set(a.representation, a);
  }
  const unusable = (r: Representation) => seen.has(r) && !first.has(r);
  const right = (r: Representation) => first.get(r)?.response === "correct";
  const wrong = (r: Representation) => first.has(r) && first.get(r)!.response !== "correct";
  const wrongOp = (r: Representation) => first.get(r)?.response === WRONG_OPERATION;
  // The set's day is the day of its first answer (review of r2, finding 9).
  const day = inOrder.length ? saDay(inOrder[0].at) : "";
  const set = inOrder[0]?.set ?? "";
  const need = (...rs: Representation[]) => rs.filter((r) => !first.has(r) && !unusable(r));
  const done = (explanation: LanguageExplanation | null, missing: Representation[] = []) => ({
    set,
    day,
    explanation,
    missing,
  });
  if (wrong("numeric")) return done("the mathematics");
  const core = need("numeric", "written");
  if (core.length || !first.has("numeric") || !first.has("written")) return done(null, core);
  if (right("written")) return done("no language difference");
  if (!first.has("read-aloud")) return done(null, need("read-aloud"));
  if (right("read-aloud")) return done("reading comprehension");
  if (!first.has("everyday")) return done(null, need("everyday"));
  if (right("everyday")) return done("mathematical vocabulary");
  if (!first.has("visual")) return done(null, need("visual"));
  if (right("visual")) return done("language of the story");
  if (wrongOp("everyday") && wrongOp("visual")) return done("operation selection");
  return done(null, []);
}

export function readContrasts(
  answers: readonly ContrastAnswer[],
  sets: readonly ContrastSet[] = [],
  mode: Mode = "simulation",
  grade?: number,
): ContrastReading {
  // A set is read only if it is known, eligible in this mode and not above the child's grade
  // (review of r2, findings 1 and 2). With no set list, only the simulation (unit tests) reads
  // answers; live mode then reads nothing.
  const usable = new Map(
    sets.map((s) => [
      s.id,
      eligible(s as { quarantined?: string; validation: ValidationRecord }, mode) &&
        (grade === undefined || s.grade <= grade),
    ]),
  );
  const bySet = new Map<string, ContrastAnswer[]>();
  for (const a of answers) {
    if (sets.length ? !usable.get(a.set) : mode !== "simulation") continue;
    bySet.set(a.set, [...(bySet.get(a.set) ?? []), a]);
  }
  const read = [...bySet.values()].map(readSet);
  const why: string[] = [];
  const pending = read.find((s) => s.explanation === null && s.missing.length);
  const next = pending ? { set: pending.set, representation: pending.missing[0] } : null;
  const decided = read.filter(
    (s) =>
      s.explanation !== null &&
      s.explanation !== "no language difference" &&
      s.explanation !== "the mathematics",
  );
  const none = (msg: string): ContrastReading => {
    why.push(msg);
    return {
      explanation: null,
      manifestation: null,
      stage: "no conclusion",
      sets: read,
      next,
      confirmed: false,
      why,
    };
  };
  if (!decided.length)
    return none(
      pending ? "a set still needs: " + pending.missing.join(", ") : "no language difference shown",
    );
  const kinds = new Set(decided.map((s) => s.explanation));
  if (kinds.size > 1) return none("the sets point to different explanations: no conclusion");
  const clean = read.filter((s) => s.explanation === "no language difference").length;
  const explanation = decided[0].explanation!;
  const days = new Set(decided.map((s) => s.day)).size;
  const stage =
    decided.length >= 2 && days >= POLICY_R2.likelyDays && clean * 2 < decided.length
      ? "likely"
      : "possible";
  if (stage === "possible")
    why.push(
      days < POLICY_R2.likelyDays
        ? "one day only: never more than possible"
        : "contradicted by sets that showed no language difference",
    );
  if (explanation === "reading comprehension")
    why.push("read-aloud cannot separate decoding the print from understanding written language");
  const set = sets.find((s) => s.id === decided[0].set);
  return {
    explanation,
    manifestation: manifestationFor(explanation, set),
    stage,
    sets: read,
    next,
    confirmed: false,
    why,
  };
}
