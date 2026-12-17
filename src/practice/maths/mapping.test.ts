/**
 * The maths link files (data/curriculum/grade{1..7}_maths_question_templates.json):
 *  - every ATP maths objective is covered exactly once: quizzed, an at-home activity, or
 *    waiting for a question kind ("later");
 *  - every link really makes sound questions, at every level, in English and Afrikaans (the
 *    Grade 7 EMS money-sum links too).
 */
import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { af } from "@/i18n/af";
import { en } from "@/i18n/en";
import { readTopicMap } from "@/curriculum/topic-map";
import { readTemplateFile } from "../import-templates";
import { LEVELS, paramsForLevel } from "../levels";
import { seededRng } from "../numbers";
import { checkTemplateParams, generateQuestion, type TemplateKey } from "../templates";
import { explain } from "../tutor";

const DIR = "data/curriculum";
const topicMapFor = (grade: number) => {
  const name = readdirSync(DIR).find(
    (f) => f.startsWith(`grade${grade}_maths_`) && f.endsWith("_topic_map.xlsx"),
  );
  if (!name) throw new Error(`No Grade ${grade} maths topic map`);
  return `${DIR}/${name}`;
};
const BROKEN = /undefined|NaN|Infinity|null|\[object/;

describe.each([1, 2, 3, 4, 5, 6, 7])("Grade %i maths links", (grade) => {
  const file = readTemplateFile(`${DIR}/grade${grade}_maths_question_templates.json`);

  it("covers every ATP objective, each in only one list", async () => {
    const map = await readTopicMap(topicMapFor(grade));
    expect(file.curriculumVersion).toBe(map.source.curriculum_version);
    const atp = new Set(map.objectives.map((o) => o.code));
    const covered = new Set([
      ...file.questions.map((q) => q.objectiveCode),
      ...file.activities.map((a) => a.objectiveCode),
      ...file.later.map((l) => l.objectiveCode),
    ]);
    expect(
      [...atp].filter((c) => !covered.has(c)),
      "objectives with nothing",
    ).toEqual([]);
    expect(
      [...covered].filter((c) => !atp.has(c)),
      "codes not in the ATP",
    ).toEqual([]);
  });
});

/** Every link file: the maths ones, and the Grade 7 EMS money sums (Stage 38d). */
const LINK_FILES = [
  ...[1, 2, 3, 4, 5, 6, 7].map((g) => `grade${g}_maths_question_templates.json`),
  "grade7_ems_question_templates.json",
];

describe.each(LINK_FILES)("%s", (name) => {
  const file = readTemplateFile(`${DIR}/${name}`);
  // The same random draws as before for the maths files (seed = grade).
  const seed = Number(/grade(\d)/.exec(name)![1]) + (name.includes("_ems_") ? 100 : 0);

  it("says where every range comes from", () => {
    for (const q of file.questions) expect(q.basis.length, q.objectiveCode).toBeGreaterThan(10);
  });

  it.each([
    ["en", en],
    ["af", af],
  ] as const)("makes sound questions at every level (%s)", (lang, m) => {
    const rng = seededRng(seed * 31 + (lang === "af" ? 1 : 0));
    const problems: string[] = [];
    const check = (ok: boolean, what: string) => {
      if (!ok && problems.length < 20) problems.push(what);
    };
    for (const link of file.questions) {
      const key = link.templateKey as TemplateKey;
      for (const level of LEVELS) {
        const p = paramsForLevel(key, link.params, level);
        const where = `${link.objectiveCode} ${key} level ${level} ${JSON.stringify(p)}`;
        const valid = checkTemplateParams(key, p);
        check(valid.ok, `${where}: ${JSON.stringify(valid)}`);
        if (!valid.ok) continue;
        for (let i = 0; i < 15; i++) {
          let q;
          try {
            q = generateQuestion(key, p, rng, m);
          } catch (e) {
            check(false, `${where}: ${String(e)}`);
            break;
          }
          const text = [
            q.prompt,
            q.workedStep,
            ...(q.type === "multiple_choice" ? q.choices : []),
          ].join(" | ");
          check(!BROKEN.test(text), `${where}: ${text}`);
          if (q.type === "numeric") {
            const a = q.answer;
            check(Number.isInteger(a) && a >= 0 && a <= 9_999_999, `${where}: ${q.prompt} -> ${a}`);
          } else {
            check(q.choices.includes(q.answer), `${where}: answer not a choice`);
            check(
              new Set(q.choices).size === q.choices.length,
              `${where}: ${q.choices.join(" / ")}`,
            );
          }
          check(explain(q.facts, m).steps.length > 0, `${where}: no explanation`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
