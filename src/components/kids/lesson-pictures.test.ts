/**
 * Pictures and words agree (review B1, 22 December 2026): the sticks picture draws exactly the
 * sticks in its data, and every journey lesson screen's picture (D1, D2, D3 and every file in
 * data/journeys) shows the numbers its words say (sticks, tens and ones, jumps, squares shaded,
 * packets, groups, objects, terms, columns). Counted in the rendered picture where the count is
 * drawn, from the picture's data otherwise.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { lessonScreen, type LessonStep } from "@/diagnosis/import";
import type { Visual as VisualData } from "@/practice/visuals";
import { Visual } from "./Visual";
import { JOURNEYS } from "@/learning/journeys/load";
import { CHECKED_PICTURES } from "@/learning/journeys/validate";

const html = (v: VisualData) =>
  renderToStaticMarkup(createElement(Visual, { visual: v, language: "en" }));
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const sticks = (v: VisualData) => count(html(v), /data-stick/g);

describe("the sticks picture", () => {
  it("draws exactly as many sticks as its data says, 0 to 50 (bundles and loose)", () => {
    for (let tens = 0; tens <= 5; tens++)
      for (let ones = 0; ones <= Math.min(25, 50 - tens * 10); ones++)
        expect(sticks({ kind: "bundles", tens, ones }), `${tens} tens ${ones} ones`).toBe(
          tens * 10 + ones,
        );
  });
  it("stands loose sticks in groups of five, so 10 loose sticks are easy to count", () => {
    expect(count(html({ kind: "bundles", tens: 0, ones: 10 }), /data-loose-group/g)).toBe(2);
    expect(count(html({ kind: "bundles", tens: 2, ones: 3 }), /data-loose-group/g)).toBe(1);
  });
});

/** Every number written after a word, e.g. all N in "N sticks". */
const all = (text: string, re: RegExp) => [...text.matchAll(re)].map((m) => Number(m[1]));
/** A decimal with a comma, in hundredths ("0,25" -> 25, "0,5" -> 50, "3,48" -> 348). */
const hundredths = (d: string) => {
  const [w, f = ""] = d.split(",");
  return Number(w) * 100 + Number(f.padEnd(2, "0"));
};
/** A small calculation as written in the lessons (whole numbers, × ÷ before + −). */
function calc(e: string): number {
  const add = e.split(/ ([+−]) /);
  let total = 0;
  let sign = 1;
  for (const part of add) {
    if (part === "+" || part === "−") {
      sign = part === "+" ? 1 : -1;
      continue;
    }
    const mul = part.split(/ ([×÷]) /);
    let v = Number(mul[0].replace(/ /g, ""));
    for (let i = 1; i < mul.length; i += 2)
      v =
        mul[i] === "×"
          ? v * Number(mul[i + 1].replace(/ /g, ""))
          : v / Number(mul[i + 1].replace(/ /g, ""));
    total += sign * v;
  }
  return total;
}

/** Numbers as the app writes them ("2 456") read as one number ("2456"). */
const joined = (t: string) => t.replace(/(\d) (?=\d{3}(?!\d))/g, "$1");
/** The things an objects picture can show, as the lessons name them (singular and plural). */
const THING_WORDS: Record<string, string[]> = {
  apple: ["apple", "apples", "appel", "appels"],
  star: ["star", "stars", "ster", "sterre"],
  fish: ["fish", "vis", "visse"],
  ball: ["ball", "balls", "bal", "balle"],
  flower: ["flower", "flowers", "blom", "blomme"],
  car: ["car", "cars", "motor", "motors"],
  bird: ["bird", "birds", "voël", "voëls"],
  orange: ["orange", "oranges", "lemoen", "lemoene"],
};

const lessons = JOURNEYS.flatMap((j) => j.diagnostics.lessons) as {
  skill: string;
  language: string;
  explanation: number;
  steps: LessonStep[];
}[];

