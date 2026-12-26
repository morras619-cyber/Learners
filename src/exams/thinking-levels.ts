/**
 * DRAFT thinking (cognitive) levels of questions (LE4.07), for a teacher to check (open question
 * 411). A level is worked out only from what is stored, by the rules below; nobody has reviewed
 * them, and a question the rules cannot place honestly has NO level. The level NAMES and the wanted
 * shares are the blueprint's own (`cognitiveLevels` in data/exams/blueprints.json, which cites
 * its CAPS/KABV pages); nothing is worded here.
 *
 * Mathematics Grades 4-7 (CAPS Mathematics Grades 4-6, 2011, Table 4.2, p. 296; CAPS Mathematics
 * Grades 7-9, 2011, Table 4.2, p. 157). Every sum is made by a template, and one template always
 * asks the same kind of thinking, so the level belongs to the template: MATHS below, with the
 * table's own descriptor or example it was matched to. Null: we could not match it.
 *
 * Social Sciences Grades 4-6 (CAPS Social Sciences Grades 4-6, 2011, table of verbs, p. 50). The
 * level follows the question's first word. A verb the table puts in two orders (define, match,
 * select, discuss, interpret, summarise, relate, construct, generalise) gives no level. Two
 * additions are OURS, not the table's: who/when/where = recall, why = explain. Statements (true or
 * false), "Choose ALL", "Which" and "What" give no level: they can ask for either.
 *
 * Every other subject: no level. EMS has shares in its blueprint, but the page with its verbs is
 * not in the project; the other blueprints name no shares at all.
 */
import type { Blueprint } from "./blueprints";

/** Position in the blueprint's own list of levels, or null: not placed. */
export type Level = number | null;

/** 0 knowledge, 1 routine procedures, 2 complex procedures, 3 problem solving. */
const MATHS: Record<string, 0 | 1 | 2 | 3 | null> = {
  // Knowledge: "straight recall", "use of mathematical facts", "appropriate use of vocabulary".
  "add-zero": 0,
  "angle-type": 0,
  calendar: 0,
  "circle-part": 0,
  "compare-numbers": 0,
  "compare-symbol": 0,
  "count-sides": 0,
  "decimal-compare": 0,
  "decimal-place-value": 0,
  "expand-number": 0,
  exponents: 0,
  "name-fraction": 0,
  "name-lines": 0,
  "name-shape": 0,
  "name-solid": 0,
  "number-properties": 0,
  "odd-even": 0,
  "order-numbers": 0,
  "place-value": 0,
  "read-clock": 0,
  "solid-properties": 0,
  "squares-cubes": 0,
  symmetry: 0,
  "times-table": 0,
  transformation: 0,
  "triangle-type": 0,
  // Knowledge: "estimation and appropriate rounding off of numbers".
  "round-off": 0,
  // Knowledge: "identification and direct use of correct formula".
  "area-formula": 0,
  "simple-interest": 0,
  volume: 0,
  // Knowledge, the table's examples: the next numbers in a sequence, factors, prime factors.
  "count-on": 0,
  "factor-of": 0,
  "multiple-of": 0,
  "number-pattern": 0,
  "prime-composite": 0,
  "prime-factors": 0,

  // Routine: "perform well-known procedures", "simple applications and calculations".
  add: 1,
  "add-fractions": 1,
  "add-subtract-fractions": 1,
  "add-subtract-within": 1,
  "area-count": 1,
  "compare-fractions": 1,
  "compare-measures": 1,
  "convert-decimal-units": 1,
  "convert-units": 1,
  "decimal-calc": 1,
  divide: 1,
  "divide-remainder": 1,
  enlargement: 1,
  "equivalent-fraction": 1,
  "flow-diagram": 1,
  "fraction-decimal-percent": 1,
  "fraction-of": 1,
  integers: 1,
  "lcm-hcf": 1,
  "measure-story": 1,
  money: 1,
  multiply: 1,
  "multiply-fractions": 1,
  "order-of-operations": 1,
  "percent-of": 1,
  perimeter: 1,
  "powers-mixed": 1,
  "scientific-notation": 1,
  "simplify-fraction": 1,
  substitute: 1,
  subtract: 1,
  "surface-area": 1,
  "table-rule": 1,
  "time-24h": 1,
  "time-interval": 1,
  "time-units": 1,
  "word-problem": 1,
  // Routine, the table's examples: x + 4 = 10, and the mean of five marks.
  "missing-addend": 1,
  "missing-number": 1,
  "solve-equation": 1,
  "unknown-angle": 1,
  "data-summary": 1,
  // Routine: "derivation from given information may be involved".
  "pie-chart": 1,
  "read-bar-graph": 1,
  "read-double-bar-graph": 1,
  "read-pictograph": 1,
  tally: 1,

  // Complex: "investigations to describe rules and relationships".
  "geometric-pattern": 2,

  // Problem solving: "unseen, non-routine problems (which are not necessarily difficult)".
  "puzzle.code-breaker": 3,
  "puzzle.number-square": 3,

  // Not placed: the table gives no clear home.
  chance: null,
  outcomes: null,
  "puzzle.number-chain": null,
  "share-equally": null,
  // Not placed until a teacher decides (question 411): each could belong to two levels.
  "puzzle.balance": null,
  "ratio-rate": null,
  "shape-property-problem": null,
};

