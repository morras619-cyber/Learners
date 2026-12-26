/**
 * The tenth set of draft lessons: the names of lines, and mean, median, mode and range.
 * What is asked is worked out again here from the picture and the numbers, never from the lesson.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { isSegment } from "@/i18n/kabv-terms";
import type { Choose, P, Part } from "./draw";
import type { DoStep } from "./act";
import { ROWS, both, drawings, lessons, plain, said, seen, value } from "./test-lessons";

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

  it("a line segment has its KABV name, and an old round with the old word still has the lesson", () => {
    const { mq } = messagesFor("af");
    expect([mq.lineName.segment, mq.lineRule.segment].join()).toMatch(/^lynsegment,'n Lynsegment/);
    const old = lessons("name-lines", TIMES, ["af"]);
    for (const { lesson } of old) expect(JSON.stringify(lesson)).not.toMatch(/lynstuk/i);
    for (const x of ["line segment", "lynsegment", "lynstuk"]) expect(isSegment(x)).toBe(true);
    for (const x of ["lyn", "line", "straal"]) expect(isSegment(x)).toBe(false);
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

describe("data-summary", () => {
  const TIMES = 25;
  const nums = (t: string) =>
    [...plain(t).matchAll(/\d+(?: \d{3})*/g)].map((x) => Number(x[0].replace(/ /g, "")));
  const add = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
  type Stat = "mean" | "median" | "mode" | "range";
  /** What is asked, worked out here once more. */
  const truth: Record<Stat, (ns: number[]) => number> = {
    mean: (ns) => add(ns) / ns.length,
    median: (ns) => [...ns].sort((a, b) => a - b)[(ns.length - 1) / 2],
    mode: (ns) => {
      const times = (n: number) => ns.filter((k) => k === n).length;
      const most = Math.max(...ns.map(times));
      const all = [...new Set(ns.filter((n) => times(n) === most))];
      expect(all).toHaveLength(1);
      return all[0];
    },
    range: (ns) => Math.max(...ns) - Math.min(...ns),
  };
  const WORDS: [Stat, RegExp][] = [
    ["mean", /\bmean\b|gemiddeld/],
    ["median", /median|mediaan/],
    ["mode", /\bmode\b|modus/],
    ["range", /\brange\b|omvang/],
  ];
  const statOf = (prompt: string) => WORDS.find(([, w]) => w.test(prompt.split("\n")[0]))![0];
  const made = [...lessons("data-summary", TIMES)];

  it("the same thing is asked, the answer is right, and nearly every question has a lesson", () => {
    expect(made.length / asked("data-summary", TIMES)).toBeGreaterThan(0.95);
    const met = new Set<string>();
    for (const { own, lesson, lang } of made) {
      const stat = statOf(lesson.prompt);
      met.add(`${lang} ${stat}`);
      expect(stat).toBe(statOf(own.prompt));
      expect(value(lesson.answer), lesson.prompt).toBe(
        truth[stat](nums(lesson.prompt.split("\n")[1])),
      );
    }
    expect(met.size).toBe(8);
  });

  it("every sum that is said or written is true", () => {
    let sums = 0;
    for (const { lesson } of made)
      for (const steps of both(lesson)) {
        const all = [
          said(steps),
          ...drawings(steps).flatMap((d) => d.parts.flatMap((p) => (p.is === "text" ? [p.t] : []))),
        ];
        for (const m of all.join("\n").matchAll(/(\d+(?: [+−÷] \d+)+) = (\d+)/g)) {
          sums++;
          const [first, ...rest] = m[1].split(/ (?=[+−÷])/);
          const end = rest.reduce((n, x) => {
            const k = Number(x.slice(2));
            return x[0] === "+" ? n + k : x[0] === "−" ? n - k : n / k;
          }, Number(first));
          expect(end, m[0]).toBe(Number(m[2]));
        }
      }
    expect(sums).toBeGreaterThan(200);
  });

  it("only one choice is right, and what a reply says about a wrong one is so", () => {
    const met: Record<string, number> = {};
    const count = (key: string) => (met[key] = (met[key] ?? 0) + 1);
    for (const { lesson } of made) {
      const ns = nums(lesson.prompt.split("\n")[1]);
      const stat = statOf(lesson.prompt);
      const answer = truth[stat](ns);
      const [low, high] = [Math.min(...ns), Math.max(...ns)];
      const lower = (v: number) => ns.filter((n) => n < v).length;
      const higher = (v: number) => ns.filter((n) => n > v).length;
      const over = (v: number) => add(ns.map((n) => Math.max(0, n - v)));
      const open = (v: number) => add(ns.map((n) => Math.max(0, v - n)));
      const [one, two] = both(lesson).map(choices);
      expect([one.length > 0, two.length > 0]).toEqual([true, true]);
      /** Is this choice the right one? By the numbers of the list, not by the lesson. */
      const right = (c: Choose, t: string): boolean => {
        const q = plain(c.question);
        const v = nums(t)[0];
        if (/equal parts|gelyke dele/.test(q)) return v === ns.length;
        if (/height|hoogte/.test(q)) return over(v) === open(v);
        if (/in the middle|in die middel/.test(q)) {
          const middle = nums(q)[0];
          expect(ns[(ns.length - 1) / 2]).toBe(middle);
          return /No|Nee/.test(t) === (middle !== answer);
        }
        if (/as many lower|ewe veel/.test(q)) return lower(v) === higher(v);
        if (/is the mode|is die modus|longest group|langste groep/.test(q)) return v === answer;
        if (/Which two|Watter twee/.test(q)) return nums(t).join() === `${low},${high}`;
        if (/How far|Hoe ver/.test(q)) return v === high - low;
        if (/Where do we start|Waar begin ons/.test(q)) return v === low;
        throw new Error(q);
      };
      for (const c of [...one, ...two]) {
        c.options.forEach((o, i) => {
          expect(right(c, o.text), `${lesson.prompt} | ${c.question} | ${o.text}`).toBe(
            i === c.right,
          );
          const tip = plain(o.tip ?? "");
          const v = nums(o.text)[0];
          const line = /^(?:Line at|Lyn by) (\d+): (\d+) .*?(\d+)/.exec(tip);
          if (line) {
            count("line");
            expect(line.slice(1).map(Number)).toEqual([v, over(v), open(v)]);
          }
          const bars = /^(?:At|By) (\d+): (\d+) .*?(\d+)/.exec(tip);
          if (bars) {
            count("bars");
            expect(bars.slice(1).map(Number)).toEqual([v, lower(v), higher(v)]);
          }
          const times = /^(\d+) (?:appears|kom) (only once|net een keer|(\d+))/.exec(tip);
          if (times) {
            count("times");
            expect(ns.filter((n) => n === v)).toHaveLength(Number(times[3] ?? 1));
          }
          if (/first and last|eerste en laaste/.test(tip))
            expect(nums(o.text)).toEqual([ns[0], ns.at(-1)]);
          if (/two biggest|twee grootstes/.test(tip))
            expect(nums(o.text)).toEqual([...ns].sort((a, b) => a - b).slice(-2));
        });
      }
    }
    for (const k of ["line", "bars", "times"]) expect(met[k], k).toBeGreaterThan(20);
  });

  it("the string is only named for the child's own list where it finds the middle", () => {
    const met = { string: 0, order: 0 };
    for (const { own, lesson } of made) {
      if (statOf(own.prompt) !== "median") continue;
      const ns = nums(own.prompt.split("\n")[1]);
      const m = value(String(own.answer));
      const equal = ns.filter((n) => n < m).length === ns.filter((n) => n > m).length;
      const last = plain(lesson.another.at(-1)!.say);
      const counts = /as many smaller|ewe veel kleiner/.test(last);
      met[counts ? "string" : "order"]++;
      if (counts) expect(equal, own.prompt).toBe(true);
      else expect(last).toMatch(/in order|in volgorde/);
    }
    expect(met.string).toBeGreaterThan(20);
    expect(met.order).toBeGreaterThan(0);
  });
});

