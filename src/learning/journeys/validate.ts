/**
 * THE JOURNEY VALIDATOR: every rule a journey file must meet before the app may use it (run by
 * journeys.test.ts for every file in data/journeys, and by scripts/teaching/journeys.ts).
 * Problems are returned as plain sentences; an empty list means the file passes. Passing says
 * the file follows the rules; it does NOT say the teaching is good (teacher review does that).
 *
 *  1. Question kinds: known template or generator, valid settings, unique ids, no mix-up ever
 *     credited (decision 268), each kind's objective is one of its skill's objectives.
 *  2. A TYPED (numeric) question kind for every skill the journey checks: the pack then puts a
 *     typed question in every check, later check and after-lesson block (review B3, N1).
 *  3. Enough fresh questions for a whole journey (QUESTIONS_NEEDED), and the pack can teach
 *     the skill (a story kind, two forms, both lessons: skillGapBlocked is null).
 *  4. Lessons A and B differ in representation AND strategy, and their pictures differ.
 *  5. Every screen in English and Afrikaans; short sentences (Grades 1-3: at most 8 words a
 *     sentence and 12 a screen; Grades 4-7: 20 and 30); a picture on every Grades 1-3 screen,
 *     and only picture kinds whose words-and-picture check exists (lesson-pictures.test.ts).
 *  6. Numbers within the skill's sourced range, in questions (sampled: prompt, answer, choices,
 *     worked step, hint) and lessons; Grades 1-3 ranges within the grade's documented ceiling
 *     (the S2 guard: 100, 200, 1 000). A template kind linked to the same objective in the
 *     grade's question-template file never goes past that link's numbers.
 *  7. Answers computed by code: no file states an answer; every "a + b = c" a lesson writes is
 *     worked out here; the calculations lessons work through are listed (lessonExamples) and
 *     never asked.
 *  8. Transfer kinds (decisions 270, 273): tagged with a reason, of the skill, and a different
 *     template (a different application) from every kind the journey teaches and checks with.
 *
 * A chain such as "18 + 6 × 4 = 42" is not read as a sum here (lesson-pictures.test.ts works
 * those out from the picture).
 *
 * Curriculum checks that need the topic maps (objective exists, page and words match) are in
 * checkCurriculum, run by the test with the grade's topic map.
 */
import { readFileSync } from "node:fs";
import type { TopicMap } from "@/curriculum/topic-map";
import { lessonScreen } from "@/diagnosis/import";
import { isGeneratorKey } from "@/diagnosis/generators";
import { generateAny, isDKey, revealsOf } from "@/diagnosis/registry";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { leakOf } from "@/practice/picture-leaks";
import { checkTemplateParams, generateQuestion, isTemplateKey } from "@/practice/templates";
import { QUESTIONS_NEEDED } from "@/learning/packs/grade6-fractions";
import { factFamily, isLessonQuestion, mentions } from "./forms";
import type { Journey } from "./load";
import { shownFacts } from "./shown-facts";

/** The documented ceiling for Grades 1-3 (grade-range-guards.test.ts, KABV and 2023/24 ATP). */
export const GRADE_CEILING: Readonly<Record<number, number>> = { 1: 100, 2: 200, 3: 1000 };
/** Picture kinds whose words-and-picture check exists (src/components/kids/lesson-pictures.test.ts). */
export const CHECKED_PICTURES = [
  "bars",
  "bundles",
  "dots",
  "grid",
  "numberLine",
  "placeValue",
  "table",
  "objects",
  "columns",
] as const;
export const WORDS = {
  foundation: { sentence: 8, screen: 12 },
  older: { sentence: 20, screen: 30 },
};
/** Samples per question kind for the number checks. */
const SAMPLES = 300;

/** Every whole number in a text, reading "1 000" as one number. */
export const numbersIn = (text: string) =>
  (text.match(/\d{1,3}(?:[ \u00a0]\d{3})+(?!\d)|\d+/g) ?? []).map((n) =>
    Number(n.replace(/[ \u00a0]/g, "")),
  );
/** Words of a text, not counting the signs + − × ÷ = (they are read as part of a sum). */
export const wordsIn = (text: string) =>
  text.split(/\s+/).filter((w) => w && !/^[+−×÷=]$/.test(w)).length;
