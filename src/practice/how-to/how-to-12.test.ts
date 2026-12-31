/**
 * The twelfth set of draft lessons: rate and ratio, simple interest, exponents, a number in the
 * place of x, sums with powers and roots, multiples and factors. Every example is worked out again
 * here from its own question, never from the lesson.
 */
import { describe, expect, it } from "vitest";
import { numbersIn } from "./kit";
import type { DoStep } from "./act";
import { ROWS, both, drawings, lessons, plain, said, seen, value } from "./test-lessons";

const KINDS = [
  "ratio-rate",
  "simple-interest",
  "exponents",
  "powers-mixed",
  "substitute",
  "multiple-of",
  "factor-of",
];
const TIMES = 25;
const asked = (kind: string) => ROWS.filter((r) => r.templateKey === kind).length * 3 * TIMES * 2;

const SMALL = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** "(3 + 4)² − 5", "√16 × 3 + 2³", "∛27 + 2²", with a number in the place of x. */
function work(text: string, x?: number): number {
  const js = plain(text)
    .replace(/(\d)x/g, "$1*x")
    .replace(/x/g, String(x))
    .replace(/∛(\d+)/g, "Math.cbrt($1)")
    .replace(/√(\d+)/g, "Math.sqrt($1)")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => `**${SMALL.indexOf(c)}`)
    .replace(/×/g, "*")
    .replace(/−/g, "-");
  expect(js).toMatch(/^[\d\s()+*.\-a-zM]+$/);
  return Number(new Function(`return ${js}`)());
}
const goodWords = (steps: DoStep[]) =>
  steps.flatMap((s) => (s.choose ? [plain(s.choose.options[s.choose.right].text)] : []));

/** The answer to a question of these kinds, from its own words. */
function answerOf(kind: string, prompt: string): string | null {
  const p = plain(prompt);
  const n = numbersIn(p);
  if (kind === "ratio-rate")
    return String(/ : /.test(p) ? (n[0] / (n[1] + n[2])) * n[1] : (n[1] / n[0]) * n[2]);
  if (kind === "simple-interest") return String((n[0] * n[1] * n[2]) / 100);
  if (kind === "substitute") {
    const expr = /(?:what is|wat is) (.+)\?$/.exec(p)![1];
    return String(work(expr, n[0]));
  }
  if (kind === "powers-mixed") return String(work(p.replace(" = □", "")));
  if (kind === "exponents") {
    if (p.endsWith("= ?")) return String(work(p.replace(" = ?", "")));
    const factors = p.match(/\d+/g)!;
    expect(new Set(factors).size).toBe(1);
    return `${factors[0]}${SMALL[factors.length]}`;
  }
  return null;
}

describe.each(KINDS)("%s", (kind) => {
  it("nearly every question has a lesson with two ways, a choice and a tap in each", () => {
    let made = 0;
    for (const { own, lesson } of lessons(kind, TIMES)) {
      made++;
      // An example would give this one away; first steps are shown instead.
      if (kind === "factor-of") expect(String(own.answer)).not.toBe("1");
      for (const steps of both(lesson)) {
        expect(steps.filter((s) => s.choose).length, said(steps)).toBeGreaterThan(0);
        for (const s of steps) if (s.choose) expect(s.choose.options.length).toBeGreaterThan(1);
      }
      expect(both(lesson).some((steps) => steps.some((s) => s.tap))).toBe(true);
    }
    // About one factor question in five has the answer 1.
    expect(made / asked(kind)).toBeGreaterThan(kind === "factor-of" ? 0.75 : 0.97);
  });

  it("the example's answer is right, and both ways end on it", () => {
    for (const { own, lesson } of lessons(kind, TIMES)) {
      const right = answerOf(kind, lesson.prompt);
      if (right !== null) {
        expect(plain(lesson.answer).replace(/ /g, ""), lesson.prompt).toBe(right);
        // The same reader works out the child's own question: so it reads them as they are meant.
        expect(plain(String(own.answer)).replace(/ /g, "")).toBe(answerOf(kind, own.prompt));
      } else {
        const [n] = numbersIn(lesson.prompt);
        const a = value(lesson.answer);
        const [big, small] = kind === "multiple-of" ? [a, n] : [n, a];
        expect(big % small).toBe(0);
        // The other cards are really wrong.
        for (const steps of both(lesson)) {
          const cards = seen(drawings(steps)[0])
            .flatMap((p) => (p.is === "text" && p.at[1] < 30 ? [value(p.t)] : []))
            .filter((x) => x !== a);
          expect(cards.length).toBeGreaterThan(0);
          for (const c of cards) expect(kind === "multiple-of" ? c % n : n % c).not.toBe(0);
        }
      }
      for (const steps of both(lesson)) {
        const all = [said(steps), ...goodWords(steps)].join("\n");
        expect(all, lesson.prompt).toContain(plain(lesson.answer));
      }
    }
  });

  it("nothing is drawn outside the picture", () => {
    for (const { lesson } of lessons(kind, 8))
      for (const d of drawings(both(lesson).flat()))
        for (const p of seen(d)) {
          const pts = p.is === "poly" ? p.pts : p.is === "circle" || p.is === "text" ? [p.at] : [];
          for (const [x, y] of pts) {
            expect(x, JSON.stringify(p)).toBeGreaterThanOrEqual(0);
            expect(x, JSON.stringify(p)).toBeLessThanOrEqual(d.w);
            expect(y, JSON.stringify(p)).toBeGreaterThanOrEqual(0);
            expect(y, `${JSON.stringify(p)} ${d.h}`).toBeLessThanOrEqual(d.h);
          }
        }
  });
});

