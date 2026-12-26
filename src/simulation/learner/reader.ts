/**
 * How a simulated learner READS a question: from the words and choices a child would see (never
 * the answer key or Learners' list of predicted mistakes), into a task it can try to solve.
 *
 * It understands the main Grade 6 fraction question forms. Anything else is "not modelled": the
 * learner can then only know it, guess or tap "not sure", and the report counts it separately.
 */
import { readValue, type Q } from "./arith";

/** What the learner is shown. Exactly what a child sees: no answer, no predicted mistakes. */
export type QuestionView = {
  prompt: string;
  kind: "choice" | "number" | "fraction";
  choices?: { key: string; label: string }[];
};

export type Op = "+" | "-";
export type Task =
  | { kind: "arith"; a: Q; b: Q; op: Op; mixed: boolean; story: boolean }
  | { kind: "missingAddend"; a: Q; total: Q }
  | { kind: "estimate"; a: Q; b: Q; op: Op }
  | { kind: "of"; frac: Q; whole: number; then: "none" | "left" }
  | { kind: "ofMissingWhole"; frac: Q; part: number }
  | { kind: "percentOf"; p: number; whole: number; then: "none" | "left" }
  | { kind: "percentMissingWhole"; p: number; part: number }
  | { kind: "toPercent"; a: Q }
  /** plain: the things compared are written as fractions (not worked out, like "1/2 of 10"). */
  | { kind: "compare"; items: { key: string; v: Q }[]; want: "max" | "sign"; plain: boolean }
  | { kind: "order"; lists: { key: string; vs: Q[] }[] }
  | { kind: "sameAs"; target: Q; not: boolean }
  | { kind: "equivMissing"; a: Q; top: number }
  | { kind: "equivMissingTop"; a: Q; bottom: number; story: boolean }
  | { kind: "simplify"; a: Q }
  | { kind: "noWhole"; a: Q }
  | { kind: "countUnits"; unit: number; a: Q }
  | { kind: "claim"; claim: Claim }
  | { kind: "pickValue"; target: Q };

export type Claim =
  | { kind: "bigger"; a: Q; b: Q }
  | { kind: "same"; a: Q; b: Q }
  | { kind: "sum"; a: Q; b: Q; op: Op; result: Q; mixed: boolean };

const VAL = String.raw`(\d+ \d+\/\d+|\d+\/\d+|\d+)`;
const clean = (s: string) =>
  s
    .replace(/[−–]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/(\d) (\d{3})(?![\d/])/g, "$1$2") // "1 140" is one thousand one hundred and forty
    .trim();
const v = (s: string) => readValue(s)!;
const UNITS: Record<string, number> = {
  halves: 2,
  thirds: 3,
  quarters: 4,
  fifths: 5,
  sixths: 6,
  eighths: 8,
};

/** The numbers in a text, in order (fractions, mixed numbers and whole numbers). */
function values(text: string): Q[] {
  return [...text.matchAll(new RegExp(VAL, "g"))].map((m) => v(m[1]));
}

/** A small evaluator for choice labels such as "(120 ÷ 3) × 2", "120 ÷ 3", "1/2 of 10", "10% of 30". */
function labelValue(label: string): Q | null {
  const t = clean(label);
  let m = new RegExp(`^${VAL} of (\\d+)$`).exec(t);
  if (m) {
    const f = v(m[1]);
    return { n: f.n * +m[2], d: f.d };
  }
  m = /^(\d+)% of (\d+)$/.exec(t);
  if (m) return { n: +m[1] * +m[2], d: 100 };
  m = /^\((\d+) ÷ (\d+)\) × (\d+)$/.exec(t);
  if (m) return { n: +m[1] * +m[3], d: +m[2] };
  m = /^(\d+) ÷ (\d+)$/.exec(t);
  if (m) return { n: +m[1], d: +m[2] };
  m = /^(\d+) × (\d+)$/.exec(t);
  if (m) return { n: +m[1] * +m[2], d: 1 };
  m = new RegExp(`^${VAL} ([+-]) ${VAL}$`).exec(t);
  if (m) {
    const a = v(m[1]);
    const b = v(m[3]);
    return m[2] === "+"
      ? { n: a.n * b.d + b.n * a.d, d: a.d * b.d }
      : { n: a.n * b.d - b.n * a.d, d: a.d * b.d };
  }
  return readValue(t);
}