export const sentencesOf = (text: string) => text.split(/(?<=[.!?:])\s+/).filter(Boolean);

/** A calculation as lessons write it: "3 + 2 = 5", "3 + 3 + 3 = 9", "18 + 6 × 4 = 42", with
 * the app's spaced thousands ("2 456 + 1 378 = 3 834"). Group 1: the calculation; 2: result. */
const N = String.raw`\d{1,3}(?: \d{3})*`;
export const SUM = new RegExp(
  String.raw`(?<![\d,]|[+−×÷] )(${N}(?: [+−×÷] ${N})+) = (${N})(?![\d,]|[ ]\d{3})`,
  "g",
);
const num = (s: string) => Number(s.replace(/ /g, ""));
/** A calculation worked out: × and ÷ first, then + and − from left to right. */
export function worked(e: string): number {
  let total = 0;
  let sign = 1;
  for (const part of e.split(/ ([+−]) /)) {
    if (part === "+" || part === "−") {
      sign = part === "+" ? 1 : -1;
      continue;
    }
    const mul = part.split(/ ([×÷]) /);
    let v = num(mul[0]);
    for (let i = 1; i < mul.length; i += 2)
      v = mul[i] === "×" ? v * num(mul[i + 1]) : v / num(mul[i + 1]);
    total += sign * v;
  }
  return total;
}

function sample(form: string, params: unknown, seed: number, language: "en" | "af") {
  return generateAny(form, params, seededRng(seed), messagesFor(language));
}
function shown(q: ReturnType<typeof sample>) {
  const choices = q.type === "multiple_choice" ? q.choices.map((c) => c.label) : [];
  return [q.prompt, q.answer, q.workedStep, q.hint, ...choices].join(" | ");
}

/** Picture kinds whose count IS the question (count the apples; read the bundles). */
const COUNTING = new Set(["objects", "bundles", "dots", "compare", "pairs"]);
/**
 * Review B1: whether a question's picture, shown before answering, holds a typed answer (as a
 * number in a number line, a table cell or the like). Counting pictures are the question.
 */
export function answerInPicture(q: ReturnType<typeof sample>): string | null {
  const v = q.visual as { kind: string } | undefined;
  if (!v || q.type !== "numeric" || COUNTING.has(v.kind)) return null;
  const answer = q.answer.replace(/[ \u00a0]/g, "");
  // A number line's jump size is a number of the question ("5 − 2": jumps of 2), not the answer.
  const { step: _step, ...rest } = v as { kind: string; step?: number };
  void _step;
  const values = JSON.stringify(rest).match(/-?\d+(?:\.\d+)?/g) ?? ([] as string[]);
  return values.includes(answer) ? `${v.kind} has ${q.answer}` : null;
}

type AnyForm = Journey["file"]["forms"][number];
/**
 * Whether it is plain that one kind asks only questions of the other (re-audit of batch 2, 31
 * December 2026): the same template, picture and stories, the same "only" (or the other has none),
 * and each setting is the same or a part of the other's (fewer signs, a smaller maximum). Such a
 * check is the practice asked again. false is no proof that two kinds never share a question:
 * settings that are ranges are only compared as a whole.
 */
export function asksPartOf(f: AnyForm, other: AnyForm): boolean {
  const how = (x: AnyForm) => JSON.stringify([x.template, x.story, x.picture]);
  if (!f.template || how(f) !== how(other)) return false;
  if (other.only && f.only !== other.only) return false;
  const [mine, theirs] = [f.params, other.params];
  return Object.keys({ ...mine, ...theirs }).every((k) => {
    const [a, b] = [mine[k], theirs[k]];
    if (Array.isArray(a) && Array.isArray(b)) return a.every((v) => b.includes(v));
    if (typeof a === "number" && typeof b === "number" && k !== "count")
      return /^min/.test(k) ? a >= b : /^max/.test(k) ? a <= b : a === b;
    return JSON.stringify(a) === JSON.stringify(b);
  });
}

