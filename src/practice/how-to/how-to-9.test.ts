/** The ninth set: two measures in different units, and flow diagrams. Worked out again here. */
import { describe, expect, it } from "vitest";
import { actsFor, asksIn, handsOn, maxScreens, screensOf } from "./act";
import type { Part } from "./draw";
import { both, drawings, lessons, plain, seen } from "./test-lessons";

const nums = (t: string) =>
  (plain(t).match(/\d+(?: \d{3})*/g) ?? []).map((x) => Number(x.replace(/ /g, "")));

describe.each(["compare-measures", "flow-diagram"])("%s", (kind) => {
  it("the child decides something in both ways, and no way is too long", () => {
    for (const { own, lesson, row } of lessons(kind, 12)) {
      const h = handsOn(lesson.steps, row.grade, true, String(own.answer), lesson.another);
      both(lesson).forEach((steps, second) => {
        const acts = actsFor(steps, row.grade, { yours: true, ask: asksIn(h, second === 1) });
        expect(
          acts.some((a) => a?.kind === "pick"),
          `${lesson.prompt} ${second}`,
        ).toBe(true);
        expect(screensOf(acts)).toBeLessThanOrEqual(maxScreens(row.grade));
        expect(steps.length).toBeLessThanOrEqual(7);
      });
    }
  });
});

describe("which measure is more?", () => {
  it("the same units as the child's own question, and the right one wins", () => {
    const PER: Record<string, number> = { mm: 10, cm: 100, m: 1000, g: 1000, mℓ: 1000, ℓ: 1000 };
    const seenKinds = new Set<string>();
    let zeros = 0;
    let sameWhole = 0;
    let all = 0;
    for (const { own, lesson } of lessons("compare-measures", 20)) {
      if (own.type !== "multiple_choice") throw new Error("no choices");
      const units = (t: string) =>
        plain(t)
          .match(/[a-zℓ]+/g)!
          .join(" ");
      const m = /: (\S+ \S+ [\d ]+ \S+) (?:or|of) ([\d ]+ \S+)\?$/.exec(plain(lesson.prompt))!;
      expect([units(m[1]), units(m[2])].sort()).toEqual(own.choices.map(units).sort());
      const small = units(m[2]);
      const [n, rest] = nums(m[1].replace(/^(\d+) \S+ /, "$1;"));
      const [a, b] = [n * PER[small] + rest, nums(m[2])[0]];
      expect(plain(lesson.answer)).toBe(a > b ? m[1] : m[2]);
      seenKinds.add(small);
      all++;
      if (String(rest).length < String(PER[small]).length - 1) zeros++;
      if (Math.floor(b / PER[small]) === n) sameWhole++;
    }
    expect(seenKinds.size).toBe(6);
    // Both hard parts come: a 0 in the middle, and as many whole ones in both.
    expect(zeros).toBeGreaterThan(5);
    expect(sameWhole).toBeGreaterThan(all / 10);
    expect(sameWhole).toBeLessThan((all * 9) / 10);
  });
});

describe("a flow diagram", () => {
  const filled = (parts: Part[]) =>
    parts.filter((p) => p.is === "circle" && ["a", "b", "c"].includes(p.ink));
  it("the same signs as the child's boxes; the counters are as many as the sum, each on its own place", () => {
    const signsSeen = new Set<string>();
    for (const { own, lesson } of lessons("flow-diagram", 40)) {
      if (own.visual?.kind !== "flow") throw new Error("no flow");
      const [start] = nums(lesson.prompt);
      const ops = [...plain(lesson.prompt).matchAll(/([+−×]) (\d+)/g)];
      expect(ops.map((x) => x[1])).toEqual(own.visual.ops.map((x) => x[0]));
      signsSeen.add(ops.map((x) => x[1]).join(""));
      const run = (x: number) => {
        const values = [x];
        for (const [, sign, k] of ops) {
          const v = values.at(-1)!;
          values.push(sign === "+" ? v + +k : sign === "−" ? v - +k : v * +k);
        }
        return values;
      };
      expect(Number(lesson.answer)).toBe(run(start).at(-1));
      const shown = drawings(lesson.another).map(seen);
      const counts = [...run(start), run(start + 1).at(-1)];
      expect(
        shown.map((x) => filled(x).length),
        lesson.prompt,
      ).toEqual(counts);
      for (const picture of shown) {
        const places = picture.flatMap((p) => (p.is === "circle" ? [p.at.join()] : []));
        expect(new Set(places).size, lesson.prompt).toBe(places.length);
        for (const p of picture) if (p.is === "circle") expect(p.at[0] + p.r).toBeLessThan(340);
      }
    }
    // One box with every sign, and every pair of signs.
    expect(signsSeen.size).toBe(12);
  });
});