/** Read the question. Returns null when the learner's reader does not model this form. */
export function readTask(view: QuestionView): Task | null {
  const p = clean(view.prompt);
  const choices = view.choices ?? [];
  let m: RegExpExecArray | null;

  m = /^[A-Z][a-z]+ says: "(.+?)\.?" Is that right\?$/.exec(p);
  if (m) {
    const s = clean(m[1]);
    let c = new RegExp(`^${VAL} is bigger than ${VAL}$`).exec(s);
    if (c) return { kind: "claim", claim: { kind: "bigger", a: v(c[1]), b: v(c[2]) } };
    c = new RegExp(`^${VAL} is the same as ${VAL}(%?)$`).exec(s);
    if (c) {
      const b = c[3] ? { n: v(c[2]).n, d: 100 } : v(c[2]);
      return { kind: "claim", claim: { kind: "same", a: v(c[1]), b } };
    }
    c = new RegExp(`^${VAL} ([+-]) ${VAL} = ${VAL}$`).exec(s);
    if (c) {
      return {
        kind: "claim",
        claim: {
          kind: "sum",
          a: v(c[1]),
          op: c[2] as Op,
          b: v(c[3]),
          result: v(c[4]),
          mixed: /\d \d+\//.test(s),
        },
      };
    }
    return null;
  }

  m = new RegExp(`^${VAL} ([+-]) ${VAL} = \\?$`).exec(p);
  if (m)
    return {
      kind: "arith",
      a: v(m[1]),
      op: m[2] as Op,
      b: v(m[3]),
      mixed: /\d \d+\//.test(p),
      story: false,
    };

  m = new RegExp(`^What is missing\\? ${VAL} \\+ \\? = ${VAL}$`).exec(p);
  if (m) return { kind: "missingAddend", a: v(m[1]), total: v(m[2]) };

  m = new RegExp(`^Is ${VAL} ([+-]) ${VAL} more than 1, less than 1, or exactly 1\\?$`).exec(p);
  if (m) return { kind: "estimate", a: v(m[1]), op: m[2] as Op, b: v(m[3]) };

  m = new RegExp(`What is ${VAL} of (\\d+)\\?$`).exec(p);
  if (m) return { kind: "of", frac: v(m[1]), whole: +m[2], then: "none" };

  m = new RegExp(`^${VAL} of a number is (\\d+)\\. What is the number\\?$`).exec(p);
  if (m) return { kind: "ofMissingWhole", frac: v(m[1]), part: +m[2] };

  m = new RegExp(
    `has R(\\d+) and spends ${VAL} of it\\. How many rand (are left|does [A-Z][a-z]+ spend)\\?$`,
  ).exec(p);
  if (m)
    return { kind: "of", frac: v(m[2]), whole: +m[1], then: m[3] === "are left" ? "left" : "none" };

  m = /^What is (\d+)% of (\d+)\?$/.exec(p);
  if (m) return { kind: "percentOf", p: +m[1], whole: +m[2], then: "none" };

  m =
    /costs R(\d+)\. The shop takes (\d+)% off the price\. How many rand (is taken off|do you pay now)\?$/.exec(
      p,
    );
  if (m)
    return {
      kind: "percentOf",
      p: +m[2],
      whole: +m[1],
      then: m[3] === "is taken off" ? "none" : "left",
    };

  m = /^(\d+)% of a number is (\d+)\. What is the number\?$/.exec(p);
  if (m) return { kind: "percentMissingWhole", p: +m[1], part: +m[2] };

  m = new RegExp(`^${VAL} is the same as what percentage\\?$`).exec(p);
  if (m) return { kind: "toPercent", a: v(m[1]) };

  m = new RegExp(`^Fill in the missing bottom number: ${VAL} = (\\d+)\\/\\?$`).exec(p);
  if (m) return { kind: "equivMissing", a: v(m[1]), top: +m[2] };

  m = new RegExp(`^Fill in the missing top number: ${VAL} = \\?\\/(\\d+)$`).exec(p);
  if (m) return { kind: "equivMissingTop", a: v(m[1]), bottom: +m[2], story: false };

  m =
    /cut a cake into (\d+) equal pieces and ate (\d+) of them\. .* into (\d+) equal pieces\. How many pieces must/.exec(
      p,
    );
  if (m) return { kind: "equivMissingTop", a: { n: +m[2], d: +m[1] }, bottom: +m[3], story: true };

  m = new RegExp(`^Write ${VAL} in its simplest form\\.$`).exec(p);
  if (m) return { kind: "simplify", a: v(m[1]) };

  m = new RegExp(`^Write ${VAL} as a fraction with no whole number\\.$`).exec(p);
  if (m) return { kind: "noWhole", a: v(m[1]) };

  m = new RegExp(`^How many (\\w+) are there in ${VAL}\\?$`).exec(p);
  if (m && UNITS[m[1]]) return { kind: "countUnits", unit: UNITS[m[1]], a: v(m[2]) };

  m = new RegExp(`^Which (?:fraction|mixed number) is (NOT )?the same as ${VAL}(%?)\\?$`).exec(p);
  if (m) {
    const t = m[3] ? { n: v(m[2]).n, d: 100 } : v(m[2]);
    return { kind: "sameAs", target: t, not: !!m[1] };
  }

  m = new RegExp(
    `^Which (?:sum|way) (?:has the same answer as|gives) ${VAL} ([+-]|of) ?${VAL}\\?$`,
  ).exec(p);
  if (m) {
    const target = labelValue(`${m[1]} ${m[2]} ${m[3]}`);
    if (target) return { kind: "pickValue", target };
  }

  m = new RegExp(`^Which sign goes in the box\\? ${VAL} □ ${VAL}$`).exec(p);
  if (m)
    return {
      kind: "compare",
      items: [
        { key: "a", v: v(m[1]) },
        { key: "b", v: v(m[2]) },
      ],
      want: "sign",
      plain: true,
    };

  // Stories with two amounts: add or take away by the question's words.
  const amounts = values(p);
  if (view.kind === "fraction" && amounts.length === 2 && /How (much|many|long)/.test(p)) {
    const op: Op = /further|more than|longer than|left|difference/.test(p) ? "-" : "+";
    return {
      kind: "arith",
      a: amounts[0],
      b: amounts[1],
      op,
      mixed: /\d \d+\//.test(p),
      story: true,
    };
  }

  // Which is bigger / more / further: compare the choices (or the story's two amounts).
  if (
    /^Which (?:is|fraction is the) (?:bigger|biggest|more)\?$/.test(p) ||
    /Who (?:walked further|ate more)\?$/.test(p)
  ) {
    const items: { key: string; v: Q }[] = [];
    const story = /Who /.test(p);
    for (const c of choices) {
      if (c.key === "same") continue;
      const val = story ? null : labelValue(c.label);
      if (val) items.push({ key: c.key, v: val });
    }
    if (story && amounts.length === 2) {
      items.push({ key: "first", v: amounts[0] }, { key: "second", v: amounts[1] });
    }
    const plain =
      story || choices.every((c) => c.key === "same" || readValue(clean(c.label)) !== null);
    if (items.length >= 2) return { kind: "compare", items, want: "max", plain };
    return null;
  }
  if (/^Which list goes from smallest to biggest\?$/.test(p)) {
    return { kind: "order", lists: choices.map((c) => ({ key: c.key, vs: values(c.label) })) };
  }
  return null;
}

export { labelValue, values };

/** How demanding the question is to READ (the learner's estimate; documented as crude). */
export function readingLoad(view: QuestionView) {
  const p = clean(view.prompt);
  const words = p.split(" ").filter((w) => /[A-Za-z]/.test(w));
  return {
    words: words.length,
    story: /[A-Z][a-z]+ (?:has|ate|drank|walked|cut|says)|One plank|A shirt/.test(p),
    longWords: words.filter((w) => w.replace(/[^A-Za-z]/g, "").length >= 9).length,
  };
}
