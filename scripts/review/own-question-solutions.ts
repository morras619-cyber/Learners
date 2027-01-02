/**
 * What a child gets about THEIR OWN question once the answer is shown ("Show me the answer", or
 * after the last try): counted from the code and the question files, for
 * docs/review/uei1/own-question-solutions.md. Reads files only.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/review/own-question-solutions.ts
 *
 * Maths (made by code): "worked" has every step with its reason; "short" is the why of
 * src/practice/why, two to five sentences; "stored" is only the line kept with the question.
 * Hand-written questions get one stored text and no steps. "Answer only": that text has no word of
 * three letters or more that is not in the question, its choices or the right answer already. The
 * rule only finds texts that add nothing; it cannot say that the others explain enough.
 */
import "@/practice/fair-draw";
import { readdirSync, readFileSync } from "node:fs";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "@/practice/how-to";
import { questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import { SOLVED_KINDS } from "@/practice/own-solution";
import { subjectLessons } from "@/practice/subjects";
import { whyFor } from "@/practice/why";
import { askedQuestions } from "@/practice/words/bank";
import { lessonsFor } from "@/practice/words/choose";

const WORKED = new Set([...SOLVED_KINDS, "order-numbers"]);
const middle = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
const words = (t: string) => t.toLowerCase().match(/[\p{L}\d']+/gu) ?? [];

// ---------- Maths ----------
type Kind = { links: number; why: number; all: number; sentences: number[]; lesson: boolean };
const kinds = new Map<string, Kind>();
for (let grade = 1; grade <= 7; grade++) {
  const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
  for (const q of JSON.parse(readFileSync(file, "utf8")).questions) {
    const k = kinds.get(q.templateKey) ?? {
      links: 0,
      why: 0,
      all: 0,
      sentences: [],
      lesson: false,
    };
    kinds.set(q.templateKey, k);
    k.links++;
    for (let i = 0; i < 6; i++) {
      const lang = i % 2 ? "af" : "en";
      const m = messagesFor(lang);
      const level = ((i % 3) + 1) as 1 | 2 | 3;
      const g = questionAtLevel(q.templateKey, q.params, level, seededRng(grade * 1000 + i), m);
      const choices = g.type === "multiple_choice" ? g.choices : undefined;
      const answer = String(g.answer);
      const why = whyFor({ ...g, templateKey: q.templateKey, answer, choices }, lang, grade);
      k.all++;
      if (why) k.why++;
      k.sentences.push((why?.workedStep ?? g.workedStep).split(/[.?!]\s+/).length);
      const own = { prompt: g.prompt, choices, answer, says: [], visual: g.visual };
      const h = howToMessagesFor(lang);
      if (howToLesson(q.templateKey, { own, params: q.params, grade, rng: seededRng(i), m, h }))
        k.lesson = true;
    }
  }
}
const groups = { worked: [] as string[], short: [] as string[], stored: [] as string[] };
for (const [key, k] of kinds)
  groups[WORKED.has(key) ? "worked" : k.why > 0 ? "short" : "stored"].push(key);
const links = (keys: string[]) => keys.reduce((n, key) => n + kinds.get(key)!.links, 0);
console.log(`Maths: ${kinds.size} kinds, ${links([...kinds.keys()])} question links`);
for (const [name, keys] of Object.entries(groups)) {
  const per = keys.flatMap((key) => kinds.get(key)!.sentences);
  const lesson = keys.filter((key) => kinds.get(key)!.lesson).length;
  console.log(
    `  ${name}: ${keys.length} kinds, ${links(keys)} links; middle number of sentences ${middle(per)}; ${lesson} with a lesson about another example`,
  );
  if (keys.length < 30) console.log(`    ${keys.join(", ")}`);
}

// ---------- Hand-written ----------
const why = new Map<string, string>();
const paper = new Map<string, number>();
for (const dir of readdirSync("data/questions", { withFileTypes: true }).filter((d) =>
  d.isDirectory(),
))
  for (const file of readdirSync(`data/questions/${dir.name}`).filter((f) => f.endsWith(".json"))) {
    const j = JSON.parse(readFileSync(`data/questions/${dir.name}/${file}`, "utf8"));
    for (const q of j.questions ?? [])
      if (file.includes("written")) paper.set(j.subject, (paper.get(j.subject) ?? 0) + 1);
      else for (const l of ["en", "af"]) if (q[l]?.why) why.set(`${q.id} ${l}`, q[l].why);
  }
type Row = { all: number; none: number; answerOnly: number; lesson: number; long: number[] };
const row = (): Row => ({ all: 0, none: 0, answerOnly: 0, lesson: 0, long: [] });
const by: Record<"subject" | "format", Map<string, Row>> = {
  subject: new Map(),
  format: new Map(),
};
const GROUP: Record<string, string> = {
  ENGHL: "English Home Language",
  ENGFAL: "English First Additional Language",
  AFRHL: "Afrikaans Home Language",
  AFRFAL: "Afrikaans First Additional Language",
};
for (const q of askedQuestions(process.cwd())) {
  const text = why.get(`${q.id} ${q.language}`) ?? "";
  const known = new Set(words([q.prompt, ...q.options, ...q.targets, ...q.right].join(" ")));
  const adds = words(text).some((w) => w.length > 2 && !known.has(w));
  const lesson = lessonsFor(q).length > 0 || subjectLessons(q).length > 0;
  for (const [map, key] of [
    [by.subject, GROUP[q.subject] ?? q.subject],
    [by.format, q.format],
  ] as const) {
    const r = map.get(key) ?? row();
    map.set(key, r);
    r.all++;
    if (!text) r.none++;
    else if (!adds) r.answerOnly++;
    if (lesson) r.lesson++;
    r.long.push(words(text).length);
  }
}
for (const [name, map] of Object.entries(by)) {
  console.log(`\nHand-written by ${name} (each question once per language it is asked in)`);
  console.log(
    "| | questions | worked steps | answer only | no text | middle words | lesson, other example |",
  );
  for (const [key, r] of [...map].sort())
    console.log(
      `| ${key} | ${r.all} | 0 | ${r.answerOnly} | ${r.none} | ${middle(r.long)} | ${r.lesson} |`,
    );
}
console.log("\nOn paper (model answer and points, marked at home):", Object.fromEntries(paper));