// ---------- Boxes ----------

/** The numbers of a prompt or a sum, in order. */
const numbersOf = (t: string) =>
  [...plain(t).matchAll(/\d+(?: \d{3})*/g)].map((x) => Number(x[0].replace(/ /g, "")));
/** The points of a face as it is drawn, and how many lines run between its cubes each way. */
const faceOf = (p: Part) => {
  if (p.is !== "path") throw new Error("no face");
  const [outline, ...lines] = p.d.split(/ (?=M)/);
  const points = (d: string): P[] =>
    [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const [a, b, , d] = points(outline);
  const u: P = [b[0] - a[0], b[1] - a[1]];
  const v: P = [d[0] - a[0], d[1] - a[1]];
  const alongU = lines.filter((x) => {
    const [m, n] = points(x);
    return Math.abs(n[0] - m[0] - u[0]) < 0.4 && Math.abs(n[1] - m[1] - u[1]) < 0.4;
  }).length;
  return { a, u, v, across: lines.length - alongU + 1, up: alongU + 1 };
};
const faces = (parts: Part[], ink: string) => parts.filter((p) => p.is === "path" && p.ink === ink);
const sumsHold = (t: string) => {
  for (const [, left, right] of plain(t).matchAll(/((?:\d[\d ]*[+×] )+\d[\d ]*) = (\d[\d ]*)/g)) {
    const ns = numbersOf(left);
    const is = left.includes("×") ? ns.reduce((a, b) => a * b, 1) : ns.reduce((a, b) => a + b, 0);
    expect(is, t).toBe(numbersOf(right)[0]);
  }
};

describe("volume", () => {
  const TIMES = 20;

  it("counted from the picture: the layers, the slices and the answer", () => {
    let made = 0;
    for (const { own, lesson, lang } of lessons("volume", TIMES)) {
      made++;
      const cubes = own.prompt === messagesFor(lang).mq.volumeCubes;
      // The full box: the top layer lies on it, and there are as many layers as fronts.
      const full = drawings(lesson.steps).at(-1)!;
      const parts = faces(seen(full), "c");
      const layers = parts.length / 3;
      const top = faceOf(parts.at(-1)!);
      const [l, w] = [top.across, top.up];
      expect(l * w * layers).toBe(value(lesson.answer));
      expect(faceOf(parts[0])).toMatchObject({ across: l, up: 1 });
      if (!cubes) {
        const [a, b, c] = numbersOf(lesson.prompt);
        expect([l, w, layers]).toEqual([a, b, c]);
        expect(lesson.prompt).not.toBe(own.prompt);
      }
      // The slices on the table: all of them, and no cube twice or left out.
      const flat = faces(seen(drawings(lesson.another).at(-1)!), "c").map(faceOf);
      expect(flat).toHaveLength(w);
      for (const x of flat) expect([x.across, x.up]).toEqual([l, layers]);
      for (const [i, x] of flat.entries()) {
        expect(x.a[0]).toBeGreaterThanOrEqual(0);
        expect(x.a[0] + x.u[0]).toBeLessThanOrEqual(340);
        expect(x.a[1] + x.v[1]).toBeLessThanOrEqual(188);
        for (const y of flat.slice(0, i))
          expect(
            y.a[0] + y.u[0] <= x.a[0] || x.a[0] + x.u[0] <= y.a[0] || y.a[1] + y.v[1] <= x.a[1],
          ).toBe(true);
      }
      // Two decisions in both ways; every wrong choice is wrong, and the replies are so.
      const [layer, all] = choices(lesson.steps);
      expect(value(good(layer))).toBe(l * w);
      expect(value(good(all))).toBe(l * w * layers);
      for (const o of [...layer.options, ...all.options].filter((x) => x.tip)) {
        const tip = plain(o.tip!);
        if (/adds two|twee sye/.test(tip)) {
          expect(numbersOf(tip)).toEqual([l, w, w, l]);
          expect(value(o.text)).toBe(l + w);
        } else if (/front row|voorste ry/.test(tip)) expect(value(o.text)).toBe(l);
        else if (/adds the layers|tel die lae/.test(tip)) {
          expect(value(o.text)).toBe(l * w + layers);
          expect(numbersOf(tip)).toEqual([l * w]);
        } else {
          expect(tip).toMatch(/only|net/);
          expect(value(o.text)).toBe(numbersOf(tip)[0] * l * w);
          expect(numbersOf(tip)[0]).toBeLessThan(layers);
        }
      }
      const [see, sum] = choices(lesson.another);
      // Cubes are hidden as soon as the box is two long, two wide and two high.
      expect(Math.min(l, w, layers)).toBeGreaterThan(1);
      expect(good(see)).toMatch(/^(No|Nee)$/);
      expect(plain(good(sum))).toBe(`${w} × ${l * layers}`);
      for (const o of sum.options.filter((x) => x.tip)) {
        const [a, b] = numbersOf(o.text);
        expect((o.text.includes("+") ? a + b : a * b) === l * w * layers).toBe(false);
        if (/slices to cubes|snye by/.test(o.tip!)) expect(o.text).toContain("+");
        else expect(a).toBe(w - 1);
      }
      const text = both(lesson).map(said).join("\n");
      sumsHold(text);
      if (cubes) expect(text).not.toContain("cm");
      else expect(JSON.stringify(lesson)).toMatch(/"text":"\d+ × \d+ = \d+ cm³"/);
    }
    expect(made).toBeGreaterThan(asked("volume", TIMES) * 0.98);
  });
});

describe("surface-area", () => {
  const TIMES = 40;

  it("worked out again from the three measurements, in both ways", () => {
    let [made, cubed] = [0, 0];
    for (const { own, lesson } of lessons("surface-area", TIMES)) {
      made++;
      const [l, w, h] = numbersOf(lesson.prompt.replace(/cm²/g, ""));
      const cube = l === w && w === h;
      cubed += cube ? 1 : 0;
      const [a, b, c] = numbersOf(own.prompt.replace(/cm²/g, ""));
      expect(cube, own.prompt).toBe(a === b && b === c);
      const all = [l * w, l * h, w * h].reduce((x, y) => x + 2 * y, 0);
      expect(value(lesson.answer)).toBe(all);

      const [three, six] = choices(lesson.steps);
      expect(good(three)).toMatch(/^(No|Nee)$/);
      expect(value(good(six))).toBe(all);
      for (const o of six.options.filter((x) => x.tip)) {
        expect(value(o.text)).not.toBe(all);
        if (/only 3|net 3/.test(o.tip!)) expect(value(o.text)).toBe(all / 2);
        else expect(value(o.text)).toBe(numbersOf(o.tip!).reduce((x, y) => x * y, 1));
      }
      // Two faces of each colour, drawn to one scale.
      const pairs = seen(drawings(lesson.steps).at(-1)!).filter((p) => p.is === "poly");
      expect(pairs).toHaveLength(6);
      const size = (p: Part) => {
        const [x, y] = [0, 1].map((k) => (p.is === "poly" ? p.pts.map((q) => q[k]) : []));
        return [Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)];
      };
      const one = size(pairs[0])[0] / l;
      [
        [l, h],
        [w, h],
        [l, w],
      ].forEach((side, i) => {
        for (const p of [pairs[2 * i], pairs[2 * i + 1]])
          size(p).forEach((x, k) => expect(x / one).toBeCloseTo(side[k], 3));
      });

      const [strip, bare] = choices(lesson.another);
      expect(plain(good(strip))).toBe(`${2 * (l + w)} × ${h}`);
      for (const o of strip.options.filter((x) => x.tip)) {
        const [x, y] = numbersOf(o.text);
        expect(o.text.includes("+") ? x + y : x * y).not.toBe(2 * (l + w) * h);
      }
      expect(good(bare)).toMatch(/Top and bottom|Bo en onder/);
      expect(bare.options).toHaveLength(3);
      // The strip and the two lids are the whole picture at the end, and stay inside it.
      const end = seen(drawings(lesson.another).at(-1)!).filter((p) => p.is === "poly");
      expect(end).toHaveLength(6);
      for (const p of end)
        for (const [x, y] of p.is === "poly" ? p.pts : []) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(340);
          expect(y).toBeLessThanOrEqual(190);
        }
      sumsHold(both(lesson).map(said).join("\n"));
    }
    expect(cubed).toBeGreaterThan(20);
    expect(made).toBeGreaterThan(asked("surface-area", TIMES) * 0.98);
  });
});