describe("every journey lesson picture shows what its words say", () => {
  const screens = lessons.flatMap((l) =>
    l.steps.map((s) => ({
      where: `${l.skill} ${l.language} ${l.explanation}`,
      ...lessonScreen(s),
    })),
  );
  const checked = new Set<string>();

  it.each(screens.map((s) => [`${s.where}: ${s.text}`, s] as const))("%s", (_, s) => {
    const v = s.visual;
    const t = s.text;
    if (!v) return;
    checked.add(v.kind);
    switch (v.kind) {
      case "bundles": {
        const total = v.tens * 10 + v.ones;
        expect(sticks(v)).toBe(total);
        for (const n of all(t, /(\d+) (?:sticks|stokkies)\b/g)) expect(n).toBe(total);
        for (const n of all(t, /(\d+) (?:tens?|tiene?)\b/g)) expect(n).toBe(v.tens);
        for (const n of all(t, /(\d+) (?:ones|ene)\b/g)) expect(n).toBe(v.ones);
        for (const n of all(t, /(\d+) (?:left over|bly oor)/g)) expect(n).toBe(v.ones);
        for (const n of all(t, /(?:makes|maak) (\d+)(?! (?:ten|tien))/gi)) expect(n).toBe(total);
        for (const n of all(t, /(?:how many|hoeveel): (\d+)/gi)) expect(n).toBe(total);
        break;
      }
      case "numberLine": {
        const jumps = v.numbers.length - 1;
        for (const n of all(t, /(\d+) (?:big jumps|groot spronge)/g)) {
          expect(v.step).toBe(10);
          expect(jumps).toBe(n);
        }
        for (const n of all(t, /(?:one jump of|een sprong van) (\d+)/gi)) {
          expect(jumps).toBe(1);
          expect(v.step).toBe(n);
        }
        for (const n of all(t, /(?:We are on|Ons is by) (\d+)/g)) expect(v.numbers.at(-1)).toBe(n);
        // Journey lessons: where the jumps start, how many, and how big.
        for (const n of all(t, /(?:Start on|Begin by) (\d+)/g)) expect(v.numbers[0]).toBe(n);
        for (const n of all(t, /(\d+) (?:times|keer)\b/g)) expect(jumps).toBe(n);
        for (const n of all(t, /(\d+) (?:jumps|spronge)\b/g)) expect(jumps).toBe(n);
        for (const n of all(t, /(?:jumps of|spronge van) (\d+)/g)) expect(v.step).toBe(n);
        for (const n of all(t, /(?:Jump|Spring|Spring nog)(?: back)? (\d+)(?! (?:times|keer))/g))
          expect(v.step).toBe(n);
        if (v.numbers.every((x) => x !== null))
          for (const n of all(t, /= (\d+)\.?$/g)) expect(v.numbers.at(-1)).toBe(n);
        break;
      }
      case "objects": {
        expect(count(html(v), /<span>/g)).toBe(v.count);
        const words = THING_WORDS[v.thing].join("|");
        for (const n of all(t, new RegExp(`(\\d+) (?:${words})\\b`, "g"))) expect(n).toBe(v.count);
        for (const n of all(t, /(?:There are|Daar is|Here are|Hier is) (\d+)/g))
          expect(n).toBe(v.count);
        for (const n of all(t, /(\d+) (?:are left|bly oor)/g)) expect(n).toBe(v.count);
        for (const n of all(t, /(?:more come|kom by)\D*?(\d+)?/g)) if (n) expect(n).toBe(v.count);
        for (const n of all(t, /= (\d+)\.?$/g)) expect(n).toBe(v.count);
        break;
      }
      case "columns": {
        // The sum in the words is the sum in the columns.
        const sum = joined(t).match(/(\d+) ([+−]) (\d+)/);
        if (sum && Number(sum[1]) >= 1000) {
          expect([Number(sum[1]), sum[2], Number(sum[3])]).toEqual([v.a, v.op, v.b]);
        }
        break;
      }
      case "grid": {
        // A hundredths grid: the squares coloured in the drawing.
        const shaded = count(html(v), /fill-brand-mint/g);
        expect(shaded).toBe(v.cells.length);
        const dec = t.match(/\d+,\d+/);
        const tenths = t.match(/(\d+) (?:tenths|tiendes)(?: and (\d+) hundredths)?/);
        if (dec) expect(shaded).toBe(hundredths(dec[0]));
        else if (tenths) expect(shaded).toBe(Number(tenths[1]) * 10 + Number(tenths[2] ?? 0));
        break;
      }
      case "bars": {
        // The decimal bars: one whole is 10 units; every decimal named is a bar of its size.
        for (const b of v.bars) expect(Math.round(b.length * 10)).toBe(hundredths(b.label));
        for (const d of t.match(/\d+,\d+/g) ?? []) expect(v.bars.map((b) => b.label)).toContain(d);
        break;
      }
      case "placeValue":
        for (const n of v.numbers) expect(joined(t)).toMatch(new RegExp(`\\b${n}\\b`));
        break;
      case "dots": {
        expect(count(html(v), /rounded-full/g)).toBe(v.rows * v.cols);
        for (const n of all(t, /(\d+) (?:packets|pakkies)\b/g)) expect(n).toBe(v.rows);
        for (const n of all(t, /(?:worth R|of R|van R)(\d+)/g)) expect(n).toBe(v.cols);
        // Journey lessons: equal groups, one row a group.
        for (const n of all(t, /(\d+) (?:groups|groepe|rows|rye)\b/g)) expect(n).toBe(v.rows);
        for (const n of all(t, /(?:groups? of|groepe? van) (\d+)/g)) expect(n).toBe(v.cols);
        for (const n of all(t, /(\d+) (?:dots|kolle)\b/g)) expect(n).toBe(v.rows * v.cols);
        for (const n of all(t, /= (\d+)\.?$/g)) expect(n).toBe(v.rows * v.cols);
        break;
      }
      case "table": {
        // Terms: every term in the top row is in the words, as written or worked out; each
        // number below is its term worked out, and after "=" the whole calculation.
        const end = v.columns.findIndex((c) => c[0] === "=");
        const terms = end < 0 ? v.columns : v.columns.slice(0, end);
        for (const [term, n] of terms)
          if (term && !"+−".includes(term)) {
            expect(t.includes(term) || (n !== null && t.includes(n)), term).toBe(true);
            if (n !== null) expect(Number(n.replace(/ /g, ""))).toBe(calc(term));
          }
        if (end >= 0)
          expect(Number(v.columns.at(-1)![1]!.replace(/ /g, ""))).toBe(
            calc(terms.map((c) => c[0]).join(" ")),
          );
        break;
      }
      default:
        throw new Error(`no check for a ${v.kind} picture`);
    }
  });

  it("checked every kind of picture the journey lessons use", () => {
    const used = new Set(screens.flatMap((s) => (s.visual ? [s.visual.kind] : [])));
    expect([...checked].sort()).toEqual([...used].sort());
    for (const k of used) expect(CHECKED_PICTURES as readonly string[]).toContain(k);
  });
});
