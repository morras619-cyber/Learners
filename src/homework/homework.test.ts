/** Homework Helper (LE6): reading, supporting, helping and marking typed maths, without a database. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatFraction } from "@/diagnosis/fractions";
import { messagesFor } from "@/i18n";
import { seededRng } from "@/practice/numbers";
import { FAMILIES, support, YOUNG_LIMIT, type Family } from "./families";
import {
  answerKind,
  markOwn,
  onlyDifferentPlace,
  showSum,
  solve,
  startHint,
  workedExample,
  type Exact,
} from "./help";
import { readHomework, type Sum } from "./read";

const en = messagesFor("en");
const af = messagesFor("af");
const sumOf = (t: string): Sum => {
  const r = readHomework(t);
  if (!r.ok) throw new Error(`${t}: ${r.problem}`);
  return r.sum;
};
const typed = (x: Exact): string =>
  x.kind === "whole"
    ? String(x.n)
    : x.kind === "remainder"
      ? x.r
        ? `${x.q} r ${x.r}`
        : String(x.q)
      : x.kind === "fraction"
        ? formatFraction(x.f)
        : (() => {
            const s = String(x.d.units).padStart(x.d.places + 1, "0");
            return x.d.places ? `${s.slice(0, -x.d.places)},${s.slice(-x.d.places)}` : s;
          })();

describe("reading one typed sum", () => {
  it.each([
    ["347 + 285", "347 + 285"],
    ["347+285=", "347 + 285"],
    ["347 + 285 = ?", "347 + 285"],
    ["12 x 4", "12 × 4"],
    ["12 * 4", "12 × 4"],
    ["48 : 6", "48 ÷ 6"],
    ["1/4 + 2/4", "1/4 + 2/4"],
    ["2 1/3 - 1/3", "2 1/3 − 1/3"],
    ["1/4 of 20", "1/4 of 20"],
    ["1/4 van 20", "1/4 of 20"],
    ["25% of 80", "25% of 80"],
    ["3,4 + 2,15", "3,4 + 2,15"],
    ["3.4 + 2.15", "3,4 + 2,15"],
  ])("%s", (input, shown) =>
    expect(showSum(sumOf(input), "of").replace(/\u00a0/g, " ")).toBe(shown),
  );
  it.each([
    ["", "empty"],
    ["what is my name", "not_maths"],
    ["3 + 4 = 7", "answer_typed"],
    ["3 + 4 × 2", "one_step_only"],
    ["12/4", "slash"],
    ["1,250 + 3", "comma"],
    ["7 ÷ 0", "zero"],
    ["3 - 7", "below_zero"],
    ["1/0 + 1/2", "zero"],
    ["3 +", "not_maths"],
    ["1/2 ÷ 1/4", "not_yet"],
    ["12".repeat(30), "too_big"],
  ])("%s is never guessed at: %s", (input, problem) =>
    expect(readHomework(input)).toEqual({ ok: false, problem }),
  );
  it("takes no words at all, so no personal information", () => {
    for (const t of ["Thabo 3 + 4", "3 + 4 my phone is 082", "me@example.com"])
      expect(readHomework(t).ok).toBe(false);
  });
});

describe("which grade gets help with which sum", () => {
  type Row = { template_key?: string; templateKey?: string; params?: Record<string, unknown> };
  const rows = (grade: number): Row[] => {
    const raw = JSON.parse(
      readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
    ) as Record<string, unknown>;
    const out: Row[] = [];
    const walk = (x: unknown) => {
      if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === "object") {
        const o = x as Row;
        if (o.template_key ?? o.templateKey) out.push(o);
        Object.values(x).forEach(walk);
      }
    };
    walk(raw);
    return out;
  };
  const byGrade = new Map([1, 2, 3, 4, 5, 6, 7].map((g) => [g, rows(g)]));
  for (const [family, f] of Object.entries(FAMILIES))
    it(`${family}: first taught in Grade ${f.fromGrade}, by the app's own curriculum links`, () => {
      const teaches = (g: number) =>
        byGrade
          .get(g)!
          .some((r) =>
            f.taughtBy.some(
              (t) => t.key === (r.template_key ?? r.templateKey) && t.when(r.params ?? {}),
            ),
          );
      expect([1, 2, 3, 4, 5, 6, 7].find(teaches)).toBe(f.fromGrade);
    });
  it.each([
    ["1/4 + 2/4", 3, "later_grade"],
    ["1/4 of 20", 3, "later_grade"],
    ["25% of 80", 5, "later_grade"],
    ["150 + 20", 1, "later_grade"],
    ["7 × 8", 3, "later_grade"],
    ["1/3 of 20", 6, "not_yet"],
    ["12345 × 6789", 7, "too_big"],
  ])("%s in Grade %i: %s", (t, grade, why) => {
    const r = readHomework(t);
    expect(r.ok ? support(r.sum, grade) : r).toMatchObject(
      r.ok ? { ok: false, why } : { problem: why },
    );
  });
});

/** Real homework of each kind and grade. */
const CASES: [string, number][] = [
  ["3 + 4", 1],
  ["15 - 8", 1],
  ["45 + 38", 2],
  ["5 × 4", 2],
  ["245 + 378", 3],
  ["503 - 248", 3],
  ["30 ÷ 5", 3],
  ["4 732 + 2 589", 4],
  ["34 × 26", 4],
  ["96 ÷ 4", 4],
  ["97 ÷ 4", 4],
  ["1/8 + 3/8", 4],
  ["3/4 of 20", 4],
  ["5/8 - 3/8", 5],
  ["2 1/5 + 1 3/5", 5],
  ["1/2 + 1/4", 6],
  ["25% of 80", 6],
  ["3,4 + 2,15", 6],
  ["5,2 - 1,75", 6],
  ["2/3 + 1/4", 7],
  ["2/3 × 3/5", 7],
  ["2,5 × 4", 7],
];

