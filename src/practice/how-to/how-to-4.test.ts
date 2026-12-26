/**
 * The fourth set of draft lessons: decimals and fractions (Grades 3 to 7). The checks for every
 * kind are in how-to.test.ts and how-to-3.test.ts. Here every answer is worked out again from the
 * example's own question, in whole numbers, without the lesson's code.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import type { DoStep } from "./act";
import type { Drawn, P } from "./draw";
import { both, drawings, lessons, plain, said, seen, value } from "./test-lessons";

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
  // 54 ÷ 9 and 7 × 10 have no comma: the lessons for whole numbers (how-to-6.test.ts).
  const all = [...lessons("decimal-calc", 25)].filter(
    ({ own, lesson }) => /,|[+−]/.test(own.prompt) || !/[×÷]/.test(lesson.prompt),
  );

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

/** Fractions as two whole numbers, so that nothing gets rounded. */
type Frac = [number, number];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lowest = ([n, d]: Frac): Frac => [n / gcd(n, d), d / gcd(n, d)];
/** "7", "3/4" and "2 1/4". */
const frac = (t: string): Frac => {
  const [, w = "0", n = "0", d = "1"] = /^(?:(\d+)(?![\d/]))? ?(?:(\d+)\/(\d+))?$/.exec(
    plain(t).trim(),
  )!;
  return [Number(w) * Number(d) + Number(n), Number(d)];
};
const same = (a: Frac, b: Frac) => a[0] * b[1] === b[0] * a[1];
/** Which part of the pale strips is coloured: the lengths of the boxes with that ink. */
const length = (d: Drawn, ink: string) =>
  seen(d)
    .filter((p) => p.is === "poly" && p.ink === ink)
    .map((p) => {
      const xs = (p as unknown as { pts: P[] }).pts.map(([x]) => x);
      return Math.max(...xs) - Math.min(...xs);
    })
    .reduce((a, b) => a + b, 0);

describe("fractions of an amount", () => {
  const all = [...lessons("fraction-of", 25)];
  it("works out the right amount in both ways", () => {
    expect(all.length).toBeGreaterThan(1000);
    for (const { lesson, own, row, lang } of all) {
      const text = plain(lesson.prompt);
      const m = messagesFor(lang);
      const top = /(\d+)\/(\d+)/.exec(text);
      const [n, d] = top
        ? [Number(top[1]), Number(top[2])]
        : [2, 3, 4, 5, 6, 8, 10]
            .flatMap((b) => Array.from({ length: b - 1 }, (_, i) => [i + 1, b]))
            .find(([a, b]) => text.includes(`${m.mq.fractionName(a, b)} `))!;
      const whole = Number(/([\d ]+)\?$/.exec(text)![1].replace(/ /g, ""));
      expect(whole % d).toBe(0);
      const right = (whole / d) * n;
      expect(value(lesson.answer)).toBe(right);
      for (const way of both(lesson))
        expect(plain(said(way)).replace(/(\d) (?=\d{3})/g, "$1")).toMatch(
          new RegExp(`(?<!\\d)${right}(?!\\d)`),
        );
      if ((row.params as { words?: boolean }).words)
        for (const way of both(lesson)) expect(said(way)).not.toMatch(/\d\/\d/);
      // One part or more parts: as hard as the child's own question.
      const mine = /(\d+)\/\d+/.exec(own.prompt);
      if (mine && top) expect(n === 1).toBe(mine[1] === "1");
    }
  });
});

describe("the same fraction in smaller parts", () => {
  const all = [...lessons("equivalent-fraction", 40)];
  it("fills the box with the number that makes both fractions the same", () => {
    expect(all.length).toBeGreaterThan(800);
    for (const { lesson, own } of all) {
      const x = /(\d+\/\d+) = (.+)$/.exec(plain(lesson.prompt));
      if (!x) continue;
      expect(same(frac(x[1]), frac(x[2].replace("□", lesson.answer)))).toBe(true);
      expect(x[2].startsWith("□")).toBe(/= □/.test(plain(own.prompt)));
    }
  });
  it("draws two strips with the same coloured length", () => {
    for (const { lesson } of all) {
      const end = drawings(lesson.steps).at(-1)!;
      const boxes = seen(end).filter((p) => p.is === "poly" && p.ink === "a");
      const top = Math.min(...boxes.map((p) => (p as unknown as { pts: P[] }).pts[0][1]));
      const upper = boxes.filter((p) => (p as unknown as { pts: P[] }).pts[0][1] === top);
      expect(length({ ...end, parts: upper }, "a") * 2).toBeCloseTo(length(end, "a"), 3);
    }
  });
});

describe("which fraction is bigger", () => {
  const all = [...lessons("compare-fractions", 60)];
  it("names the bigger one, in the same sort of pair as the child has", () => {
    expect(all.length).toBeGreaterThan(900);
    const sort = ([a, b]: Frac[]) =>
      a[1] === b[1] ? "same" : a[0] * b[0] === 1 ? "unit" : "mixed";
    const sorts = new Set<string>();
    for (const { lesson, own } of all) {
      const pair = [...lesson.prompt.matchAll(/(\d+)\/(\d+)/g)].map((x): Frac => [+x[1], +x[2]]);
      const [a, b] = pair;
      const big = a[0] * b[1] > b[0] * a[1] ? a : b;
      expect(same(a, b)).toBe(false);
      expect(lesson.answer).toBe(big.join("/"));
      const mine = own.type === "multiple_choice" ? own.choices.map(frac) : [];
      expect(sort(pair)).toBe(sort(mine));
      sorts.add(sort(pair));
      for (const way of both(lesson)) expect(said(way)).toContain(lesson.answer);
    }
    expect([...sorts].sort()).toEqual(["mixed", "same", "unit"]);
  });
});

describe("multiplying with fractions", () => {
  const all = [...lessons("multiply-fractions", 150)];
  it("gives the product in its simplest form, and every step on the way is as much", () => {
    expect(all.length).toBeGreaterThan(700);
    for (const { lesson } of all) {
      const [, a, b] = /^(.+) × (.+) = \?$/.exec(plain(lesson.prompt))!;
      const [x, y] = [frac(a), frac(b)];
      const product = lowest([x[0] * y[0], x[1] * y[1]]);
      expect(same(frac(lesson.answer), product)).toBe(true);
      const parts = /(\d+)\/(\d+)$/.exec(lesson.answer);
      if (parts) {
        expect(gcd(+parts[1], +parts[2])).toBe(1);
        expect(+parts[1]).toBeLessThan(+parts[2]);
      }
      for (const way of both(lesson)) expect(plain(said(way))).toContain(plain(lesson.answer));
      if (/\//.test(a)) {
        // What is taken out of the block is that part of the whole block.
        const grid = drawings(lesson.steps).at(-1)!;
        const area = (ink: string) =>
          seen(grid)
            .filter((p) => p.is === "poly" && p.ink === ink)
            .map((p) => (p as unknown as { pts: P[] }).pts)
            .map(
              (at) =>
                (Math.max(...at.map((q) => q[0])) - Math.min(...at.map((q) => q[0]))) *
                (Math.max(...at.map((q) => q[1])) - Math.min(...at.map((q) => q[1]))),
            )
            .reduce((p, q) => p + q, 0);
        expect(area("c") / area("pale")).toBeCloseTo(product[0] / product[1], 6);
      }
    }
  });
});
