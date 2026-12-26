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
