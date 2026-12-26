/**
 * Counts explanations that explain nothing, for every kind of maths question in the seed files, in
 * both languages: the stored line, and what the "why" layer (src/practice/why) shows instead.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/why-survey.ts [questions per setting] [--list]
 */
import { readFileSync } from "node:fs";
import { messagesFor } from "@/i18n";
import { questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import type { GeneratedQuestion } from "@/practice/template-kit";
import { whyFor } from "@/practice/why";
import { faultsIn, type Fault } from "@/practice/why/check";

const PER = Number(process.argv[2]) || 20;
const LIST = process.argv.includes("--list");
type Count = {
  n: number;
  replaced: number;
  before: Partial<Record<Fault | "any", number>>;
  after: Partial<Record<Fault | "any", number>>;
  examples: string[];
};
const kinds: Record<string, Count> = {};
const add = (c: Count["before"], faults: Fault[]) => {
  for (const x of [...faults, ...(faults.length ? (["any"] as const) : [])]) c[x] = (c[x] ?? 0) + 1;
};
for (let grade = 1; grade <= 7; grade++) {
  const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
  const { questions } = JSON.parse(readFileSync(file, "utf8")) as {
    questions: { templateKey: string; params: unknown }[];
  };
  questions.forEach((q, at) => {
    const count = (kinds[q.templateKey] ??= {
      n: 0,
      replaced: 0,
      before: {},
      after: {},
      examples: [],
    });
    for (const lang of ["en", "af"])
      for (let i = 0; i < PER; i++) {
        const rng = seededRng(grade * 100_000 + at * 1_000 + i);
        const g: GeneratedQuestion = questionAtLevel(
          q.templateKey,
          q.params,
          ((i % 3) + 1) as 1 | 2 | 3,
          rng,
          messagesFor(lang),
        );
        const asked = {
          templateKey: q.templateKey,
          ...g,
          choices: "choices" in g ? g.choices : undefined,
          answer: String(g.answer),
        };
        const minute = g.visual?.kind === "clock" ? g.visual.minute : undefined;
        const why = whyFor(asked, lang);
        const text = why?.workedStep ?? g.workedStep;
        count.n++;
        if (why) count.replaced++;
        add(count.before, faultsIn(g.workedStep, { ...asked, minute, af: lang === "af" }));
        const left = faultsIn(text, { ...asked, minute, af: lang === "af" });
        add(count.after, left);
        if (left.length && count.examples.length < 3)
          count.examples.push(
            `${left.join("+")}: ${g.prompt.replace(/\n/g, " / ")} => ${g.answer} || ${text}`,
          );
      }
  });
}
const show = (c: Count["before"]) =>
  Object.entries(c)
    .filter(([k]) => k !== "any")
    .map(([k, v]) => `${k} ${v}`)
    .join(", ") || "-";
const all = Object.entries(kinds).sort((a, b) => (b[1].before.any ?? 0) - (a[1].before.any ?? 0));
for (const [key, c] of all) {
  console.log(
    `${key} | ${c.n} | new ${c.replaced} | before: ${show(c.before)} | after: ${show(c.after)}`,
  );
  if (LIST) for (const e of c.examples) console.log(`    ${e}`);
}
const total = (pick: (c: Count) => number) => all.reduce((s, [, c]) => s + pick(c), 0);
console.log(
  `\n${all.length} kinds, ${total((c) => c.n)} questions. With a fault: ${total((c) => c.before.any ?? 0)} before, ${total((c) => c.after.any ?? 0)} after. Kinds with a fault: ${all.filter(([, c]) => c.before.any).length} before, ${all.filter(([, c]) => c.after.any).length} after.`,
);
for (const f of ["circular", "hidden", "unfinished", "false", "plural"] as const)
  console.log(`${f}: ${total((c) => c.before[f] ?? 0)} -> ${total((c) => c.after[f] ?? 0)}`);
