import { expect, it } from "vitest";
import { resultWords } from "@/i18n/parent/test-results";
import { ANSWER_STATES, answerState, tallyOf } from "./answer-state";

it("names the marks that were given, and nothing more", () => {
  expect(answerState({ correct: true, marksAwarded: 1 })).toBe("right");
  expect(answerState({ correct: false, marksAwarded: 0 })).toBe("wrong");
  // Some of the marks of a written answer: neither right nor wrong.
  expect(answerState({ correct: false, marksAwarded: 2 })).toBe("partly");
  // Not marked yet is never told as wrong.
  expect(answerState({ correct: false, marksAwarded: null })).toBe("waiting");
});

it("counts them, and the questions that were not reached", () => {
  expect(tallyOf(["right", "right", "wrong", "partly", "waiting"], 7)).toEqual({
    right: 2,
    wrong: 1,
    partly: 1,
    waiting: 1,
    none: 2,
  });
});

it("has a word for every state in both languages, and judges nobody", () => {
  const [en, af] = [resultWords("en"), resultWords("af")];
  for (const s of ANSWER_STATES) {
    expect(en.state[s]).not.toBe(af.state[s]);
    expect(en.count[s](2)).not.toBe(af.count[s](2));
  }
  const all = (w: typeof en) =>
    Object.values(w).flatMap((x) =>
      typeof x === "string"
        ? [x]
        : typeof x === "function"
          ? [String((x as (...a: unknown[]) => string)("Neo", false))]
          : Object.values(x).map((y) => (typeof y === "function" ? y(2) : y)),
    );
  for (const text of [...all(en), ...all(af)])
    expect(text).not.toMatch(
      /%|master|proven|diagnos|struggl|weak|fail|behind|bemeester|sukkel|swak|agter|druip|toep/i,
    );
});
