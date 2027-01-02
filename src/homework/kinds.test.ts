/**
 * Homework Helper, more kinds (LE6.03, 6.09, 6.12, 6.18, 6.20): reading with steps and picked
 * parts, exact answers worked out a second way, sweeps over each grade's numbers, and hints.
 */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { homeworkKindsFor } from "@/i18n/homework-kinds";
import { homeworkMessagesFor } from "@/i18n/homework";
import { homeworkParentFor } from "@/i18n/homework-parent";
import { seededRng } from "@/practice/numbers";
import { FAMILIES, familiesFor, lessonSkills, support, type Family } from "./families";
import { formsFor, formText } from "./forms";
import { answerKind, markOwn, showSum, solve, startHint, workedExample, writeSum } from "./help";
import { FINDS, isMore, STORIES, STORY } from "./kinds";
import { MAX_INPUT, readHomework, type Sum } from "./read";
import { signsFor } from "./signs";
import { isRepeat, wrongTry } from "./visit";

const en = messagesFor("en");
const af = messagesFor("af");
const sumOf = (t: string, grade = 7): Sum => {
  const r = readHomework(t, grade);
  if (!r.ok) throw new Error(`${t}: ${r.problem}`);
  return r.sum;
};
const flat = (t: string) => t.replace(/[\u00a0\u202f]/g, " ");
const mark = (t: string, g: number, a: string) => markOwn(sumOf(t, g), g, a, en);

describe("reading sums with steps, boxes, powers and numbers below 0", () => {
  it.each([
    ["3 + 4 × 2", 6, "3 + 4 × 2"],
    ["(3+4)x2=", 6, "(3 + 4) × 2"],
    ["12 : (6 - 2) = ?", 6, "12 ÷ (6 − 2)"],
    ["4 732 + 12 x 3", 7, "4 732 + 12 × 3"],
    ["? + 5 = 12", 1, "□ + 5 = 12"],
    ["12 = 5 + _", 1, "5 + □ = 12"],
    ["7 × ? = 56", 4, "7 × □ = 56"],
    ["3/4 = ?/20", 4, "3/4 = □/20"],
    ["9/12 = 3/?", 4, "9/12 = 3/□"],
    ["5^2", 7, "5²"],
    ["2³", 7, "2³"],
    ["√ 49", 7, "√49"],
    ["-5 + 3", 7, "−5 + 3"],
    ["4 - -9", 7, "4 − (−9)"],
    ["3 - 7", 7, "3 − 7"],
    ["7,2 ÷ 4", 7, "7,2 ÷ 4"],
  ])("%s (Grade %i)", (t, grade, shown) =>
    expect(flat(showSum(sumOf(t, grade), "of"))).toBe(shown),
  );
  it.each([
    // Not taught yet in the child's grade: look again, as before.
    ["3 + 4 × 2", 5, "one_step_only"],
    ["(3 + 4) × 2", 3, "one_step_only"],
    ["3 - 7", 6, "below_zero"],
    // Not written properly: never repaired.
    ["(3 + 4 × 2", 6, "not_maths"],
    ["3 + 4) × 2", 6, "not_maths"],
    ["((3 + 4) × 2) + 1", 6, "not_maths"],
    ["3 (4 + 2)", 6, "not_maths"],
    ["(3) + 4", 6, "not_maths"],
    ["(3 + 4)", 6, "not_maths"],
    ["3 4 + 2 × 2", 6, "not_maths"],
    ["1 23 + 2 × 2", 6, "not_maths"],
    ["3 + × 4", 6, "not_maths"],
    ["() + 3 × 2", 6, "not_maths"],
    // Read, but it does not come out in whole numbers of 0 or more.
    ["3 + 7 ÷ 2", 6, "not_yet"],
    ["3 - 4 × 2", 6, "below_zero"],
    ["8 ÷ (4 - 4)", 6, "zero"],
    ["1 + 2 + 3 + 4 + 5", 6, "too_many_steps"],
    ["99999 + 2 × 3", 6, "too_big"],
    ["9999 × 9999 × 9999", 7, "too_big"],
    ["1/2 + 1/4 × 2", 7, "one_step_only"],
    // Grade 7 works below 0: the sum is fine, we just can't help with it yet.
    ["3 − 8 + 9", 7, "not_yet"],
    ["2 − 3 × 2", 7, "not_yet"],
    ["□ + 9 = 4", 7, "not_yet"],
    ["1,2 − 3,5", 7, "not_yet"],
    // Boxes
    ["□ + □ = 7", 4, "not_maths"],
    ["□", 4, "not_maths"],
    ["□ + 3", 4, "not_maths"],
    ["□ + 9 = 4", 4, "below_zero"],
    ["3 × □ = 10", 4, "not_yet"],
    ["0 × □ = 0", 4, "zero"],
    ["10 ÷ □ = 0", 4, "not_yet"],
    ["2/3 = □/10", 4, "not_yet"],
    ["1/2 + □ = 1", 4, "not_yet"],
    ["3 + 4 = 7", 7, "answer_typed"],
    // No lesson in the app teaches equations yet.
    ["x + 5 = 12", 7, "not_yet"],
    ["3x = 21", 7, "not_yet"],
    ["3 x 4 = 12", 7, "answer_typed"],
    // Powers, roots, decimals
    ["√50", 7, "not_yet"],
    ["9^9", 7, "too_big"],
    ["2^1", 7, "not_yet"],
    ["3² + 4²", 7, "not_yet"],
    ["2,5 ÷ 0,5", 7, "not_yet"],
    ["2,5 ÷ 0", 7, "zero"],
    ["-99999 + 1", 7, "too_big"],
    ["1 - (-0)", 7, "not_maths"],
  ])("%s (Grade %i) is never guessed at: %s", (t, grade, problem) =>
    expect(readHomework(t, grade)).toEqual({ ok: false, problem }),
  );
});

