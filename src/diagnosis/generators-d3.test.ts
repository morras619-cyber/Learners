/**
 * The Grade 7 calculations question kinds (D3, DRAFT): for 200 seeds each, the right answer is
 * worked out AGAIN here, by a separate calculator, from what the learner sees (the calculation or
 * story in the prompt, the options) and must match; every wrong option has a different value;
 * numbers stay below 100; English and Afrikaans get the same numbers; no kind points to a mix-up;
 * no calculation from the D3 lessons is asked.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { markDx, type DxQuestion } from "./generators";
import { D_GENERATORS as D2 } from "./generators-d";
import { D1_GENERATORS } from "./generators-d1";
import { D3_GENERATORS, LESSON_CALCS, termsKey } from "./generators-d3";
import { generateAny, isAnyGeneratorKey, isDKey, revealsOf } from "./registry";
import { journeyByKey } from "@/learning/journeys/load";

const diagnostics = journeyByKey("grade7-operations").diagnostics;

const en = messagesFor("en");
const af = messagesFor("af");
const KEYS = Object.keys(D3_GENERATORS);

/** A separate calculator: brackets, then × and ÷, then + and −, left to right (exact). */
function calc(text: string): number {
  const tokens = text.match(/\d+|[()+−×÷]/g)!;
  let i = 0;
  const atom = (): number => {
    const t = tokens[i++];
    if (t === "(") {
      const v = sum();
      i++; // ")"
      return v;
    }
    return Number(t);
  };
  const product = (): number => {
    let v = atom();
    while (tokens[i] === "×" || tokens[i] === "÷")
      v = tokens[i++] === "×" ? v * atom() : v / atom();
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (tokens[i] === "+" || tokens[i] === "−")
      v = tokens[i++] === "+" ? v + product() : v - product();
    return v;
  };
  const v = sum();
  expect(i, text).toBe(tokens.length);
  return v;
}
/** The calculation a prompt shows ("Work out: 18 + 6 × 4", "In 50 − 6 × 7, ..."). */
function shownCalc(prompt: string): string {
  const m = /(\d+(?: [+−×÷] \d+)+)/.exec(prompt);
  if (!m) throw new Error(`no calculation in ${prompt}`);
  return m[1];
}
/** The story's numbers: R a, b items or jobs, R c each. */
function story(prompt: string) {
  const [a, b, c] = [...prompt.matchAll(/R?(\d+)/g)].map((m) => Number(m[1]));
  const earns = /earns|verdien/.test(prompt);
  return { a, b, c, value: earns ? a + b * c : a - b * c };
}
const label = (q: Extract<DxQuestion, { type: "multiple_choice" }>) =>
  q.choices.find((c) => c.key === q.answer)!.label;

function recompute(key: string, q: DxQuestion): string {
  switch (key) {
    case "ops-mixed":
    case "ops-add-sub":
    case "ops-two-terms":
      return String(calc(shownCalc(q.prompt)));
    case "ops-story":
      return String(story(q.prompt).value);
    case "ops-same-as": {
      const v = calc(shownCalc(q.prompt));
      const mc = q as Extract<DxQuestion, { type: "multiple_choice" }>;
      const right = mc.choices.filter((c) => Math.abs(calc(c.label) - v) < 1e-9);
      expect(right).toHaveLength(1);
      return right[0].label;
    }
    case "ops-story-calc": {
      const v = story(q.prompt).value;
      const mc = q as Extract<DxQuestion, { type: "multiple_choice" }>;
      const right = mc.choices.filter((c) => Math.abs(calc(c.label) - v) < 1e-9);
      expect(right).toHaveLength(1);
      return right[0].label;
    }
    case "ops-first": {
      const [x, o1, y, o2, z] = shownCalc(q.prompt).split(" ");
      return /[×÷]/.test(o1) ? `${x} ${o1} ${y}` : `${y} ${o2} ${z}`;
    }
  }
  throw new Error(`no recompute for ${key}`);
}