describe("the example does not do the child's own work", () => {
  it("another power, another base, another ratio", () => {
    const powers = (t: string) => plain(t).match(/\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]/g) ?? [];
    for (const kind of ["powers-mixed", "exponents"])
      for (const { own, lesson } of lessons(kind, TIMES))
        for (const p of powers(lesson.prompt)) expect(powers(own.prompt)).not.toContain(p);
    for (const { own, lesson } of lessons("powers-mixed", TIMES)) {
      const [mine, other] = [own.prompt, lesson.prompt].map(plain);
      const root = (x: string) => /[√∛]\d+/.exec(x)?.[0];
      if (root(mine)) expect(root(other)).not.toBe(root(mine));
      const total = (x: string) => (/^\(/.test(x) ? numbersIn(x)[0] + numbersIn(x)[1] : 0);
      if (total(mine)) expect(total(other)).not.toBe(total(mine));
    }
    for (const { own, lesson } of lessons("ratio-rate", TIMES)) {
      if (!plain(own.prompt).includes(" : ")) continue;
      const [t1, a, b] = numbersIn(own.prompt);
      const [t2, c, d] = numbersIn(lesson.prompt);
      expect(a * d).not.toBe(b * c);
      expect(t1).not.toBe(t2);
    }
  });
  it("the base and the exponent of the example are never the same number", () => {
    for (const { lesson } of lessons("exponents", TIMES)) {
      const [, b, e] = /^(\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹])/.exec(lesson.prompt) ?? [];
      if (e) expect(Number(b)).not.toBe(SMALL.indexOf(e));
    }
  });
});

describe("the pictures show what is said", () => {
  it("factors: as many counters as the number, and the odd ones out are the left over", () => {
    for (const { lesson } of lessons("factor-of", TIMES)) {
      const [n] = numbersIn(lesson.prompt);
      const [loose, bad, good] = drawings(lesson.steps).map((d) =>
        seen(d).filter((p) => p.is === "circle"),
      );
      for (const row of [loose, bad, good]) expect(row).toHaveLength(n);
      const [size, over] = numbersIn(lesson.steps[1].say);
      expect(over).toBe(n % size);
      expect(bad.filter((p) => p.ink === "c")).toHaveLength(over);
      expect(good.filter((p) => p.ink === "c")).toHaveLength(0);
    }
  });
  it("factors: the pairs are all the pairs there are, but 1 and the number", () => {
    for (const { lesson } of lessons("factor-of", TIMES)) {
      const [n] = numbersIn(lesson.prompt);
      const last = drawings(lesson.another).at(-1)!;
      const shown = seen(last)
        .flatMap((p) => (p.is === "text" && p.t.includes("×") ? [numbersIn(p.t)] : []))
        .flatMap(([a, b]) => [a, b])
        .sort((a, b) => a - b);
      const all = Array.from({ length: n }, (_, i) => i + 1).filter(
        (x) => n % x === 0 && x !== 1 && x !== n,
      );
      expect(shown).toEqual(all);
    }
  });
  it("sharing in a ratio: the coins of all the rounds are all the money", () => {
    let shared = 0;
    for (const { lesson } of lessons("ratio-rate", TIMES)) {
      if (!plain(lesson.prompt).includes(" : ")) continue;
      shared++;
      const [total] = numbersIn(lesson.prompt);
      const coins = seen(drawings(lesson.another).at(-1)!).filter((p) => p.is === "circle");
      expect(coins).toHaveLength(total);
      expect(coins.filter((p) => p.ink === "a")).toHaveLength(value(lesson.answer));
    }
    expect(shared).toBeGreaterThan(50);
  });
  it("friends who tell friends: the last row has as many dots as the answer", () => {
    let trees = 0;
    for (const { lesson } of lessons("exponents", TIMES)) {
      const d = drawings(lesson.another).at(-1)!;
      const dots = seen(d).filter((p) => p.is === "circle");
      if (!dots.length) continue;
      trees++;
      const low = Math.max(...dots.map((p) => (p.is === "circle" ? p.at[1] : 0)));
      expect(dots.filter((p) => p.is === "circle" && p.at[1] === low)).toHaveLength(
        value(lesson.answer),
      );
    }
    expect(trees).toBeGreaterThan(20);
  });
});
