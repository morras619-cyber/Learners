/**
 * The ninth set of draft lessons: the names of lines, and mean, median, mode and range.
 * What is asked is worked out again here from the picture and the numbers, never from the lesson.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import type { Choose, P, Part } from "./draw";
import type { DoStep } from "./act";
import { ROWS, both, drawings, lessons, plain, said, seen } from "./test-lessons";

const asked = (kind: string, times: number) =>
  ROWS.filter((r) => r.templateKey === kind).length * 3 * times * 2;
const choices = (steps: DoStep[]) => steps.flatMap((x) => (x.choose ? [x.choose] : []));
const good = (c: Choose) => c.options[c.right].text;

describe("name-lines", () => {
  const TIMES = 15;
  /** From the first to the last point of a drawn line. */
  const way = (p: Part): P => {
    if (p.is !== "poly") throw new Error("no line");
    const [[a, b], [c, d]] = [p.pts[0], p.pts.at(-1)!];
    return [c - a, d - b];
  };
  const cosine = ([a, b]: P, [c, d]: P) =>
    Math.abs(a * c + b * d) / (Math.hypot(a, b) * Math.hypot(c, d));
  const isLine = (p: Part) => p.ink === "line" && p.is === "poly";

  it("every question has a lesson, and every lesson says all the names", () => {
    let made = 0;
    for (const { own, lesson, lang } of lessons("name-lines", TIMES)) {
      made++;
      const n = messagesFor(lang).mq.lineName;
      const group = [n.parallel, n.perpendicular].includes(String(own.answer))
        ? [n.parallel, n.perpendicular]
        : [n.segment, n.ray, n.line];
      for (const steps of both(lesson))
        for (const name of group) expect(said(steps)).toContain(plain(name));
      expect(lesson.answer).not.toBe(own.answer);
    }
    expect(made).toBe(asked("name-lines", TIMES));
  });

  it("a line, a ray or a line segment: the dots and arrows in the picture decide", () => {
    const met = new Set<string>();
    for (const { lesson, lang } of lessons("name-lines", TIMES)) {
      const n = messagesFor(lang).mq.lineName;
      const [first] = drawings(lesson.steps);
      const stops = seen(first).filter((p) => p.ink === "spot").length;
      const goes = seen(first).filter((p) => p.is === "arrow").length;
      if (stops + goes !== 2) continue;
      const name = [n.segment, n.ray, n.line][goes];
      met.add(`${lang} ${name}`);
      expect(lesson.answer).toBe(name);
      const [sides, called] = choices(lesson.steps);
      expect(good(sides)).toMatch([/neither|geen/, /one|een kant/, /both|albei/][goes]);
      expect(good(called)).toBe(name);
      // The reply to a wrong name says what that name does mean.
      for (const o of called.options.filter((x) => x.tip))
        expect(plain(o.tip!).toLowerCase()).toContain(plain(o.text));
      const [ruler] = choices(lesson.another);
      // The one with two dots stands first.
      expect(good(ruler)).toMatch(/first|eerste/);
      const top = drawings(lesson.another)[0];
      expect(seen(top).filter((p) => p.ink === "spot")).toHaveLength(2);
    }
    expect(met.size).toBe(6);
  });

  it("parallel or perpendicular: worked out from the lines as they are drawn", () => {
    let pairs = 0;
    for (const { lesson, lang } of lessons("name-lines", TIMES)) {
      const n = messagesFor(lang).mq.lineName;
      const [first, , , slant] = drawings(lesson.steps);
      const lines = seen(first).filter(isLine);
      if (lines.length !== 4) continue;
      pairs++;
      const cos = [0, 1].map((i) => cosine(way(lines[2 * i]), way(lines[2 * i + 1])));
      const never = cos[0] > 0.999 ? 0 : 1;
      expect(cos[never]).toBeGreaterThan(0.999);
      expect(cos[1 - never]).toBeLessThan(0.02);
      const names = never ? [n.perpendicular, n.parallel] : [n.parallel, n.perpendicular];
      expect(lesson.answer).toBe(`A: ${names[0]}. B: ${names[1]}.`);
      const [which, crossing] = choices(lesson.steps);
      expect(good(which)).toMatch(never ? /B$/ : /A$/);
      // The third picture: they cross, but at no right angle.
      const [x, y] = seen(slant).filter(isLine).map(way);
      expect(cosine(x, y)).toBeGreaterThan(0.3);
      expect(cosine(x, y)).toBeLessThan(0.9);
      expect(good(crossing)).toMatch(/No|Nee/);
      choices(lesson.another).forEach((c, i) =>
        expect(good(c)).toMatch(i === never ? /slide|Skuif/ : /Turn|Draai/),
      );
      // After each answer the pencil lies on the other line, never beside it.
      const last = drawings(lesson.another).at(-1)!;
      const pencils = seen(last).filter((p) => p.ink === "lit");
      expect(pencils).toHaveLength(2);
      pencils.forEach((p, i) =>
        expect(cosine(way(p), way(lines[2 * i + 1]))).toBeGreaterThan(0.999),
      );
    }
    expect(pairs).toBeGreaterThan(50);
  });
});