// ---------- Ratio and rate ----------

const rand = (t: string) => numbersOf(t)[0];
/** "R24 ÷ 3 = R8", "R20 + R12 = R32", "5 + 4 = 9": every sum that is said is right. */
const moneyHolds = (t: string) => {
  let sums = 0;
  for (const [, x, op, y, z] of plain(t).matchAll(
    /R?(\d[\d ]*) ([+−×÷]) R?(\d[\d ]*) = R?(\d[\d ]*)/g,
  )) {
    const [a, b, c] = [x, y, z].map(value);
    const is = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;
    expect(is, t).toBe(c);
    sums++;
  }
  return sums;
};

describe("ratio-rate", () => {
  const TIMES = 25;

  it("the price of pens: one pen, the pens we want, and the way there on the line", () => {
    const met = { more: 0, less: 0 };
    for (const { own, lesson } of lessons("ratio-rate", TIMES)) {
      if (!/pen/.test(own.prompt)) continue;
      const [k, cost, want] = numbersOf(lesson.prompt);
      const [ownK, , ownWant] = numbersOf(own.prompt);
      expect(want > k, own.prompt).toBe(ownWant > ownK);
      const each = cost / k;
      expect(Number.isInteger(each)).toBe(true);
      expect(value(lesson.answer)).toBe(each * want);

      const [one, all] = choices(lesson.steps);
      expect(rand(good(one))).toBe(each);
      expect(rand(good(all))).toBe(each * want);
      for (const o of one.options.filter((x) => x.tip))
        expect([cost - k, cost * k]).toContain(rand(o.text));
      for (const o of all.options.filter((x) => x.tip)) {
        expect(rand(o.text)).not.toBe(each * want);
        // R1 for each pen more or less; or the price of all of them for every pen.
        const isIt = /R1 /.test(plain(o.tip!)) ? cost + want - k : cost * want;
        expect(rand(o.text)).toBe(isIt);
      }
      // As many pens on the table as are wanted, each with its price.
      const table = seen(drawings(lesson.steps).at(-1)!);
      const prices = table.filter((p) => p.is === "text" && /^R/.test(p.t));
      expect(prices.map((p) => p.is === "text" && rand(p.t))).toEqual(Array(want).fill(each));

      const [more, extra] = choices(lesson.another);
      expect(good(more)).toMatch(want > k ? /More|Meer/ : /Less|Minder/);
      met[want > k ? "more" : "less"]++;
      expect(rand(good(extra))).toBe(Math.abs(want - k) * each);
      for (const o of extra.options.filter((x) => x.tip))
        expect(rand(o.text)).toBe(/only|net/.test(o.tip!) ? each : Math.abs(want - k));
      const line = seen(drawings(lesson.another).at(-1)!);
      const jumps = line.filter((p) => p.is === "path").length;
      expect(jumps).toBe(Math.abs(want - k));
      expect(moneyHolds(both(lesson).map(said).join("\n"))).toBeGreaterThanOrEqual(4);
    }
    expect(met.more).toBeGreaterThan(50);
    expect(met.less).toBeGreaterThan(10);
  });

  it("sharing in a ratio: the boxes and the rounds both give what each one gets", () => {
    let shared = 0;
    for (const { own, lesson, lang } of lessons("ratio-rate", TIMES)) {
      if (/pen/.test(own.prompt)) continue;
      shared++;
      const [total, p, q] = numbersOf(lesson.prompt);
      const { names } = messagesFor(lang).mq;
      const [a, b] = names
        .filter((n) => lesson.prompt.includes(n))
        .sort((x, y) => lesson.prompt.indexOf(x) - lesson.prompt.indexOf(y));
      expect([a, b].some((n) => own.prompt.includes(n))).toBe(false);
      const unit = total / (p + q);
      expect(Number.isInteger(unit)).toBe(true);
      expect(value(lesson.answer)).toBe(p * unit);
      expect(p * unit + q * unit).toBe(total);

      const boxes = seen(drawings(lesson.steps)[0]).filter((x) => x.is === "poly");
      expect(boxes.filter((x) => x.ink === "a")).toHaveLength(p);
      expect(boxes.filter((x) => x.ink === "b")).toHaveLength(q);
      const [parts, inEach] = choices(lesson.steps);
      expect(value(good(parts))).toBe(p + q);
      for (const o of parts.options.filter((x) => x.tip)) {
        expect(value(o.text)).toBeLessThan(p + q);
        const name = names.find((n) => o.tip!.includes(n));
        if (name) expect(value(o.text)).toBe(name === a ? p : q);
      }
      expect(rand(good(inEach))).toBe(unit);
      for (const o of inEach.options.filter((x) => x.tip))
        expect(rand(o.text)).toBe(/half|helfte/.test(o.tip!) ? total / 2 : total - p - q);

      const [who, rounds] = choices(lesson.another);
      expect(good(who)).toBe(a);
      expect(value(good(rounds))).toBe(unit);
      for (const o of rounds.options.filter((x) => x.tip)) {
        const left = /^(?:After|Ná) (\d+)/.exec(plain(o.tip!));
        if (left) {
          expect(value(o.text)).toBe(Number(left[1]));
          expect(numbersOf(o.tip!)[1]).toBe(Number(left[1]) * (p + q));
        }
        expect(value(o.text)).not.toBe(unit);
      }
      // Every row of the table: what the two have is what is gone.
      const cells = seen(drawings(lesson.another).at(-1)!).flatMap((x) =>
        x.is === "text" && /^R/.test(x.t) ? [rand(x.t)] : [],
      );
      expect(cells).toHaveLength(12);
      for (let i = 0; i < 12; i += 3) {
        expect(cells[i] + cells[i + 1]).toBe(cells[i + 2]);
        expect(cells[i] * q).toBe(cells[i + 1] * p);
      }
      expect(cells.at(-1)).toBe(total);
      expect(moneyHolds(both(lesson).map(said).join("\n"))).toBeGreaterThanOrEqual(5);
    }
    expect(shared).toBeGreaterThan(100);
  });

  it("nearly every question has a lesson", () => {
    const made = [...lessons("ratio-rate", TIMES)].length;
    expect(made).toBeGreaterThan(asked("ratio-rate", TIMES) * 0.97);
  });
});
