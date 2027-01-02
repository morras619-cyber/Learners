/**
 * Where a child finds a drafted lesson behind "Show me how", counted by curriculum objective: maths by
 * grade and CAPS content area, the other subjects by grade. An objective without one is named as such,
 * and an objective the app does not ask about at all is "not measured". Reads files only.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/lesson-inventory.ts            tables
 *   npx tsx --tsconfig tsconfig.json scripts/review/lesson-inventory.ts --missing  objectives without one
 *   npx tsx --tsconfig tsconfig.json scripts/review/lesson-inventory.ts --one-way  hand-written questions with one way only
 *
 * A lesson existing says nothing about whether it teaches well: that is a teacher's judgement.
 */
import { readFileSync } from "node:fs";
import { readTopicMap } from "@/curriculum/topic-map";
import { questionFiles, TOPIC_MAPS } from "@/db/seed";
import { mathsContentArea } from "@/exams/blueprints";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "@/practice/how-to";
import { questionAtLevel, type Level } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import { subjectLessons } from "@/practice/subjects";
import { askedQuestions } from "@/practice/words/bank";
import { lessonsFor } from "@/practice/words/choose";
import { readQuestionFile } from "@/questions/import";

/**
 * Grades 1 to 3: the plan's titles name the work ("Count objects reliably"), not the content area.
 * CAPS puts all of these under Numbers, Operations and Relationships, also counting "integrated with
 * number patterns".
 */
const YOUNG_NUMBERS =
  /^(count|mental maths|place value|number symbols|describe, compare|calculations|context|solve problems|fractions)/i;
const areaOf = (title: string, grade: number) =>
  grade <= 3 && YOUNG_NUMBERS.test(title.trim())
    ? "maths_numbers"
    : (mathsContentArea(title) ?? "maths_other");

const DRAWS = 8;
type Count = { asked: number; lesson: number };
const classroom = new Set<string>();
const found = new Map<string, Count>();
const add = (code: string, lesson: boolean) => {
  const c = found.get(code) ?? { asked: 0, lesson: 0 };
  found.set(code, { asked: c.asked + 1, lesson: c.lesson + (lesson ? 1 : 0) });
};

/** Maths questions are made by code: several drawn at each of the three levels. */
const kinds = new Map<string, Count>();
for (let grade = 1; grade <= 7; grade++) {
  const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
  const { questions, activities } = JSON.parse(readFileSync(file, "utf8")) as {
    questions: { objectiveCode: string; templateKey: string; params: unknown }[];
    activities: { objectiveCode: string }[];
  };
  // Work with a parent, real things or talking: never marked by the app.
  for (const a of activities) classroom.add(a.objectiveCode);
  const m = messagesFor("en");
  const h = howToMessagesFor("en");
  questions.forEach((q, n) => {
    const rng = seededRng(grade * 10_000 + n);
    for (let i = 0; i < DRAWS * 3; i++) {
      const own = questionAtLevel(q.templateKey, q.params, ((i % 3) + 1) as Level, rng, m);
      const says = own.facts?.kind === "steps" ? own.facts.steps.map((x) => x.say) : [];
      const s = {
        own: { ...own, answer: String(own.answer), says },
        params: q.params,
        grade,
        rng,
        m,
        h,
      };
      const has = !!howToLesson(q.templateKey, s);
      add(q.objectiveCode, has);
      const k = kinds.get(q.templateKey) ?? { asked: 0, lesson: 0 };
      kinds.set(q.templateKey, { asked: k.asked + 1, lesson: k.lesson + (has ? 1 : 0) });
    }
  });
}

/** Hand-written questions: one count per question and language. */
const objectiveOf = new Map<string, string>();
for (const path of questionFiles()) {
  const file = readQuestionFile(path);
  for (const q of file.questions) objectiveOf.set(q.id, q.objective);
  for (const c of file.classroomOnly) classroom.add(c.objective);
}
for (const q of askedQuestions(process.cwd()))
  add(objectiveOf.get(q.id)!, subjectLessons(q).length > 0 || lessonsFor(q).length > 0);

/**
 * Hand-written questions (once per language) whose lessons all explain in one way only: what a child
 * meets again when that way did not help. By lesson kind, grade band and number of questions.
 */
function oneWay() {
  const by = new Map<string, number>();
  const total = { none: 0, one: 0, two: 0 };
  for (const q of askedQuestions(process.cwd())) {
    const words = lessonsFor(q);
    const all: { another?: unknown }[] = [...subjectLessons(q), ...words];
    const state = !all.length ? "none" : all.some((l) => l.another) ? "two" : "one";
    total[state]++;
    if (state !== "one") continue;
    const key = `${words[0]?.kind ?? "drawn lesson"} · Grades ${q.grade <= 3 ? "1-3" : "4-7"}`;
    by.set(key, (by.get(key) ?? 0) + 1);
  }
  console.log(`no lesson: ${total.none}; one way: ${total.one}; two ways: ${total.two}\n`);
  for (const [key, n] of [...by].sort((a, b) => b[1] - a[1])) console.log(`${n} | ${key}`);
}

const STATES = ["every", "some", "none", "classroom", "nothing"] as const;
type State = (typeof STATES)[number];
const HEAD =
  "| all | a lesson for every question | for some | for none | not measured: done with people or real things | no question yet |";
function stateOf(code: string): State {
  const c = found.get(code);
  if (!c) return classroom.has(code) ? "classroom" : "nothing";
  return c.lesson === 0 ? "none" : c.lesson === c.asked ? "every" : "some";
}

const table = new Map<string, Record<State, number>>();
const missing: string[] = [];
async function main() {
  for (const path of TOPIC_MAPS) {
    const map = await readTopicMap(path);
    const { subject_code: subject, grade } = map.source;
    const title = new Map(map.topics.map((t) => [t.code, t]));
    for (const o of map.objectives) {
      const topic = title.get(o.topicCode)!;
      const area = subject === "MATH" ? areaOf(topic.title, grade).slice(6) : "";
      const state = stateOf(o.code);
      const key = [subject, area, `Grade ${grade}`].filter(Boolean).join(" · ");
      const row = table.get(key) ?? { every: 0, some: 0, none: 0, classroom: 0, nothing: 0 };
      row[state]++;
      table.set(key, row);
      if (state === "none" || state === "nothing")
        missing.push(`${key} | ${o.code} | ${state} | ${topic.title.replace(/\s+/g, " ")}`);
    }
  }
  if (process.argv.includes("--missing")) return missing.sort().forEach((x) => console.log(x));
  console.log(`| ${HEAD}`);
  for (const [key, r] of [...table].sort(([a], [b]) => a.localeCompare(b)))
    console.log(
      `| ${key} | ${STATES.reduce((n, s) => n + r[s], 0)} | ${STATES.map((s) => r[s]).join(" | ")} |`,
    );
  console.log("\nMaths question kinds without a lesson for every draw:");
  for (const [k, c] of [...kinds].sort())
    if (c.lesson < c.asked) console.log(`${k}: ${c.lesson} of ${c.asked}`);
}
if (process.argv.includes("--one-way")) oneWay();
else void main();
