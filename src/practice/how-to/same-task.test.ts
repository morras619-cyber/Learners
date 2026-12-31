/**
 * One rule for every draft lesson: the example is the child's kind of question, about as hard, and
 * the child's own answer is never worked out in it. The tests of one kind check more than this.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { seededRng } from "../numbers";
import { HOW_TO_KINDS, SAYS_BOTH_WAYS, howToLesson, mayPass } from "./index";
import { showsAnswer } from "./own-answer";
import { drawings, lessons, plain } from "./test-lessons";

/** The signs of a question: what must be done, whatever the numbers are. */
const signs = (t: string) => [...new Set(plain(t).match(/[+×÷%√∛²³]/g) ?? [])].sort().join("");
/** How many digits the biggest number has. */
const size = (t: string) =>
  Math.max(0, ...(plain(t).match(/\d+(?: \d{3})*/g) ?? []).map((x) => x.replace(/ /g, "").length));
/** Numbers that grow by themselves: 2, 20, 200 ...; and roots, where 8 and 216 are 2 and 6. */
const GROWS = ["number-pattern", "puzzle.number-chain", "squares-cubes"];
/** Asked in a picture or in other words than the example, so the signs say nothing. */
// The boxes of a flow diagram stand only in the picture: how-to-9.test.ts compares them.
const OTHER_WORDS = ["expand-number", "flow-diagram"];

/** The hard part of a question, in words; the example must have the same hard part. */
function hardPart(kind: string, prompt: string): string[] {
  const p = plain(prompt);
  const found: string[] = [];
  const numbers = (p.match(/\d+(?: \d{3})*(?:,\d+)?/g) ?? []).map((x) => x.replace(/ /g, ""));
  if (/fraction/.test(kind) && /(?<![\d/])\d+ \d+\/\d/.test(p)) found.push("mixed numbers");
  if (kind === "word-problem" && /left over stay|wat oorbly/.test(p)) {
    const [n, k] = numbers.map(Number);
    if (n % k) found.push("something left over");
  }
  if (kind === "decimal-calc") {
    const [a, b] = numbers.map((x) => x.split(",")[1]?.length ?? 0);
    if (/ [+−] /.test(p) && a !== b)
      found.push(`${Math.abs(a - b)} zeros to fill in ${a < b ? "on top" : "below"}`);
    if (/ ÷ /.test(p)) {
      const [n, d] = numbers.map((x) => Number(x.replace(",", ".")));
      const places = (String(Number((n / d).toFixed(6))).split(".")[1] ?? "").length;
      if (!/^10+$/.test(numbers[1]) && places > a) found.push("goes on past the last digit");
    }
  }
  const ten = / [×÷] (10+)(?! ?\d)/.exec(p.replace(/(\d) (?=\d{3})/g, "$1"));
  if (ten && Number(ten[1]) > 10) found.push(`by ${ten[1]}`);
  return found;
}

describe("every kind: the same task, about as hard, and not the child's own answer", () => {
  it.each(HOW_TO_KINDS)("%s", (kind) => {
    let made = 0;
    for (const { own, lesson, lang } of lessons(kind, 12)) {
      made++;
      const both = `${lang}: ${own.prompt} / ${lesson.prompt}`;
      expect(plain(lesson.prompt), both).not.toBe(plain(own.prompt));
      if (!OTHER_WORDS.includes(kind)) expect(signs(lesson.prompt), both).toBe(signs(own.prompt));
      expect(hardPart(kind, lesson.prompt), both).toEqual(hardPart(kind, own.prompt));
      // A part without a colour cannot be drawn: the page would break.
      for (const d of drawings([...lesson.steps, ...lesson.another]))
        for (const p of d.parts) expect(p.ink, JSON.stringify(p)).toBeTruthy();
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
      expect(showsAnswer(lesson, mine, mayPass(kind, mine)), both).toBe(false);
    }
    expect(made).toBeGreaterThan(20);
  });
});

describe("the questions that had no lesson, or another task, before (second review)", () => {
  const ask = (kind: string, prompt: string, answer: string, params: unknown, choices?: string[]) =>
    (["en", "af"] as const).flatMap((lang) =>
      Array.from({ length: 40 }, (_, i) =>
        howToLesson(kind, {
          own: { prompt, answer, choices, says: [] },
          params,
          grade: 7,
          rng: seededRng(i + 1),
          m: messagesFor(lang),
          h: howToMessagesFor(lang),
        }),
      ),
    );
  it("1/5, 2/10 and 4/20 as a decimal: always a lesson, and never with fifths", () => {
    for (const [fraction, denominators] of [
      ["1/5", [4, 5, 10]],
      ["2/10", [4, 5, 10]],
      ["4/20", [4, 5, 10, 20, 25, 50]],
      ["5/25", [4, 5, 10, 20, 25, 50]],
    ] as const)
      for (const lang of ["en", "af"] as const)
        for (const x of ask(
          "fraction-decimal-percent",
          messagesFor(lang).mq.writeAs(fraction, "d"),
          "0,2",
          { denominators },
        )) {
          expect(x, fraction).not.toBeNull();
          expect(x!.prompt).not.toMatch(/\/5(?!\d)/);
        }
  });
  it("3² is never taught with 3 × 3 = 9, nor any square with its own answer", () => {
    for (let n = 2; n <= 12; n++)
      for (const x of ask("squares-cubes", `${n}² = □`, String(n * n), {})) {
        expect(x).not.toBeNull();
        const all = plain(JSON.stringify([x!.steps, x!.another]));
        expect(all, `${n}² ${x!.prompt}`).not.toMatch(new RegExp(`= ${n * n}(?!\\d)`));
      }
  });
  it("∛512 has a lesson that does not begin with 2 × 2 × 2 = 8", () => {
    for (const x of ask("squares-cubes", "∛512 = □", "8", {})) {
      expect(x).not.toBeNull();
      expect(plain(JSON.stringify(x))).not.toMatch(/= 8(?!\d)/);
    }
  });
  it.each([
    ["12 − 7,8 = ?", "4,2"],
    ["12,4 − 10,89 = ?", "1,51"],
    ["15 − 3,46 = ?", "11,54"],
    ["7 + 2,35 = ?", "9,35"],
    ["93 ÷ 6 = ?", "15,5"],
    ["2,5 ÷ 4 = ?", "0,625"],
    ["36 ÷ 3 = ?", "12"],
  ])("%s: always an example with the same zeros to fill in", (prompt, answer) => {
    for (const x of ask("decimal-calc", prompt, answer, { maxWhole: 60 })) {
      expect(x).not.toBeNull();
      expect(hardPart("decimal-calc", x!.prompt), x!.prompt).toEqual(
        hardPart("decimal-calc", prompt),
      );
    }
  });
});