describe("Grade 7 calculations question kinds (D3)", () => {
  it("are all registered, outside the frozen generators, never sharing a key, with no mix-up", () => {
    const all = [...Object.keys(D2), ...KEYS, ...Object.keys(D1_GENERATORS)];
    expect(new Set(all).size).toBe(all.length);
    for (const key of KEYS) {
      expect(isDKey(key) && isAnyGeneratorKey(key)).toBe(true);
      expect(revealsOf(key)).toEqual([]);
    }
    expect(diagnostics.items.map((i) => i.generator).sort()).toEqual([...KEYS].sort());
  });

  for (const key of KEYS) {
    it(`${key}: 200 seeds, answers recomputed, numbers below 100, no lesson calculation`, () => {
      const lessonText = JSON.stringify(diagnostics.lessons);
      const prompts = new Set<string>();
      for (let seed = 1; seed <= 200; seed++) {
        const q = generateAny(key, {}, seededRng(seed), en);
        const a = generateAny(key, {}, seededRng(seed), af);
        const shown = q.type === "multiple_choice" ? label(q) : q.answer;
        expect(shown, q.prompt).toBe(recompute(key, q));
        prompts.add(q.prompt);
        const right = markDx(q, q.answer);
        expect(right.ok && right.correct).toBe(true);
        expect(q.wrong).toEqual({});
        if (q.type === "numeric") expect(Number(q.answer)).toBeGreaterThanOrEqual(0);
        // Answers below 100 too (review N3), and every number of the worked step.
        if (q.type === "numeric") expect(Number(q.answer)).toBeLessThan(100);
        for (const n of q.workedStep.match(/\d+/g) ?? []) expect(Number(n)).toBeLessThan(100);
        if (q.type === "multiple_choice") {
          expect(q.choices.length).toBeGreaterThanOrEqual(2);
          expect(new Set(q.choices.map((c) => c.key)).size).toBe(q.choices.length);
          for (const c of q.choices.filter((c) => c.key !== q.answer)) {
            const r = markDx(q, c.key);
            expect(r.ok && !r.correct && r.misconception === null).toBe(true);
          }
          // "The same as" and "which calculation": the answer is bracketed, and at least two
          // options bracket a × or ÷, so the bracket position alone never picks the answer.
          if (key === "ops-same-as" || key === "ops-story-calc") {
            expect(label(q)).toMatch(/\(/);
            expect(q.choices.filter((c) => /\(\d+ [×÷] \d+\)/.test(c.label)).length).toBe(2);
          }
        }
        // Numbers below 100 in everything the learner reads.
        const text = [
          q.prompt,
          ...(q.type === "multiple_choice" ? q.choices.map((c) => c.label) : []),
        ];
        for (const t of text)
          for (const n of t.match(/\d+/g) ?? []) expect(Number(n)).toBeLessThan(100);
        // Never a calculation the lessons work through.
        for (const c of q.prompt.match(/\d+(?: [+−×÷] \d+)+/g) ?? []) {
          expect(LESSON_CALCS).not.toContain(c);
          expect(lessonText).not.toMatch(
            new RegExp(`(^|[^\\d ])${c.replace(/[+×÷−]/g, "\\$&")}[ .]`),
          );
        }
        // The language never changes the numbers or the answer.
        expect(a.answer).toBe(q.answer);
        expect(a.prompt.match(/\d+/g)).toEqual(q.prompt.match(/\d+/g));
        expect(a.prompt).not.toBe(q.prompt);
      }
      expect(prompts.size).toBeGreaterThan(50);
    });
  }

  it("5000 seeds: every answer and every step of the working below 100 (review N3)", () => {
    // A separate check: each term (× and ÷ worked out) and each running total of + and −.
    const steps = (text: string) => {
      const parts = text.split(/ ([+−]) /);
      const terms = parts.filter((_, i) => i % 2 === 0).map(calc);
      const out = [...terms];
      let v = terms[0];
      for (let i = 1; i < parts.length; i += 2) {
        v = parts[i] === "+" ? v + terms[(i + 1) / 2] : v - terms[(i + 1) / 2];
        out.push(v);
      }
      return out;
    };
    for (const key of ["ops-mixed", "ops-add-sub", "ops-two-terms", "ops-same-as", "ops-first"])
      for (let seed = 1; seed <= 5000; seed++) {
        const q = generateAny(key, {}, seededRng(seed), en);
        for (const v of steps(shownCalc(q.prompt))) expect(v, q.prompt).toBeLessThan(100);
      }
    for (const key of ["ops-story", "ops-story-calc"])
      for (let seed = 1; seed <= 5000; seed++) {
        const q = generateAny(key, {}, seededRng(seed), en);
        const s = story(q.prompt);
        expect(s.b * s.c, q.prompt).toBeLessThan(100);
        expect(s.value, q.prompt).toBeLessThan(100);
      }
  });

  it("5000 seeds: no lesson calculation, not even with its terms in another order (N4)", () => {
    expect(termsKey("2 × 9 + 7 × 3")).toBe(termsKey("7 × 3 + 2 × 9"));
    expect(termsKey("6 × 4 + 18")).toBe(termsKey("18 + 6 × 4"));
    const lesson = new Set(LESSON_CALCS.map(termsKey));
    for (const key of KEYS)
      for (let seed = 1; seed <= 5000; seed++) {
        const q = generateAny(key, {}, seededRng(seed), en);
        for (const c of q.prompt.match(/\d+(?: [+−×÷] \d+)+/g) ?? [])
          expect(lesson.has(termsKey(c)), c).toBe(false);
      }
  });

  it("5000 seeds: no option is a lesson calculation with brackets added (review N3)", () => {
    // e.g. "(8 × 5) + 9" for "Thandi has R8 and earns R9 five times" is lesson A's 9 + 5 × 8.
    const lesson = new Set(LESSON_CALCS.map(termsKey));
    expect(lesson.has(termsKey("8 × 5 + 9"))).toBe(true);
    for (const key of ["ops-story-calc", "ops-same-as"])
      for (let seed = 1; seed <= 5000; seed++) {
        const q = generateAny(key, {}, seededRng(seed), en);
        if (q.type !== "multiple_choice") continue;
        for (const c of q.choices)
          expect(lesson.has(termsKey(c.label.replace(/[()]/g, ""))), c.label).toBe(false);
      }
  });

  it("the calculations of both lessons are on the list that is never asked", () => {
    const text = JSON.stringify(diagnostics.lessons);
    for (const c of text.match(/\d+(?: [+−×÷] \d+){2,}/g) ?? [])
      expect(LESSON_CALCS, c).toContain(c);
  });
});
