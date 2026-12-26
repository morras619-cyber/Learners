/**
 * The fifth set of draft lessons: perimeter, area, and numbers in Grades 6 and 7. The checks for
 * every kind are in how-to.test.ts and how-to-3.test.ts. Here the answers are worked out again
 * from the example's own question or picture, without the lesson's code.
 */
import { describe, expect, it } from "vitest";
import type { DoStep } from "./act";
import type { Drawn, P } from "./draw";
import { both, counts, drawings, lessons, plain, said, seen, value } from "./test-lessons";

/** Every "a + b = c" (also with more numbers, one kind of sign) in what is said. */
function trueSums(steps: DoStep[]): number {
  let checked = 0;
  for (const [whole, left, right] of said(steps).matchAll(
    /(?<![\d,/] |[\d,/])(\d[\d ]*(?: [+−×÷] \d[\d ]*?)+) = (\d+(?: \d{3})*)(?![\d,/])/g,
  )) {
    const parts = left.split(/ ([+−×÷]) /);
    let total = value(parts[0]);
    for (let i = 1; i < parts.length; i += 2) {
      const n = value(parts[i + 1]);
      if (parts[i] === "+") total += n;
      else if (parts[i] === "−") total -= n;
      else if (parts[i] === "×") total *= n;
      else total /= n;
    }
    expect(total, whole).toBe(value(right));
    checked++;
  }
  return checked;
}
const numbers = (t: string) => (plain(t).match(/\d+(?: \d{3})*/g) ?? []).map(value);
const boxes = (d: Drawn, ink: string) =>
  seen(d).flatMap((p) => (p.is === "poly" && p.ink === ink && !p.open ? [p.pts] : []));
/** The area of any flat shape from its corners. */
const area = (pts: P[]) =>
  Math.abs(
    pts.reduce((sum, [x, y], i) => {
      const [u, v] = pts[(i + 1) % pts.length];
      return sum + x * v - u * y;
    }, 0),
  ) / 2;

describe("perimeter", () => {
  it("adds every side once, both ways", () => {
    const all = [...lessons("perimeter", 25)];
    expect(all.length).toBeGreaterThan(700);
    for (const { lesson } of all) {
      const [l, b] = numbers(lesson.prompt);
      expect(value(lesson.answer)).toBe(l + b + l + b);
      expect(trueSums(lesson.steps)).toBeGreaterThanOrEqual(3);
      for (const way of both(lesson)) expect(numbers(said(way))).toContain(value(lesson.answer));
    }
  });
});

describe("area by counting squares", () => {
  it("the picture has as many squares as the answer says", () => {
    const all = [...lessons("area-count", 40)];
    expect(all.length).toBeGreaterThan(650);
    for (const { lesson } of all) {
      const answer = value(lesson.answer);
      const [first] = drawings(lesson.steps);
      expect(boxes(first, "a").length).toBe(answer);
      expect(counts(drawings(lesson.steps).at(-1)!).at(-1)).toBe(answer);
      const last = drawings(lesson.another).at(-1)!;
      expect(boxes(last, "a").length).toBe(answer);
      expect(boxes(last, "a").length + boxes(last, "pale").length).toBe(
        numbers(said(lesson.another.slice(1, 2))).at(-1),
      );
      expect(both(lesson).reduce((n, way) => n + trueSums(way), 0)).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("area of rectangles and triangles", () => {
  it("multiplies the sides, and halves it for a triangle", () => {
    const all = [...lessons("area-formula", 40)];
    expect(all.length).toBeGreaterThan(650);
    let triangles = 0;
    for (const { lesson, own } of all) {
      const isTriangle = /triangle|driehoek/i.test(lesson.prompt);
      expect(isTriangle).toBe(/triangle|driehoek/i.test(own.prompt));
      triangles += Number(isTriangle);
      const [l, b = l] = numbers(lesson.prompt.replace(/\.[^.]*$/, ""));
      expect(value(lesson.answer)).toBe(isTriangle ? (l * b) / 2 : l * b);
      for (const way of both(lesson)) {
        expect(trueSums(way)).toBeGreaterThan(0);
        expect(numbers(said(way))).toContain(value(lesson.answer));
      }
      if (!isTriangle) continue;
      // The two pictures: half of the rectangle, and the same triangle cut and turned.
      const [mine] = boxes(drawings(lesson.steps)[0], "a");
      const twice = drawings(lesson.steps).at(-1)!;
      expect(area(boxes(twice, "pale")[0])).toBeCloseTo(area(mine), 3);
      const turned = drawings(lesson.another).at(-1)!;
      const pieces = [...boxes(turned, "a"), ...boxes(turned, "c")];
      expect(pieces.reduce((sum, p) => sum + area(p), 0)).toBeCloseTo(area(mine), 3);
    }
    expect(triangles).toBeGreaterThan(80);
  });
});
