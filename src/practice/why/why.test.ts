/**
 * The "why" explanations (src/practice/why), checked over many random questions of every kind in the
 * question files, in both languages. A machine can say that a text is empty or untrue; only a
 * teacher can say that it is good.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { questionAtLevel, type Level } from "../levels";
import { valueOf } from "../maths/kit";
import { seededRng } from "../numbers";
import { freshExample } from "../show-me-how";
import { faultsIn } from "./check";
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

describe("the example for a kind without a lesson of its own", () => {
  const example = (x: ReturnType<typeof asked> extends Generator<infer T> ? T : never) => {
    const m = messagesFor(x.lang);
    return freshExample(
      x.row.templateKey,
      {
        own: { prompt: x.q.prompt, answer: x.q.answer, choices: x.q.choices, says: [] },
        params: x.row.params,
        grade: x.row.grade,
        rng: seededRng(x.seed + 9),
        m,
        h: howToMessagesFor(x.lang),
      },
      x.level,
      x.q,
      x.lang,
    );
  };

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
