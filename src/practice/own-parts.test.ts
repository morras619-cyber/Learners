/** Which numbers of the round a part lesson keeps away from, in rounds as the app makes them. */
import { describe, expect, it } from "vitest";
import { stillToCome } from "./own-parts";

const prime = (n: number) => ({
  questionId: "q",
  templateKey: "prime-factors",
  prompt: `Write ${n} as a product of its prime factors.`,
  answer: "2 × 9",
  choices: ["2 × 9", "3 × 5"],
});

describe("the numbers that still come", () => {
  const levels = { questionId: "q", templateKey: "prime-factors", level: 2 };
  const plan = {
    items: [
      { ...levels, variants: [prime(36), prime(42), prime(48)] },
      { ...levels, variants: [prime(6), prime(94), prime(858)] },
      {
        questionId: "r",
        templateKey: "factor-of",
        prompt: "Which one is a factor of 1 250?",
        answer: "25",
        choices: ["25", "7", "30"],
      },
    ],
    pending: { index: 0, step: "twin", twin: prime(8) },
  };
  it("the open new question, and every later one at every level; not the ones before", () => {
    const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
    expect(sorted(stillToCome(plan, 0))).toEqual([6, 8, 25, 30, 94, 858, 1250]);
    // Nothing of a question that is over, and no factors: every lesson needs 2, 3 and 5.
    expect(sorted(stillToCome({ ...plan, pending: undefined }, 1))).toEqual([25, 30, 1250]);
    expect(stillToCome({ items: plan.items }, 2)).toEqual([]);
  });
});
