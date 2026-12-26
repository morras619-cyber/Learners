/**
 * Only for tests: every row of the curriculum, at every level, in both languages, with the draft
 * lesson made for it.
 */
import "@/practice/fair-draw";
import { readFileSync } from "node:fs";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { questionAtLevel } from "../levels";
import { seededRng } from "../numbers";
import type { GeneratedQuestion } from "../template-kit";
import type { Step } from "../tutor";
import { pictureOf } from "./act";
import type { Drawn } from "./draw";
import { howToLesson } from "./index";
import type { HowTo } from "./kit";

export type Row = { grade: number; templateKey: string; params: unknown };
export const ROWS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) =>
  (
    JSON.parse(
      readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
    ) as { questions: Row[] }
  ).questions.map((q) => ({ grade, templateKey: q.templateKey, params: q.params })),
);
export const plain = (t: string) => t.replace(/\u00a0/g, " ");
export type Lang = "en" | "af";
export const LANGS: Lang[] = ["en", "af"];
export type Made = { own: GeneratedQuestion; row: Row; lang: Lang; lesson: HowTo };

export function* lessons(kind: string, times: number, langs: Lang[] = LANGS): Generator<Made> {
  let seed = 1;
  for (const lang of langs)
    for (const row of ROWS.filter((r) => r.templateKey === kind))
      for (const level of [1, 2, 3] as const)
        for (let i = 0; i < times; i++) {
          const m = messagesFor(lang);
          const own = questionAtLevel(kind, row.params, level, seededRng(++seed), m);
          const lesson = howToLesson(kind, {
            own: {
              prompt: own.prompt,
              choices: own.type === "multiple_choice" ? own.choices : undefined,
              answer: String(own.answer),
              says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
              visual: own.visual,
            },
            params: row.params,
            grade: row.grade,
            rng: seededRng(seed),
            m,
            h: howToMessagesFor(lang),
          });
          if (lesson) yield { own, row, lang, lesson };
        }
}
export const both = (x: HowTo) => [x.steps, x.another];
export const said = (steps: Step[]) => steps.map((s) => plain(s.say)).join("\n");
export const drawings = (steps: Step[]): Drawn[] =>
  steps.map(pictureOf).filter((p): p is Drawn => p.kind === "drawn");
/** The parts that can be seen now. */
export const seen = (d: Drawn) =>
  d.parts.filter((p) => d.lit >= (p.from ?? 0) && d.lit <= (p.to ?? Infinity));
export const counts = (d: Drawn) => seen(d).flatMap((p) => (p.is === "count" ? [Number(p.t)] : []));
export const value = (t: string) => Number(plain(t).replace(/ /g, ""));
