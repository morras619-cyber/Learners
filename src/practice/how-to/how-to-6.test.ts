/** The sixth set of draft lessons: mixed numbers with different pieces, and whole numbers. */
import { describe, expect, it } from "vitest";
import { ROWS, drawings, lessons, plain, said } from "./test-lessons";

const both = (l: { steps: never[]; another: never[] } | { steps: unknown[]; another: unknown[] }) =>
  [l.steps, l.another] as never[][];

describe("mixed numbers with different bottom numbers", () => {
  const read = (t: string) => {
    const m = /^(?:(\d+) )?(\d+)\/(\d+) ([+−]) (?:(\d+) )?(\d+)\/(\d+) = \?$/.exec(plain(t));
    if (!m) return null;
    const [w1, n1, d1, w2, n2, d2] = [m[1], m[2], m[3], m[5], m[6], m[7]].map((x) =>
      Number(x ?? 0),
    );
    const part = n1 / d1 + (m[4] === "+" ? 1 : -1) * (n2 / d2);
    const crosses = m[4] === "+" ? part > 1 - 1e-9 : part < 1e-9 && n1 * d2 !== n2 * d1;
    return { op: m[4], w1, w2, d1, d2, crosses, total: w1 + (m[4] === "+" ? w2 : -w2) + part };
  };
  it("always a lesson: the same sign, wholes, and a whole to open only where the child has one", () => {
    const seen = new Set<string>();
    for (const { own, lesson } of lessons("add-subtract-fractions", 150)) {
      const mine = read(own.prompt);
      if (!mine || mine.d1 === mine.d2 || !(mine.w1 || mine.w2)) continue;
      const its = read(lesson.prompt)!;
      expect(its.op).toBe(mine.op);
      expect([its.w1 > 0, its.w2 > 0]).toEqual([mine.w1 > 0, mine.w2 > 0]);
      expect(its.d1).not.toBe(its.d2);
      const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
      const common = (its.d1 * its.d2) / gcd(its.d1, its.d2);
      expect(common).toBeLessThanOrEqual(24);
      const whole = Math.abs(mine.total % 1) < 1e-9;
      if (!whole) expect(its.crosses, `${own.prompt} ${lesson.prompt}`).toBe(mine.crosses);
      seen.add(`${its.op}${its.crosses}`);
      const [, w, n, d] = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(plain(lesson.answer))!;
      expect(Number(w ?? 0) + Number(n) / Number(d)).toBeCloseTo(its.total, 9);
      for (const way of both(lesson)) expect(said(way)).toMatch(/\d/);
      expect(said(lesson.steps)).not.toMatch(
        /(?<![\d/])1 (?:halves|\p{L}+ths|thirds|quarters|\p{L}+des|kwarte|helftes)/u,
      );
      // The drawing at the end shows as many whole bars as the answer has.
      const end = drawings(lesson.steps).at(-1)!;
      const ones = end.parts.filter(
        (p) =>
          p.is === "text" &&
          p.t === "1" &&
          p.at[1] === 74 &&
          end.lit >= (p.from ?? 0) &&
          end.lit <= (p.to ?? 99),
      ).length;
      const gone = end.parts.filter(
        (p) =>
          p.is === "poly" && p.ink === "pale" && p.pts[0][1] === 58 && end.lit >= (p.from ?? 0),
      ).length;
      expect(ones - gone).toBe(Number(w ?? 0));
    }
    expect([...seen].sort()).toEqual(["+false", "+true", "−false", "−true"]);
  });
  it("every fraction question of Grades 5 to 7 has a lesson", () => {
    const rows = ROWS.filter((r) => r.templateKey === "add-subtract-fractions").length;
    let made = 0;
    for (const _ of lessons("add-subtract-fractions", 40)) made += _ ? 1 : 0;
    expect(made).toBeGreaterThan(rows * 40 * 2 * 3 * 0.98);
  });
});