describe("questions picked in parts", () => {
  it.each([
    ["#", "part_missing"],
    ["#story-take", "part_missing"],
    ["#story-take:20:5", "part_missing"],
    ["#story-take::5:left", "part_missing"],
    ["#story-take:20:five:left", "part_missing"],
    ["#story-take:20:5:altogether", "find_mismatch"],
    ["#story-join:20:5:each", "find_mismatch"],
    ["#story-take:5:20:left", "below_zero"],
    ["#story-more:5:20:more", "below_zero"],
    ["#story-share:20:0:each", "zero"],
    ["#story-lost:20:5:left", "part_missing"],
    ["#__proto__:1:2:3", "part_missing"],
    ["#perimeter-triangle:1:2:9", "no_shape"],
    ["#perimeter-triangle:1:2:3", "no_shape"],
    ["#perimeter-square:0", "no_shape"],
    ["#area-circle:4", "part_missing"],
    ["#area-square:99999", "too_big"],
    ["#compare:1,250:3", "part_missing"], // thousands or a decimal?
    ["#compare:1/2:0,5", "not_yet"],
    ["#compare:1/0:1/2", "part_missing"],
    ["#simplify:7/5", "not_yet"],
    ["#simplify:3/0", "zero"],
    ["#round:347:7", "part_missing"],
    ["#round-decimal:3,4:1", "not_yet"],
    ["#units:3:km-g", "part_missing"],
    ["#units:3:toString", "part_missing"],
    ["#time:3:hasOwnProperty", "part_missing"],
    ["#hcf:0:4", "not_yet"],
    ["#hcf:12:18:24", "part_missing"],
    ["#lcm:1000:2", "too_big"],
    ["#whatever:1", "part_missing"],
    ["#round:my name is:10", "part_missing"],
  ])("%s: %s", (t, problem) => expect(readHomework(t, 7)).toEqual({ ok: false, problem }));

  it("each story has one question that fits; only that one is read", () => {
    for (const s of STORIES)
      for (const find of FINDS)
        expect(readHomework(`#story-${s}:12:4:${find}`, 5).ok).toBe(STORY[s].find === find);
  });

  it("every form of every grade makes text the app can read, and help with, in that grade", () => {
    const number: Record<string, string> = { whole: "12", decimal: "12,345", text: "3/12" };
    for (const lang of ["en", "af"])
      for (let grade = 1; grade <= 7; grade++) {
        const forms = formsFor(grade, lang);
        expect(forms[0].id).toBe("story");
        for (const form of forms)
          for (const kind of form.kinds) {
            const choice = kind.fields.find((f) => "options" in f);
            const options = choice && "options" in choice ? choice.options : [{ value: "" }];
            let helped = 0;
            for (const o of options) {
              const values = kind.fields.map((f, i) =>
                "options" in f
                  ? o.value
                  : (grade < 3 && i > 0) || (grade < 4 && kind.id === "story-groups")
                    ? "5"
                    : grade === 3 && f.keys === "text"
                      ? "12"
                      : kind.id.startsWith("story") && i > 0
                        ? "4"
                        : grade < 6 && f.keys === "decimal"
                          ? "12000"
                          : number[f.keys],
              );
              const text = formText(kind.id, values);
              expect(text.length).toBeLessThanOrEqual(MAX_INPUT);
              const r = readHomework(text, grade);
              if (r.ok && support(r.sum, grade).ok) helped++;
              else if (!kind.id.startsWith("story")) throw new Error(`${text} in Grade ${grade}`);
            }
            expect(helped, `${kind.id} in Grade ${grade}`).toBeGreaterThan(0);
          }
      }
    const ids = (g: number) => formsFor(g, "en").map((f) => f.id);
    expect(ids(1)).toEqual(["story"]);
    expect(formsFor(1, "en")[0].kinds.map((k) => k.id)).toEqual([
      "story-join",
      "story-take",
      "story-more",
    ]);
    expect(ids(4)).not.toContain("area");
    expect(ids(7)).toEqual(expect.arrayContaining(["simplify", "hcf", "lcm", "round-decimal"]));
  });
});

