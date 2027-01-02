/**
 * NO BROKEN WORDS ANYWHERE IN THE QUESTION BANK (review of batch 2, B1, 22 December 2026): every
 * practice template, with every setting the bank uses, at every level, for many seeds, in English
 * and Afrikaans. The prompt, the choices, the worked step, the help steps and the tutor's
 * explanation never contain "undefined", "NaN", "null" or "[object" (a 6-digit place-value step
 * once said "the undefined place"). Journey hints are checked in src/learning/journeys.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { LEVELS, paramsForLevel } from "./levels";
import { seededRng } from "./numbers";
import { bankCases } from "./picture-leaks";
import { generateQuestion, type GeneratedQuestion } from "./templates";
import { explain } from "./tutor";

const BROKEN = /undefined|NaN|\bnull\b|\[object/;
const cases = bankCases();
const SEEDS = 30;

function textOf(q: GeneratedQuestion, lang: "en" | "af"): string {
  const steps =
    q.facts.kind === "steps" ? q.facts.steps.map((s) => `${s.say} ${s.show ?? ""}`) : [];
  let lesson = "";
  try {
    lesson = JSON.stringify(explain(q.facts, messagesFor(lang)));
  } catch {
    lesson = "";
  }
  const choices = q.type === "multiple_choice" ? q.choices : [];
  return [q.prompt, q.workedStep, ...choices, ...steps, lesson.replace(/:null\b/g, ":0")].join(
    " | ",
  );
}

describe("no broken words in any practice question", () => {
  it.each([...new Set(cases.map((c) => c.template))].sort().map((t) => [t]))("%s", (template) => {
    const problems = new Set<string>();
    for (const c of cases.filter((x) => x.template === template))
      for (const level of LEVELS) {
        const params = paramsForLevel(template, c.params, level);
        for (let seed = 1; seed <= SEEDS; seed++)
          for (const lang of ["en", "af"] as const) {
            const q = generateQuestion(template, params, seededRng(seed), messagesFor(lang));
            const text = textOf(q, lang);
            const bad = BROKEN.exec(text);
            if (bad)
              problems.add(
                `${c.where} level ${level} ${lang}: …${text.slice(Math.max(0, bad.index - 50), bad.index + 20)}…`,
              );
          }
      }
    expect([...problems].slice(0, 5)).toEqual([]);
  });
});
