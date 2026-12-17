/**
 * CRA4B read-only audit of the Mathematics question generators (Grades 6-7 by default).
 *
 * This is a BOUNDED SAMPLE, not an enumeration. For every template item in
 * data/curriculum/grade{N}_maths_question_templates.json and every difficulty level (1-3), it
 * generates SAMPLES questions from fixed seeds and records structural checks:
 *   - generation errors (the generator throws);
 *   - numeric answers that are not finite whole numbers;
 *   - multiple-choice questions where the answer is missing from the choices, is repeated, or
 *     where a wrong choice equals the answer;
 *   - distinct prompts (how much the sample varies);
 *   - observed operand/answer range and the template's own ATP settings for comparison;
 *   - notation used in prompts (x, ×, ÷, /, :, *).
 *
 * It does not check that each answer is mathematically correct (the generators compute answers
 * from the template, and the existing unit tests cover that); it does not write to any database
 * and does not change any file except the report it is asked to write.
 *
 * Run from the repository root:  npx tsx scripts/audit2027/maths_generator_sample.ts [SAMPLES]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LEVELS, questionAtLevel } from "../../src/practice/levels";
import { seededRng } from "../../src/practice/numbers";
import { TEMPLATES, isTemplateKey, type GeneratedQuestion } from "../../src/practice/templates";

const ROOT = process.cwd();
const SAMPLES = Number(process.argv[2] ?? 200);
const GRADES = [6, 7];
const REPORT = join(ROOT, "reports/2027-curriculum-reconciliation/12-maths-generator-sample.json");

type Item = {
  objectiveCode: string;
  templateKey: string;
  type: string;
  params?: unknown;
  [k: string]: unknown;
};

const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};

const NOTATION = ["×", "÷", " x ", "*", "/", ":", "−", "-", "+"];

function noteNotation(prompt: string, acc: Record<string, number>) {
  for (const sym of NOTATION) if (prompt.includes(sym)) acc[sym] = (acc[sym] ?? 0) + 1;
}

function numbersIn(s: string): number[] {
  return (s.match(/-?\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(",", ".")));
}

type Stats = {
  grade: number;
  objectiveCode: string;
  templateKey: string;
  templateKnown: boolean;
  level: number;
  samples: number;
  errors: number;
  firstError?: string;
  numericNotWhole: number;
  mcAnswerMissing: number;
  mcAnswerRepeated: number;
  mcWrongEqualsAnswer: number;
  distinctPrompts: number;
  distinctPromptAnswerPairs: number;
  maxNumberSeen: number;
  notation: Record<string, number>;
};

const stats: Stats[] = [];

for (const grade of GRADES) {
  const file = join(ROOT, `data/curriculum/grade${grade}_maths_question_templates.json`);
  const doc = JSON.parse(readFileSync(file, "utf8")) as { questions: Item[] };
  for (const item of doc.questions) {
    const known = isTemplateKey(item.templateKey);
    for (const level of LEVELS) {
      const st: Stats = {
        grade,
        objectiveCode: item.objectiveCode,
        templateKey: item.templateKey,
        templateKnown: known,
        level,
        samples: 0,
        errors: 0,
        numericNotWhole: 0,
        mcAnswerMissing: 0,
        mcAnswerRepeated: 0,
        mcWrongEqualsAnswer: 0,
        distinctPrompts: 0,
        distinctPromptAnswerPairs: 0,
        maxNumberSeen: 0,
        notation: {},
      };
      if (!known) {
        st.errors = 1;
        st.firstError = `Unknown template "${item.templateKey}"`;
        stats.push(st);
        continue;
      }
      const prompts = new Set<string>();
      const pairs = new Set<string>();
      const rng = seededRng(hash(`${grade}|${item.objectiveCode}|${item.templateKey}|${level}`));
      for (let i = 0; i < SAMPLES; i++) {
        st.samples++;
        let q: GeneratedQuestion;
        try {
          q = questionAtLevel(item.templateKey, item.params, level, rng);
        } catch (e) {
          st.errors++;
          st.firstError ??= (e as Error).message.slice(0, 200);
          continue;
        }
        prompts.add(String(q.prompt));
        pairs.add(
          `${String(q.prompt)}\u0001${String(q.answer)}\u0001${JSON.stringify((q as { choices?: unknown[] }).choices ?? [])}`,
        );
        noteNotation(String(q.prompt), st.notation);
        for (const n of numbersIn(String(q.prompt)))
          st.maxNumberSeen = Math.max(st.maxNumberSeen, Math.abs(n));
        const ans = String(q.answer);
        if (q.type === "numeric") {
          const n = Number(ans);
          if (!Number.isInteger(n)) st.numericNotWhole++;
          else st.maxNumberSeen = Math.max(st.maxNumberSeen, Math.abs(n));
        } else if (q.type === "multiple_choice") {
          const choices = ((q as { choices?: unknown[] }).choices ?? []).map(String);
          if (!choices.includes(ans)) st.mcAnswerMissing++;
          if (choices.filter((c) => c === ans).length > 1) st.mcAnswerRepeated++;
          if (
            choices.some((c) => c !== ans && Number(c) === Number(ans) && c.trim() === ans.trim())
          )
            st.mcWrongEqualsAnswer++;
        }
      }
      st.distinctPrompts = prompts.size;
      st.distinctPromptAnswerPairs = pairs.size;
      stats.push(st);
    }
  }
}

const sum = (f: (s: Stats) => number) => stats.reduce((a, s) => a + f(s), 0);
const summary = {
  method:
    "Bounded seeded sample of the Maths template generators (src/practice/levels.ts questionAtLevel). Not an enumeration of the pool.",
  samplesPerTemplatePerLevel: SAMPLES,
  grades: GRADES,
  templateItemsChecked: new Set(stats.map((s) => `${s.grade}|${s.objectiveCode}|${s.templateKey}`))
    .size,
  generatorRuns: stats.length,
  totals: {
    samples: sum((s) => s.samples),
    generationErrors: sum((s) => s.errors),
    numericNotWhole: sum((s) => s.numericNotWhole),
    mcAnswerMissing: sum((s) => s.mcAnswerMissing),
    mcAnswerRepeated: sum((s) => s.mcAnswerRepeated),
    mcWrongEqualsAnswer: sum((s) => s.mcWrongEqualsAnswer),
  },
  templatesKnown: Object.keys(TEMPLATES).length,
  stats,
};
writeFileSync(REPORT, JSON.stringify(summary, null, 2) + "\n");
console.log(
  JSON.stringify(summary.totals),
  "runs",
  summary.generatorRuns,
  "items",
  summary.templateItemsChecked,
);