describe("only in the grade that learns it", () => {
  it.each([
    ["28 ÷ □ = 4", 3, "later_grade"], // sharing by 7
    ["10 ÷ □ = 5", 2, "later_grade"],
    ["2 × □ = 10", 1, "later_grade"],
    ["7 × □ = 49", 3, "later_grade"],
    ["□ × 3 = 36", 2, "later_grade"], // Grade 2 multiplies 1 to 10
    ["3 × 34", 3, "later_grade"], // past 100
    ["102 ÷ 3", 3, "later_grade"],
    ["14 ÷ 3", 3, "later_grade"], // something left over: in a word sum only
    ["#story-share:14:3:each", 2, "later_grade"],
    ["#story-share:103:3:each", 3, "later_grade"],
    ["150 − □ = 20", 1, "later_grade"],
    ["#story-more:150:20:more", 1, "later_grade"],
    ["8 + □ = 300", 1, "later_grade"],
    ["#compare:3:5", 2, "later_grade"],
    ["#compare:3/4:2/3", 6, "not_yet"], // no related bottom numbers
    ["#compare:0,7:0,65", 5, "later_grade"],
    ["5²", 6, "later_grade"],
    ["−5 + 3", 6, "later_grade"],
    ["7,2 ÷ 4", 6, "later_grade"],
    ["7,3 ÷ 4", 7, "not_yet"],
    ["2,5 × 1000", 6, "later_grade"],
    ["#units:3:kl-l", 5, "later_grade"],
    ["#units:2,5:kg-g", 5, "later_grade"],
    ["#units:45:g-kg", 5, "later_grade"],
    ["#area-triangle:4:6", 6, "later_grade"],
    ["#simplify:4/8", 6, "later_grade"],
    ["#story-groups:4:5:altogether", 1, "later_grade"],
    ["#story-share:20:5:each", 2, "later_grade"],
    ["#story-pack:22:7:groups", 3, "later_grade"],
    ["#story-join:900:900:altogether", 2, "later_grade"],
  ])("%s in Grade %i: %s", (t, grade, why) => {
    const r = support(sumOf(t, grade), grade);
    if (r.ok) throw new Error(`helped as ${r.family}`);
    expect(r.why).toBe(why);
  });
});

describe("the box in Grades 1 to 3, from the grade CAPS has the sign", () => {
  it.each([
    ["8 − □ = 3", 1, "5"],
    ["□ − 3 = 5", 1, "8"],
    ["20 − □ = 20", 1, "0"],
    ["2 × □ = 10", 2, "5"],
    ["□ × 5 = 45", 2, "9"],
    ["10 ÷ □ = 5", 3, "2"],
    ["□ ÷ 10 = 7", 3, "70"],
    ["1000 − □ = 1", 3, "999"],
    ["200 − □ = 100", 2, "100"],
    ["100 − □ = 1", 1, "99"],
    ["#story-more:5:1:more", 1, "− 4"],
  ])("%s (Grade %i) is helped, to the edge of the grade's numbers", (t, grade, answer) => {
    const sum = sumOf(t, grade);
    const s = support(sum, grade);
    if (!s.ok) throw new Error(s.why);
    expect(mark(t, grade, answer).status).toBe("right");
    for (let seed = 1; seed <= 25; seed++) {
      const ex = workedExample(sum, s.family, grade, seededRng(seed), en);
      expect(support(ex.sum!, grade)).toEqual({ ok: true, family: s.family });
      expect(solve(ex.sum!)).not.toEqual(solve(sum));
    }
  });
});

describe("Grade 3: any number times 2, 3, 4, 5 or 10, and shared by them, up to 100 (CAPS p.22)", () => {
  it.each([
    ["48 ÷ 4", "12"],
    ["100 ÷ 2", "50"],
    ["48 ÷ □ = 12", "4"],
    ["□ ÷ 4 = 12", "48"],
    ["12 × 4", "48"],
    ["4 × 25", "100"],
    ["□ × 3 = 36", "12"],
    ["#story-groups:12:4:altogether", "× 48"],
    ["#story-share:48:4:each", "÷ 12"],
    ["#story-share:14:3:each", "÷ 4 r 2"],
    ["#story-pack:99:4:groups", "÷ 24 r 3"],
  ])("%s", (t, answer) => {
    const sum = sumOf(t, 3);
    const s = support(sum, 3);
    if (!s.ok) throw new Error(s.why);
    expect(mark(t, 3, answer).status).toBe("right");
    for (const m of [en, af]) {
      expect(startHint(sum, s.family, m).say).not.toMatch(/undefined|NaN/);
      for (let seed = 1; seed <= 25; seed++) {
        const ex = workedExample(sum, s.family, 3, seededRng(seed), m);
        const other = ex.sum ?? sumOf(ex.prompt.replace(/ = \?$/, ""), 3);
        expect(support(other, 3)).toEqual(s);
        expect(solve(other)).not.toEqual(solve(sum));
      }
    }
  });
  it("past 10 in the child's sum, past 10 in the example", () => {
    for (const t of ["48 ÷ 4", "12 × 4"])
      for (let seed = 1; seed <= 25; seed++) {
        const ex = workedExample(
          sumOf(t, 3),
          support(sumOf(t, 3), 3).ok ? "divide" : "add",
          3,
          seededRng(seed),
          en,
        );
        const x = solve(sumOf(ex.prompt.replace(/ = \?$/, ""), 3));
        if (t.includes("÷")) expect((x as { q: number }).q).toBeGreaterThan(10);
        else expect((x as { n: number }).n).toBeGreaterThan(20);
      }
  });
});

