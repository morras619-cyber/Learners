/** The sixth set of draft lessons: mixed numbers with different pieces, and whole numbers. */
import { describe, expect, it } from "vitest";
import { ROWS, drawings, lessons, plain, said, seen as shown, value } from "./test-lessons";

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

describe("whole numbers, Grades 4 to 7", () => {
  const KINDS = ["add", "subtract", "multiply", "divide", "divide-remainder"];
  const parse = (t: string) => {
    const m = /([\d ]+) ([+−×÷]) ([\d ]+)/.exec(plain(t))!;
    const [a, b] = [value(m[1]), value(m[3])];
    const op = m[2];
    return {
      a,
      op,
      b,
      is: op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : Math.floor(a / b),
      rest: op === "÷" ? a % b : 0,
    };
  };
  /** Is there something to swap (adding) or to open (subtracting) in any place? */
  const trades = ({ a, op, b }: { a: number; op: string; b: number }) =>
    [...Array(7).keys()].some((i) => {
      const [p, q] = [a % 10 ** (i + 1), b % 10 ** (i + 1)];
      return op === "+" ? p + q >= 10 ** (i + 1) : p < q;
    });
  const isPower = (n: number) => /^10+$/.test(String(n));

  it.each(KINDS)("%s: nearly always a lesson, of the same task, with a right answer", (kind) => {
    const all = [...lessons(kind, 20)];
    const rows = ROWS.filter((r) => r.templateKey === kind).length;
    expect(all.length).toBeGreaterThan(rows * 3 * 20 * 2 * 0.93);
    for (const { own, lesson } of all) {
      const [mine, its] = [parse(own.prompt), parse(lesson.prompt)];
      const at = `${own.prompt} -> ${lesson.prompt}`;
      expect(its.op, at).toBe(mine.op);
      const [answer, rest] = (plain(lesson.answer).match(/\d[\d ]*/g) ?? []).map(value);
      expect(answer, at).toBe(its.is);
      expect(rest ?? 0, at).toBe(its.rest);
      expect(its.rest > 0, at).toBe(mine.rest > 0);
      if (its.op === "×" && Math.max(mine.a, mine.b) > 10)
        expect(isPower(its.a) || isPower(its.b), at).toBe(isPower(mine.a) || isPower(mine.b));
      if (its.op === "÷" && isPower(mine.b)) expect(its.b, at).toBe(mine.b);
      // Numbers close together are counted up: nothing is opened there.
      const close = its.op === "−" && mine.is < 10;
      if (close) expect(its.is).toBeLessThan(10);
      else if ("+−".includes(its.op)) expect(trades(its), at).toBe(trades(mine));
      expect([lesson.steps, lesson.another].every((w) => w.length <= 7)).toBe(true);
      // The second way is another picture, not the same one again.
      const picture = (s: (typeof lesson.steps)[number]) => {
        const [d] = drawings([s]);
        return d ? d.alt.replace(/\d/g, "") : s.scene.kind;
      };
      // (3 × 2 from the times tables shows dots both times, turned the second time.)
      if (close || (kind === "multiply" && its.a <= 10 && its.b <= 10)) continue;
      expect(picture(lesson.another[0]), at).not.toBe(picture(lesson.steps[0]));
    }
  });

  it("every sum written in a picture is true", () => {
    let sums = 0;
    for (const kind of KINDS)
      for (const { lesson } of lessons(kind, 6))
        for (const d of drawings([...lesson.steps, ...lesson.another]))
          for (const p of d.parts) {
            if (p.is !== "text" || !/^[\d\s\u00a0]+[+−×÷].*= [\d\s\u00a0]+$/.test(p.t)) continue;
            const [left, right] = plain(p.t).split(" = ");
            const [first, ...more] = left.split(/(?= [+−×÷] )/);
            const total = more.reduce((v, x) => {
              const n = value(x.slice(3));
              return x[1] === "+" ? v + n : x[1] === "−" ? v - n : x[1] === "×" ? v * n : v / n;
            }, value(first));
            expect(total, p.t).toBe(value(right));
            sums++;
          }
    expect(sums).toBeGreaterThan(500);
  });

  it("counters: the digits written and the counters that stay both make the answer", () => {
    let checked = 0;
    for (const kind of ["add", "subtract"])
      for (const { lesson } of lessons(kind, 8)) {
        const [d] = drawings(lesson.steps).slice(-1);
        if (!d) continue;
        const now = shown(d);
        const digits = now
          .flatMap((p) => (p.is === "text" && p.ink === "good" ? [p] : []))
          .sort((p, q) => p.at[0] - q.at[0]);
        expect(digits.map((p) => p.t).join(""), lesson.prompt).toBe(lesson.answer);
        checked++;
      }
    expect(checked).toBeGreaterThan(100);
  });

  it("one of something is singular, and something fits 1 time", () => {
    for (const kind of ["divide", "divide-remainder"])
      for (const { lesson } of lessons(kind, 15, ["en"]))
        expect(said([...lesson.steps, ...lesson.another])).not.toMatch(
          /\bfits 1 times|There are 1\b/,
        );
  });

  it("a whole sum among the decimals gets the lesson for whole numbers", () => {
    let whole = 0;
    for (const { own, lesson } of lessons("decimal-calc", 60, ["en"])) {
      if (own.prompt.includes(",") || !/[×÷]/.test(own.prompt)) continue;
      const mine = parse(own.prompt);
      if (mine.rest) continue;
      expect(lesson.prompt).not.toContain(",");
      whole++;
    }
    expect(whole).toBeGreaterThan(0);
  });

  it("columns: the child is asked what a digit is worth, and no true answer is turned down", () => {
    let asked = 0;
    for (const { lesson } of lessons("multiply", 15))
      lesson.another.forEach((step) => {
        if (!("choose" in step) || !step.choose) return;
        const q = /^(?:How much is the|Hoeveel is die) (\d) in ([\d ]+) (?:worth|werd)\?$/.exec(
          plain(step.choose.question),
        );
        if (!q) return;
        asked++;
        const places = [...q[2].replace(/ /g, "")].reverse();
        const worth = places.flatMap((x, i) => (x === q[1] ? [Number(x) * 10 ** i] : []));
        step.choose.options.forEach((o, i) =>
          expect(worth.includes(value(o.text)), `${q[0]} ${o.text}`).toBe(i === step.choose!.right),
        );
        // What is said next uses the same worth: a 0 for × 10, then × the digit.
        const say = plain(step.say);
        const good = value(step.choose.options[step.choose.right].text);
        const [, times, all] = /× (\d[\d ]*) = (\d[\d ]*)\.$/.exec(say)!;
        expect(value(times), say).toBe(good);
        expect(value(all) % (good / Number(q[1])), say).toBe(0);
        expect(say).toContain(`× ${good / Number(q[1])}. `);
      });
    expect(asked).toBeGreaterThan(50);
  });
});

describe("adding fractions in Grade 4", () => {
  it("always has a lesson with the grade's own pieces, under one whole, never the child's answer", () => {
    let made = 0;
    for (const { own, lesson } of lessons("add-fractions", 60)) {
      made++;
      const all = [...`${lesson.prompt} ${lesson.answer}`.matchAll(/(\d+)\/(\d+)/g)];
      const [a, b, sum] = all.map((x) => [Number(x[1]), Number(x[2])]);
      expect([a[1], b[1]], lesson.prompt).toEqual([sum[1], sum[1]]);
      expect(a[0] + b[0], lesson.prompt).toBe(sum[0]);
      expect(sum[0]).toBeLessThan(sum[1]);
      expect([3, 4, 5, 6, 8]).toContain(sum[1]);
      expect(lesson.answer).not.toBe(String(own.answer));
      expect(lesson.another.length).toBeGreaterThan(0);
    }
    expect(made).toBe(60 * 3 * 2);
  });
});
