/**
 * The fifth set of draft lessons: perimeter, area, and numbers in Grades 6 and 7. The checks for
 * every kind are in how-to.test.ts and how-to-3.test.ts. Here the answers are worked out again
 * from the example's own question or picture, without the lesson's code.
 */
import { describe, expect, it } from "vitest";
import type { DoStep } from "./act";
import type { Drawn, P } from "./draw";
import { sumSaid } from "./under";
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
    const shapes = new Set<string>();
    for (const { own, lesson } of all) {
      const mine = own.visual?.kind === "shape" ? own.visual.sideLabels! : [];
      const given = numbers(lesson.prompt);
      const n = mine.length;
      const equal = new Set(mine).size === 1;
      shapes.add(`${n}${equal}`);
      // As many sides as the child's shape, and equal ones where theirs are.
      const sides =
        n === 3 && !equal ? given : equal ? Array(n).fill(given[1]) : [...given, ...given];
      if (equal) expect(given[0]).toBe(n);
      expect(sides.length).toBe(n);
      expect(value(lesson.answer)).toBe(sides.reduce((x: number, y: number) => x + y, 0));
      for (const d of [drawings(lesson.steps)[0], drawings(lesson.another)[0]]) {
        const marks = d.parts.filter((p) => p.is === "text" && p.from === undefined);
        expect(marks.length).toBe(n);
      }
      expect(trueSums(lesson.steps)).toBeGreaterThanOrEqual(2);
      for (const way of both(lesson)) expect(numbers(said(way))).toContain(value(lesson.answer));
    }
    expect([...shapes].sort()).toEqual(["3false", "3true", "4false", "4true", "5true", "6true"]);
  });
});

describe("area by counting squares", () => {
  it("the picture has as many squares as the answer says", () => {
    const all = [...lessons("area-count", 40)];
    expect(all.length).toBeGreaterThan(650);
    let whole = 0;
    for (const { own, lesson } of all) {
      const answer = value(lesson.answer);
      const [first] = drawings(lesson.steps);
      expect(boxes(first, "a").length).toBe(answer);
      // A whole rectangle for a whole rectangle; a corner is missing only where the child's is.
      const grid = own.visual?.kind === "grid" ? own.visual : null;
      const isWhole = grid!.cells.length === grid!.width * grid!.height;
      const rows = new Map<number, number>();
      for (const [corner] of boxes(first, "a")) rows.set(corner[1], (rows.get(corner[1]) ?? 0) + 1);
      expect(new Set(rows.values()).size === 1).toBe(isWhole);
      if (isWhole) {
        whole++;
        expect(counts(drawings(lesson.steps).at(-1)!).at(-1)).toBe(answer);
        expect(both(lesson).reduce((n, way) => n + trueSums(way), 0)).toBeGreaterThanOrEqual(3);
        continue;
      }
      expect(counts(drawings(lesson.steps).at(-1)!).at(-1)).toBe(answer);
      const last = drawings(lesson.another).at(-1)!;
      expect(boxes(last, "a").length).toBe(answer);
      expect(boxes(last, "a").length + boxes(last, "pale").length).toBe(
        numbers(said(lesson.another.slice(1, 2))).at(-1),
      );
      expect(both(lesson).reduce((n, way) => n + trueSums(way), 0)).toBeGreaterThanOrEqual(4);
    }
    expect(whole).toBeGreaterThan(20);
  });
});