describe("round tens: never a number broken up into itself", () => {
  const same = /(\d[\d ]*) (?:into|in) \1(?![\d ]*\+|\d)|: (\d[\d ]*) = \2$/;
  it("words", () => {
    const start = (t: string, g: number, m: typeof en) => {
      const s = support(sumOf(t, g), g);
      return s.ok ? flat(startHint(sumOf(t, g), s.family, m).say) : "";
    };
    expect(start("20 × 5", 3, en)).toBe("20 is 2 tens. How many tens is 2 tens × 5?");
    expect(start("20 × 5", 3, af)).toBe("20 is 2 tiene. Hoeveel tiene is 2 tiene × 5?");
    expect(start("2 × 50", 3, en)).toBe("50 is 5 tens. How many tens is 5 tens × 2?");
    expect(start("100 × 7", 4, en)).toBe("100 is 1 hundred. How many hundreds is 1 hundred × 7?");
    expect(start("20 × 30", 4, en)).toBe("Start with 2 × 3. Then put back the zeros you left out.");
    expect(start("34 × 20", 4, en)).toBe("Break 34 into 30 + 4.");
    expect(start("#story-groups:20:5:altogether", 3, en)).toContain("2 tens × 5");
    expect("Break 20 into 20.").toMatch(same);
    expect("Add the pieces: 100 = 100").toMatch(same);
  });
  for (const grade of [3, 4, 5])
    it(`every × and ÷ with a round ten (Grade ${grade})`, () => {
      let helped = 0;
      const others = Array.from({ length: 100 }, (_, i) => i + 1);
      for (let ten = 10; ten <= 100; ten += 10)
        for (const n of others)
          for (const t of [
            `${ten} × ${n}`,
            `${n} × ${ten}`,
            `${ten * n} ÷ ${n}`,
            `${ten * n} ÷ ${ten}`,
          ]) {
            const sum = sumOf(t, grade);
            const s = support(sum, grade);
            if (!s.ok) continue;
            helped++;
            const answer = String(ten * n);
            for (const m of [en, af]) {
              const hint = flat(startHint(sum, s.family, m).say);
              expect(hint, t).not.toMatch(same);
              if (t.includes("×") && n > 1)
                expect<string[]>(
                  hint.replace(/ (?=\d{3})/g, "").match(/\d+/g) ?? [],
                  t,
                ).not.toContain(answer);
              const ex = workedExample(sum, s.family, grade, seededRng(helped), m);
              for (const x of ex.steps) expect(flat(x.say), `${t}: ${ex.prompt}`).not.toMatch(same);
            }
          }
      expect(helped).toBeGreaterThan(20);
    }, 60_000);
});

describe("a comparing example is never the child's own pair, turned round or written another way", () => {
  it.each([
    ["1/2", "1/4", 4],
    ["2/3", "4/6", 5],
    ["1/3", "2/6", 6],
    ["1", "2", 3],
    ["0,1", "0,2", 6],
    ["0,50", "0,6", 6],
  ])("%s and %s", (x, y, grade) => {
    const sum = sumOf(`#compare:${x}:${y}`, grade);
    const s = support(sum, grade);
    if (!s.ok) throw new Error(s.why);
    const equal = (p: string, q: string) => mark(`#compare:${p}:${q}`, 7, "=").status === "right";
    for (let seed = 1; seed <= 300; seed++) {
      const ex = workedExample(sum, s.family, grade, seededRng(seed), en);
      const [a, b] = writeSum(ex.sum!, "of").split(":").slice(1);
      const same = (p: string, q: string) =>
        p === q || (support(sumOf(`#compare:${p}:${q}`), 7).ok && equal(p, q));
      expect((same(a, x) && same(b, y)) || (same(a, y) && same(b, x)), `${a} ${b}`).toBe(false);
    }
  });
});