export function validateJourney(j: Journey, all: readonly Journey[] = [j]): string[] {
  const p: string[] = [];
  const { file } = j;
  const grade = file.pack.grades[0];
  const foundation = grade <= 3;
  const skills = new Map(file.skills.map((s) => [s.code, s]));
  if (!file.pack.key.startsWith(`grade${grade}-`)) p.push(`pack key must start grade${grade}-`);
  for (const s of file.skills) {
    for (const e of s.earlier)
      if (skills.get(e)?.kind !== "earlier") p.push(`${s.code}: earlier skill ${e} not in file`);
    if (foundation && s.range.max > GRADE_CEILING[grade])
      p.push(`${s.code}: range ${s.range.max} is past the Grade ${grade} ceiling`);
  }
  if (!file.skills.some((s) => s.kind === "target")) p.push("no target skill");

  // 1. Question kinds.
  const ids = new Set<string>();
  const settings = new Map<string, string>();
  for (const f of file.forms) {
    const where = `form ${f.id}`;
    if (ids.has(f.id)) p.push(`${where}: listed twice`);
    ids.add(f.id);
    // Two kinds asking the same questions (review of batch 2, N1): a check is not a second check.
    if (f.template) {
      const asked = Object.entries(f).filter(
        ([k]) => !["id", "skill", "objectiveCode", "hint"].includes(k),
      );
      const same = JSON.stringify(asked);
      const twin = settings.get(same);
      if (twin) p.push(`${where}: asks the same questions as ${twin} (same template and settings)`);
      settings.set(same, f.id);
    }
    const whole = file.forms.find(
      (o) =>
        o !== f && o.objectiveCode === f.objectiveCode && f.use === "recheck" && asksPartOf(f, o),
    );
    if (whole) p.push(`${where}: asks only questions ${whole.id} already asks`);
    const skill = skills.get(f.skill);
    if (!skill) {
      p.push(`${where}: unknown skill ${f.skill}`);
      continue;
    }
    if (!skill.objectiveCodes.includes(f.objectiveCode))
      p.push(`${where}: objective ${f.objectiveCode} is not one of ${f.skill}'s`);
    if (f.template) {
      if (isGeneratorKey(f.id) || isDKey(f.id)) p.push(`${where}: id is an existing generator`);
      if (!isTemplateKey(f.template)) p.push(`${where}: unknown template ${f.template}`);
      else {
        const ok = checkTemplateParams(f.template, f.params);
        if (!ok.ok) p.push(`${where}: bad settings: ${ok.error}`);
      }
      const af = f.hint?.af ?? "";
      if (!af || af === f.hint?.en) p.push(`${where}: hint needs its own Afrikaans`);
    } else if (!isDKey(f.generator!)) p.push(`${where}: unknown generator ${f.generator}`);
    if (revealsOf(f.generator ?? f.id).length) p.push(`${where}: credits a mix-up (decision 268)`);
    for (const other of all)
      if (other !== j && other.file.forms.some((o) => o.id === f.id))
        p.push(`${where}: also in ${other.file.pack.key}`);
  }
  if (p.length) return p; // the rest needs working kinds

  const items = j.diagnostics.items;
  const params = (form: string) => items.find((i) => i.generator === form)!.params;
  const typed = (form: string) => sample(form, params(form), 1, "en").type === "numeric";

  // 2-3. Typed questions, enough questions, the pack can teach.
  for (const s of file.skills) {
    const mine = s.kind === "target" ? j.pack.gapKinds(s.code) : j.pack.skillKinds(s.code);
    const forms = [...mine.kinds, ...mine.application].map((k) => k.form);
    if (!forms.some(typed)) p.push(`${s.code}: no typed (numeric) question kind`);
    if (s.kind !== "target") continue;
    const blocked = j.pack.skillGapBlocked(s.code);
    if (blocked) p.push(`${s.code}: ${blocked}`);
    const distinct = new Set<string>();
    for (const form of new Set(forms))
      for (let seed = 1; seed <= 1500 && distinct.size < QUESTIONS_NEEDED; seed++) {
        const q = sample(form, params(form), seed * 1009, "en");
        distinct.add(`${q.prompt}|${q.answer}`);
      }
    if (distinct.size < QUESTIONS_NEEDED)
      p.push(
        `${s.code}: only ${distinct.size} different questions (a journey may need ${QUESTIONS_NEEDED})`,
      );
  }

  // 4-5. Lessons.
  for (const s of file.skills) {
    const ls = file.lessons.filter((l) => l.skill === s.code);
    const a = ls.find((l) => l.explanation === 1);
    const b = ls.find((l) => l.explanation === 2);
    if (ls.length !== new Set(ls.map((l) => l.explanation)).size) p.push(`${s.code}: lesson twice`);
    if (s.kind === "target" && (!a || !b)) p.push(`${s.code}: needs lessons A and B`);
    if (b && !a) p.push(`${s.code}: lesson B without A`);
    if (a && b) {
      const kinds = (l: typeof a) =>
        [...new Set(l.screens.flatMap((x) => (x.picture ? [x.picture.kind] : [])))].sort().join();
      if (a.representation === b.representation) p.push(`${s.code}: A and B, same representation`);
      if (a.strategy === b.strategy) p.push(`${s.code}: A and B, same strategy`);
      if (kinds(a) === kinds(b)) p.push(`${s.code}: A and B use the same pictures`);
    }
  }
  const limit = foundation ? WORDS.foundation : WORDS.older;
  for (const l of file.lessons) {
    if (!skills.has(l.skill)) p.push(`lesson for unknown skill ${l.skill}`);
    const max = skills.get(l.skill)?.range.max ?? 0;
    for (const s of l.screens) {
      const where = `${l.skill} lesson ${l.explanation}: "${s.en}"`;
      if (/[a-z]/i.test(s.en) && s.en === s.af) p.push(`${where}: no Afrikaans`);
      if (foundation && !s.picture) p.push(`${where}: no picture`);
      for (const v of [s.picture, s.pictureAf].map(
        (x) => x && lessonScreen({ text: s.en, visual: x }).visual,
      ))
        if (v && !(CHECKED_PICTURES as readonly string[]).includes(v.kind))
          p.push(`${where}: picture ${v.kind} has no words-and-picture check`);
      for (const t of [s.en, s.af]) {
        if (wordsIn(t) > limit.screen) p.push(`${where}: more than ${limit.screen} words`);
        for (const sentence of sentencesOf(t))
          if (wordsIn(sentence) > limit.sentence)
            p.push(`${where}: sentence over ${limit.sentence} words: "${sentence}"`);
        for (const n of numbersIn(t)) if (n > max) p.push(`${where}: ${n} is past ${max}`);
        // 7. Lesson sums are worked out by code.
        for (const m of t.matchAll(SUM))
          if (worked(m[1]) !== num(m[2])) p.push(`${where}: ${m[0]} is wrong`);
      }
    }
  }

  // 6-7. Numbers in questions; lesson examples never asked.
  const usesTemplates = file.forms.some((f) => f.template);
  if (usesTemplates) {
    const inLessons = new Set(
      file.lessons.flatMap((l) =>
        l.screens.flatMap((s) => [...s.en.matchAll(SUM)].map((m) => m[1])),
      ),
    );
    for (const e of inLessons)
      if (!file.lessonExamples.includes(e)) p.push(`lesson sum ${e} missing from lessonExamples`);
    for (const e of file.lessonExamples)
      if (!inLessons.has(e)) p.push(`lessonExample ${e} is not in a lesson`);
  }
  const families = (file.lessonFacts ?? []).flatMap(factFamily);
  for (const e of file.lessonFacts ?? []) {
    const [sum, result] = e.split(" = ");
    if (worked(sum) !== num(result)) p.push(`lessonFacts: ${e} is wrong`);
  }
  if (file.lessonFacts)
    for (const e of shownFacts(file))
      if (!families.includes(e.split(" = ")[0]))
        p.push(`lesson shows ${e}: missing from lessonFacts`);
  const links = readLinks(grade);
  const leaks = new Set<string>();
  for (const f of file.forms) {
    const max = skills.get(f.skill)!.range.max;
    const form = f.generator ?? f.id;
    let biggest = 0;
    for (let seed = 1; seed <= SAMPLES; seed++)
      for (const lang of ["en", "af"] as const) {
        const q = sample(form, params(form), seed, lang);
        const text = shown(q);
        biggest = Math.max(biggest, ...numbersIn(text));
        const leak = f.template ? leakOf(f.template, q as never) : answerInPicture(q);
        if (leak)
          leaks.add(`form ${form}: the picture shows the answer before answering (${leak})`);
        if (
          f.template &&
          isLessonQuestion(`${q.prompt} | ${q.workedStep}`, file.lessonQuestions ?? [])
        )
          p.push(`form ${f.id}: asks a question a lesson answers: ${q.prompt}`);
        if (f.template)
          for (const e of families)
            if (mentions(`${q.prompt} | ${q.workedStep}`.replace(/R(?=\d)/g, ""), e))
              p.push(`form ${f.id}: asks a result a lesson shows: ${e}`);
        if (f.template && lang === "en")
          for (const e of file.lessonExamples)
            if (mentions(`${q.prompt} | ${q.workedStep}`, e))
              p.push(`form ${f.id}: asks the lesson's own ${e}`);
      }
    p.push(...[...leaks].slice(0, 1));
    leaks.clear();
    if (biggest > max) p.push(`form ${f.id}: shows ${biggest}, past the range ${max}`);
    if (f.template) {
      const link = links.find(
        (l) => l.objectiveCode === f.objectiveCode && l.templateKey === f.template,
      );
      if (link) {
        let linkMax = 0;
        for (let seed = 1; seed <= SAMPLES * 4; seed++)
          linkMax = Math.max(
            linkMax,
            ...numbersIn(
              JSON.stringify(generateQuestion(f.template, link.params, seededRng(seed))),
            ),
          );
        if (biggest > linkMax && !f.beyondLink)
          p.push(`form ${f.id}: shows ${biggest}, past the ${f.objectiveCode} link's ${linkMax}`);
      }
    }
  }

  // 8. Transfer.
  for (const s of file.skills)
    for (const t of s.transfer) {
      const f = file.forms.find((x) => x.id === t.form);
      if (!f || f.skill !== s.code) {
        p.push(`${s.code}: transfer kind ${t.form} is not one of its kinds`);
        continue;
      }
      const taught = j.pack.gapKinds(s.code);
      const used = new Set(
        [...taught.kinds, ...taught.application].map((k) => {
          const g = file.forms.find((x) => x.id === k.form)!;
          return g.template ?? g.generator;
        }),
      );
      if (used.has(f.template ?? f.generator))
        p.push(`${s.code}: transfer kind ${t.form} uses the same question kind as its checks`);
    }
  return p;
}

