import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { seededRng } from "./numbers";
import { shownOfTwo } from "./one-of-two";
import type { PracticeQuestion } from "./session";
import { unseenQuestions } from "./unseen";

const nothing = { ids: new Set<string>(), keys: new Set<string>() };
const made = (templateKey: string, params: object) =>
  ({ id: templateKey, templateKey, params }) as unknown as PracticeQuestion;
const ask = (q: PracticeQuestion) =>
  unseenQuestions([q], nothing, 3, { language: "en", level: 1, rng: seededRng(5) });

describe("new questions for a check", () => {
  it("one of two answers can be a guess: such a question is never asked", () => {
    expect(ask(made("odd-even", { min: 0, max: 1000 }))).toBeNull();
    expect(ask(made("round-off", { to: [10, 100], min: 100, max: 999 }))).toHaveLength(3);
  });
  it("a stored answer is read by the same rule", () => {
    expect(shownOfTwo({ choices: ["odd", "even"] })).toBe(true);
    expect(shownOfTwo({ choices: ["1", "2", "3"] })).toBe(false);
    expect(shownOfTwo({ choices: null })).toBe(false);
    expect(shownOfTwo({ format: "true_false" })).toBe(true);
    expect(shownOfTwo({ format: "choose_one", options: ["a", "b"] })).toBe(true);
    expect(shownOfTwo({ format: "choose_one", options: ["a", "b", "c"] })).toBe(false);
    expect(shownOfTwo({ format: "order", options: ["a", "b"] })).toBe(false);
    expect(shownOfTwo(null)).toBe(false);
  });
});

describe("only sums that ask the right skill", () => {
  const add = made("add", { min: 1000, max: 9999 });
  const only = (fits: (prompt: string) => boolean) =>
    unseenQuestions([add], nothing, 3, {
      ...{ language: "en", level: 1, rng: seededRng(5) },
      fits: (_, v) => fits(v.prompt),
    });
  it("draws on until they fit, and keeps the same one at every level", () => {
    const even = (prompt: string) => Number(prompt.replace(/\D/g, "")) % 2 === 0;
    const found = only(even)!;
    expect(found).toHaveLength(3);
    for (const { level, variants } of found) {
      expect(level).toBe(1);
      expect(variants!.every((v) => even(v.prompt) && v === variants![0])).toBe(true);
    }
  });
  it("too few that fit: none at all, never another one to fill up", () => {
    expect(only(() => false)).toBeNull();
    let left = 2;
    expect(only(() => left-- > 0)).toBeNull();
  });
});