/** First words of a Social Sciences question. 0 lower, 1 middle, 2 higher order. */
const SOCIAL: Record<string, 0 | 1 | 2> = {
  ...Object.fromEntries(
    ["count", "identify", "label", "list", "name", "outline", "quote", "recognise", "state"].map(
      (w) => [w, 0 as const],
    ),
  ),
  ...Object.fromEntries(
    [
      ...["classify", "compare", "convert", "describe", "distinguish", "estimate", "explain"],
      ...["infer", "paraphrase", "rewrite", "compute", "demonstrate", "draw", "illustrate"],
      ...["predict", "solve", "use"],
    ].map((w) => [w, 1 as const]),
  ),
  ...Object.fromEntries(
    [
      ...["differentiate", "investigate", "design", "formulate", "conclude", "contrast"],
      ...["criticise", "decide", "evaluate", "judge", "justify", "recommend"],
    ].map((w) => [w, 2 as const]),
  ),
  // Our two additions (see above).
  who: 0,
  when: 0,
  where: 0,
  why: 1,
};

export type LevelQuestion = {
  type: string;
  templateKey: string | null;
  content: unknown;
};

/** The draft level of one question, for a paper with these levels. Null: not placed. */
export function thinkingLevel(
  q: LevelQuestion,
  blueprint: Pick<Blueprint, "subjects" | "grade" | "cognitiveLevels"> | null,
): Level {
  const levels = blueprint?.cognitiveLevels;
  if (!levels) return null;
  const has = (s: string) => blueprint.subjects.includes(s as Blueprint["subjects"][number]);
  if (has("MATH") && levels.length === 4) return q.templateKey ? mathsLevel(q.templateKey) : null;
  if ((has("SSG") || has("SSH")) && blueprint.grade <= 6 && levels.length === 3) {
    if (q.type === "true_false") return null;
    const en = (q.content as { en?: { prompt?: string } } | null)?.en?.prompt ?? "";
    const word = /^[A-Za-z]+/.exec(en.trim())?.[0].toLowerCase();
    return (word && Object.hasOwn(SOCIAL, word) ? SOCIAL[word] : null) as Level;
  }
  return null;
}
const mathsLevel = (key: string): Level => (Object.hasOwn(MATHS, key) ? MATHS[key] : null);
/** Every template the maths table names (for the test that none is forgotten). */
export const MATHS_TEMPLATES_PLACED = Object.keys(MATHS);

/**
 * How a paper's marks are spread over the levels, beside the shares its pattern asks for.
 * Null where the pattern names no levels.
 */
export function thinkingMix(
  asked: readonly { marks: number; level: Level }[],
  blueprint: Pick<Blueprint, "cognitiveLevels"> | null,
) {
  const levels = blueprint?.cognitiveLevels;
  if (!levels) return null;
  const total = asked.reduce((s, a) => s + a.marks, 0);
  const sum = (l: Level) => asked.reduce((s, a) => s + (a.level === l ? a.marks : 0), 0);
  return {
    levels: levels.map((l, i) => ({
      label: l.label,
      wantedMarks: Math.round((l.percent / 100) * total),
      marks: sum(i),
    })),
    /** Marks of questions with no draft level. */
    notPlaced: sum(null),
    total,
  };
}
export type ThinkingMix = NonNullable<ReturnType<typeof thinkingMix>>;
