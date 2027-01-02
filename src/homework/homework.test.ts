/** Homework Helper (LE6): reading, supporting, helping and marking typed maths, without a database. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatFraction } from "@/diagnosis/fractions";
import { messagesFor } from "@/i18n";
import { homeworkNextFor, wayOn } from "@/i18n/homework-next";
import { seededRng } from "@/practice/numbers";
import { FAMILIES, support, YOUNG_LIMIT, type Family } from "./families";
import {
  answerKind,
  freshSum,
  markOwn,
  onlyDifferentPlace,
  saysAnswer,
  showSum,
  solve,
  startHint,
  workedExample,
  writeSum,
  type Exact,
} from "./help";
import { readHomework, type Sum } from "./read";

const en = messagesFor("en");
const af = messagesFor("af");
const sumOf = (t: string, grade = 0): Sum => {
  const r = readHomework(t, grade);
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
      : x.kind === "fraction" || x.kind === "simplest"
        ? formatFraction(x.f)
        : x.kind === "integer"
          ? String(x.n)
          : x.kind === "compare"
            ? x.sign
            : x.kind === "story"
              ? `${x.sign} ${typed(x.inner)}`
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
      const links = [1, 2, 3, 4, 5, 6, 7].find(teaches);
      expect(links).toBe(f.caps?.links ?? f.fromGrade);
      if (f.caps) expect(f.fromGrade).toBeLessThan(f.caps.links);
    });
  // Read in CAPS_FP_Mathematics_Gr1-3_2011_English.pdf: p.22 "Use appropriate symbols", with the
  // box; p.105 (Grade 1, Term 1) "How many more bananas does Nosisi have than Themba?".
  it("only these start earlier than the app's own links, each with its CAPS page", () => {
    const early = Object.entries(FAMILIES).flatMap(([k, f]) =>
      f.caps ? [[k, f.fromGrade, f.caps.page]] : [],
    );
    expect(early).toEqual([
      ["missing-take", 1, 22],
      ["missing-times", 2, 22],
      ["missing-divide", 3, 22],
      ["story-more", 1, 105],
    ]);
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
  ["2 × □ = 10", 2],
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
  // hw-2
  ["3 + 4 × 2", 6],
  ["(12 − 4) × 5", 6],
  ["100 − 36 ÷ 4 + 7", 7],
  ["7 + □ = 15", 1],
  ["□ + 25 = 60", 2],
  ["□ − 350 = 275", 4],
  ["28 ÷ □ = 4", 5],
  ["2/3 = □/12", 4],
  ["12/16 = 3/□", 5],
  ["#compare:405:450", 3],
  ["#compare:3/4:5/8", 5],
  ["#compare:0,7:0,65", 6],
  ["8²", 7],
  ["2^5", 7],
  ["√81", 7],
  ["∛27", 7],
  ["4 − 9", 7],
  ["−5 + 3", 7],
  ["2 − (−6)", 7],
  ["2,35 × 10", 6],
  ["1,2 × 0,4", 7],
  ["7,2 ÷ 4", 7],
  ["45,6 ÷ 100", 7],
  ["#round:347:10", 4],
  ["#round-decimal:3,456:1", 7],
  ["#simplify:12/18", 7],
  ["#units:3:km-m", 4],
  ["#units:4000:g-kg", 5],
  ["#units:2,5:kg-g", 6],
  ["#time:3:week-day", 3],
  ["#time:4:h-min", 5],
  ["#perimeter-rectangle:8:5", 4],
  ["#perimeter-triangle:3:4:5", 5],
  ["#area-square:6", 6],
  ["#area-triangle:5:7", 7],
  ["#volume:4:3:2", 6],
  ["#hcf:12:18", 7],
  ["#lcm:4:6", 7],
  ["#story-join:5:3:altogether", 1],
  ["#story-take:20:6:left", 2],
  ["#story-more:35:12:more", 2],
  ["#story-groups:4:5:altogether", 2],
  ["#story-share:20:5:each", 3],
  ["#story-pack:26:4:groups", 5],
];

describe("help never gives the child's own answer", () => {
  for (const [text, grade] of CASES)
    for (const [lang, m] of [
      ["en", en],
      ["af", af],
    ] as const)
      it(`${text} (Grade ${grade}, ${lang})`, () => {
        const sum = sumOf(text, grade);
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
      const sum = sumOf(text, grade);
      expect(markOwn(sum, grade, typed(solve(sum)), en).status).toBe("right");
      const kind = answerKind(sum, grade);
      const other = {
        compare: solve(sum).kind === "compare" && typed(solve(sum)) === "=" ? "<" : "=",
        story: "+ 977",
      };
      expect(
        markOwn(sum, grade, kind === "compare" || kind === "story" ? other[kind] : "977", en)
          .status,
      ).toBe("wrong");
      expect(markOwn(sum, grade, "abc", en).status).toBe("unreadable");
      expect(markOwn(sum, grade, "", en).status).toBe("unreadable");
      expect([
        ...["whole", "remainder", "fraction", "decimal"],
        ...["integer", "compare", "story"],
      ]).toContain(kind);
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
      CASES.map(([t, g]) => support(sumOf(t, g), g)).map((s) => (s.ok ? s.family : null)),
    );
    expect((Object.keys(FAMILIES) as Family[]).filter((f) => !seen.has(f))).toEqual([]);
  });
});

describe("a fresh sum to do alone (LE6.17)", () => {
  for (const [text, grade] of CASES)
    it(`${text} (Grade ${grade}): the same kind, new numbers, one the app can read and mark`, () => {
      const sum = sumOf(text, grade);
      const s = support(sum, grade);
      if (!s.ok) throw new Error(s.why);
      const flat = (t: string) => t.replace(/^\D+|\D+$|[\s\u00a0]/g, "");
      for (let seed = 1; seed <= 20; seed++) {
        const shown = workedExample(sum, s.family, grade, seededRng(seed), en).prompt;
        // The same random numbers again: without `seen` this would be the example itself.
        const fresh = freshSum(sum, s.family, grade, seededRng(seed), en, [shown]);
        if (!fresh) throw new Error(`no fresh sum for ${text}`);
        expect(support(fresh, grade)).toEqual({ ok: true, family: s.family });
        for (const of of ["of", "van"]) {
          expect(flat(showSum(fresh, of))).not.toBe(flat(showSum(sum, of)));
          expect(readHomework(writeSum(fresh, of), grade)).toEqual({ ok: true, sum: fresh });
        }
        expect(flat(showSum(fresh, "of"))).not.toBe(flat(shown));
        expect(markOwn(fresh, grade, typed(solve(fresh)), en).status).toBe("right");
      }
    });

  it("none left that the child has not seen: no offer, never a repeat", () => {
    const all = Array.from({ length: 11 }, (_, a) =>
      Array.from({ length: 11 }, (_, b) => `${a} + ${b} = ?`),
    ).flat();
    expect(freshSum(sumOf("3 + 4"), "add", 1, seededRng(1), en, all)).toBeNull();
  });
});

describe("a way on when the app cannot help (LE6.08)", () => {
  it("unsupported sums lead to the Maths page, open work to the home page, typing slips nowhere", () => {
    for (const lang of ["en", "af"]) {
      const m = homeworkNextFor(lang);
      for (const why of ["later_grade", "too_big", "not_yet"] as const)
        expect(wayOn(why, m)).toEqual({ href: "/kids/subjects/MATH", say: m.topics });
      for (const why of ["check_open", "in_practice"] as const)
        expect(wayOn(why, m)?.href).toBe("/kids/home");
      expect(wayOn("not_maths", m)).toBeNull();
      expect(wayOn("answer_typed", m)).toBeNull();
    }
  });
});

describe("the child's own answer is in no example (found by chance in CI)", () => {
  // 712 − 395 = 317, and an example said "Thandi has 317 marbles".
  it.each([
    ["#story-take:712:395:left", 5, "317"],
    ["#story-join:140:177:altogether", 4, "317"],
    ["712 − 395", 4, "317"],
    ["12 × 12", 5, "144"],
    ["96 ÷ 4", 4, "24"],
    ["3,6 × 4", 7, "14,4"],
  ])("%s (Grade %i)", (text, grade, answer) => {
    const read = readHomework(text, grade);
    if (!read.ok) throw new Error(read.problem);
    const s = support(read.sum, grade);
    if (!s.ok) throw new Error(s.why);
    for (const lang of ["en", "af"])
      for (let seed = 1; seed <= 400; seed++) {
        const x = workedExample(read.sum, s.family, grade, seededRng(seed), messagesFor(lang));
        const said = JSON.stringify([x.prompt, x.steps]).replace(/[\s\u00a0]/g, "");
        if (answer.length === 3) expect(said, x.prompt).not.toContain(answer);
        expect(saysAnswer(x.prompt, read.sum), x.prompt).toBe(false);
      }
  });
  it("finds it as a number of its own, also with a space for thousands", () => {
    const r = readHomework("712 − 395", 4);
    if (!r.ok) throw new Error(r.problem);
    expect(saysAnswer("Thandi has 317 marbles.", r.sum)).toBe(true);
    expect(saysAnswer("Thandi has 1\u00a0317 marbles.", r.sum)).toBe(true);
    expect(saysAnswer("Thandi has 37 marbles.", r.sum)).toBe(false);
  });
});

describe("× and ÷ with a round number: the example has the same one (second review)", () => {
  const zeros = (n: number) => (n % 10 ** (String(n).length - 1) === 0 ? String(n).length - 1 : 0);
  it.each([
    ["56 × 100", 4],
    ["45 × 1 000", 5],
    ["100 × 45", 5],
    ["7 × 10", 3],
    ["34 × 20", 4],
    ["8 × 30", 4],
    ["300 × 20", 4],
    ["45 × 23", 5],
    ["4 500 ÷ 100", 5],
    ["70 ÷ 10", 3],
    ["800 ÷ 4", 4],
    ["960 ÷ 20", 5],
  ])("%s (Grade %i)", (text, grade) => {
    const r = readHomework(text, grade);
    if (!r.ok) throw new Error(r.problem);
    const s = support(r.sum, grade);
    if (!s.ok) throw new Error(s.why);
    const sum = r.sum as { a: number; b: number };
    for (const m of [messagesFor("en"), messagesFor("af")])
      for (let i = 1; i <= 40; i++) {
        const x = workedExample(r.sum, s.family, grade, seededRng(i), m);
        const [a, b] = x.prompt
          .split(/ [×÷=] ?/)
          .slice(0, 2)
          .map((t) => Number(t.replace(/\D/g, "")));
        expect(zeros(b), x.prompt).toBe(zeros(sum.b));
        if (text.includes("×")) expect(zeros(a), x.prompt).toBe(zeros(sum.a));
        else expect(zeros(a / b), x.prompt).toBe(zeros(sum.a / sum.b));
        if (/^10+$/.test(String(sum.b))) expect(b).toBe(sum.b);
        // Every sum that is written is right.
        for (const step of x.steps)
          for (const line of step.scene.kind === "lines" ? step.scene.lines : []) {
            const sumText = line
              .map((t) => t.text)
              .join(" ")
              .replace(/\u00a0/g, "");
            const y = /^(\d+) ([×÷]) (\d+) = (\d+)/.exec(sumText);
            if (y) expect(y[2] === "×" ? +y[1] * +y[3] : +y[1] / +y[3], sumText).toBe(+y[4]);
          }
      }
  });
});
