/**
 * Counts explanations that explain nothing, for every kind of maths question in the seed files, in
 * both languages: the stored line, and what the "why" layer (src/practice/why) shows instead.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/why-survey.ts [questions per setting] [--list] [--seed=N]
 *
 * It also makes the example behind "Show me how" and holds it against the one rule for examples
 * (src/practice/why/like.ts): the same task, as hard, no giveaway. Give another --seed each time.
 *
 * "0 faults" only means: none of the faults this file knows. Three times a reviewer found more.
 */
import { readFileSync } from "node:fs";
import { messagesFor } from "@/i18n";
import { questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import type { GeneratedQuestion } from "@/practice/template-kit";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "@/practice/how-to";
import { whyFor } from "@/practice/why";
import { firstMoves, freshExample } from "@/practice/why/example";
import { readableIn } from "@/practice/why/gives-away";
import { brokenLines, exampleFaults, faultsIn, type Fault } from "@/practice/why/check";
import { asHard, unlike } from "@/practice/why/like";

const PER = Number(process.argv[2]) || 20;
const SEED = Number(process.argv.find((a) => a.startsWith("--seed="))?.slice(7)) || 0;
const LIST = process.argv.includes("--list");
type Count = {
  n: number;
  replaced: number;
  before: Partial<Record<Fault | "any", number>>;
  after: Partial<Record<Fault | "any", number>>;
  shown: number;
  none: number;
  /** Neither an example nor first steps. */
  empty: number;
  /** Kinds with a drafted lesson: how many were looked at. */
  lessons: number;
  seen: Record<string, number>;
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
      shown: 0,
      none: 0,
      empty: 0,
      lessons: 0,
      seen: {},
      examples: [],
    });
    for (const lang of ["en", "af"])
      for (let i = 0; i < PER; i++) {
        const rng = seededRng(SEED + grade * 100_000 + at * 1_000 + i);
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
        const why = whyFor(asked, lang, grade);
        const text = why?.workedStep ?? g.workedStep;
        count.n++;
        if (why) count.replaced++;
        add(count.before, faultsIn(g.workedStep, { ...asked, minute, af: lang === "af" }));
        const left = faultsIn(text, { ...asked, minute, af: lang === "af" });
        add(count.after, left);
        const level = ((i % 3) + 1) as 1 | 2 | 3;
        const own = {
          prompt: g.prompt,
          answer: asked.answer,
          choices: asked.choices,
          says: g.facts.kind === "steps" ? g.facts.steps.map((x) => x.say) : [],
          visual: g.visual,
        };
        const setting = {
          own,
          params: q.params,
          grade,
          rng: seededRng(SEED + 7 + i),
          m: messagesFor(lang),
          h: howToMessagesFor(lang),
        };
        const lesson = howToLesson(q.templateKey, setting);
        const see = (x: string, prompt: string, steps: { say: string }[]) => {
          count.seen[x] = (count.seen[x] ?? 0) + 1;
          if (count.examples.length < 3)
            count.examples.push(
              `${x}: ${g.prompt.replace(/\n/g, " / ")} || ${prompt.replace(/\n/g, " / ")} || ${steps.map((s) => s.say).join(" ")}`,
            );
        };
        if (lesson) {
          count.lessons++;
          if (!asHard(q.templateKey, own, lesson))
            see("easier lesson", lesson.prompt, lesson.steps);
        } else {
          const example = freshExample(q.templateKey, setting, level, asked, lang);
          if (!example) {
            count.none++;
            if (!firstMoves(q.templateKey, setting, asked, lang).length) count.empty++;
          } else {
            count.shown++;
            const wrong = [
              ...exampleFaults(example, asked),
              ...unlike(q.templateKey, asked, example.asked, readableIn(example), setting.m),
              ...(brokenLines(example.steps).length ? ["broken line"] : []),
              ...(example.steps.length > 8 ? ["too long"] : []),
            ];
            for (const x of wrong) see(x, example.prompt, example.steps);
          }
        }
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
    `${key} | ${c.n} | new ${c.replaced} | before: ${show(c.before)} | after: ${show(c.after)} | examples ${c.shown}, none ${c.none}, empty ${c.empty}, ${show(c.seen)}`,
  );
  if (LIST) for (const e of c.examples) console.log(`    ${e}`);
}
const total = (pick: (c: Count) => number) => all.reduce((s, [, c]) => s + pick(c), 0);
console.log(
  `\n${all.length} kinds, ${total((c) => c.n)} questions. With a fault: ${total((c) => c.before.any ?? 0)} before, ${total((c) => c.after.any ?? 0)} after. Kinds with a fault: ${all.filter(([, c]) => c.before.any).length} before, ${all.filter(([, c]) => c.after.any).length} after.`,
);
for (const f of [
  "circular",
  "hidden",
  "unfinished",
  "false",
  "empty",
  "both",
  "plural",
  "repeats",
] as const)
  console.log(`${f}: ${total((c) => c.before[f] ?? 0)} -> ${total((c) => c.after[f] ?? 0)}`);
console.log(
  `Examples: ${total((c) => c.shown)}. Lessons: ${total((c) => c.lessons)}. No safe example: ${total((c) => c.none)}, and then no steps either: ${total((c) => c.empty)}.\nExamples without the picture: ${total((c) => c.seen.picture ?? 0)}, without the choices: ${total((c) => c.seen.choices ?? 0)}, another task: ${total((c) => c.seen.task ?? 0)}, easier: ${total((c) => c.seen.easier ?? 0)}, the own answer in it: ${total((c) => c.seen.answer ?? 0)}, one of two names: ${total((c) => c.seen["one-of-two"] ?? 0)}, a broken line: ${total((c) => c.seen["broken line"] ?? 0)}, too long: ${total((c) => c.seen["too long"] ?? 0)}. Lessons with easier numbers: ${total((c) => c.seen["easier lesson"] ?? 0)}.`,
);
