/**
 * Every line a lesson of an allowed kind can end with is read and written down (skill-methods.ts).
 * Lessons are really made for every setting of the curriculum, many times: a short cut for 480 ÷ 10
 * turns up once in some hundred sums.
 */
import { describe, expect, it } from "vitest";
import { lessons, ROWS } from "./how-to/test-lessons";
import { ALLOWED_KINDS, skillName } from "./skill-kinds";
import { METHODS, methodOf, withoutNumbers } from "./skill-methods";

/** One method is one skill, though its lines differ: why. No teacher has judged it (question 621). */
const SAME: Record<string, string> = {
  "add-subtract-within, tens": "tens only, on or back: that is another name",
  "add-subtract-within, hundreds": "hundreds only, on or back: that is another name",
  "number-names, count": "from a word, or to a word: that is another name",
  "number-names, tens first": "from a word, or to a word: that is another name",
  "number-names, teens": "from a word, or to a word: that is another name",
  "number-names, hundreds first": "from a word, or to a word: that is another name",
  "number-neighbours, tens and ones": "ten more or less: only the tens change, shown with sticks",
  "order-numbers, one by one": "look for the next one each time, or meet them while counting up",
  "compare-symbol, count": "the number that comes later when you count is more",
  "expand-number, parts": "which part is missing: with tens and ones, or with hundreds too",
  "missing-addend, part and whole": "the whole less the part that is known, drawn or as a distance",
  "missing-number, part and whole": "the whole less the part that is known, drawn or as a distance",
  "equivalent-fraction, grow as many times": "the other number grows as many times, top or bottom",
  "area-count, rows": "rows times squares in a row; what sticks out is added",
  "time-interval, past the hour": "goes on to full hours, then counts what is left",
  "count-objects, every one": "counts every one; above ten from two full rows",
  "read-clock, two hands": "the same two hands; past the half hour the short one needs care",
};

/** Lessons of a kind: each different setting of the curriculum once, so many times. */
function* made(kind: string, times: number) {
  const all = ROWS.splice(0);
  const seen = new Set<string>();
  try {
    ROWS.push(
      ...all.filter((r) => {
        const key = JSON.stringify([r.grade <= 3, r.params]);
        return r.templateKey === kind && !seen.has(key) && seen.add(key);
      }),
    );
    yield* lessons(kind, times);
  } finally {
    ROWS.splice(0, ROWS.length, ...all);
  }
}
/** Rare lines: a whole ten times a whole ten. */
const TIMES: Record<string, number> = { multiply: 400 };
/** Every line the lessons of a kind end with, also of the settings that have no skill. */
const ends = new Map<string, { all: Set<string>; allowed: Set<string> }>();
function endsOf(kind: string) {
  let found = ends.get(kind);
  if (!found) {
    found = { all: new Set(), allowed: new Set() };
    for (const { row, lesson } of made(kind, TIMES[kind] ?? 60)) {
      const end = withoutNumbers(lesson.steps.at(-1)!.say);
      found.all.add(end);
      if (skillName("MATH", kind, { params: row.params })) found.allowed.add(end);
    }
    ends.set(kind, found);
  }
  return found;
}

describe("the way a lesson works", () => {
  it.each(Object.keys(ALLOWED_KINDS.MATH))("%s: every line it ends with is known", (kind) => {
    const { allowed } = endsOf(kind);
    expect(allowed.size).toBeGreaterThan(0);
    if (METHODS[kind])
      for (const say of allowed) expect(methodOf(kind, { steps: [{ say }] }), say).toBeTruthy();
    // One line in each language: one way of working.
    else expect([...allowed]).toHaveLength(2 * namesOf(kind).size);
  });
  /** A kind with more than one skill in it has a line for each. */
  const namesOf = (kind: string) =>
    new Set(
      ROWS.flatMap((r) =>
        r.templateKey === kind ? (skillName("MATH", kind, { params: r.params }) ?? []) : [],
      ),
    );

  it("no line is written down that no lesson ends with", () => {
    for (const [kind, known] of Object.entries(METHODS))
      for (const m of known)
        for (const line of [m.en, m.af]) expect(endsOf(kind).all.has(line), line).toBe(true);
  });

  it("where a method has more than one line, somebody wrote down why", () => {
    const several = Object.entries(METHODS).flatMap(([kind, known]) =>
      [...Map.groupBy(known, (m) => m.id)].flatMap(([id, lines]) =>
        lines.length > 1 ? [`${kind}, ${id}`] : [],
      ),
    );
    expect(several.sort()).toEqual(Object.keys(SAME).sort());
  });

  it("a short cut is not the kind itself", () => {
    const short = Object.values(METHODS).flatMap((l) => l.flatMap((m) => (m.special ? m.id : [])));
    expect(short.sort()).toEqual(
      [
        "already there",
        "cube",
        "digits move",
        "digits move",
        "same hour",
        "whole tens",
        "whole tens twice",
      ].sort(),
    );
  });
});
