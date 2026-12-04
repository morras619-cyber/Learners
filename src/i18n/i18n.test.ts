import { readFileSync } from "node:fs";
import { MORE_TEMPLATES } from "@/practice/maths";
import { describe, expect, it } from "vitest";
import { AVATAR_KEYS } from "@/lib/avatars";
import { BACKGROUNDS, HATS } from "@/lib/outfits";
import { LEVELS, questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import type { TEMPLATES } from "@/practice/templates";
import { af } from "./af";
import { en } from "./en";
import { messagesFor } from "./index";
import { htmlLang, toLanguage } from "./languages";

const data = JSON.parse(
  readFileSync("data/curriculum/grade4_maths_question_templates.json", "utf8"),
) as { questions: { templateKey: keyof typeof TEMPLATES; params: unknown }[] };

/** English words that must never show up in an Afrikaans question. */
const ENGLISH = /\b(the|which|what|number|round|count|check|answer|bigger|smaller|odd|even)\b/i;

describe("languages", () => {
  it("picks the child's words, English when unknown", () => {
    expect(messagesFor("af")).toBe(af);
    expect(messagesFor("en")).toBe(en);
    expect(messagesFor("xx")).toBe(en);
    expect(messagesFor(null)).toBe(en);
    expect(toLanguage("AF")).toBe("en");
    expect(htmlLang("af")).toBe("af-ZA");
    expect(htmlLang("en")).toBe("en-ZA");
  });

  it("names every picture, hat and background in both languages", () => {
    const keys = [...AVATAR_KEYS, ...HATS.map((h) => h.key), ...BACKGROUNDS.map((b) => b.key)];
    for (const k of keys) {
      expect(en.names[k], k).toBeTruthy();
      expect(af.names[k], k).toBeTruthy();
    }
  });

  it("has the same lists in both languages", () => {
    expect(af.places).toHaveLength(en.places.length);
    expect(af.placeShort).toHaveLength(en.placeShort.length);
    expect(af.kids.praise.length).toBeGreaterThan(0);
    expect(af.kids.encourage.length).toBeGreaterThan(0);
  });
});

describe("Afrikaans questions", () => {
  for (const q of data.questions) {
    it(`${q.templateKey}: same numbers and answers as English, Afrikaans words`, () => {
      for (const level of LEVELS) {
        for (let seed = 1; seed <= 40; seed++) {
          const e = questionAtLevel(q.templateKey, q.params, level, seededRng(seed), en);
          const a = questionAtLevel(q.templateKey, q.params, level, seededRng(seed), af);
          // The language never changes which numbers are chosen. (Stage 23 templates keep
          // their tutor's words in the facts and some answers are words, such as day names:
          // their numbers are compared in src/practice/maths/maths.test.ts.)
          const stage23 = q.templateKey in MORE_TEMPLATES;
          if (!stage23) expect(a.facts).toEqual(e.facts);
          expect(a.type).toBe(e.type);
          if (a.type === "numeric" && e.type === "numeric") expect(a.answer).toBe(e.answer);
          if (a.type === "multiple_choice") {
            expect(a.choices).toContain(a.answer);
            if (!stage23 && q.templateKey !== "odd-even") expect(a.answer).toBe(e.answer);
          }
          expect(a.prompt, a.prompt).not.toMatch(ENGLISH);
          expect(a.workedStep, a.workedStep).not.toMatch(ENGLISH);
        }
      }
    });
  }

  it("odd and even are tapped in Afrikaans", () => {
    const q = data.questions.find((x) => x.templateKey === "odd-even")!;
    const a = questionAtLevel("odd-even", q.params, 3, seededRng(2), af);
    expect(a.type === "multiple_choice" && a.choices).toEqual(["Onewe", "Ewe"]);
  });
});
