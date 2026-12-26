/**
 * The eighth set: the lowest common multiple and highest common factor, the laws of numbers, units
 * with a comma, and the table a child now jumps through. Every number is worked out again here.
 */
import { describe, expect, it } from "vitest";
import { actsFor, pictureOf } from "./act";
import { both, lessons, plain, said, seen, type Made } from "./test-lessons";

const KINDS = ["lcm-hcf", "number-properties", "add-zero", "convert-decimal-units", "table-rule"];
const nums = (t: string) =>
  (plain(t).match(/\d+(?: \d{3})*/g) ?? []).map((x) => Number(x.replace(/ /g, "")));
/** "(3 + 4) × 2" worked out. Only digits, brackets and signs get this far. */
function worth(t: string): number {
  const sum = plain(t)
    .replace(/(\d) (?=\d{3})/g, "$1")
    .replace(/×/g, "*")
    .replace(/−/g, "-");
  expect(sum).toMatch(/^[\d\s()+*-]+$/);
  return Number(new Function(`return ${sum}`)());
}

describe("nothing is only watched any more", () => {
  it.each(KINDS)("%s: something to do from the second step, in both ways", (kind) => {
    let ways = 0;
    for (const { lesson, row } of lessons(kind, 8)) {
      // Not only tapping: the first way always asks the child to decide something.
      const first = actsFor(lesson.steps, row.grade, { yours: true });
      expect(
        first.some((a) => a?.kind === "pick"),
        lesson.prompt,
      ).toBe(true);
      both(lesson).forEach((steps, second) => {
        ways++;
        // The second way asks nothing: its answer is known by then (TutorDo.tsx).
        const acts = actsFor(steps, row.grade, { ask: !second, yours: true });
        expect(acts[1]?.kind, `${kind} ${plain(steps[1].say)}`).toMatch(/tap|pick/);
        expect(steps.length).toBeLessThanOrEqual(7);
      });
    }
    expect(ways).toBeGreaterThan(40);
  });
});

describe("lowest common multiple and highest common factor", () => {
  it("finds the right number, and teaches the child's own one of the two", () => {
    const found = new Set<string>();
    for (const { own, lesson } of lessons("lcm-hcf", 40)) {
      const [a, b] = nums(lesson.prompt.replace(/\([^)]*\)/, ""));
      const hcf = /HCF|GGF/.test(own.prompt);
      expect(/HCF|GGF/.test(lesson.prompt)).toBe(hcf);
      const upTo = Array.from({ length: a * b }, (_, i) => i + 1);
      const fits = hcf
        ? upTo.filter((n) => a % n === 0 && b % n === 0).at(-1)
        : upTo.find((n) => n % a === 0 && n % b === 0);
      expect(Number(lesson.answer)).toBe(fits);
      found.add(hcf ? "hcf" : "lcm");
    }
    expect(found.size).toBe(2);
  });
  it("99 and 69 are not counted in 99s: the primes come first there", () => {
    const seenBoth = new Set<boolean>();
    for (const { own, lesson } of lessons("lcm-hcf", 40)) {
      if (/HCF|GGF/.test(own.prompt)) continue;
      const [a, b] = nums(own.prompt.replace(/\([^)]*\)/, ""));
      const long = Number(own.answer) / Math.max(a, b) > 6;
      seenBoth.add(long);
      expect(/prim|priem/i.test(lesson.steps[0].say)).toBe(long);
    }
    expect(seenBoth.size).toBe(2);
  });
});

describe("the laws of numbers", () => {
  const given = (t: string) => /([\d( ].*)\?$/.exec(plain(t).replace(/^\D+? as /, ""))![1];
  const law = (m: Pick<Made["lesson"], "prompt" | "answer">) => {
    const [g, a] = [given(m.prompt), plain(m.answer)];
    if (g.includes("(")) return `brackets ${g.replace(/[^+×]/g, "")}`;
    if (/\+/.test(a) && /×/.test(g)) return "break up";
    if (/^[\d ]+$/.test(a)) return /\+/.test(g) ? "zero" : "one";
    return `turn ${g.replace(/[^+×]/g, "")}`;
  };
  it("the same law as the child's, the same worth, and every wrong choice is worth something else", () => {
    const laws = new Set<string>();
    for (const { own, lesson } of lessons("number-properties", 40)) {
      const mine = { prompt: own.prompt, answer: String(own.answer) };
      expect(law(lesson), `${own.prompt} / ${lesson.prompt}`).toBe(law(mine));
      laws.add(law(lesson));
      expect(worth(lesson.answer)).toBe(worth(given(lesson.prompt)));
      for (const step of lesson.steps)
        for (const o of step.choose?.options ?? [])
          expect(worth(o.text) === worth(lesson.answer), `${lesson.prompt} ${o.text}`).toBe(!o.tip);
      // The picture does not print the answer while the question is asked.
      const asked = lesson.steps.find((s) => s.choose)!;
      if (asked.before?.kind === "drawn")
        for (const p of seen(asked.before))
          if (p.is === "text") expect(plain(p.t)).not.toBe(plain(lesson.answer));
    }
    expect([...laws].sort()).toEqual(
      ["brackets ++", "brackets ××", "break up", "one", "turn +", "turn ×", "zero"].sort(),
    );
  });
  it("n + 0 is n, with the 0 on the child's side", () => {
    for (const { own, lesson } of lessons("add-zero", 20)) {
      expect(lesson.prompt.startsWith("0 ")).toBe(own.prompt.startsWith("0 "));
      expect(worth(plain(lesson.prompt).split(" =")[0])).toBe(Number(lesson.answer));
    }
  });
});

describe("a small unit in a bigger one", () => {
  const PER: Record<string, number> = { "mm cm": 10, "cm m": 100 };
  it("is worked out right, in the child's own units", () => {
    let zeros = 0;
    for (const { own, lesson } of lessons("convert-decimal-units", 60)) {
      const read = (t: string) => /([\d ]+) (\S+) in (\S+)\.$/.exec(plain(t))!;
      const [, n, small, big] = read(lesson.prompt);
      expect(read(own.prompt).slice(2)).toEqual([small, big]);
      const value = Number(plain(lesson.answer).split(" ")[0].replace(",", "."));
      const per = PER[`${small} ${big}`] ?? 1000;
      expect(Math.round(value * per * 1000) / 1000).toBe(Number(n.replace(/ /g, "")));
      // 1 060 g is not 1,6 kg: such a zero is taught where the child has one.
      const zero = /,0/.test(String(own.answer));
      expect(/,0/.test(lesson.answer), `${own.prompt} ${lesson.prompt}`).toBe(zero);
      if (zero) {
        zeros++;
        expect(said(lesson.steps)).toMatch(/0 tenths|0 tiendes/);
      }
    }
    expect(zeros).toBeGreaterThan(5);
  });
});

it("a function table starts with the table, and the child makes the jumps", () => {
  for (const { lesson, row } of lessons("table-rule", 6))
    for (const steps of both(lesson)) {
      expect(pictureOf(steps[0])).toMatchObject({ kind: "visual", visual: { kind: "table" } });
      expect(actsFor(steps, row.grade, { yours: true })[1]).toMatchObject({
        kind: "tap",
        ask: "jump",
      });
    }
});
