/** Nobody passes a check with one little rule: held against every setting a check can ask. */
import { describe, expect, it } from "vitest";
import { RULES } from "@/diagnosis/evidence";
import { messagesFor } from "@/i18n";
import { easyWays, noWork } from "./easy-answers";
import { ROWS } from "./how-to/test-lessons";
import { LEVELS } from "./levels";
import { seededRng } from "./numbers";
import { templateVariant, type PracticeQuestion } from "./session";
import { skillOfSum, skillsAt, type Made } from "./skill-asked";
import { ALLOWED_KINDS, hasMethods, skillName } from "./skill-kinds";
import { unseenQuestions } from "./unseen";

describe("a sum with nothing to work out", () => {
  it.each([
    ["divide", "70 ÷ 70 = □", "1", "71 ÷ 70 = □", "1"],
    ["divide", "8 ÷ 1 = □", "8", "8 ÷ 2 = □", "4"],
    ["multiply", "1 × 8 = □", "8", "10 × 8 = □", "80"],
    ["times-table", "8 × 1 = □", "8", "8 × 2 = □", "16"],
    ["add", "1 000 + 0 = □", "1000", "1 000 + 10 = □", "1010"],
    ["add-subtract-within", "7 − 7 = □", "0", "7 + 7 = □", "14"],
    ["subtract", "70 − 0 = □", "70", "70 − 7 = □", "63"],
    ["number-neighbours", "What is 10 less than 10?", "0", "What is 10 less than 20?", "10"],
    ["missing-number", "□ + 3 = 3", "0", "□ + 3 = 6", "3"],
    ["compare-symbol", "16 □ 16", "=", "16 □ 61", "<"],
    ["factor-of", "Which number is a factor of 12?", "12", "Which … factor of 12?", "3"],
    ["place-value", "What is the value of the digit 7 in 57?", "7", "… digit 7 in 75?", "70"],
    ["percent-of", "What is 10% of 100?", "10", "What is 10% of 90?", "9"],
    ["volume", "A box is 1 cm long, 1 cm wide and 5 cm high.", "5", "1 cm, 2 cm, 5 cm", "10"],
    ["time-units", "How many days are in 1 weeks?", "7", "How many days are in 2 weeks?", "14"],
  ])("%s: %s", (kind, prompt, answer, other, its) => {
    expect(noWork(kind, { prompt, answer })).toBe(true);
    expect(noWork(kind, { prompt: other, answer: its })).toBe(false);
  });
  it("70 ÷ 70 is no skill, and 72 ÷ 24 is one", () => {
    const params = { dividend: { min: 1000, max: 9999 }, divisor: { min: 10, max: 99 } };
    const made: Made = { subject: "MATH", language: "en", grade: 6, templateKey: "divide", params };
    expect(skillOfSum(made, { prompt: "70 ÷ 70 = □", answer: "1" })).toBeNull();
    expect(skillOfSum(made, { prompt: "72 ÷ 24 = □", answer: "3" })).toBe("divide#try a few");
  });
  it("where the one little rule is always right, there is no check at all", () => {
    expect(skillName("MATH", "add-zero", { params: { max: 9999 } })).toBeNull();
    expect(skillName("MATH", "number-properties", { params: { laws: ["one"] } })).toBeNull();
  });
});

/** Said again here on its own, not with easyWays: what a child could answer without any work. */
const numbers = (text: string) =>
  text.replace(/(?<=\d)[ \u00a0](?=\d{3}(?!\d))/g, "").match(/\d+(,\d+)?/g) ?? [];
const littleRules = (prompt: string, answer: string) => {
  const all = numbers(prompt);
  const bySize = [...all].sort((a, b) => parseFloat(a) - parseFloat(b));
  return [
    `always ${answer}`,
    ...all.flatMap((x, i) => (x === answer ? [`number ${i + 1}`] : [])),
    ...(all.at(-1) === answer ? ["the last number"] : []),
    ...(bySize[0] === answer ? ["the smallest number"] : []),
    ...(bySize.at(-1) === answer ? ["the biggest number"] : []),
  ];
};

describe("every check that can be drawn", () => {
  const steps = [
    { step: "alone", size: RULES.recheck.questions, pass: RULES.recheck.passRight },
    { step: "later", size: RULES.retention.questions, pass: RULES.retention.passRight },
  ];
  it.each(Object.keys(ALLOWED_KINDS.MATH))(
    "%s: no little rule reaches the pass mark",
    { timeout: 120_000 },
    (kind) => {
      const wrong: string[] = [];
      let drawn = 0;
      const seen = new Set<string>();
      for (const { params, grade, templateKey } of ROWS) {
        const key = JSON.stringify([params, grade <= 3]);
        if (templateKey !== kind || seen.has(key)) continue;
        seen.add(key);
        if (!skillName("MATH", kind, { params })) continue;
        const q = { id: key, templateKey, params } as unknown as PracticeQuestion;
        const made: Made = { subject: "MATH", language: "en", grade, templateKey, params };
        for (const level of LEVELS) {
          const skills = hasMethods("MATH", kind) ? [...skillsAt(made, level)] : [null];
          for (const skill of skills)
            for (const { step, size, pass } of steps)
              for (const seed of [1, 2, 3]) {
                const check = unseenQuestions([q], { ids: new Set(), keys: new Set() }, size, {
                  ...{ language: "en", level, rng: seededRng(seed), most: pass - 1 },
                  fits: (_, v) => skill === null || skillOfSum(made, v) === skill,
                });
                if (!check) continue;
                drawn++;
                const times = new Map<string, number>();
                for (const { variants } of check)
                  for (const rule of littleRules(variants![0].prompt, variants![0].answer))
                    times.set(rule, (times.get(rule) ?? 0) + 1);
                for (const [rule, n] of times)
                  if (n >= pass)
                    wrong.push(`G${grade} level ${level} ${skill} ${step}: ${rule}, ${n} times`);
              }
        }
      }
      expect([...new Set(wrong)]).toEqual([]);
      expect(drawn).toBeGreaterThan(0);
    },
  );
  it("without the limit, one rule can be enough (so the limit is what stops it)", () => {
    const q = { id: "x", templateKey: "compare-symbol", params: { min: 1, max: 999 } };
    const drawn = (most?: number) =>
      [...Array(20).keys()].some((seed) => {
        const check = unseenQuestions(
          [q as unknown as PracticeQuestion],
          { ids: new Set(), keys: new Set() },
          5,
          { language: "en", level: 3, rng: seededRng(seed), most },
        )!;
        const same = Map.groupBy(check, (x) => x.variants![0].answer);
        return [...same.values()].some((g) => g.length >= 4);
      });
    expect(drawn()).toBe(true);
    expect(drawn(3)).toBe(false);
  });
  it("the two lists of little rules agree on a sum", () => {
    const v = templateVariant("add", { min: 10, max: 99 }, 3, seededRng(1), messagesFor("en"));
    expect(easyWays(v)).toEqual([`say ${v.answer}`]);
    expect(easyWays({ prompt: "12 − 6 = □", answer: "6" })).toEqual([
      ...["say 6", "repeat number 2", "repeat the smallest"],
    ]);
  });
});