describe("exact answers, worked out a second way", () => {
  it.each([
    ["3 + 4 × 2", 6, "11"],
    ["(3 + 4) × 2", 6, "14"],
    ["100 − 36 ÷ 4 + 7", 7, "98"],
    ["48 ÷ 8 ÷ 2", 6, "3"],
    ["10 − 3 + 2", 6, "9"],
    ["2 × (9 − 4) × 3", 7, "30"],
    ["□ − 350 = 275", 4, "625"],
    ["350 − □ = 275", 4, "75"],
    ["□ ÷ 6 = 7", 5, "42"],
    ["42 ÷ □ = 7", 5, "6"],
    ["2/3 = 8/□", 4, "12"],
    ["15/20 = □/4", 5, "3"],
    ["#compare:3/4:6/8", 6, "="],
    ["#compare:0,7:0,65", 6, ">"],
    ["#compare:0,50:0,5", 6, "="],
    ["#compare:1/3:1/8", 5, ">"],
    ["3^4", 7, "81"],
    ["√144", 7, "12"],
    ["∛216", 7, "6"],
    ["−5 − 3", 7, "-8"],
    ["−5 − (−3)", 7, "−2"],
    ["−5 + 5", 7, "0"],
    ["0,05 × 100", 6, "5"],
    ["1,2 × 0,4", 7, "0,48"],
    ["7,2 ÷ 4", 7, "1,8"],
    ["45,6 ÷ 1000", 7, "0,0456"],
    ["#round:345:10", 4, "350"],
    ["#round:344:10", 4, "340"],
    ["#round:950:100", 5, "1000"],
    ["#round:4:10", 4, "0"],
    ["#round-decimal:3,96:1", 7, "4,0"],
    ["#round-decimal:0,045:2", 7, "0,05"],
    ["#simplify:36/48", 7, "3/4"],
    ["#units:2,5:km-m", 6, "2500"],
    ["#units:350:cm-m", 6, "3,5"],
    ["#units:0,125:kg-g", 6, "125"],
    ["#units:75:mm-cm", 6, "7,5"],
    ["#time:2:day-h", 4, "48"],
    ["#time:3:year-month", 4, "36"],
    ["#perimeter-square:7", 4, "28"],
    ["#area-triangle:5:7", 7, "17,5"],
    ["#area-rectangle:12:9", 6, "108"],
    ["#volume:5:4:3", 6, "60"],
    ["#hcf:24:36", 7, "12"],
    ["#hcf:7:9", 7, "1"],
    ["#lcm:8:12", 7, "24"],
    ["#story-pack:26:4:groups", 5, "÷ 6 r 2"],
    ["#story-more:35:12:more", 3, "- 23"],
    ["#story-groups:6:4:altogether", 4, "x 24"],
  ])("%s (Grade %i): %s", (t, grade, answer) => {
    expect(support(sumOf(t, grade), grade).ok).toBe(true);
    expect(mark(t, grade, answer).status).toBe("right");
  });

  it("steps: 4 000 sums give what ordinary arithmetic gives", () => {
    const rng = seededRng(7);
    const int = (to: number) => Math.floor(rng() * to);
    let read = 0;
    for (let i = 0; i < 4000; i++) {
      const n = () => 1 + int(20);
      const s = () => "+-*/"[int(4)];
      const shape = int(4);
      const js =
        shape === 0
          ? `${n()}${s()}${n()}${s()}${n()}`
          : shape === 1
            ? `(${n()}${s()}${n()})${s()}${n()}`
            : shape === 2
              ? `${n()}${s()}(${n()}${s()}${n()})`
              : `${n()}${s()}(${n()}${s()}${n()}${s()}${n()})`;
      const r = readHomework(js.replaceAll("/", ":"), 6);
      if (!r.ok) continue;
      read++;
      const right = new Function(`return ${js}`)() as number;
      expect(solve(r.sum), js).toEqual({ kind: "whole", n: right });
    }
    expect(read).toBeGreaterThan(500);
  });
});

/** Many of the child's own questions of each kind, small and at the edge of what is helped. */
const OWN: [string, number][] = [
  ...["1 + 1 + 1", "9 − 9 × 1", "8 ÷ 2 ÷ 2", "(2 + 2) ÷ 4", "96 ÷ (4 × 6) + 5"],
  ...["9999 − 9998 ÷ 2", "1234 × 12 + 9", "7 × (100 − 98)", "2 × 3 × 4 × 5", "64 ÷ 8 ÷ 4 ÷ 2"],
  ...["12 ÷ (8 − 6 − 1)", "1000 ÷ (5 × 5) × 2"],
].map((t): [string, number] => [t, 6]);
OWN.push(
  ["1 + □ = 2", 1],
  ["□ + 0 = 5", 1],
  ["99 + □ = 99", 1],
  ["100 + □ = 900", 3],
  ["□ × 1 = 1", 4],
  ["□ − 0 = 1", 4],
  ["9 − □ = 0", 4],
  ["9999999 − □ = 1", 6],
  ["144 ÷ □ = 12", 4],
  ["1/2 = □/4", 4],
  ["50/100 = 1/□", 6],
  ["#compare:1:2", 3],
  ["#compare:1/2:1/2", 4],
  ["#compare:1/2:1/2", 7],
  ["#compare:3/4:3/4", 5],
  ["#compare:7:7", 3],
  ["#compare:1000:1000", 3],
  ["#compare:0,5:0,5", 6],
  ["#round:85:1000", 4],
  ["9999999 ÷ □ = 1", 6],
  ["#compare:999:998", 3],
  ["#compare:1/2:1/4", 4],
  ["#compare:9/10:1/10", 6],
  ["#compare:0,1:1", 6],
  ["1²", 7],
  ["2^5", 7],
  ["√1", 7],
  ["∛1", 7],
  ["0 − 1", 7],
  ["−1 − (−1)", 7],
  ["0,1 × 10", 6],
  ["0,1 × 0,1", 7],
  ["0,9 ÷ 9", 7],
  ["0,1 ÷ 1000", 7],
  ["#round:5:1000", 4],
  ["#round-decimal:0,01:1", 7],
  ["#simplify:1/2", 7],
  ["#simplify:143/144", 7],
  ["#units:1:kg-g", 4],
  ["#units:1000:g-kg", 4],
  ["#units:0,001:km-m", 6],
  ["#units:1,0:kg-g", 6],
  ["#time:1:week-day", 3],
  ["#time:9999:min-s", 5],
  ["#perimeter-triangle:1:1:1", 4],
  ["#area-square:1", 6],
  ["#area-triangle:1:1", 7],
  ["#volume:1:1:1", 6],
  ["#hcf:1:1", 7],
  ["#lcm:997:991", 7],
  ["#story-join:1:0:altogether", 1],
  ["#story-take:20:20:left", 1],
  ["#story-more:9:9:more", 2],
  ["#story-groups:1:1:altogether", 4],
  ["#story-share:12:12:each", 4],
  ["#story-pack:3:4:groups", 5],
);

