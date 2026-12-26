/**
 * The third set of draft lessons (26 December 2026): counting, shapes, parts of a whole and the
 * Grade 6 and 7 kinds. how-to.test.ts checks every kind for the child's own answer, true sums and
 * both languages; here: is the example the child's kind of question, with the same difficulty, and
 * is its answer right? Every answer is worked out again, without the lesson's own code.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howTo3Af } from "@/i18n/how-to-3-af";
import { howTo3En } from "@/i18n/how-to-3-en";
import { questionAtLevel } from "../levels";
import { seededRng } from "../numbers";
import type { GeneratedQuestion } from "../template-kit";
import type { Step } from "../tutor";
import { actsFor, pictureOf, type DoStep } from "./act";
import type { Drawn } from "./draw";
import { cornersOf, SOLID, type Flat } from "./figures";
import { foldsOf } from "./flat-shapes";
import { howToLesson } from "./index";
import { numbersIn, type HowTo } from "./kit";

type Row = { grade: number; templateKey: string; params: unknown };
const ROWS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) =>
  (
    JSON.parse(
      readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
    ) as { questions: Row[] }
  ).questions.map((q) => ({ grade, templateKey: q.templateKey, params: q.params })),
);
const plain = (t: string) => t.replace(/\u00a0/g, " ");
type Lang = "en" | "af";
const LANGS: Lang[] = ["en", "af"];
type Made = { own: GeneratedQuestion; row: Row; lang: Lang; lesson: HowTo };

function* lessons(kind: string, times: number, langs: Lang[] = LANGS): Generator<Made> {
  let seed = 1;
  for (const lang of langs)
    for (const row of ROWS.filter((r) => r.templateKey === kind))
      for (const level of [1, 2, 3] as const)
        for (let i = 0; i < times; i++) {
          const m = messagesFor(lang);
          const own = questionAtLevel(kind, row.params, level, seededRng(++seed), m);
          const lesson = howToLesson(kind, {
            own: {
              prompt: own.prompt,
              choices: own.type === "multiple_choice" ? own.choices : undefined,
              answer: String(own.answer),
              says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
            },
            params: row.params,
            grade: row.grade,
            rng: seededRng(seed),
            m,
            h: howToMessagesFor(lang),
          });
          if (lesson) yield { own, row, lang, lesson };
        }
}
const both = (x: HowTo) => [x.steps, x.another];
const said = (steps: Step[]) => steps.map((s) => plain(s.say)).join("\n");
const drawings = (steps: Step[]): Drawn[] =>
  steps.map(pictureOf).filter((p): p is Drawn => p.kind === "drawn");
/** The parts that can be seen now. */
const seen = (d: Drawn) =>
  d.parts.filter((p) => d.lit >= (p.from ?? 0) && d.lit <= (p.to ?? Infinity));
const counts = (d: Drawn) => seen(d).flatMap((p) => (p.is === "count" ? [Number(p.t)] : []));
const value = (t: string) => Number(plain(t).replace(/ /g, ""));
/** The set, so that a new kind cannot be forgotten in the checks for all of them. */
const KINDS = [
  "count-objects",
  "position",
  "shape-pattern",
  "count-sides",
  "symmetry",
  "name-solid",
  "solid-properties",
  "name-fraction",
  "share-equally",
  "circle-part",
];

describe("the words of the third set", () => {
  const shape = (x: unknown): unknown =>
    Array.isArray(x)
      ? x.map(shape)
      : typeof x === "object" && x !== null
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)]))
        : typeof x;
  it("English and Afrikaans have the same shape", () => {
    expect(shape(howTo3Af)).toEqual(shape(howTo3En));
  });
});

