/**
 * The thirteenth set of draft lessons: units of time, prime numbers, kinds of triangle, the simplest
 * form, digits after the comma, and a missing part. Every example is worked out again here from its
 * own question, never from the lesson.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { numbersIn } from "./kit";
import { ROWS, both, drawings, lessons, plain, said, seen, value } from "./test-lessons";

const KINDS = [
  "time-units",
  "prime-composite",
  "triangle-type",
  "simplify-fraction",
  "decimal-place-value",
];
const TIMES = 25;
const asked = (kind: string) => ROWS.filter((r) => r.templateKey === kind).length * 3 * TIMES * 2;
const factors = (n: number) =>
  Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0).length;
const PER: [RegExp, number][] = [
  [/^(How many seconds|Hoeveel sekondes)/, 60],
  [/^(How many minutes|Hoeveel minute)/, 60],
  [/^(How many hours|Hoeveel ure)/, 24],
  [/^(How many days|Hoeveel dae)/, 7],
  [/^(How many months|Hoeveel maande)/, 12],
];
const divisor = (a: number, b: number): number => (b ? divisor(b, a % b) : a);

function answerOf(kind: string, prompt: string, lang: "en" | "af"): string {
  const p = plain(prompt);
  const n = numbersIn(p);
  const { mq } = messagesFor(lang);
  if (kind === "time-units") return String(n[0] * PER.find(([r]) => r.test(p))![1]);
  if (kind === "prime-composite") {
    if (n.length === 1) return factors(n[0]) === 2 ? mq.prime : mq.composite;
    const primes = n.filter((x) => factors(x) === 2);
    expect(primes).toHaveLength(1);
    return String(primes[0]);
  }
  if (kind === "triangle-type") {
    if (p.includes("°")) {
      expect(n.reduce((a, b) => a + b)).toBe(180);
      const big = Math.max(...n);
      return mq.triangleByAngle[big < 90 ? "acute" : big === 90 ? "right" : "obtuse"];
    }
    const [a, b, c] = [...n].sort((x, y) => x - y);
    expect(a + b).toBeGreaterThan(c);
    const names = ["equilateralTriangle", "isoscelesTriangle", "scaleneTriangle"] as const;
    return mq.shapeName[names[new Set(n).size - 1]];
  }
  if (kind === "simplify-fraction") {
    const [top, bottom] = /(\d+)\/(\d+)/.exec(p)!.slice(1).map(Number);
    const k = divisor(top, bottom);
    return `${top / k}/${bottom / k}`;
  }
  const digit = numbersIn(p)[0];
  const after = /,(\d+)\?$/.exec(p)![1];
  expect(after.split(String(digit))).toHaveLength(2);
  return `0,${"0".repeat(after.indexOf(String(digit)))}${digit}`;
}

describe.each(KINDS)("%s", (kind) => {
  it("nearly every question has a lesson with two ways, a choice and a tap", () => {
    let made = 0;
    for (const { lesson } of lessons(kind, TIMES)) {
      made++;
      for (const steps of both(lesson)) {
        const picks = steps.filter((s) => s.choose);
        expect(picks.length, said(steps)).toBeGreaterThan(0);
        for (const s of picks) {
          expect(s.choose!.options.length).toBeGreaterThan(1);
          expect(s.choose!.options.filter((o) => !o.tip)).toHaveLength(1);
        }
      }
      expect(both(lesson).some((steps) => steps.some((s) => s.tap))).toBe(true);
    }
    expect(made / asked(kind)).toBeGreaterThan(0.97);
  });

  it("the example's answer is right, is not the child's own, and both ways end on it", () => {
    for (const { own, lesson, lang } of lessons(kind, TIMES)) {
      const right = answerOf(kind, lesson.prompt, lang);
      expect(plain(lesson.answer).replace(/(\d) (?=\d)/g, "$1"), lesson.prompt).toBe(right);
      if (!(kind === "decimal-place-value" && /(\d).*,.*\1.*\?$/.test(plain(own.prompt).slice(5))))
        expect(String(own.answer)).not.toBe(lesson.answer);
      for (const steps of both(lesson)) expect(said(steps)).toContain(plain(lesson.answer));
    }
  });

  it("nothing is drawn outside the picture, and no text runs into the edge", () => {
    for (const { lesson } of lessons(kind, 8))
      for (const d of drawings(both(lesson).flat()))
        for (const p of seen(d)) {
          const pts = p.is === "poly" || p.is === "arrow" ? p.pts : p.is === "path" ? [] : [p.at];
          const half =
            p.is === "text" && !p.t.includes("/") ? p.t.length * (p.size ?? 24) * 0.29 : 0;
          for (const [x, y] of pts) {
            expect(x - half, JSON.stringify(p)).toBeGreaterThanOrEqual(-1);
            expect(x + half, JSON.stringify(p)).toBeLessThanOrEqual(d.w + 1);
            expect(y, JSON.stringify(p)).toBeGreaterThanOrEqual(0);
            expect(y, `${JSON.stringify(p)} ${d.h}`).toBeLessThanOrEqual(d.h);
          }
        }
  });
});

describe("the lesson fits the child's own question", () => {
  it("the same two units of time", () => {
    const unit = (t: string) => PER.findIndex(([r]) => r.test(t));
    for (const { own, lesson } of lessons("time-units", TIMES))
      expect(unit(lesson.prompt)).toBe(unit(own.prompt));
  });
  it("sides for a question on sides, angles for one on angles", () => {
    for (const { own, lesson } of lessons("triangle-type", TIMES))
      expect(lesson.prompt.includes("°")).toBe(own.prompt.includes("°"));
  });
  it("the same place after the comma", () => {
    for (const { own, lesson } of lessons("decimal-place-value", TIMES))
      expect(lesson.answer.length).toBe(String(own.answer).length);
  });
  it("both kinds of number, and all three kinds of triangle, whatever the child's answer is", () => {
    for (const { lesson, lang } of lessons("prime-composite", TIMES))
      for (const steps of both(lesson))
        expect(said(steps)).toMatch(
          lang === "en" ? /composite[^]*prime number/ : /saamgestel[^]*priemgetal/,
        );
    for (const { lesson } of lessons("triangle-type", TIMES)) {
      const last = drawings(lesson.another).at(-1)!;
      expect(seen(last).filter((p) => p.is === "poly" && p.ink === "shape")).toHaveLength(3);
    }
  });
});

describe("the pictures show what is said", () => {
  const discs = (d: Parameters<typeof seen>[0]) => seen(d).filter((p) => p.is === "circle");
  it("prime numbers: all the counters are there, and only the prime number has some left over", () => {
    for (const { lesson } of lessons("prime-composite", TIMES)) {
      const [start, packed] = drawings(lesson.steps);
      const composite = numbersIn(lesson.prompt).find((n) => String(n) !== lesson.answer)!;
      for (const d of [start, packed]) expect(discs(d)).toHaveLength(composite);
      expect(discs(packed).filter((p) => p.ink === "c")).toHaveLength(0);
      const tries = drawings(lesson.steps)[2];
      for (let lit = 0; lit <= 3; lit++) {
        const at = discs({ ...tries, lit });
        expect(at).toHaveLength(value(lesson.answer));
        expect(at.filter((p) => p.ink === "c").length).toBe(value(lesson.answer) % (lit + 2));
        expect(at.some((p) => p.ink === "c")).toBe(true);
      }
      // "12 = 5 × 2 + 2": every line of the table is a true sum.
      for (const p of seen(drawings(lesson.another).at(-1)!)) {
        if (p.is !== "text" || !p.t.includes("=")) continue;
        const [n, a, b, over = 0] = numbersIn(p.t);
        expect(a * b + over).toBe(n);
        expect(over).toBeLessThan(b);
      }
    }
  });
  it("the simplest form: the coloured part is just as wide before and after", () => {
    for (const { lesson } of lessons("simplify-fraction", TIMES)) {
      const bar = drawings(lesson.steps)[0];
      const wide = (lit: number) =>
        seen({ ...bar, lit }).reduce(
          (sum, p) => sum + (p.is === "poly" && p.ink === "a" ? p.pts[1][0] - p.pts[0][0] : 0),
          0,
        );
      expect(wide(0)).toBeCloseTo(wide(1), 5);
      expect(wide(0) / 320).toBeCloseTo(
        Number(lesson.answer.split("/")[0]) / Number(lesson.answer.split("/")[1]),
        5,
      );
    }
  });
  it("triangles: the drawn sides are as long as they say, against each other", () => {
    for (const { lesson } of lessons("triangle-type", TIMES)) {
      if (lesson.prompt.includes("°")) continue;
      const d = drawings(lesson.steps)[0];
      const shape = seen(d).find((p) => p.is === "poly" && p.ink === "shape");
      if (shape?.is !== "poly") throw new Error("no triangle");
      const long = shape.pts.map((p, i) => {
        const q = shape.pts[(i + 1) % 3];
        return Math.hypot(q[0] - p[0], q[1] - p[1]);
      });
      const labels = seen(d).flatMap((p) => (p.is === "text" ? numbersIn(p.t) : []));
      const scale = long[0] / labels[0];
      long.forEach((l, i) => expect(l / scale).toBeCloseTo(labels[i], 0));
      // As many marks as equal sides.
      const equal = labels.filter((x) => labels.filter((y) => y === x).length > 1).length;
      expect(seen({ ...d, lit: 1 }).filter((p) => p.ink === "ring")).toHaveLength(equal);
    }
  });
});

it("a missing part has the lesson of the missing number", () => {
  let made = 0;
  for (const { own, lesson } of lessons("missing-addend", TIMES)) {
    made++;
    const [a, total] = numbersIn(plain(lesson.prompt).split("\n").at(-1)!);
    expect(value(lesson.answer)).toBe(total - a);
    expect(lesson.prompt).not.toBe(own.prompt);
  }
  expect(made / asked("missing-addend")).toBeGreaterThan(0.95);
});

it("units of time: the picture never shows the child's own total, unless it is the fact itself", () => {
  let two = 0;
  for (const { own, lesson } of lessons("time-units", TIMES)) {
    const n = numbersIn(plain(own.prompt))[0];
    if (n === 1) continue;
    if (n === 2) two++;
    const right = value(String(own.answer));
    for (const d of drawings(both(lesson).flat()))
      for (const p of d.parts)
        if (p.is === "text") expect(value(p.t), lesson.prompt).not.toBe(right);
  }
  expect(two).toBeGreaterThan(0);
});