describe("the example and the hints, for small, big and odd questions too", () => {
  for (const [text, grade] of OWN)
    it(`${text} (Grade ${grade})`, () => {
      const sum = sumOf(text, grade);
      const s = support(sum, grade);
      if (!s.ok) throw new Error(s.why);
      for (const m of [en, af])
        for (let seed = 1; seed <= 25; seed++) {
          const ex = workedExample(sum, s.family, grade, seededRng(seed), m);
          expect(ex.steps.length).toBeGreaterThan(0);
          for (const step of ex.steps) {
            expect(step.say.trim()).not.toBe("");
            expect(step.say).not.toMatch(/undefined|NaN|Infinity/);
          }
          if (!ex.sum) continue;
          expect(support(ex.sum, grade)).toEqual({ ok: true, family: s.family });
          expect(writeSum(ex.sum, "of")).not.toBe(writeSum(sum, "of"));
          expect(isMore(ex.sum)).toBe(true);
          // Never ends on the child's own answer; < > = has only three.
          if (sum.kind !== "compare") expect(solve(ex.sum)).not.toEqual(solve(sum));
        }
      // No hint names the answer, unless that number is in the question itself.
      const x = solve(sum);
      const inner = x.kind === "story" ? x.inner : x;
      const answer = inner.kind === "whole" ? inner.n : inner.kind === "remainder" ? inner.q : null;
      if (answer === null) return;
      const own: string[] =
        flat(showSum(sum, "of"))
          .replace(/ (?=\d{3})/g, "")
          .match(/\d+/g) ?? [];
      for (const m of [en, af]) {
        const h = startHint(sum, s.family, m);
        const said = flat(`${h.say} ${h.show ?? ""}`).replace(/ (?=\d{3})/g, "");
        if (!own.includes(String(answer)))
          expect<string[]>(said.match(/\d+/g) ?? []).not.toContain(String(answer));
      }
    });
});

