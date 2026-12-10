/**
 * Question selection for the Grade 6 fractions pack (I3-0c): every engine request becomes a real,
 * fresh question; check questions give the journey's mix-up its own predicted answer; and a
 * wrong answer is never credited to two mix-ups (decision 2: separated questions, no
 * double-counting).
 */
import { describe, expect, it } from "vitest";
import { MISCONCEPTIONS } from "@/diagnosis/generators";
import { messagesFor } from "@/i18n";
import {
  QUESTIONS_NEEDED,
  TOO_FEW_QUESTIONS,
  grade6Fractions,
  mixUpBlocked,
  mixUpKinds,
} from "./grade6-fractions";
import {
  chooseQuestion,
  engineAnswer,
  kindsFor,
  seenKey,
  type Asked,
  type ChosenQuestion,
} from "./grade6-fractions-questions";

const en = messagesFor("en");
const open = MISCONCEPTIONS.filter((c) => mixUpBlocked(c) === null);
const pick = (code: string, kind: "new" | "application", asked: Asked[] = [], seed = 1) =>
  chooseQuestion({ code, request: { kind, purpose: "check" }, asked, seed, messages: en });
const predicted = (q: ChosenQuestion, code: string) =>
  Object.entries(q.question.wrong)
    .filter(([, c]) => c === code)
    .map(([k]) => k);

describe("question selection (I3-0c)", () => {
  it("covers every mix-up the pack teaches", () => {
    expect(open.length).toBeGreaterThanOrEqual(9);
  });

  it("always finds a fresh question, and check questions can show the journey's own mix-up", () => {
    for (const code of open)
      for (const kind of ["new", "application"] as const)
        for (let seed = 0; seed < 15; seed++) {
          const q = pick(code, kind, [], seed);
          const k = (kind === "new" ? mixUpKinds(code).kinds : mixUpKinds(code).application).find(
            (x) => x.form === q.form,
          );
          expect(k, `${code} ${kind}`).toBeTruthy();
          if (kind === "new") expect(q.showsMixUp, `${code} ${q.form}`).toBe(true);
          if (q.showsMixUp) expect(predicted(q, code).length).toBeGreaterThan(0);
        }
  });

  it("takes kinds in turn and never asks the same question twice in a journey", () => {
    for (const code of open) {
      const asked: Asked[] = [];
      for (let i = 0; i < 10; i++) {
        const q = pick(code, "new", asked, i);
        expect(asked.map((a) => a.key)).not.toContain(q.key);
        asked.push({ form: q.form, key: q.key });
      }
      const forms = new Set(asked.map((a) => a.form)).size;
      expect(forms).toBe(Math.min(mixUpKinds(code).kinds.length, 10));
    }
  });

  it("never runs out of new questions over a whole journey (more than the longest seen)", () => {
    for (const code of open) {
      const asked: Asked[] = [];
      for (let i = 0; i < QUESTIONS_NEEDED; i++) {
        const kind = i % 5 === 4 ? "application" : "new";
        const q = pick(code, kind, asked, 1000 + i);
        expect(asked.map((a) => a.key)).not.toContain(q.key);
        asked.push({ form: q.form, key: q.key });
      }
    }
  }, 120_000);

  it("blocks a mix-up that could never reach 'can do it alone' or would run out of questions", () => {
    for (const code of ["STOPS_AFTER_FIRST_STEP", "ANSWERS_A_DIFFERENT_QUESTION"])
      expect(mixUpBlocked(code)).toMatch(/question form/);
    // Every mix-up with too few questions is blocked; when it also lacks a check or story
    // question (g6-pool-3), that reason is given first.
    for (const code of Object.keys(TOO_FEW_QUESTIONS))
      expect(mixUpBlocked(code)).toMatch(/different questions|No Grade 6/);
    expect(mixUpBlocked("EQUIV_CHANGES_ONE_PART")).toMatch(/Only 36 different questions/);
    for (const code of open) {
      const k = mixUpKinds(code);
      expect(
        new Set([...k.kinds, ...k.application].map((x) => x.form)).size,
      ).toBeGreaterThanOrEqual(grade6Fractions.rules.verify.minForms);
    }
  });

  it("a 'same as the example' question uses the example's own kind", () => {
    const code = open[0];
    const form = mixUpKinds(code).kinds[0].form;
    const q = chooseQuestion({
      code,
      request: { kind: "same-as-example", purpose: "practice" },
      asked: [],
      exampleForm: form,
      seed: 3,
      messages: en,
    });
    expect(q.form).toBe(form);
    expect(() => kindsFor(code, { kind: "same-as-example" }, [], "no-such-kind")).toThrow();
  });

  it("is reproducible from the seed, in English and Afrikaans", () => {
    for (const language of ["en", "af"]) {
      const a = grade6Fractions.choose({
        code: open[1],
        request: { kind: "new", purpose: "check" },
        asked: [],
        seed: 42,
        language,
      });
      const b = grade6Fractions.choose({
        code: open[1],
        request: { kind: "new", purpose: "check" },
        asked: [],
        seed: 42,
        language,
      });
      expect(a).toEqual(b);
    }
  });

  it("separated: a wrong answer is credited to at most one mix-up, never to the journey's by mistake", () => {
    let otherSeen = 0;
    for (const code of open)
      for (let seed = 0; seed < 10; seed++) {
        const q = pick(code, "new", [], seed);
        // Each predicted wrong answer belongs to exactly one mix-up (answers two mix-ups share
        // were dropped by the generator), so marking credits it to that one only.
        for (const [answer, owner] of Object.entries(q.question.wrong)) {
          const a = engineAnswer(q, answer)!;
          expect(a.correct).toBe(false);
          expect(a.misconception).toBe(owner);
          if (owner !== code) {
            otherSeen++;
            expect(a.misconception).not.toBe(code);
          }
        }
        // The right answer shows no mix-up.
        expect(engineAnswer(q, q.question.answer)).toMatchObject({
          correct: true,
          misconception: null,
        });
      }
    // Other mix-ups' answers do occur in these questions: they are recorded with their own code
    // (an observation for that mix-up), never as this journey's mix-up.
    expect(otherSeen).toBeGreaterThan(0);
  });

  it("never chooses a question the child already met elsewhere", () => {
    for (const code of open.slice(0, 4)) {
      const first = pick(code, "new", [], 7);
      const avoid = new Set([seenKey(first.question.prompt, first.question.answer)]);
      const again = chooseQuestion({
        code,
        request: { kind: "new", purpose: "check" },
        asked: [],
        seed: 7,
        messages: en,
        avoid,
      });
      expect(again.key).not.toBe(first.key);
    }
  });

  it("'not sure' and unmarkable answers", () => {
    const q = pick(open[0], "new");
    expect(engineAnswer(q, null)).toEqual({
      form: q.form,
      category: q.category,
      correct: false,
      notSure: true,
      misconception: null,
    });
    if (q.question.type !== "multiple_choice") expect(engineAnswer(q, "banana")).toBeNull();
    else expect(engineAnswer(q, "zz")).toBeNull();
  });
});