describe.each(KINDS)("%s: every lesson", (kind) => {
  it("is short, has something to do in both ways, and ends with the child's own question", () => {
    let made = 0;
    for (const { row, lesson } of lessons(kind, 6)) {
      made++;
      for (const [way, steps] of both(lesson).entries()) {
        expect(steps.length).toBeGreaterThanOrEqual(3);
        expect(steps.length).toBeLessThanOrEqual(7);
        const acts = actsFor(steps as DoStep[], row.grade, { yours: true, ask: way === 0 });
        const last = steps.length - 1;
        expect(
          acts.some((a) => a && a.kind !== "look"),
          `${kind} way ${way}`,
        ).toBe(true);
        expect(acts[last]).toBeNull();
        expect(pictureOf(steps[last])).toEqual({ kind: "lines", lines: [] });
        // Nothing of the example is left in the last step: no number of it is said.
        for (const s of steps) {
          expect(plain(s.say).split(/\s+/).length, s.say).toBeLessThanOrEqual(24);
          expect(s.say).not.toMatch(/undefined|NaN|\{n\}|Infinity/);
        }
      }
    }
    expect(made).toBeGreaterThan(0);
  });
  it("every drawing stays on its page and has words for a child who listens", () => {
    for (const { lesson } of lessons(kind, 4))
      for (const d of both(lesson).flatMap(drawings)) {
        expect(d.alt.length).toBeGreaterThan(5);
        expect(JSON.stringify(d)).not.toMatch(/null|NaN/);
        for (const p of d.parts) {
          const pts =
            p.is === "poly" || p.is === "arrow"
              ? p.pts
              : p.is === "circle" || p.is === "text" || p.is === "count"
                ? [p.at]
                : [];
          for (const [x, y] of pts) {
            expect(x, JSON.stringify(p)).toBeGreaterThanOrEqual(0);
            expect(x, JSON.stringify(p)).toBeLessThanOrEqual(d.w);
            expect(y, JSON.stringify(p)).toBeGreaterThanOrEqual(0);
            expect(y, JSON.stringify(p)).toBeLessThanOrEqual(d.h);
          }
        }
        for (const [x, y] of [...(d.taps ?? []), ...(d.spots ?? [])]) {
          expect(x).toBeGreaterThanOrEqual(12);
          expect(x).toBeLessThanOrEqual(d.w - 12);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(d.h);
        }
      }
  });
});

describe("count-objects", () => {
  it("draws exactly as many as the answer says; the same size of number as the child's", () => {
    for (const { own, lesson } of lessons("count-objects", 6)) {
      const [mine, n] = [Number(own.answer), value(lesson.answer)];
      const first = seen(drawings(lesson.steps)[0]);
      if (mine > 20) {
        const of = (ink: string) => first.filter((p) => p.ink === ink).length;
        const tens = of("band");
        const loose = of("stick") - 10 * tens;
        expect(of("b") * 100 + tens * 10 + loose, own.prompt).toBe(n);
        expect(String(n).length).toBe(Math.max(2, String(mine).length));
        // A nought in the same place.
        expect(n % 10 === 0).toBe(mine % 10 === 0);
        if (mine >= 100)
          expect(Math.floor(n / 10) % 10 === 0).toBe(Math.floor(mine / 10) % 10 === 0);
      } else {
        expect(first.filter((p) => p.is === "text").length).toBe(n);
        expect([n <= 5, n <= 10]).toEqual([mine <= 5, mine <= 10]);
        const counted = drawings(lesson.steps)
          .map(counts)
          .map((c) => Math.max(0, ...c));
        expect(Math.max(...counted)).toBe(n);
      }
    }
  });
});

describe("position", () => {
  it("the neighbour on the asked side, in the picture that is drawn", () => {
    for (const { own, lang, lesson } of lessons("position", 8)) {
      const row = seen(drawings(lesson.steps)[0])
        .flatMap((p) => (p.is === "text" ? [{ x: p.at[0], t: p.t }] : []))
        .sort((a, b) => a.x - b.x)
        .map((p) => p.t);
      const left = lang === "en" ? / left /.test(own.prompt) : / links /.test(own.prompt);
      expect(lang === "en" ? / left /.test(lesson.prompt) : / links /.test(lesson.prompt)).toBe(
        left,
      );
      const from = row.findIndex((t) => lesson.prompt.includes(t));
      expect(row[from + (left ? -1 : 1)]).toBe(lesson.answer);
      const pick = lesson.steps.map((s) => (s as DoStep).choose).find(Boolean)!;
      expect(pick.options[pick.right].text).toBe(lesson.answer);
      // The places to tap stand on the pictures, in the same order.
      expect(pick.options.map((o) => o.text)).toEqual(row);
    }
  });
});

