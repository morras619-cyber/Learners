/**
 * The fourth set of draft lessons: decimals and fractions (Grades 3 to 7). The checks for every
 * kind are in how-to.test.ts and how-to-3.test.ts. Here every answer is worked out again from the
 * example's own question, in whole numbers, without the lesson's code.
 */
import { describe, expect, it } from "vitest";
import type { DoStep } from "./act";
import { both, lessons, plain, said } from "./test-lessons";

/** 3,47 as 347 hundredths; everything here counts in millionths. */
const MILLION = BigInt(1_000_000);
const parse = (t: string): bigint => {
  const [w, d = ""] = plain(t).replace(/ /g, "").split(",");
  return BigInt(w + d.padEnd(6, "0"));
};
const sumOf = (prompt: string) => {
  const x = /^([\d ,]+) ([+−×÷]) ([\d ,]+) = \?$/.exec(plain(prompt));
  return x && { a: parse(x[1]), op: x[2], b: parse(x[3]), text: [x[1], x[3]] };
};
const workOut = (a: bigint, op: string, b: bigint) =>
  op === "+" ? a + b : op === "−" ? a - b : op === "×" ? (a * b) / MILLION : (a * MILLION) / b;
/** Every "a + b = c" with decimals that is said or written in a lesson. */
const sums = (steps: DoStep[]) =>
  steps
    .flatMap((s) => [
      s.say,
      ...(s.draw?.kind === "drawn"
        ? s.draw.parts.flatMap((p) => (p.is === "text" ? [p.t] : []))
        : []),
    ])
    .flatMap((t) => [...plain(t).matchAll(/([\d ,]+(?: [+−×÷] [\d ,]+)+) = ([\d ,]*\d)/g)]);

describe("decimal-calc", () => {
  const all = [...lessons("decimal-calc", 25)];

  it("the example is the same kind of sum, and its answer is right", () => {
    for (const { own, lesson } of all) {
      const [mine, x] = [sumOf(own.prompt), sumOf(lesson.prompt)];
      expect(!!x, lesson.prompt).toBe(!!mine);
      if (!mine || !x) {
        const places = /,(\d+)/.exec(lesson.prompt)![1].length - 1;
        const n = Number(/\d+,\d+/.exec(lesson.prompt)![0].replace(",", "."));
        expect(Number(lesson.answer.replace(",", "."))).toBeCloseTo(+n.toFixed(places), 9);
        expect(/,(\d+)/.exec(lesson.answer)![1].length).toBe(places);
        // Halfway is a rule of its own, said at the child's own question.
        expect(String(n).at(-1)).not.toBe("5");
        continue;
      }
      expect(x.op).toBe(mine.op);
      expect(parse(lesson.answer), lesson.prompt).toBe(workOut(x.a, x.op, x.b));
      // The same difficulty: by 10, 100 or 1 000; a decimal or a whole number; more or less than 1.
      const ten = /^10+$/;
      const [own2, ex2] = [mine.text[1], x.text[1]].map((t) => t.replace(/ /g, ""));
      if (/[×÷]/.test(x.op)) {
        expect(ten.test(ex2)).toBe(ten.test(own2));
        if (ten.test(own2)) expect(ex2).toBe(own2);
        else expect(ex2.includes(",")).toBe(own2.includes(","));
      }
      if (x.op === "×" && own2.includes(","))
        expect(x.a < MILLION || x.b < MILLION).toBe(mine.a < MILLION || mine.b < MILLION);
    }
  });

  it("every sum that is said or written is true", () => {
    let checked = 0;
    for (const { lesson } of all)
      for (const steps of both(lesson))
        for (const [whole, left, right] of sums(steps)) {
          const [first, ...rest] = left.trim().split(/ (?=[+−×÷] )/);
          const total = rest.reduce(
            (sum, t) => workOut(sum, t[0], parse(t.slice(2))),
            parse(first),
          );
          // "35 tenths ÷ 6 = 5, 5 left": only what is shared is checked elsewhere.
          expect(total, whole).toBe(parse(right));
          checked++;
        }
    expect(checked).toBeGreaterThan(3000);
  });

  it("asks how big first, and only then where the comma goes", () => {
    for (const { lesson } of all) {
      const asked = (lesson.steps as DoStep[]).flatMap((s) => (s.choose ? [s.choose] : []));
      expect(asked.length).toBeGreaterThan(0);
      for (const c of asked) {
        expect(new Set(c.options.map((o) => o.text)).size).toBe(c.options.length);
        expect(c.options.filter((o) => !o.tip).length).toBe(1);
      }
      if (sumOf(lesson.prompt) && !/ 1 ?0+ = /.test(plain(lesson.prompt)))
        expect(said(lesson.steps.slice(0, 2))).toMatch(/close|less|naby|minder/);
    }
  });

  it("shares place by place: what is left is changed for ten times as many", () => {
    for (const { lesson } of all) {
      const x = sumOf(lesson.prompt);
      if (x?.op !== "÷" || / 1 ?0+ = /.test(plain(lesson.prompt))) continue;
      const lines = (lesson.steps as DoStep[])
        .flatMap((s) => (s.draw?.kind === "drawn" ? [s.draw] : []))
        .find((d) => d.parts.some((p) => p.is === "text" && /÷/.test(p.t)))!
        .parts.flatMap((p) => (p.is === "text" ? [plain(p.t)] : []))
        .filter((t) => !t.includes("□"))
        .map((t) => /^([\d ]+) \D+ ÷ (\d+) = (\d+)(?:, (\d+))?/.exec(t)!);
      let digits = "";
      let left = 0;
      for (const [i, l] of lines.entries()) {
        const have = Number(l[1].replace(/ /g, ""));
        expect(have).toBe(Number(l[2]) * Number(l[3]) + Number(l[4] ?? 0));
        if (i > 0) expect(Math.floor(have / 10)).toBe(left);
        left = Number(l[4] ?? 0);
        digits += l[3] + (i === 0 ? "," : "");
      }
      expect(left).toBe(0);
      expect(digits).toBe(plain(lesson.answer));
    }
  });
});