describe("hints say only what the wrong answer shows for certain", () => {
  it.each([
    ["3 + 4 × 2", 6, "14", "order"],
    ["10 − 3 + 2", 6, "5", "general"],
    ["□ − 350 = 275", 4, "75", "opposite"],
    ["2/3 = □/12", 4, "11", "same_times"],
    ["#round:347:10", 4, "340", "nearer"],
    ["#round:347:10", 4, "300", "general"],
    ["8²", 7, "16", "times_itself"],
    ["√36", 7, "18", "times_itself"],
    ["4 − 9", 7, "5", "minus"],
    ["#simplify:12/18", 7, "6/9", "further"],
    ["#simplify:12/18", 7, "3/4", "general"],
    ["#area-triangle:5:7", 7, "35", "half"],
    ["#area-rectangle:8:5", 6, "26", "around"],
    ["#perimeter-rectangle:8:5", 4, "40", "around"],
    ["#hcf:4:6", 7, "12", "both_lists"],
    ["#units:3:km-m", 4, "3", "unit"],
    ["#story-take:20:5:left", 3, "+ 25", "story"],
    ["#story-take:20:5:left", 3, "− 25", "sign"],
    ["#compare:3/4:5/8", 5, "<", "general"],
    // The right number, by counting on or with another sum: only then is the number called right.
    ["#story-more:35:12:more", 3, "+ 23", "story_sign"],
    ["#story-more:35:12:more", 3, "+ 47", "story"],
    ["#story-groups:6:4:altogether", 4, "+ 24", "story_sign"],
    ["#story-more:35:12:more", 4, "÷ 2 r 11", "story"],
    ["#story-more:35:12:more", 4, "÷ 2,9", "story"],
    ["9 − 4", 7, "−5", "minus"],
    ["9 − 4", 7, "−13", "general"],
    ["9 − 4", 7, "13", "sign"],
    ["#units:3000:g-kg", 6, "3000", "unit"],
    ["#units:45:g-kg", 6, "45", "unit"],
    ["#units:3000:g-kg", 6, "3,5", "general"],
  ])("%s answered %s", (t, g, a, kind) =>
    expect(mark(t, g, a)).toMatchObject({ status: "wrong", hint: { kind } }),
  );
  it("the right number with the wrong sum is not right; a missing sign is unreadable", () => {
    expect(mark("#story-more:8:4:more", 3, "+ 4").status).toBe("wrong");
    expect(mark("#story-more:8:4:more", 3, "4").status).toBe("unreadable");
    expect(mark("#story-more:8:4:more", 3, "− ").status).toBe("unreadable");
    expect(mark("4 − 9", 7, "--5").status).toBe("unreadable");
    expect(mark("#compare:3:5", 3, "<=").status).toBe("unreadable");
  });
  it("the boxes never tell that a story leaves something over", () => {
    expect(answerKind(sumOf("#story-pack:26:4:groups", 5), 5)).toBe("story");
    expect(answerKind(sumOf("#story-pack:28:4:groups", 5), 5)).toBe("story");
  });
  it("nor that a Grade 7 answer is below 0; before Grade 7 there is no minus box", () => {
    for (const t of ["9 − 4", "4 − 9"]) expect(answerKind(sumOf(t, 7), 7)).toBe("integer");
    expect(answerKind(sumOf("9 − 4", 6), 6)).toBe("whole");
    expect(mark("9 − 4", 7, "5").status).toBe("right");
    expect(mark("9 − 9", 7, "−0").status).toBe("right");
    expect(mark("9 − 4", 7, "−").status).toBe("unreadable");
  });
  it("nor whether a smaller unit fills a whole number of the bigger one", () => {
    for (const g of [6, 7]) {
      expect(answerKind(sumOf("#units:3000:g-kg", g), g)).toBe("decimal");
      expect(answerKind(sumOf("#units:3500:g-kg", g), g)).toBe("decimal");
      for (const a of ["3", "3,0", "3,000"])
        expect(mark("#units:3000:g-kg", g, a).status).toBe("right");
    }
    // Before decimals, and from a whole number of the bigger unit, every answer is whole.
    expect(answerKind(sumOf("#units:3000:g-kg", 4), 4)).toBe("whole");
    expect(answerKind(sumOf("#units:3:kg-g", 7), 7)).toBe("whole");
  });
  it("the hint for the right number with another sum says so, and never names a sign", () => {
    for (const l of ["en", "af"]) {
      const { story_sign: say } = homeworkMessagesFor(l).hint;
      expect(say).toMatch(l === "en" ? /number is right/ : /getal is reg/);
      expect(say).not.toMatch(/[+−×÷]|subtract|add|minus|trek|tel/i);
    }
  });
  it("every hint has words in both languages", () => {
    const hints = [
      ...["order", "opposite", "nearer", "times_itself", "minus", "further", "half"],
      ...["around", "both_lists", "same_times", "unit", "story", "story_sign", "general"],
    ] as const;
    for (const l of ["en", "af"])
      for (const k of hints)
        expect((homeworkMessagesFor(l).hint as unknown as Record<string, string>)[k]).toBeTruthy();
  });
});

describe("a repeat within one visit (LE6.18)", () => {
  it("two different sums of one kind; not two tries on one sum, not two kinds", () => {
    let v = wrongTry({}, "round", "#round:347:10");
    v = wrongTry(v, "round", "#round:347:10");
    v = wrongTry(v, "steps", "3 + 4 × 2");
    expect(isRepeat(v, "round")).toBe(false);
    v = wrongTry(v, "round", "#round:58:10");
    expect(isRepeat(v, "round")).toBe(true);
    expect(isRepeat(v, "steps")).toBe(false);
    expect(isRepeat(v, "toString")).toBe(false);
  });
});