describe("shape-pattern", () => {
  it("the example repeats a part as long as the child's, and the next shape is right", () => {
    const icons = /🔴|🟦|🔺|⭐/gu;
    const period = (row: string[]) => {
      let k = 1;
      while (!row.every((x, i) => i < k || x === row[i - k])) k++;
      return k;
    };
    for (const { own, lesson } of lessons("shape-pattern", 12)) {
      const row = lesson.prompt.match(icons)!;
      const k = period(row);
      expect(k).toBe(period(own.prompt.match(icons)!));
      expect(row.length).toBeGreaterThanOrEqual(2 * k);
      expect(lesson.answer.startsWith(row[row.length % k])).toBe(true);
    }
  });
});

describe("count-sides", () => {
  it("counts as many as the shape that is drawn has", () => {
    for (const { own, lang, lesson } of lessons("count-sides", 8)) {
      const shape = seen(drawings(lesson.steps)[0]).find((p) => p.ink === "shape")!;
      const n = shape.is === "poly" ? shape.pts.length : 0;
      expect(value(lesson.answer)).toBe(n);
      for (const steps of both(lesson))
        expect(Math.max(...drawings(steps).flatMap(counts))).toBe(n);
      const corners = own.prompt === messagesFor(lang).mq.howManyCorners;
      expect(/corner|hoeke/.test(lesson.prompt)).toBe(corners);
    }
  });
});

describe("symmetry", () => {
  it("the folds that match are as many as the question's own answers say", () => {
    // Known from school geometry, not from the fold code.
    const known = {
      square: 4,
      rectangle: 2,
      pentagon: 5,
      hexagon: 6,
      octagon: 8,
      rhombus: 2,
      kite: 1,
      parallelogram: 0,
      equilateralTriangle: 3,
      isoscelesTriangle: 1,
      irregularQuadrilateral: 0,
    } as const;
    for (const [shape, n] of Object.entries(known)) {
      const { lines, wrong } = foldsOf(shape as keyof typeof known);
      expect(lines.length, shape).toBe(n);
      expect(wrong.length, shape).toBeGreaterThan(n === 0 ? 1 : 0);
    }
  });
  it("the question about a fold has the right answer: the drawing shows it", () => {
    let [yes, no] = [0, 0];
    for (const { lesson } of lessons("symmetry", 8)) {
      const at = lesson.steps.findIndex((s) => (s as DoStep).choose);
      const { right } = (lesson.steps[at] as DoStep).choose!;
      const after = pictureOf(lesson.steps[at]) as Drawn;
      const [flap, stay] = ["glow", "shape"].map((ink) => {
        const p = seen(after).find((x) => x.ink === ink);
        return p?.is === "poly" ? p.pts : [];
      });
      const match = flap.every((p) => stay.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 5));
      expect(right).toBe(match ? 0 : 1);
      if (match) yes++;
      else no++;
      // At the end every fold line that works is drawn.
      const end = seen(drawings(lesson.steps).at(-1)!);
      expect(end.filter((p) => p.ink === "fold").length).toBe(value(lesson.answer));
    }
    expect(Math.min(yes, no)).toBeGreaterThan(10);
  });
});

