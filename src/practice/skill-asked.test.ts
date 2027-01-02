/** Which skill one sum asks, held against the curriculum's own settings. */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "./how-to";
import { LANGS, lessons, ROWS } from "./how-to/test-lessons";
import { LEVELS, questionAtLevel } from "./levels";
import { seededRng } from "./numbers";
import { onlySkill, skillOfSum, skillsAt, type Made } from "./skill-asked";
import { ALLOWED_KINDS, hasMethods, taughtSkill } from "./skill-kinds";

const KINDS = Object.keys(ALLOWED_KINDS.MATH).filter((kind) => hasMethods("MATH", kind));
const made = (templateKey: string, params: object, grade = 4): Made => ({
  ...{ subject: "MATH", language: "en", templateKey, params, grade },
});

describe("the skill of one sum", () => {
  const divide = made("divide", { dividend: { min: 10, max: 99 }, divisor: { min: 2, max: 9 } });
  const ask = (of: Made, prompt: string, answer: string) => skillOfSum(of, { prompt, answer });

  it("14 ÷ 7 and 85 ÷ 5 stand in one setting, and are two skills", () => {
    const [small, big] = [ask(divide, "14 ÷ 7 = □", "2"), ask(divide, "85 ÷ 5 = □", "17")];
    expect(small).toMatch(/^divide#/);
    expect(big).toBe("divide#tens of groups");
    expect(small).not.toBe(big);
    expect(onlySkill(divide)).toBeNull();
    expect(skillsAt(divide, 3)).toContain(big);
  });
  it("tens only, and with an exchange: two skills", () => {
    const add = made("add", { min: 1000, max: 9999 });
    expect(ask(add, "66 + 10 = □", "76")).toBe("add#tens");
    expect(ask(add, "67 + 83 = □", "150")).toBe("add#swap ten");
  });
  it("a setting with the tables only has one skill at every level", () => {
    const tables = made("multiply", { a: { min: 2, max: 9 }, b: { min: 2, max: 9 } });
    expect(onlySkill(tables)).toBe("multiply#tables");
    expect(onlySkill(made("perimeter", {}))).toBeNull();
  });

  it.each(KINDS)("%s: the name is the same for every lesson on the same sum", (kind) => {
    const sums = new Set<string>();
    for (const { row, lang, own, lesson } of lessons(kind, 4)) {
      const of: Made = {
        ...{ subject: "MATH", templateKey: kind },
        ...{ params: row.params, grade: row.grade, language: lang },
      };
      const sum = {
        ...own,
        choices: own.type === "multiple_choice" ? own.choices : undefined,
        answer: String(own.answer),
      };
      const key = JSON.stringify([row.params, sum.prompt, lang]);
      if (sums.has(key)) continue;
      sums.add(key);
      const given = { lesson, own: sum };
      expect(taughtSkill("MATH", kind, row.params, given), sum.prompt).toBe(skillOfSum(of, sum));
    }
  });
  it("in Afrikaans the same sum has the same name", () => {
    for (const kind of KINDS)
      for (const row of ROWS.filter((r) => r.templateKey === kind).slice(0, 6))
        for (const level of LEVELS) {
          const [en, af] = LANGS.map((language) => {
            const g = questionAtLevel(kind, row.params, level, seededRng(7), messagesFor(language));
            const choices = g.type === "multiple_choice" ? g.choices : undefined;
            const of = { ...made(kind, row.params as object, row.grade), language };
            return skillOfSum(of, { ...g, choices, answer: String(g.answer) });
          });
          expect(af, `${kind} ${JSON.stringify(row.params)}`).toBe(en);
        }
  });
  it("a sum without a written lesson has no skill", () => {
    const own = { prompt: "40 ÷ 2 = □", answer: "20", says: [] };
    const [m, h] = [messagesFor("en"), howToMessagesFor("en")];
    const { params } = divide;
    const lesson = howToLesson("divide", { own, params, grade: 4, rng: seededRng(1), m, h });
    expect(lesson).toBeNull();
    expect(skillOfSum(divide, own)).toBeNull();
  });
});

describe("the stored names stay as they are", () => {
  it("a name in a child's round is never changed or used for another way", { timeout: 180_000 }, () => {
    const names = new Set<string>();
    const seen = new Set<string>();
    for (const r of ROWS.filter((x) => KINDS.includes(x.templateKey))) {
      const of = made(r.templateKey, r.params as object, r.grade);
      const key = JSON.stringify([r.templateKey, r.params, r.grade <= 3]);
      if (seen.has(key)) continue;
      seen.add(key);
      for (const level of LEVELS) for (const s of skillsAt(of, level)) names.add(s);
    }
    expect([...names].sort()).toMatchInlineSnapshot(`
      [
        "add#bigger first, break up",
        "add#break up",
        "add#swap ten",
        "add#tens",
        "add#under each other",
        "add-subtract-within#+, bigger first, break up",
        "add-subtract-within#+, bigger first, jump",
        "add-subtract-within#+, break up",
        "add-subtract-within#+, jumps",
        "add-subtract-within#+, round number",
        "add-subtract-within#+, swap ten",
        "add-subtract-within#+, tens",
        "add-subtract-within#+, under each other",
        "add-subtract-within#−, break up",
        "add-subtract-within#−, jump up",
        "add-subtract-within#−, jumps",
        "add-subtract-within#−, open ten",
        "add-subtract-within#−, round number",
        "add-subtract-within#−, tens",
        "add-subtract-within#−, under each other",
        "area-count",
        "compare-symbol#count",
        "compare-symbol#digits",
        "compare-symbol#tens and ones",
        "count-objects#one by one",
        "count-on#down",
        "count-on#up",
        "divide#tables",
        "divide#tens of groups",
        "divide#try a few",
        "divide-remainder#one step",
        "divide-remainder#tens of groups",
        "equivalent-fraction#cut smaller",
        "equivalent-fraction#grow as many times",
        "expand-number",
        "factor-of",
        "missing-addend",
        "missing-number#+",
        "multiply#break up",
        "multiply#tables",
        "number-names#number, count",
        "number-names#number, hundreds first",
        "number-names#number, on from ten",
        "number-names#number, teens",
        "number-names#number, tens first",
        "number-names#words, count",
        "number-names#words, hundreds first",
        "number-names#words, on from ten",
        "number-names#words, teens",
        "number-names#words, tens first",
        "number-neighbours#down, between",
        "number-neighbours#down, jumps",
        "number-neighbours#down, just before",
        "number-neighbours#down, tens and ones",
        "number-neighbours#up, jumps",
        "number-neighbours#up, just after",
        "number-neighbours#up, tens and ones",
        "order-numbers",
        "percent-of#part, half",
        "percent-of#part, half and a quarter",
        "percent-of#part, half twice",
        "percent-of#part, one tenth",
        "percent-of#part, tenths",
        "place-value",
        "read-clock#minutes",
        "round-off",
        "simple-interest",
        "subtract#break up",
        "subtract#jump up",
        "subtract#open ten",
        "subtract#tens",
        "subtract#under each other",
        "surface-area",
        "time-interval",
        "time-units#week-day",
        "times-table#times",
        "volume",
      ]
    `);
  });
});
