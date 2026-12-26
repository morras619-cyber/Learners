/** Every maths template setting of Grades 1-7, drawn at every level in both languages (tests). */
import { readFileSync } from "node:fs";
import { messagesFor } from "@/i18n";
import type { Messages } from "@/i18n/en";
import { questionAtLevel } from "./levels";
import { seededRng } from "./numbers";
import type { GeneratedQuestion } from "./template-kit";
import { trueChoices } from "./true-choices";

type Row = { templateKey: string; params: unknown; grade: number };
export const SETTINGS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((g) =>
  (
    JSON.parse(readFileSync(`data/curriculum/grade${g}_maths_question_templates.json`, "utf8")) as {
      questions: Omit<Row, "grade">[];
    }
  ).questions.map((q) => ({ ...q, grade: g })),
);

export type Unfair = { key: string; q: GeneratedQuestion; m: Messages; found: string[] };

/** Every question with choices, one after the other: the same start gives the same questions. */
export function* choiceDraws(times: number, start: number, kinds?: string[]) {
  let seed = start;
  for (const language of ["en", "af"] as const) {
    const m = messagesFor(language);
    for (const { templateKey: key, params } of SETTINGS) {
      if (kinds && !kinds.includes(key)) continue;
      for (const level of [1, 2, 3] as const) {
        for (let i = 0; i < times; i++) {
          const q = questionAtLevel(key, params, level, seededRng(++seed), m);
          if (q.type === "multiple_choice") yield { key, params, level, q, m, seed };
        }
      }
    }
  }
}

/** The questions where the choices that are true are not exactly the one marked right. */
export function unfairDraws(times: number, start: number, kinds?: string[]) {
  const out: Unfair[] = [];
  const judged = new Set<string>();
  for (const { key, q, m } of choiceDraws(times, start, kinds)) {
    const found = trueChoices(key, q, m);
    if (!found) continue;
    judged.add(key);
    if (found.length !== 1 || found[0] !== q.answer) out.push({ key, q, m, found });
  }
  return { out, judged };
}