describe("the 3-D objects", () => {
  const known: Record<Flat, [number, number, number]> = {
    cube: [6, 12, 8],
    rectangularPrism: [6, 12, 8],
    triangularPrism: [5, 9, 6],
    squarePyramid: [5, 8, 5],
    tetrahedron: [4, 6, 4],
  };
  it("every object is built with the right faces, edges and vertices", () => {
    for (const [name, [faces, edges, vertices]] of Object.entries(known) as [
      Flat,
      [number, number, number],
    ][]) {
      const x = SOLID[name];
      const all = [...x.edges.first, ...x.edges.second, ...x.edges.between];
      expect([x.ends.length + x.sides.length, all.length, x.points.length], name).toEqual([
        faces,
        edges,
        vertices,
      ]);
      expect(new Set(all.map((e) => [...e].sort().join())).size).toBe(edges);
      expect(new Set(cornersOf(name).map(String)).size).toBe(vertices);
      // Euler: faces + vertices is 2 more than the edges. Every edge is in exactly two faces.
      expect(faces + vertices - edges).toBe(2);
      for (const [a, b] of all)
        expect([...x.ends, ...x.sides].filter((f) => f.includes(a) && f.includes(b)).length).toBe(
          2,
        );
    }
  });
  it("solid-properties: asks the same part of another object, and counts it right", () => {
    for (const { own, lang, lesson } of lessons("solid-properties", 12)) {
      const mq = messagesFor(lang).mq;
      const what = (["faces", "edges", "vertices"] as const).findIndex((x) =>
        (Object.keys(known) as Flat[]).some(
          (o) => mq.howManyParts(x, mq.solidName[o]) === own.prompt,
        ),
      );
      const solid = (Object.keys(known) as Flat[]).find(
        (o) =>
          mq.howManyParts((["faces", "edges", "vertices"] as const)[what], mq.solidName[o]) ===
          lesson.prompt,
      )!;
      expect(value(lesson.answer)).toBe(known[solid][what]);
    }
  });
  it("name-solid: one of the names that the row can ask, never the child's own", () => {
    for (const { own, row, lang, lesson } of lessons("name-solid", 8)) {
      const names = messagesFor(lang).mq.solidName;
      const list = (row.params as { solids: string[] }).solids.map((x) => names[x]);
      expect(list).toContain(lesson.answer);
      expect(lesson.answer).not.toBe(own.answer);
      for (const steps of both(lesson))
        expect(said(steps)).toContain(lesson.answer.split(/[ -]/).at(-1));
    }
  });
});

describe("parts of a whole", () => {
  it("name-fraction: coloured parts out of all parts; words in Grades 2 and 3", () => {
    for (const { row, lang, lesson } of lessons("name-fraction", 10)) {
      const cells = seen(drawings(lesson.steps)[0]).filter((p) => p.is === "poly");
      const n = cells.filter((p) => p.ink === "a").length;
      const words = (row.params as { words?: boolean }).words;
      const answer = words
        ? messagesFor(lang).mq.fractionName(n, cells.length)
        : `${n}/${cells.length}`;
      expect(lesson.answer).toBe(answer);
      if (words) expect(JSON.stringify(lesson)).not.toMatch(/\d\/\d/);
    }
  });
  it("share-equally: things ÷ people, less than one whole when the child's is", () => {
    for (const { own, lesson } of lessons("share-equally", 12)) {
      const [people, things] = numbersIn(lesson.prompt);
      const [mine, my] = numbersIn(own.prompt);
      expect(things > people).toBe(my > mine);
      const [, w = "0", a, b] = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(lesson.answer)!;
      expect(Number(b)).toBe(people);
      expect(Number(a)).toBeLessThan(people);
      expect(Number(w) * people + Number(a)).toBe(things);
      // The friend's plate has as many pieces as there are things.
      const plate = drawings(lesson.steps).at(-1)!;
      expect(seen(plate).filter((p) => p.ink === "a").length).toBe(things);
    }
  });
});

describe("circle-part", () => {
  it("names the marked part; never the name of the child's part before the last step", () => {
    const names = (lang: Lang) => Object.values(messagesFor(lang).mq.circlePart);
    for (const { own, lang, lesson } of lessons("circle-part", 20)) {
      expect(names(lang)).toContain(lesson.answer);
      expect(lesson.answer).not.toBe(own.answer);
      for (const steps of both(lesson)) {
        const text = said(steps.slice(0, -1));
        expect(names(lang).filter((n) => new RegExp(`\\b${n}\\b`).test(text))).toEqual([
          lesson.answer,
        ]);
        expect(names(lang).some((n) => new RegExp(`\\b${n}\\b`).test(steps.at(-1)!.say))).toBe(
          false,
        );
      }
    }
  });
});
