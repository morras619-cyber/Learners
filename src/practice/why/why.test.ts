/**
 * The "why" explanations (src/practice/why), checked over many random questions of every kind in the
 * question files, in both languages. A machine can say that a text is empty or untrue; only a
 * teacher can say that it is good.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "../how-to";
import { questionAtLevel, type Level } from "../levels";
import { valueOf } from "../maths/kit";
import { seededRng } from "../numbers";
import { firstMoves, freshExample, needsPicture } from "./example";
import { givesAway, readableIn } from "./gives-away";
import { exampleFaults, faultsIn } from "./check";
import { whyFor, type Asked } from "./index";
import { lawOf } from "./kinds";

type Row = { grade: number; templateKey: string; params: unknown };
const ROWS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) =>
  (
    JSON.parse(
      readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
    ) as { questions: Row[] }
  ).questions.map((q) => ({ grade, templateKey: q.templateKey, params: q.params })),
);
const plain = (t: string) => t.replace(/\u00a0/g, " ");
function* asked(times: number, only?: string) {
  let seed = 70_000;
  for (const row of ROWS.filter((r) => !only || r.templateKey === only))
    for (const lang of ["en", "af"])
      for (let i = 0; i < times; i++) {
        const level = ((i % 3) + 1) as Level;
        const g = questionAtLevel(
          row.templateKey,
          row.params,
          level,
          seededRng(++seed),
          messagesFor(lang),
        );
        const q: Asked = {
          ...g,
          templateKey: row.templateKey,
          answer: String(g.answer),
          choices: "choices" in g ? g.choices : undefined,
        };
        yield { row, lang, level, q, g, seed };
      }
}
const why = (templateKey: string, prompt: string, answer: string, lang = "en", extra = {}) =>
  plain(
    whyFor(
      {
        templateKey,
        prompt: prompt.replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0"),
        answer,
        workedStep: "",
        ...extra,
      },
      lang,
    )?.workedStep ?? "none",
  );

describe("why explanations", () => {
  it("are never empty, hidden, unfinished, untrue or wrong for one, in 99 kinds and 2 languages", () => {
    const bad: string[] = [];
    const kinds = new Set<string>();
    for (const { row, lang, q, g } of asked(6)) {
      kinds.add(row.templateKey);
      const text = whyFor(q, lang)?.workedStep ?? q.workedStep;
      const minute = g.visual?.kind === "clock" ? g.visual.minute : undefined;
      const faults = faultsIn(text, { ...q, minute, af: lang === "af" });
      if (faults.length) bad.push(`${row.templateKey} ${faults}: ${q.prompt} => ${text}`);
      if (/undefined|NaN|\.\.(?!\.)|, \.|  /.test(plain(text))) bad.push(text);
    }
    expect(bad).toEqual([]);
    expect(kinds.size).toBe(99);
  });

  it("the steps a child acts out hold the same words, and every sum in them is true", () => {
    let sums = 0;
    for (const { lang, q } of asked(4)) {
      const made = whyFor(q, lang);
      for (const s of made?.steps ?? []) {
        expect(made!.workedStep).toContain(s.say);
        for (const line of (s.show ?? "").split("\n").filter((x) => x.includes(" = "))) {
          const v = line.split(" = ").map((x) => valueOf(x.replace(/R(?=\d)/g, "").trim()));
          if (v.some((x) => x === null)) continue;
          sums++;
          for (const x of v) expect(x, line).toBeCloseTo(v[0]!, 9);
        }
      }
    }
    expect(sums).toBeGreaterThan(500);
  }, 60_000);

  it("the explanations that were untrue or circular (walk review H5, M9)", () => {
    expect(why("order-of-operations", "(29 + 9) × 6 = □", "228")).toMatch(
      /29 \+ 9 = 38.*38 × 6 = 228/,
    );
    expect(why("order-of-operations", "(29 + 9) × 6 = □", "228", "af")).toMatch(
      /29 \+ 9 = 38.*38 × 6 = 228/,
    );
    expect(why("subtract", "6 − 3 = □", "3")).toContain("Start at 6. Count back 3: 5, 4, 3.");
    expect(why("decimal-calc", "36 ÷ 3 = □", "12")).not.toMatch(/comma/i);
    expect(why("multiply", "716 × 69 = □", "49404")).toContain("700 + 10 + 6");
    expect(why("multiply", "716 × 69 = □", "49404")).not.toContain("710");
    expect(why("times-table", "4 × 2 = □", "8")).toContain("4 groups of 2");
    expect(why("divide", "11 ÷ 11 = □", "1", "af")).not.toMatch(/1 spronge/);
  });

  it("an answer that does not belong to the question gets no made-up reason", () => {
    for (const [key, prompt] of [
      ["add", "2 + 3 = □"],
      ["multiply", "4 × 5 = □"],
      ["order-of-operations", "2 + 3 × 4 = □"],
    ])
      expect(why(key, prompt, "999")).not.toContain("999");
  });
});

type AskedRow = ReturnType<typeof asked> extends Generator<infer T> ? T : never;
const settingOf = (x: AskedRow) => ({
  own: { prompt: x.q.prompt, answer: x.q.answer, choices: x.q.choices, says: [] },
  params: x.row.params,
  grade: x.row.grade,
  rng: seededRng(x.seed + 9),
  m: messagesFor(x.lang),
  h: howToMessagesFor(x.lang),
});
const example = (x: AskedRow) =>
  freshExample(x.row.templateKey, settingOf(x), x.level, x.q, x.lang);

describe("the example for a kind without a lesson of its own", () => {
  it("number laws: always the law of the child's own question (H4)", () => {
    const laws = new Set<string>();
    for (const x of asked(60, "number-properties")) {
      const { mq } = messagesFor(x.lang);
      const own = lawOf(x.q, mq);
      const ex = example(x);
      if (!own || !ex) continue;
      laws.add(own.law);
      expect(ex.prompt).not.toBe(x.q.prompt);
      // The law can be read from the example's calculation: brackets, 0, 1, or a sum of parts.
      const given = plain(ex.prompt);
      const said = plain(ex.steps.map((s) => s.say).join(" "));
      if (own.law === "regroup") expect(given).toContain("(");
      else expect(given).not.toContain("(");
      if (own.law === "zero") expect(given).toMatch(/(^|\D)0(\D|$)/);
      if (own.law === "split") expect(said).toMatch(/× \d+ \+ \d+ ×/);
      if (own.law === "swap") expect(said).not.toMatch(/× \d+ \+ \d+ ×/);
      expect(given).toContain(own.op);
    }
    expect(laws.size).toBeGreaterThan(3);
  }, 60_000);

  it("never ends in the child's answer, and dividing never ends in 1 (M9)", () => {
    for (const key of ["divide", "decimal-calc", "fraction-of", "order-of-operations", "add"])
      for (const x of asked(8, key)) {
        const ex = example(x);
        if (!ex) continue;
        expect(ex.prompt).not.toBe(x.q.prompt);
        if (key !== "divide") continue;
        const [a, b] = plain(ex.prompt)
          .split(" = ")[0]
          .split(" ÷ ")
          .map((n) => +n.replace(/ /g, ""));
        expect(a / b, ex.prompt).toBeGreaterThan(1);
        expect(a / b).not.toBe(Number(x.q.answer));
      }
  }, 60_000);
});

it("the checker sees the faults it is meant to see", () => {
  const f = (text: string, prompt: string, answer: string) =>
    faultsIn(text, { templateKey: "x", prompt, answer });
  expect(f("Count in order: 6 − 3 = 3", "6 − 3 = □", "3")).toContain("circular");
  expect(f("Brackets first. Then finish: the answer is 228.", "(29 + 9) × 6 = □", "228")).toContain(
    "hidden",
  );
  expect(f("Take 2 + 3 = 6. So 6.", "2 + 4", "6")).toContain("false");
  expect(f("1 year(s) is 12 months.", "x", "12")).toContain("plural");
  expect(f("Work without the comma: 36 ÷ 3 = 12.", "36 ÷ 3 = □", "12")).toContain("false");
});

describe("explanations the independent review of 26 December 2026 found untrue or empty", () => {
  it.each([
    ["00:20", "12:20 a.m.", "00 hours is the start of the day. We say 12 a.m.: 12:20 a.m."],
    ["12:40", "12:40 p.m.", "12 p.m. is noon"],
    ["22:05", "10:05 p.m.", "after noon"],
    ["23:30", "11:30 p.m.", "after noon"],
    ["09:25", "9:25 a.m.", "before noon"],
  ])("%s: the words fit the hour", (from, to, says) => {
    const prompt = `Write ${from} as a.m. or p.m. time.`;
    const text = why("time-24h", prompt, to);
    expect(text).toContain(says);
    expect(faultsIn(text, { templateKey: "time-24h", prompt, answer: to })).toEqual([]);
  });

  it("zero, the shapes with four sides, and an octagon", () => {
    expect(why("number-names", "How do we write 0 in words?", "zero")).toBe(
      "0 means nothing at all. We say zero.",
    );
    const shape = (key: string, answer: string) =>
      why("name-shape", "What is the name of this shape?", answer, "en", {
        visual: { kind: "shape", shape: key },
      });
    expect(shape("parallelogram", "parallelogram")).toContain("Both pairs of opposite sides");
    expect(shape("rhombus", "rhombus")).toContain("All 4 sides are equal");
    // CAPS Mathematics Grades 7-9 (2011), PDF page 50: "only one pair of opposite sides parallel".
    expect(shape("trapezium", "trapezium")).toContain(
      "Only one pair of opposite sides is parallel",
    );
    expect(shape("kite", "kite")).toContain("next to each other");
    expect(shape("octagon", "octagon")).toContain("8 straight sides is an octagon");
  });

  it("powers: written so many times, never multiplied so many times", () => {
    expect(why("exponents", "2⁴ = ?", "16")).toBe(
      "The small 4 says: write 2 four times and multiply. 2 × 2 × 2 × 2 = 16.",
    );
    expect(why("squares-cubes", "4³ = □", "64")).toContain("4 is written three times");
    expect(why("squares-cubes", "∛125 = □", "5")).toContain("5 × 5 × 5 = 125");
    expect(why("powers-mixed", "√36 + 2 = □", "8")).toContain("√36 = 6, because 6 × 6 = 36");
  });

  it("says how: rounding, patterns, shapes that stand for numbers, dividing in parts", () => {
    expect(why("round-off", "Round 909 069 off to the nearest 100.", "909100")).toContain(
      "Halfway is 909 050. 909 069 is past halfway, so it is closer to 909 100.",
    );
    expect(why("round-off", "Round 35 off to the nearest 10.", "40")).toContain("exactly halfway");
    const next = "What number comes next?\n";
    expect(why("number-pattern", `${next}95, 85, 75, 65, □`, "55")).toContain("65 − 10 = 55");
    expect(why("number-pattern", `${next}21, 42, 84, □`, "168")).toContain("84 × 2 = 168");
    expect(why("number-pattern", `${next}9, 11, 14, 18, □`, "23")).toContain("18 + 5 = 23");
    expect(why("puzzle.code-breaker", "x\n★ + ★ = 34\n★ + ▲ = 43\nWhat number is ▲?", "26")).toBe(
      "2 ★ make 34, so one ★ is 34 ÷ 2 = 17. That leaves this for ▲: 43 − 17 = 26.",
    );
    expect(why("divide", "146 ÷ 2 = □", "73")).not.toContain("left. That is");
  });

  it("the checker sees them too", () => {
    const at = (text: string, templateKey: string, prompt: string, answer: string) =>
      faultsIn(text, { templateKey, prompt, answer });
    const write = "Write 22:05 as a.m. or p.m. time.";
    expect(at("It is before noon: 10:05 p.m.", "time-24h", write, "10:05 p.m.")).toContain("false");
    const zero = "How do we write 0 in words?";
    expect(at("Count to 0 aloud: . We say zero.", "number-names", zero, "zero")).toContain("empty");
    expect(at("One part is 1 learners: 1.", "pie-chart", "How many?", "1")).toContain("plural");
    expect(at("So it is a octagon.", "name-shape", "Name?", "octagon")).toContain("plural");
    expect(at("Count: 1, 2, 3, 4. A kite.", "name-shape", "Name?", "kite")).toContain("unfinished");
    expect(at("2 is multiplied 3 times. 2 × 2 × 2 = 8.", "exponents", "2³", "8")).toContain(
      "false",
    );
  });

  it("Afrikaans: never English 'so' for 'dus'", () => {
    const file = readFileSync("src/i18n/why-af.ts", "utf8");
    expect(file).not.toMatch(/\bSo (is|dit|hulle|gaan|die|\$)|, so /);
  });
});

describe("no example holds the child's own answer (H4)", () => {
  it.each([
    ["Faces 6, edges 12.", "12", "solid-properties"],
    ["Write 0,5 as a fraction.", "0,5", "fraction-decimal-percent"],
    ["50% is 50 out of 100.", "1/2", "fraction-decimal-percent"],
    ["4 × 4 × 4 = 64.", "64", "squares-cubes"],
    ["What is 3²?", "3²", "exponents"],
    ["There are 1\u00a0200.", "1200", "add"],
    ["Say them in order: Thursday, Friday.", "Friday", "calendar"],
  ])("sees it in: %s", (text, answer, templateKey) => {
    expect(givesAway([text], { templateKey, answer })).toBe(true);
  });
  it("but 12 is not in 112, 3/12 or 12,5, and 3² is not in 3²⁴", () => {
    expect(givesAway(["112, 3/12, 12,5, 1 200"], { templateKey: "add", answer: "12" })).toBe(false);
    expect(givesAway(["3²⁴"], { templateKey: "exponents", answer: "3²" })).toBe(false);
  });

  it("in any kind, in both languages; and what is left without one never says it either", () => {
    let none = 0;
    let all = 0;
    for (const x of asked(4)) {
      const own = { templateKey: x.row.templateKey, answer: x.q.answer };
      const ex = example(x);
      all++;
      if (ex) expect(givesAway(readableIn(ex), own), `${x.q.prompt} | ${ex.prompt}`).toBe(false);
      else {
        none++;
        const said = firstMoves(own.templateKey, settingOf(x), x.q, x.lang).map((s) => s.say);
        expect(givesAway(said, own), said.join(" ")).toBe(false);
      }
    }
    expect(none / all).toBeLessThan(0.05);
  }, 120_000);

  it("asks for the same: the same rounding unit, the same way round with exponents, another solid", () => {
    const unit = (t: string) => plain(t).split(" the nearest ")[1] ?? plain(t).split("naaste ")[1];
    for (const x of asked(20, "round-off")) {
      const ex = example(x);
      if (ex) expect(unit(ex.prompt)).toBe(unit(x.q.prompt));
    }
    for (const x of asked(20, "exponents")) {
      const ex = example(x);
      if (ex) expect(ex.prompt.includes("×")).toBe(x.q.prompt.includes("×"));
    }
    for (const x of asked(20, "solid-properties")) {
      const ex = example(x);
      const solids = messagesFor(x.lang).mq.solidName;
      if (ex && x.q.prompt.includes(solids.cube))
        expect(ex.prompt).not.toContain(solids.rectangularPrism);
    }
  });

  it("the same sentence with another picture or other choices may be an example (M14)", () => {
    for (const key of ["name-shape", "compare-fractions", "perimeter"])
      expect([...asked(6, key)].filter((x) => example(x)).length, key).toBeGreaterThan(6);
  });
});

describe("second review of 26 December 2026", () => {
  const visualOf = (ex: { steps: { scene: { kind: string } }[] }) =>
    ex.steps.some((s) => s.scene.kind !== "lines");
  it("an example shows the picture or the choices its words are about, and asks for the same (N1, N3)", () => {
    let seen = 0;
    for (const x of asked(4)) {
      if (howToLesson(x.row.templateKey, settingOf(x))) continue;
      const ex = example(x);
      if (!ex) continue;
      seen++;
      const told = whyFor(x.q, x.lang)?.workedStep ?? x.g.workedStep;
      expect(exampleFaults(ex, x.q, told), `${x.q.prompt} | ${ex.prompt}`).toEqual([]);
      if (needsPicture(x.q.visual)) expect(visualOf(ex), ex.prompt).toBe(true);
    }
    expect(seen).toBeGreaterThan(2000);
  }, 180_000);

  it("a number square stays a square of three rows, not one line of numbers", () => {
    let seen = 0;
    for (const x of asked(4)) {
      if (x.row.templateKey !== "puzzle.number-square") continue;
      const steps = example(x)?.steps ?? [];
      expect(steps.length).toBeGreaterThan(0);
      for (const { scene } of steps) {
        if (scene.kind !== "lines") throw new Error(scene.kind);
        expect(scene.lines.length).toBeGreaterThan(0);
        if (scene.lines.length === 3 && scene.lines[0].length === 5) seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it("the checker sees a missing picture, missing choices and another task", () => {
    const ex = (prompt: string, say: string, kind = "lines") => ({
      prompt,
      steps: [{ say, scene: { kind } }],
    });
    const f = (e: ReturnType<typeof ex>, templateKey: string, prompt: string, told = "") =>
      exampleFaults(e, { templateKey, prompt }, told);
    const sides = "How many straight sides does this shape have?";
    expect(f(ex(sides, "Count: 1, 2, 3."), "count-sides", sides)).toEqual(["picture"]);
    expect(f(ex(sides, "Count: 1, 2, 3.", "visual"), "count-sides", sides)).toEqual([]);
    const bigger = "Which fraction is bigger?";
    expect(f(ex(bigger, "3/4."), "compare-fractions", bigger)).toEqual(["choices"]);
    expect(f(ex(`${bigger}\n1/4 or 3/4`, "3/4."), "compare-fractions", bigger)).toEqual([]);
    expect(f(ex("0,2 + 0,3 = ?", "x"), "decimal-calc", "1,5 × 10 = ?")).toEqual(["task"]);
    expect(
      f(ex("Which day comes after Monday?", "x"), "calendar", "Which day comes before Friday?"),
    ).toEqual(["task"]);
    expect(
      f(
        ex("Sipho has 3 and gets 4.", "They come together, so we add."),
        "word-problem",
        "9 sweets are shared.",
        "Give everyone 1: that round uses 3.",
      ),
    ).toEqual(["task"]);
  });

  it("the checker sees a wrong count of hours, and a reason that fits another choice too (N2, N6)", () => {
    const party = {
      templateKey: "time-passed",
      prompt: "A party starts at eight o'clock and ends at eleven o'clock.",
      answer: "3 hours",
    };
    const names = "Count each hour that goes by: eight o'clock, nine o'clock. That makes 3 hours.";
    expect(faultsIn(names, party)).toContain("false");
    const list = "nine o'clock 1, ten o'clock 2, eleven o'clock 3";
    expect(faultsIn(`Count each hour that goes by: ${list}. That makes 3 hours.`, party)).toEqual(
      [],
    );
    const shape = { templateKey: "name-shape", prompt: "What is this?", answer: "rectangle" };
    expect(faultsIn("It has 4 sides and 4 square corners: a rectangle.", shape)).toContain("both");
  });

  it("hours, sharing, breaking up and units say how (N2, N5, N7, N8)", () => {
    const says = (lang: string) =>
      [...asked(12, "word-problem")]
        .filter((x) => x.lang === lang && x.row.grade >= 3 && /shared|gelykop/.test(x.q.prompt))
        .map((x) => plain(whyFor(x.q, lang)!.workedStep));
    for (const t of says("en")) expect(t).toMatch(/Give each child 1.*each child gets \d+\.$/);
    for (const t of says("af")) expect(t).toMatch(/Gee elke kind 1.*kry elke kind \d+\.$/);
    expect(why("subtract", "20 − 10 = □", "10")).toBe("Take 10 away once: 20 − 10 = 10.");
    for (const x of asked(6, "equivalent-fraction"))
      if (/\d\/\d/.test(x.q.prompt))
        expect(plain(whyFor(x.q, x.lang)!.workedStep)).toMatch(/^\d+ ÷ \d+ = \d+\. /);
    expect(
      why("convert-units", "Fill in.\n3 1/4 kg = □ g", "3250", "en", {
        workedStep: "1 kg = 1\u00a0000 g, so 3 × 1\u00a0000 + 1/4 × 1\u00a0000 = 3\u00a0250.",
      }),
    ).toMatch(/3 000 g.*1 000 ÷ 4 = 250.*3 000 \+ 250 = 3 250\.$/);
    expect(why("add", "50 + 589 = □", "639")).toContain("Nothing is added to 500 and 9");
  });

  it("'Show me how' is never empty: without an example, the first steps of the question itself", () => {
    const quick: Record<string, RegExp> = {
      "number-neighbours": /Start at 0 and count one on/,
      "count-sides": /Go round the shape/,
      "count-objects": /Touch each picture once/,
    };
    let steps = 0;
    for (const x of asked(6)) {
      const first = firstMoves(x.row.templateKey, settingOf(x), x.q, x.lang);
      expect(first.length, x.q.prompt).toBeGreaterThan(0);
      const own = { templateKey: x.row.templateKey, answer: x.q.answer };
      const said = first.map((s) => s.say);
      expect(givesAway(said, own), `${x.q.prompt} | ${said.join(" ")}`).toBe(false);
      if (needsPicture(x.q.visual)) expect(visualOf({ steps: first })).toBe(true);
      steps++;
      const says = quick[x.row.templateKey];
      const zero =
        x.q.prompt === "What is 1 more than 0?" || x.row.templateKey !== "number-neighbours";
      if (says && x.lang === "en" && zero && x.q.visual?.kind !== "bundles")
        expect(said.join(" ")).toMatch(says);
    }
    expect(steps).toBeGreaterThan(5000);
  }, 180_000);

  it("no English in the Afrikaans first steps", () => {
    for (const x of asked(6)) {
      if (x.lang !== "af") continue;
      const said = firstMoves(x.row.templateKey, settingOf(x), x.q, "af").map((s) => s.say);
      expect(said.join(" ")).not.toMatch(/\b(the|count|then|how many|of the)\b/i);
    }
  }, 120_000);
});
