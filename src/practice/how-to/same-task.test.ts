/**
 * One rule for every draft lesson: the example is the child's kind of question, about as hard, and
 * the child's own answer is never worked out in it. The tests of one kind check more than this.
 */
import { describe, expect, it } from "vitest";
import { HOW_TO_KINDS, SAYS_BOTH_WAYS } from "./index";
import { showsAnswer } from "./own-answer";
import { lessons, plain } from "./test-lessons";

/** The signs of a question: what must be done, whatever the numbers are. */
const signs = (t: string) => [...new Set(plain(t).match(/[+×÷%√∛²³]/g) ?? [])].sort().join("");
/** How many digits the biggest number has. */
const size = (t: string) =>
  Math.max(0, ...(plain(t).match(/\d+(?: \d{3})*/g) ?? []).map((x) => x.replace(/ /g, "").length));
/** Numbers that grow by themselves: 2, 20, 200 ...; and roots, where 8 and 216 are 2 and 6. */
const GROWS = ["number-pattern", "puzzle.number-chain", "squares-cubes"];
/** Asked in a picture or in other words than the example, so the signs say nothing. */
const OTHER_WORDS = ["expand-number"];

describe("every kind: the same task, about as hard, and not the child's own answer", () => {
  it.each(HOW_TO_KINDS)("%s", (kind) => {
    let made = 0;
    for (const { own, lesson, lang } of lessons(kind, 12)) {
      made++;
      const both = `${lang}: ${own.prompt} / ${lesson.prompt}`;
      expect(plain(lesson.prompt), both).not.toBe(plain(own.prompt));
      if (!OTHER_WORDS.includes(kind)) expect(signs(lesson.prompt), both).toBe(signs(own.prompt));
      // One digit more happens (4 − 2 and 10 − 4); never a much bigger number.
      const more = GROWS.includes(kind) ? 3 : 1;
      if (size(own.prompt))
        expect(size(lesson.prompt), both).toBeLessThanOrEqual(size(own.prompt) + more);
      if (SAYS_BOTH_WAYS.includes(kind)) continue;
      const mine = {
        prompt: own.prompt,
        answer: String(own.answer),
        says: [],
        choices: own.type === "multiple_choice" ? own.choices : undefined,
      };
      expect(showsAnswer(lesson, mine), both).toBe(false);
    }
    expect(made).toBeGreaterThan(20);
  });
});