describe("one list for a grown-up and for the screens", () => {
  it("every kind has a plain name in both languages", () => {
    for (const l of ["en", "af"])
      for (const f of Object.keys(FAMILIES) as Family[])
        expect(homeworkKindsFor(l).about[f]).toBeTruthy();
  });
  it("a grown-up is not promised more than the grade gets", () => {
    const lines = (l: string, g: number) => familiesFor(g).map((f) => homeworkKindsFor(l).about[f]);
    expect(lines("en", 6)).toContain("Multiplying decimals by 10 and 100");
    expect(lines("en", 6)).not.toContain("Multiplying decimals");
    expect(lines("en", 7)).toContain("Multiplying decimals");
    expect(lines("en", 7).join()).toMatch(
      /Dividing decimals by 1 to 9 .*, and by 10, 100 and 1 000/,
    );
    expect(lines("af", 7).join()).toMatch(/Desimale deur 1 tot 9 .*, en deur 10, 100 en 1 000/);
    expect(lines("af", 3)).toContain("Eenvoudige woordsomme met één stap");
    expect(lines("en", 3)).toContain("Changing weeks into days");
    for (const [l, few, all] of [
      ["en", /units of time/i, "Changing units of time into smaller ones, like hours into minutes"],
      ["af", /eenhede van tyd/i, "Eenhede van tyd na kleiner eenhede omskakel, soos ure na minute"],
    ] as const) {
      expect(lines(l, 3).join()).not.toMatch(few);
      expect(lines(l, 4)).toContain(all);
      expect(new Set(lines(l, 6)).size).toBeLessThan(new Set(lines(l, 7)).size);
    }
    expect(lines("af", 6)).not.toContain("Desimale vermenigvuldig");
    expect(lines("en", 6)).not.toContain("Area of triangles");
  });
  it("Afrikaans: vermenigvuldig, and no word order that is not Afrikaans", () => {
    expect(homeworkKindsFor("af").undo("×")).toContain("vermenigvuldig");
    expect(homeworkKindsFor("af").undo("×")).not.toContain("gemaal");
    expect(JSON.stringify(homeworkParentFor("af"))).not.toContain("geen gesels");
  });
  it("signs grow with the grade; the box and = are there from Grade 1", () => {
    expect(signsFor(1, "of")).toEqual(["+", "−", "□", "="]);
    expect(signsFor(5, "of")).not.toContain("(");
    expect(signsFor(6, "of")).toContain("(");
    expect(signsFor(7, "of")).toContain("√");
  });
  it("a lesson only for the child's own grade and its numbers", () => {
    const skills = (t: string, g: number) => {
      const sum = sumOf(t, g);
      const s = support(sum, g);
      return s.ok ? lessonSkills(sum, s.family, g) : null;
    };
    expect(skills("2 + 3", 1)).toEqual(["ADD1-TO5"]);
    expect(skills("8 + 3", 1)).toEqual([]);
    expect(skills("3 + 4 × 2", 7)).toEqual(["OPS7-ORDER"]);
    expect(skills("3 + 4 × 2", 6)).toEqual([]);
  });
});

describe("any numbers at all: the helper refuses kindly or helps, and never breaks", () => {
  for (let grade = 1; grade <= 7; grade++)
    it(`Grade ${grade}`, () => {
      const rng = seededRng(grade);
      const int = (n: number) => Math.floor(rng() * n);
      const n = () => int(10 ** (1 + int(5)));
      const d = () => `${int(100)},${int(1000)}`;
      const shapes: (() => string)[] = [
        () => `${n()} ${"+−×÷"[int(4)]} □ = ${n()}`,
        () => `□ ${"+−×÷"[int(4)]} ${int(30)} = ${n()}`,
        () => `${n()} ${"+−×÷"[int(4)]} ${int(20)} ${"+−×÷"[int(4)]} ${int(20)}`,
        () => `(${int(99)} ${"+−×÷"[int(4)]} ${int(20)}) ${"+−×÷"[int(4)]} ${int(20)}`,
        () => `${int(120)} ${"+−×÷"[int(4)]} □ = ${int(30)}`,
        () => `□ ${"+−×÷"[int(4)]} ${int(11)} = ${int(11)}`,
        // Two that are the same: 1/2 and 1/2, 7 and 7.
        () => {
          const x = [
            `1/${1 + int(12)}`,
            `${int(12)}/${int(12)}`,
            String(n()),
            `${int(9)},${int(99)}`,
          ][int(4)];
          return `#compare:${x}:${x}`;
        },
        () => `${int(9)}/${int(12)} = □/${int(40)}`,
        () => `${int(9)}/${int(12)} = ${int(40)}/□`,
        () => `${int(20) - 10} ${"+−"[int(2)]} (−${int(20)})`,
        () => `${d()} ${"×÷"[int(2)]} ${[10, 100, 1000, int(10)][int(4)]}`,
        () => `${d()} × ${d()}`,
        () => `${int(20)}^${int(6)}`,
        () => `${"√∛"[int(2)]}${int(200)}`,
      ];
      for (const form of formsFor(grade, "en"))
        for (const k of form.kinds)
          shapes.push(() =>
            formText(
              k.id,
              k.fields.map((f) =>
                "options" in f
                  ? f.options[int(f.options.length)].value
                  : f.keys === "whole"
                    ? String(n())
                    : f.keys === "decimal"
                      ? d()
                      : rng() < 0.5
                        ? `${int(12)}/${int(12)}`
                        : String(n()),
              ),
            ),
          );
      let helped = 0;
      for (let i = 0; i < 6000; i++) {
        const text = shapes[i % shapes.length]();
        const r = readHomework(text, grade);
        if (!r.ok) continue;
        const s = support(r.sum, grade);
        if (!s.ok) continue;
        helped++;
        expect(readHomework(writeSum(r.sum, "of"), grade), text).toEqual(r);
        const ex = workedExample(r.sum, s.family, grade, rng, en);
        if (ex.sum && ex.sum.kind !== "compare")
          expect(solve(ex.sum), `${text}: ${ex.prompt}`).not.toEqual(solve(r.sum));
        expect(startHint(r.sum, s.family, af).say, text).not.toMatch(/undefined|NaN/);
        expect(markOwn(r.sum, grade, "", en).status).toBe("unreadable");
      }
      expect(helped).toBeGreaterThan(50);
    }, 60_000);
});