describe("help never gives the child's own answer", () => {
  for (const [text, grade] of CASES)
    for (const [lang, m] of [
      ["en", en],
      ["af", af],
    ] as const)
      it(`${text} (Grade ${grade}, ${lang})`, () => {
        const sum = sumOf(text);
        const s = support(sum, grade);
        if (!s.ok) throw new Error(s.why);
        const answer = typed(solve(sum));
        for (let seed = 1; seed <= 40; seed++) {
          const ex = workedExample(sum, s.family, grade, seededRng(seed), m);
          expect(ex.steps.length).toBeGreaterThan(0);
          const own = ["of", "van"].map((of) => showSum(sum, of).replace(/\s/g, ""));
          expect(own).not.toContain(ex.prompt.replace(/[=?□\s\u00a0]/g, ""));
          const limit = YOUNG_LIMIT[grade];
          if (limit)
            for (const n of ex.prompt.replace(/\u00a0/g, "").match(/\d+/g) ?? [])
              expect(Number(n)).toBeLessThanOrEqual(limit);
        }
        // The hints: the answer is never in them (unless it is one of the child's own numbers).
        const hint = startHint(sum, s.family, m);
        const flat = (t: string) => t.replace(/[\u00a0\u202f]/g, " ");
        const numbers = flat(`${hint.say} ${hint.show ?? ""}`).match(/[\d ,/]*\d/g) ?? [];
        const inQuestion = flat(showSum(sum, "of"));
        for (const n of numbers.map((x) => x.trim()))
          if (n.replace(/ /g, "") === answer.replace(/ /g, "")) expect(inQuestion).toContain(n);
      });
});

describe("marking the child's own answer, exactly", () => {
  for (const [text, grade] of CASES)
    it(`${text}: its own answer is right, others are not`, () => {
      const sum = sumOf(text);
      expect(markOwn(sum, grade, typed(solve(sum)), en).status).toBe("right");
      expect(markOwn(sum, grade, "977", en).status).toBe("wrong");
      expect(markOwn(sum, grade, "abc", en).status).toBe("unreadable");
      expect(markOwn(sum, grade, "", en).status).toBe("unreadable");
      expect(["whole", "remainder", "fraction", "decimal"]).toContain(answerKind(sum, grade));
    });
  const mark = (t: string, g: number, a: string) => markOwn(sumOf(t), g, a, en);
  it("equal fractions are right; only Grade 7 is asked for the simplest form", () => {
    expect(mark("1/8 + 3/8", 4, "4/8")).toEqual({ status: "right", note: null });
    expect(mark("1/8 + 3/8", 4, "1/2")).toEqual({ status: "right", note: null });
    expect(mark("1/8 + 3/8", 7, "4/8")).toEqual({ status: "right", note: "simplify" });
  });
  it.each([
    ["1/4 + 2/4", 4, "3/8", "bottoms"],
    ["45 + 38", 4, "7", "sign"],
    ["45 + 38", 4, "73", "place"],
    ["3,4 + 2,15", 6, "55,5", "comma"],
    ["97 ÷ 4", 4, "24", "left_over"],
    ["45 + 38", 4, "12", "general"],
  ])("%s answered %s", (t, g, a, kind) => {
    expect(mark(t, g, a)).toMatchObject({ status: "wrong", hint: { kind } });
  });
  it("a decimal point is read as a comma", () =>
    expect(mark("3,4 + 2,15", 6, "5.55").status).toBe("right"));
  it("one different place", () => {
    expect(onlyDifferentPlace(73, 83)).toBe(1);
    expect(onlyDifferentPlace(72, 83)).toBeNull();
  });
  it("every family has at least one real case above", () => {
    const seen = new Set(
      CASES.map(([t, g]) => support(sumOf(t), g)).map((s) => (s.ok ? s.family : null)),
    );
    expect((Object.keys(FAMILIES) as Family[]).filter((f) => !seen.has(f))).toEqual([]);
  });
});
