/**
 * The Grade 2 tens and ones question kinds (D1, DRAFT): for 200 seeds each, the right answer is
 * worked out AGAIN here from what the child sees (the picture, the numbers in the question, the
 * options) and must match; EVERY number a child sees, wrong options included, is 50 or less;
 * English and Afrikaans get the same numbers; no kind points to a mix-up; the lessons' own
 * numbers are never asked.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { markDx, type DxQuestion } from "./generators";
import { D1_GENERATORS, D1_MAX, LESSON_COUNTS, LESSON_NUMBERS, LESSON_TENS } from "./generators-d1";
import { generateAny, isAnyGeneratorKey, isDKey, revealsOf } from "./registry";
import { journeyByKey } from "@/learning/journeys/load";

const diagnostics = journeyByKey("grade2-place-value").diagnostics;

const en = messagesFor("en");
const af = messagesFor("af");
const KEYS = Object.keys(D1_GENERATORS);
const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
type MC = Extract<DxQuestion, { type: "multiple_choice" }>;
const label = (q: MC) => q.choices.find((c) => c.key === q.answer)!.label;

/** The right answer, worked out again from what the child sees. */
function recompute(key: string, q: DxQuestion): string {
  const v = q.visual;
  const [x, y] = nums(q.prompt);
  switch (key) {
    case "pv-digit-worth": {
      // "46. What is the 4 worth?": the digit's place in the number.
      const digits = String(x);
      return digits[0] === String(y) ? String(y * 10) : String(y);
    }
    case "pv-count-bundles":
    case "cnt-tens":
    case "cnt-ten-and-more":
      if (v?.kind !== "bundles") throw new Error("bundles expected");
      return String(v.tens * 10 + v.ones);
    case "pv-which-number":
      if (v?.kind !== "bundles") throw new Error("bundles expected");
      return String(v.tens * 10 + v.ones);
    case "pv-tens-ones":
    case "pv-story": {
      const [t, o] = key === "pv-story" ? [x, nums(q.prompt)[2]] : [x, y];
      if (key === "pv-story") expect(y).toBe(10); // "packs of 10"
      return String(t * 10 + o);
    }
    case "pv-split": {
      const right = (q as MC).choices.filter((c) => nums(c.label).reduce((a, b) => a + b) === x);
      expect(right).toHaveLength(1);
      return right[0].label;
    }
    case "pv-tens-in":
      return String(Math.floor(x / 10));
    case "cnt-objects":
      if (v?.kind !== "objects") throw new Error("objects expected");
      return String(v.count);
    case "cnt-dots":
      if (v?.kind !== "dots") throw new Error("dots expected");
      return String(v.rows * v.cols);
    case "cnt-pairs":
      if (v?.kind !== "pairs") throw new Error("pairs expected");
      return String(v.count);
  }
  throw new Error(`no recompute for ${key}`);
}

describe("Grade 2 tens and ones question kinds (D1)", () => {
  it("are all registered, outside the frozen generators, with no mix-up", () => {
    for (const key of KEYS) {
      expect(isDKey(key) && isAnyGeneratorKey(key)).toBe(true);
      expect(revealsOf(key)).toEqual([]);
    }
    expect(diagnostics.items.map((i) => i.generator).sort()).toEqual([...KEYS].sort());
  });

  for (const key of KEYS) {
    it(`${key}: 200 seeds, answers recomputed, every number 50 or less`, () => {
      const answers = new Set<string>();
      for (let seed = 1; seed <= 200; seed++) {
        const q = generateAny(key, {}, seededRng(seed), en);
        const a = generateAny(key, {}, seededRng(seed), af);
        const shown = q.type === "multiple_choice" ? label(q) : q.answer;
        expect(shown, q.prompt).toBe(recompute(key, q));
        answers.add(shown);
        const right = markDx(q, q.answer);
        expect(right.ok && right.correct).toBe(true);
        expect(q.wrong).toEqual({});
        if (q.type === "multiple_choice") {
          expect(q.choices.length).toBeGreaterThanOrEqual(2);
          expect(q.choices.length).toBeLessThanOrEqual(3); // big tap targets, little to read
          expect(new Set(q.choices.map((c) => c.key)).size).toBe(q.choices.length);
          for (const c of q.choices.filter((c) => c.key !== q.answer)) {
            const r = markDx(q, c.key);
            expect(r.ok && !r.correct && r.misconception === null).toBe(true);
          }
        }
        // Every number the child sees, the answer included, is 50 or less.
        const seen = [
          q.prompt,
          ...(q.type === "multiple_choice" ? q.choices.map((c) => c.label) : [q.answer]),
        ];
        for (const n of seen.flatMap(nums)) expect(n).toBeLessThanOrEqual(D1_MAX);
        if (q.visual?.kind === "bundles")
          expect(q.visual.tens * 10 + q.visual.ones).toBeLessThanOrEqual(D1_MAX);
        // Never a lesson's own number, and very little to read.
        if (key.startsWith("pv-"))
          for (const n of LESSON_NUMBERS) {
            expect(nums(q.prompt)).not.toContain(n);
            if (q.type === "multiple_choice") expect(q.answer).not.toBe(String(n));
          }
        expect(q.prompt.split(" ").length).toBeLessThanOrEqual(key === "pv-story" ? 16 : 8);
        // The language never changes the numbers or the answer.
        expect(a.answer).toBe(q.answer);
        expect(nums(a.prompt)).toEqual(nums(q.prompt));
        expect(a.prompt).not.toBe(q.prompt);
      }
      expect(answers.size).toBeGreaterThan(key === "cnt-tens" ? 2 : key === "pv-tens-in" ? 4 : 5);
    });
  }

  it("5000 seeds: one ten, one one (never '1 tens' or '1 tiene', review N1)", () => {
    let singular = 0;
    for (const key of KEYS)
      for (let seed = 1; seed <= 5000; seed++)
        for (const m of [en, af]) {
          const q = generateAny(key, {}, seededRng(seed), m);
          const text = [q.prompt, q.workedStep, q.hint].join(" ");
          expect(text, text).not.toMatch(/\b1 (tens|ones|tiene|ene|packs|pakkies)\b/);
          if (/\b1 (ten|tien)\b/.test(text)) singular++;
        }
    expect(singular).toBeGreaterThan(0);
  });

  it("5000 seeds: never a number the lessons show (N4: 20, 30, 40 tens; 7 and 10 dots)", () => {
    for (let seed = 1; seed <= 5000; seed++) {
      const q = generateAny("pv-tens-in", {}, seededRng(seed), en);
      for (const n of [...LESSON_TENS, ...LESSON_NUMBERS]) expect(nums(q.prompt)).not.toContain(n);
      for (const key of ["cnt-dots", "cnt-pairs", "cnt-objects"]) {
        const c = generateAny(key, {}, seededRng(seed), en);
        expect(LESSON_COUNTS).not.toContain(Number(c.answer));
      }
    }
  });
});
