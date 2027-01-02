/**
 * The worked solutions that use the lesson of a kind with the child's own numbers: every row of the
 * curriculum (Grades 1 to 7) at every level, in English and Afrikaans. Code can say that the numbers
 * are the child's own, that the last result is the stored answer, and that words and pictures can be
 * read. Whether a way is clear for a child, only a teacher can say.
 */
import "@/practice/fair-draw";
import { expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { pictureOf, type DoStep } from "../how-to/act";
import { printedIn } from "../how-to/own-answer";
import { numbersIn } from "../how-to/kit";
import { LANGS, ROWS, plain } from "../how-to/test-lessons";
import { countWords } from "../how-to/words";
import { questionAtLevel } from "../levels";
import { seededRng } from "../numbers";
import { clashes, sameAnswer } from "./from-lesson";
import { LESSON_KINDS, ownSolution, SOLVED_KINDS, type Solution } from ".";

const TIMES = 5;
/** The least share of the questions of a kind that must get a solution; the others keep the "why". */
const LEAST: Record<string, number> = {
  integers: 0.15,
  "data-summary": 0.4,
  "add-subtract-fractions": 0.45,
  "squares-cubes": 0.5,
  "time-units": 0.6,
  "compare-symbol": 0.65,
  "compare-measures": 0.65,
};
const shown = (steps: DoStep[]) =>
  plain(
    steps
      .flatMap((s) => {
        const pic = pictureOf(s);
        return [s.say, JSON.stringify(s.scene ?? ""), ...printedIn(pic), JSON.stringify(pic)];
      })
      .join(" | "),
  );
/** Without the space in 1 250; "agt-uur" in a question is "agtuur" in the steps. */
const bare = (t: string) =>
  plain(t)
    .replace(/(?<=\d) (?=\d)/g, "")
    .replace(/(?<=[a-z])-uur/g, "uur");

it("has a kind once only, each one with questions in the curriculum", () => {
  expect(new Set(SOLVED_KINDS).size).toBe(SOLVED_KINDS.length);
  for (const kind of LESSON_KINDS) expect(ROWS.some((r) => r.templateKey === kind)).toBe(true);
});

it.each(LESSON_KINDS)(
  "%s: the child's own numbers, the stored answer, and readable",
  (kind) => {
    let [seed, all, served] = [1, 0, 0];
    for (const lang of LANGS)
      for (const row of ROWS.filter((r) => r.templateKey === kind))
        for (const level of [1, 2, 3] as const)
          for (let i = 0; i < TIMES; i++) {
            const [m, h] = [messagesFor(lang), howToMessagesFor(lang)];
            const q = questionAtLevel(kind, row.params, level, seededRng(++seed), m);
            const answer = String(q.answer);
            const asked = {
              prompt: q.prompt,
              answer,
              choices: q.type === "multiple_choice" ? q.choices : undefined,
              visual: q.visual,
              says: q.facts.kind === "steps" ? q.facts.steps.map((s) => s.say) : [],
              params: row.params,
            };
            const words = { grade: row.grade, m, h };
            const s: Solution | null = ownSolution(kind, asked, words);
            all++;
            if (!s) continue;
            served++;
            const where = `${kind} ${lang} Gr ${row.grade}: ${plain(q.prompt)} => ${answer}`;
            const text = shown(s.steps);
            // The answer, and every number the question gives.
            expect(bare(text).toLowerCase(), where).toContain(bare(answer).toLowerCase());
            for (const n of numbersIn(q.prompt)) expect(numbersIn(bare(text)), where).toContain(n);
            for (const way of [s.steps, s.another ?? []]) {
              expect(way.length, where).toBeLessThanOrEqual(10);
              for (const step of way) {
                expect(countWords(step.say), `${where}: ${step.say}`).toBeLessThanOrEqual(20);
                expect(clashes(step), `${where}: ${step.say}`).toBeNull();
                // Words for another example, and for an answer the child would still give.
                expect(step.say, where).not.toMatch(
                  /\b(in yours|in joune|jou som|your sum)\b|Now you[:.]|Nou jy[:.]|undefined|NaN|\.\./,
                );
              }
            }
            // The second way ends with the same answer.
            const end = s.another && pictureOf(s.another.at(-1)!);
            if (end?.kind === "lines") {
              const last = end.lines
                .flat()
                .map((t) => t.text)
                .join(" ");
              expect(sameAnswer(last, answer) || sameAnswer(bare(last), bare(answer)), where).toBe(
                true,
              );
            }
            // The same question gets the same steps again, as after a reload.
            if (i === 0) expect(ownSolution(kind, asked, words), where).toEqual(s);
          }
    expect(served / all, `${kind}: ${served} of ${all}`).toBeGreaterThanOrEqual(LEAST[kind] ?? 0.7);
  },
  240_000,
);