describe("the example is as hard as the child's own (review of 3a14332)", () => {
  const read = (t: string) => {
    const [, a, op, b] = /^([\d ,]+) ([+−]) ([\d ,]+) = \?$/.exec(plain(t)) ?? [];
    if (!op) return null;
    const tail = (x: string) => x.split(",")[1] ?? "";
    const places = Math.max(tail(a).length, tail(b).length, 1);
    const digits = (x: string) =>
      [...(x.replace(/[ ,]/g, "") + "0".repeat(places - tail(x).length))].reverse().map(Number);
    const [p, q] = [digits(a), digits(b)];
    const change = [...Array(12).keys()].some((i) =>
      op === "+" ? (p[i] ?? 0) + (q[i] ?? 0) > 9 : (p[i] ?? 0) < (q[i] ?? 0),
    );
    return { op, places, change, uneven: tail(a).length !== tail(b).length };
  };
  it("adding and taking away decimals: carrying only where the child has to carry", () => {
    let checked = 0;
    let easy = 0;
    for (const { own, lesson } of lessons("decimal-calc", 120)) {
      const mine = read(own.prompt);
      if (!mine) continue;
      checked++;
      const its = read(lesson.prompt)!;
      expect(its.op).toBe(mine.op);
      expect(its.change, `${own.prompt} / ${lesson.prompt}`).toBe(mine.change);
      if (mine.places > 1) expect(its.uneven).toBe(mine.uneven);
      if (!mine.change) {
        easy++;
        expect(said(lesson.steps)).not.toMatch(/Ten of one kind|Not enough|Tien van|Nie genoeg/);
      }
    }
    expect(checked).toBeGreaterThan(500);
    expect(easy).toBeGreaterThan(80);
  });
  it("roots: the child's own root is not tried on the way, and every root has a lesson", () => {
    const seen = new Set<string>();
    for (const { own, lesson } of lessons("squares-cubes", 200)) {
      const mine = plain(own.prompt).replace(" = □", "");
      if (!/[√∛]/.test(mine)) continue;
      seen.add(mine);
      const [n, k] = [Number(own.answer), mine.startsWith("√") ? 2 : 3];
      const line = `${Array(k).fill(n).join(" × ")} = `;
      for (const way of both(lesson)) {
        expect(said(way), mine).not.toContain(line);
        for (const d of drawings(way))
          for (const p of d.parts)
            if (p.is === "text") expect(plain(p.t).startsWith(line), mine).toBe(false);
      }
    }
    for (const x of ["√4", "√9", "√16", "∛8", "∛27", "∛64", "∛125"]) expect(seen).toContain(x);
  });
  it("hundredths: the size of a part is never the child's own percentage", () => {
    for (const { own, lesson } of lessons("fraction-decimal-percent", 60)) {
      const h = [own.prompt, String(own.answer)].flatMap((t) => {
        const x = /(\d+)%/.exec(plain(t));
        return x ? [x[1]] : [];
      })[0];
      if (h) expect(said(lesson.steps)).not.toMatch(new RegExp(`(?:has|het) ${h} (?:sq|bl)`));
      expect(said([...lesson.steps, ...lesson.another])).not.toMatch(
        /(?<!\d)1 (?:tenths|hundredths|columns|kolomme|tiendes|honderdstes)/,
      );
    }
  });
  it("patterns: the example stops in the middle of a part only if the child's row does", () => {
    const shapes = (t: string) =>
      t.split(/\s+/).filter((x) => ["🔴", "🟦", "🔺", "⭐"].includes(x));
    const full = (row: string[]) => {
      const k = [2, 3, 4].find((k) => row.every((x, i) => x === row[i % k]))!;
      return row.length % k === 0;
    };
    let ends = 0;
    for (const { own, lesson } of lessons("shape-pattern", 40)) {
      const mine = full(shapes(own.prompt));
      ends += Number(mine);
      expect(full(shapes(lesson.prompt))).toBe(mine);
    }
    expect(ends).toBeGreaterThan(50);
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

const integer = (t: string) => Number(plain(t).replace(/[() ]/g, "").replace("−", "-"));

describe("integers", () => {
  const all = [...lessons("integers", 150)];
  const sums = all.filter((x) => x.lesson.prompt.endsWith("= ?"));
  it("adds and takes away as the signs say, with the same signs as the child has", () => {
    expect(sums.length).toBeGreaterThan(800);
    const kinds = new Set<string>();
    const read = (t: string) => {
      const [, a, op, b] = /^(\S+) ([+−]) (\S+) = \?$/.exec(plain(t))!;
      return { a: integer(a), op, b: integer(b), kind: `${a[0] === "−"}${op}${b[0] === "("}` };
    };
    for (const { lesson, own } of sums) {
      const { a, op, b, kind } = read(lesson.prompt);
      expect(integer(lesson.answer)).toBe(op === "+" ? a + b : a - b);
      expect(kind).toBe(read(own.prompt).kind);
      kinds.add(kind);
      // What lies on the table at the end is the answer: yellow counters are +1, blue ones −1.
      const chips = seen(drawings(lesson.another).at(-1)!).filter((p) => p.is === "circle");
      const total = chips.reduce((sum, p) => sum + (p.ink === "b" ? 1 : -1), 0);
      expect(total).toBe(integer(lesson.answer));
      const [first] = drawings(lesson.another);
      expect(seen(first).filter((p) => p.is === "circle").length).toBe(Math.abs(a));
      // On the line every jump goes the right way.
      const right = drawings(lesson.steps).at(-1)!;
      for (const p of seen(right))
        if (p.is === "arrow")
          expect(p.pts.at(-1)![0] > p.pts[0][0]).toBe(integer(lesson.answer) > a);
    }
    expect(kinds.size).toBe(6);
  });
  it("the bigger one is further to the right and warmer", () => {
    const pairs = all.filter((x) => !x.lesson.prompt.endsWith("= ?"));
    expect(pairs.length).toBeGreaterThan(400);
    for (const { lesson } of pairs) {
      const [a, b] = plain(lesson.prompt).match(/−?\d+/g)!.map(integer);
      expect(integer(lesson.answer)).toBe(Math.max(a, b));
      const spots = seen(drawings(lesson.steps).at(-1)!).filter((p) => p.is === "circle");
      const [x, y] = spots.map((p) => (p.is === "circle" ? p.at[0] : 0));
      expect(x > y).toBe(a > b);
    }
  });
});

describe("which decimal is bigger", () => {
  it("names the bigger one; about as often the shorter one as the longer one", () => {
    const all = [...lessons("decimal-compare", 100)];
    expect(all.length).toBeGreaterThan(1000);
    let shorter = 0;
    let longer = 0;
    let stops = 0;
    for (const { own, lesson } of all) {
      const [a, b] = plain(lesson.prompt).match(/\d+,\d+/g)!;
      const number = (t: string) => Number(t.replace(",", "."));
      const big = number(a) > number(b) ? a : b;
      expect(lesson.answer).toBe(big);
      const small = big === a ? b : a;
      // 2,4 and 2,43: only where the child's shorter number is the first piece of the longer one.
      const [x, y] = own.type === "multiple_choice" ? own.choices.map(plain) : [];
      const starts = (p: string, q: string) =>
        p.length !== q.length && (p + q).startsWith(p) && (q.startsWith(p) || p.startsWith(q));
      expect(starts(a, b), `${x} ${y} / ${a} ${b}`).toBe(starts(x, y));
      if (starts(a, b)) stops++;
      else if (big.length < small.length) shorter++;
      else if (big.length > small.length) longer++;
      for (const way of both(lesson)) expect(said(way)).toContain(big);
      const spots = seen(drawings(lesson.another).at(-1)!).flatMap((p) =>
        p.is === "circle" ? [p.at[0]] : [],
      );
      expect(spots[0] > spots[1]).toBe(number(a) > number(b));
    }
    // "Shorter is bigger" must not be what a child learns from these; nor "longer is bigger".
    expect(shorter / (shorter + longer)).toBeGreaterThan(0.4);
    expect(shorter / (shorter + longer)).toBeLessThan(0.6);
    expect(stops).toBeGreaterThan(20);
  });
});

describe("fraction, decimal and percentage", () => {
  /** Any of the three as a whole number of thousandths of thousandths. */
  const amount = (t: string) => {
    if (t.includes("/")) {
      const [n, d] = t.split("/").map(Number);
      return n / d;
    }
    return t.includes("%") ? Number(t.replace("%", "")) / 100 : Number(t.replace(",", "."));
  };
  it("is the same amount in the form that was asked, and so many squares are coloured", () => {
    const all = [...lessons("fraction-decimal-percent", 40)];
    expect(all.length).toBeGreaterThan(1200);
    const form = (t: string) => (t.includes("/") ? "f" : t.includes("%") ? "p" : "d");
    const forms = new Set<string>();
    for (const { lesson, own } of all) {
      const [given] = /\d+\/\d+|\d+%|\d+,\d+/.exec(lesson.prompt)!;
      expect(amount(given)).toBeCloseTo(amount(lesson.answer), 9);
      expect(form(lesson.answer)).toBe(form(String(own.answer)));
      forms.add(form(given) + form(lesson.answer));
      const grid = drawings(lesson.steps).at(-1)!;
      const colour = (inks: string[]) =>
        inks.flatMap((ink) => boxes(grid, ink)).reduce((sum, p) => sum + area(p), 0);
      expect(colour(["a", "b"]) / colour(["pale"])).toBeCloseTo(amount(given), 6);
      if (form(lesson.answer) === "f") {
        const [n, d] = lesson.answer.split("/").map(Number);
        for (let k = 2; k <= n; k++) expect(n % k || d % k).toBeTruthy();
      }
    }
    expect([...forms].sort()).toEqual(["df", "dp", "fd", "fp", "pd", "pf"]);
  });
});

describe("squares, cubes and roots", () => {
  it("works out each of the four kinds, in the same kind as the child has", () => {
    const all = [...lessons("squares-cubes", 60)];
    expect(all.length).toBeGreaterThan(950);
    const kinds = new Set<string>();
    for (const { lesson, own } of all) {
      const kind = (t: string) => /[²³√∛]/.exec(t)![0];
      const [k, n, x] = [kind(lesson.prompt), numbers(lesson.prompt)[0], value(lesson.answer)];
      expect(k).toBe(kind(own.prompt));
      kinds.add(k);
      if (k === "²") expect(x).toBe(n * n);
      if (k === "³") expect(x).toBe(n * n * n);
      if (k === "√") expect(x * x).toBe(n);
      if (k === "∛") expect(x * x * x).toBe(n);
      const printed = both(lesson).flatMap((way) =>
        drawings(way).flatMap((d) => d.parts.flatMap((p) => (p.is === "text" ? [plain(p.t)] : []))),
      );
      const written = printed.filter((t) => t.includes("="));
      expect(both(lesson).reduce((sum, way) => sum + trueSums(way), 0)).toBeGreaterThanOrEqual(0);
      for (const t of written) {
        const [left, right] = t.split(" = ");
        const [a, ...rest] = numbers(left);
        const got = left.includes("÷")
          ? rest.reduce((p, q) => p / q, a)
          : rest.reduce((p, q) => p * q, a);
        expect(got, t).toBe(value(right));
      }
    }
    expect(kinds.size).toBe(4);
  });
});

describe("prime factors", () => {
  it("the answer has only primes and multiplies to the number; the tree ends in the same ones", () => {
    const all = [...lessons("prime-factors", 100)];
    expect(all.length).toBeGreaterThan(1000);
    const isPrime = (n: number) => {
      for (let k = 2; k * k <= n; k++) if (n % k === 0) return false;
      return n > 1;
    };
    for (const { lesson, own } of all) {
      const [n] = numbers(lesson.prompt);
      const primes = lesson.answer.split(" × ").map(value);
      expect(primes.every(isPrime)).toBe(true);
      expect(primes.reduce((a, b) => a * b, 1)).toBe(n);
      const ends = seen(drawings(lesson.steps).at(-1)!).filter((p) => p.is === "circle");
      expect(ends.length).toBe(primes.length);
      expect(Math.abs(primes.length - String(own.answer).split(" × ").length)).toBeLessThan(4);
      for (const way of both(lesson))
        expect(plain(said(way))).toContain(`${plain(lesson.answer)} = `);
    }
  });
});

describe("slide, flip or turn", () => {
  it("the shape lands exactly on the yellow one, and the answer is never the child's own", () => {
    const all = [...lessons("transformation", 60)];
    expect(all.length).toBeGreaterThan(900);
    const names = new Set<string>();
    const sorted = (pts: P[]) => pts.map((p) => p.map(Math.round).join()).sort();
    for (const { lesson, own } of all) {
      expect(lesson.answer).not.toBe(own.answer);
      names.add(lesson.answer);
      for (const way of both(lesson)) {
        const last = drawings(way).at(-1)!;
        const [yellow] = boxes(last, "b");
        const [ring] = boxes(last, "ring");
        const near = sorted(ring).every((p, i) => {
          const [x, y] = p.split(",").map(Number);
          const [u, v] = sorted(yellow)[i].split(",").map(Number);
          return Math.abs(x - u) <= 1 && Math.abs(y - v) <= 1;
        });
        expect(near).toBe(true);
        expect(said(way)).toContain(lesson.answer);
      }
    }
    expect(names.size).toBe(6);
  });
});

describe("words that a reviewer corrected (review of 3a14332)", () => {
  it("prime factors: the advice goes on past 7", () => {
    for (const { lesson } of lessons("prime-factors", 5))
      expect(lesson.another.at(-1)!.say).toMatch(/2.*3, 5, 7, 11/);
  });
  it("under a picture stands a fact, never half a sentence", () => {
    expect(sumSaid("Curved, with one circle: a cone.")).toBe("a cone");
    expect(sumSaid("The ends are alike. Look at the ends.")).toBeNull();
    expect(sumSaid("7 × 7 = 49. So √49 is 7.")).toBe("7 × 7 = 49");
  });
  it("prices: the closing line says what to do with the part", () => {
    let prices = 0;
    for (const { own, lesson } of lessons("percent-of", 80)) {
      if (!/R/.test(plain(own.prompt))) continue;
      prices++;
      expect(lesson.steps.at(-1)!.say).toMatch(/add|take|tel|trek/i);
    }
    expect(prices).toBeGreaterThan(20);
  });
});