type Link = { objectiveCode: string; templateKey: string; params: unknown };
const linkCache = new Map<number, Link[]>();
function readLinks(grade: number): Link[] {
  let l = linkCache.get(grade);
  if (!l) {
    const path = `data/curriculum/grade${grade}_maths_question_templates.json`;
    l = (JSON.parse(readFileSync(path, "utf8")) as { questions: Link[] }).questions;
    linkCache.set(grade, l);
  }
  return l;
}

/**
 * The curriculum checks: the topic is in the grade's topic map; every objective is in a maths
 * topic map (an earlier skill may use an earlier grade's); each skill's page and words are its
 * first objective's, as the topic map has them from the ATP.
 */
export function checkCurriculum(j: Journey, maps: readonly TopicMap[]): string[] {
  const p: string[] = [];
  const grade = j.file.pack.grades[0];
  const own = maps.find((m) => m.source.grade === grade);
  if (!own) return [`no topic map for Grade ${grade}`];
  if (!own.topics.some((t) => t.code === j.file.topicCode))
    p.push(`topic ${j.file.topicCode} is not in the Grade ${grade} topic map`);
  if (own.source.main_document_title !== j.file.source.document)
    p.push(`source document is not the topic map's (${own.source.main_document_title})`);
  const objectives = maps.flatMap((m) => m.objectives);
  for (const s of j.file.skills) {
    // C3: the quote's document is the grade's whose ATP has the skill's first objective; a
    // skill from another grade names that document itself.
    const home = maps.find((m) => m.objectives.some((o) => o.code === s.objectiveCodes[0]));
    const document = s.source.document ?? j.file.source.document;
    if (home && home.source.main_document_title !== document)
      p.push(
        `${s.code}: quote is in "${home.source.main_document_title}", but the skill cites "${document}"`,
      );
    for (const code of s.objectiveCodes)
      if (!objectives.some((o) => o.code === code)) p.push(`${s.code}: unknown objective ${code}`);
    const first = objectives.find((o) => o.code === s.objectiveCodes[0]);
    if (first && first.page !== s.source.page)
      p.push(`${s.code}: page ${s.source.page}, but the topic map says ${first.page}`);
    if (first && first.text !== s.source.quote)
      p.push(`${s.code}: quote is not the objective's words`);
  }
  return p;
}
