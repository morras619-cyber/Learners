/**
 * One rule for every example behind "Show me how" (like.ts): the same task, as hard, no giveaway.
 * Every run makes the same questions, so that it never fails by chance. To look at other ones:
 *
 *   LIKE_SEED=123 npx vitest run --project unit src/practice/why/like.test.ts
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { beginAf } from "@/i18n/begin-af";
import { beginEn } from "@/i18n/begin-en";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "../how-to";
import { actsFor } from "../how-to/act";
import { LEVELS, paramsForLevel, questionAtLevel, type Level } from "../levels";
import { seededRng } from "../numbers";
import { brokenLines, faultsIn } from "./check";
import { firstMoves, freshExample } from "./example";
import { readableIn } from "./gives-away";
import { whyFor } from "./index";
import { asHard, twoNames, unlike, type Shown } from "./like";

const SEED = Number(process.env.LIKE_SEED) || 20261226;
type Row = { grade: number; templateKey: string; params: unknown };
const ROWS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) =>
  (
    JSON.parse(
      readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
    ) as { questions: Row[] }
  ).questions.map((q) => ({ grade, templateKey: q.templateKey, params: q.params })),
);
const plain = (t: string) => t.replace(/\u00a0/g, " ");

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/**
 * Tiny sums that have no other example that is as hard. Worked out here from the settings alone, by
 * writing down every sum the app can ask with them; nothing of like.ts or example.ts is used.
 *
 * - 5 + 5: another two equal numbers, on the same side of ten, whose sums do not say 10.
 * - R5 + R5: two other prices that also make a new ten, with another total.
 *
 * Returns what the child adds, or null: there is one that is as hard.
 */
function noEqual(key: string, params: unknown, prompt: string): number[] | null {
  if (key !== "repeated-addition" && key !== "money") return null;
  const own = [...plain(prompt).matchAll(/\d+/g)].map((x) => Number(x[0]));
  const total = own.reduce((a, b) => a + b, 0);
  const every: number[][] = LEVELS.flatMap((level) => {
    if (key === "money") {
      const p = paramsForLevel(key, params, level) as { max: number; change: boolean };
      const prices = range(1, Math.floor(p.max / 2));
      return p.change ? [] : prices.flatMap((a) => prices.map((b) => [a, b]));
    }
    const p = paramsForLevel(key, params, level) as Record<"maxTotal" | "maxGroups", number> & {
      sizes: number[];
    };
    return p.sizes.flatMap((size) =>
      range(2, Math.min(p.maxGroups, Math.floor(p.maxTotal / size))).map((n) =>
        Array<number>(n).fill(size),
      ),
    );
  });
  // Change: something else is asked, and there is always more than one way to pay.
  if (key === "money" && own.length !== 2) return null;
  const other = every.some((sum) => {
    const all = sum.reduce((a, b) => a + b, 0);
    if (key === "money")
      return (
        all !== total &&
        !sum.includes(total) &&
        (sum[0] % 10) + (sum[1] % 10) >= 10 === (own[0] % 10) + (own[1] % 10) >= 10
      );
    // Counting on by 5 to 15 says 10 on the way.
    const said = [sum.length, ...sum.map((n, i) => n * (i + 1))];
    return (
      (sum.length === 2) === (own.length === 2) &&
      all >= 10 === total >= 10 &&
      !said.includes(total)
    );
  });
  return other ? null : own;
}

/** A child's question with the help the app would give for it. */
function* helped(times: number, only?: (row: Row) => boolean) {
  let seed = SEED;
  for (const row of ROWS.filter((r) => !only || only(r)))
    for (const lang of ["en", "af"])
      for (let i = 0; i < times; i++) {
        const level = ((i % 3) + 1) as Level;
        const m = messagesFor(lang);
        const key = row.templateKey;
        const g = questionAtLevel(key, row.params, level, seededRng(++seed), m);
        const q = {
          ...g,
          answer: String(g.answer),
          choices: "choices" in g ? g.choices : undefined,
        };
        const setting = {
          own: {
            prompt: q.prompt,
            answer: q.answer,
            choices: q.choices,
            says: g.facts.kind === "steps" ? g.facts.steps.map((s) => s.say) : [],
            visual: q.visual,
          },
          params: row.params,
          grade: row.grade,
          rng: seededRng(seed + 9),
          m,
          h: howToMessagesFor(lang),
        };
        const lesson = howToLesson(key, setting);
        const example = lesson ? null : freshExample(key, setting, level, q, lang);
        const at = `seed ${SEED}, ${key} grade ${row.grade} ${lang}: ${plain(q.prompt)} => ${q.answer}`;
        yield {
          key,
          params: row.params,
          grade: row.grade,
          lang,
          m,
          q,
          setting,
          lesson,
          example,
          at,
        };
      }
}

describe("an example for the child's own question", () => {
  it("is the same task, as hard, and no giveaway, in every kind and both languages", () => {
    const bad: string[] = [];
    // There is one that is as hard, but the app showed an easier one: a few, not a habit.
    const easier: string[] = [];
    // The drafted lessons choose their own numbers, so they are counted on their own.
    const easierLessons: string[] = [];
    // There is none that is as hard: left out of the count, and looked at on their own.
    const none: number[][] = [];
    let taught = 0;
    let seen = 0;
    // Every new drafted lesson takes questions out of `seen`: so eighteen of each row, not six.
    for (const x of helped(18)) {
      if (x.lesson) {
        taught++;
        if (!asHard(x.key, x.setting.own, x.lesson))
          easierLessons.push(`${x.at} -> ${x.lesson.prompt}`);
        continue;
      }
      if (!x.example) continue;
      seen++;
      const wrong = unlike(x.key, x.q, x.example.asked, readableIn(x.example), x.m);
      const line = `${wrong} ${x.at} -> ${plain(x.example.prompt)}`;
      if (wrong.some((w) => w !== "easier")) bad.push(line);
      const tiny = noEqual(x.key, x.params, x.q.prompt);
      if (tiny) none.push(tiny);
      // The list is not too long: the app looked too, and found nothing that is as hard.
      if (tiny && !wrong.includes("easier")) bad.push(`there is one after all: ${line}`);
      if (!tiny && wrong.includes("easier")) easier.push(line);
      const lines = brokenLines(x.example.steps);
      if (x.example.steps.length > 8) bad.push(`too long ${x.at}`);
      if (lines.length) bad.push(`half a line ${x.at}: ${lines.join(" | ")}`);
    }
    expect(bad).toEqual([]);
    // More and more kinds have a drafted lesson: together they are still everything.
    expect(seen).toBeGreaterThan(1200);
    expect(seen + taught).toBeGreaterThan(4500);
    expect(easier.length / (seen - none.length), easier.join("\n")).toBeLessThan(0.02);
    // Left out: only sums up to ten, only a few different ones, and seldom.
    for (const sum of none)
      expect(
        sum.reduce((a, b) => a + b, 0),
        sum.join(" + "),
      ).toBeLessThanOrEqual(10);
    expect(new Set(none.map((sum) => sum.join(" + "))).size).toBeLessThanOrEqual(8);
    expect(none.length).toBeGreaterThan(0);
    // Of all questions, as `seen` shrinks with every new lesson. Before, 0.025 of `seen` was about
    // 0.0019 of all questions: the limit is not wider now.
    expect(none.length / (seen + taught)).toBeLessThan(0.0019);
    expect(easierLessons.length / taught, easierLessons.join("\n")).toBeLessThan(0.03);
  }, 240_000);

  it("ends with the child's own question, never with the answer to the example", () => {
    for (const x of helped(1)) {
      if (!x.example) continue;
      const last = x.example.steps.at(-1)!;
      expect(last.say, x.at).toMatch(/^(Now your|Nou j|Now yours)/);
      // Empty on purpose: the screen puts the child's own question there.
      expect(last.scene, x.at).toEqual({ kind: "lines", lines: [] });
    }
  }, 60_000);

  it("adding equal groups and the simplest form give the child something to do", () => {
    const kinds = new Set(["repeated-addition", "simplify-fraction"]);
    for (const x of helped(12, (r) => kinds.has(r.templateKey))) {
      if (!x.example) continue;
      if (Number(/\/(\d+)/.exec(x.example.prompt)?.[1] ?? 0) > 24) continue;
      // More than six groups stay a sum: the dots would not fit.
      if (x.example.prompt.split(" + ").length > 6) continue;
      const acts = actsFor(x.example.steps, x.grade, { yours: true });
      expect(
        acts.some((a) => a?.kind === "tap"),
        x.at,
      ).toBe(true);
    }
  });

  it("of two names both are shown; the letter of a bar is the own answer about as often as not", () => {
    const two = new Set(["odd-even", "prime-composite"]);
    for (const x of helped(10, (r) => two.has(r.templateKey))) {
      // Odd or even has a lesson by now; how-to-7.test.ts checks that it shows both.
      if (x.lesson) continue;
      expect(twoNames(x.q), x.at).not.toBeNull();
      expect(new Set(x.example!.asked.map((a) => a.answer)), x.at).toEqual(new Set(x.q.choices));
    }
    let same = 0;
    let all = 0;
    for (const x of helped(60, (r) => r.templateKey === "longest-shortest")) {
      all++;
      if (x.example!.asked[0].answer === x.q.answer) same++;
    }
    expect(same / all, `seed ${SEED}`).toBeGreaterThan(0.25);
    expect(same / all, `seed ${SEED}`).toBeLessThan(0.75);
  }, 60_000);

  it("the tasks that went wrong: HCF for HCF, × 100 for × 100, the digit in the same column", () => {
    type Made = { example: { prompt: string } | null; lesson: { prompt: string } | null };
    const say = (x: Made) => plain((x.lesson ?? x.example)?.prompt ?? "");
    let factors = 0;
    let powers = 0;
    let digits = 0;
    const kinds = new Set(["lcm-hcf", "decimal-calc", "place-value"]);
    for (const x of helped(30, (r) => kinds.has(r.templateKey))) {
      if (!x.lesson && !x.example) continue;
      const own = plain(x.q.prompt);
      if (x.key === "lcm-hcf") {
        factors++;
        expect(/HCF|GG[FD]/.test(say(x)), x.at).toBe(/HCF|GG[FD]/.test(own));
      } else if (x.key === "place-value") {
        digits++;
        const size = (t: string) => plain(t).replace(/ /g, "").length;
        expect(size(x.lesson?.answer ?? x.example!.asked[0].answer!), x.at).toBe(size(x.q.answer));
      } else if (/[×÷] 10{0,2} = |[×÷] 1 000 = /.test(own)) {
        powers++;
        expect(say(x), x.at).toMatch(/[×÷] (10{0,2}|1 000) = /);
      }
    }
    expect(Math.min(factors, powers, digits)).toBeGreaterThan(5);
  }, 120_000);
});

describe("the way to look and the last check (round 4)", () => {
  const words = (t: string) => t.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  const texts = (steps: { say: string }[]) => steps.map((s) => plain(s.say));

  it("no kind ends in the words for a kind nobody expected", () => {
    const empty = [beginEn, beginAf].flatMap((b) => b.anyKind);
    const bad = new Set<string>();
    const at12 = new Set(["place-value", "time-24h", "simple-interest", "factor-of", "ordinal"]);
    const look = (x: ReturnType<typeof helped> extends Generator<infer T> ? T : never) => {
      if (x.lesson || x.example) return;
      if (texts(firstMoves(x.key, x.setting, x.q, x.lang)).some((t) => empty.includes(t)))
        bad.add(x.at);
    };
    for (const x of helped(2)) look(x);
    // The kinds where it happened, more often.
    for (const x of helped(40, (r) => at12.has(r.templateKey))) look(x);
    expect([...bad]).toEqual([]);
  }, 240_000);

  it("every kind ends with a check that can be done; Grades 1 to 3 in ten words", () => {
    const vague = /can my answer be right|kan my antwoord reg wees|the same steps with it/;
    const bad = new Set<string>();
    for (const x of helped(3)) {
      if (!x.example) continue;
      const last = texts(x.example.steps).at(-1)!;
      if (vague.test(last)) bad.add(`${x.key} grade ${x.grade}: ${last}`);
      if (x.grade <= 3 && words(last) > 10) bad.add(`${words(last)} words, ${x.key}: ${last}`);
    }
    expect([...bad]).toEqual([]);
  }, 120_000);

  it("Grades 1 to 3 read ten words at a time in an example", () => {
    const long: string[] = [];
    for (const x of helped(4, (r) => r.grade <= 3)) {
      if (x.lesson) continue;
      const steps = x.example?.steps ?? firstMoves(x.key, x.setting, x.q, x.lang);
      expect(steps.length, x.at).toBeLessThanOrEqual(7);
      for (const t of texts(steps))
        // One sentence of its own may be a little longer; a row of numbers is counting.
        if (words(t.replace(/(?:[^\s,]+, )+\S+/g, "#")) > 14) long.push(`${x.key}: ${t}`);
    }
    expect(long).toEqual([]);
  }, 60_000);

  it("the faults of round 4 stay away", () => {
    const seen: Record<string, number> = {};
    const kinds = ["ordinal", "factor-of", "divide-remainder", "angle-type", "compare-measures"];
    for (const x of helped(12, (r) => kinds.includes(r.templateKey))) {
      // The same holds for a drafted lesson of one of these kinds.
      const made = x.lesson ?? x.example;
      if (!made) continue;
      seen[x.key] = (seen[x.key] ?? 0) + 1;
      const all = texts(made.steps).join(" ");
      const { answer = "", prompt = "" } = x.lesson ?? x.example!.asked[0];
      // Something is counted.
      if (x.key === "ordinal") expect(answer, x.at).not.toMatch(/^1\D/);
      if (x.key === "factor-of") {
        expect(x.q.answer).not.toBe("1");
        expect(all, x.at).toMatch(/Try each choice|Toets elke keuse/);
      }
      // As the child has to choose it: "211 r 8".
      if (x.key === "divide-remainder")
        expect(all, x.at).toContain(plain(`${prompt.split(" = ")[0]} = ${answer}`));
      if (x.key === "angle-type") expect(all, x.at).toMatch(/square corner|regte hoek/);
      if (x.key === "compare-measures") expect(all, x.at).not.toMatch(/ [mg] \d+ \S+ = /);
    }
    expect(Object.keys(seen).sort()).toEqual([...kinds].sort());
  }, 120_000);

  it("a story with big numbers says what to do with them", () => {
    let seen = 0;
    for (const x of helped(12, (r) => r.templateKey === "word-problem" && r.grade > 2)) {
      const [a = 0, b = 0] = (
        plain(x.q.prompt)
          .replace(/ (?=\d{3})/g, "")
          .match(/\d+/g) ?? []
      ).map(Number);
      const joined = [a + b, a - b].includes(Number(x.q.answer));
      if (!x.lesson || Math.max(a, b) <= 20 || !joined) continue;
      seen++;
      expect(texts(x.lesson.steps).at(-1), x.at).toMatch(/place by place|plek vir plek/);
    }
    expect(seen).toBeGreaterThan(5);
  }, 60_000);
});

describe("the rule sees the faults the reviews of 26 December 2026 found", () => {
  const m = messagesFor("en");
  const rule = (key: string, own: Shown, other: Shown, text = "x") =>
    unlike(key, own, [other], [text], m);
  const sum = (prompt: string, answer: string, choices?: string[]) => ({ prompt, answer, choices });
  const odd = ["Odd", "Even"];
  it.each<[string, string, Shown, Shown]>([
    [
      "one-of-two",
      "odd-even",
      sum("Is 5 odd or even?", "Odd", odd),
      sum("Is 8 odd or even?", "Even", odd),
    ],
    [
      "task",
      "place-value",
      sum("What is the value of the digit 9 in 9 118?", "9000"),
      sum("What is the value of the digit 6 in 9 416?", "6"),
    ],
    [
      "task",
      "lcm-hcf",
      sum("What is the highest common factor (HCF) of 15 and 5?", "5"),
      sum("What is the lowest common multiple (LCM) of 4 and 28?", "28"),
    ],
    ["task", "decimal-calc", sum("13,5 × 100 = ?", "1 350"), sum("17,4 × 5 = ?", "87")],
    ["task", "decimal-calc", sum("13,5 × 1 000 = ?", "13 500"), sum("17,4 × 5 = ?", "87")],
    ["task", "decimal-calc", sum("1,5 × 10 = ?", "15"), sum("0,2 + 0,3 = ?", "0,5")],
    ["task", "multiply-fractions", sum("7 × 1/4 = ?", "1 3/4"), sum("2/3 × 1/5 = ?", "2/15")],
    [
      "task",
      "calendar",
      sum("Which day comes before Friday?", "Thursday"),
      sum("Which day comes after Monday?", "Tuesday"),
    ],
    ["easier", "add", sum("27 + 38 = □", "65"), sum("21 + 42 = □", "63")],
    ["easier", "subtract", sum("52 − 17 = □", "35"), sum("58 − 17 = □", "41")],
    ["easier", "missing-addend", sum("45 + □ = 55", "10"), sum("1 + □ = 2", "1")],
    ["task", "convert-units", sum("1/2 ℓ = □ mℓ", "500"), sum("3 ℓ = □ mℓ", "3000")],
    [
      "task",
      "compare-measures",
      sum("Which is longer?", "81 mm", ["7 cm 6 mm", "81 mm"]),
      sum("Which is longer?", "2 km 5 m", ["2 km 5 m", "1 900 m"]),
    ],
    ["easier", "divide", sum("29 ÷ 4 = ?", "7 r 1"), sum("28 ÷ 4 = □", "7")],
  ])("%s in %s", (fault, key, own, other) => {
    expect(rule(key, own, other)).toContain(fault);
    expect(rule(key, own, own)).toEqual(fault === "one-of-two" ? ["one-of-two"] : []);
  });
  it("the own answer, and a story that asks for something else", () => {
    expect(rule("add", sum("2 + 3 = □", "5"), sum("1 + 1 = □", "2"), "1 + 4 = 5")).toContain(
      "answer",
    );
    const joins = {
      facts: { kind: "steps" as const, steps: [{ say: m.mq.whatHappens("+") }] },
      ...sum("Sipho has 3 sweets. Sipho gets 4 more. How many sweets does Sipho have now?", "7"),
    };
    const shares = {
      facts: { kind: "steps" as const, steps: [{ say: m.mq.whatHappens("÷") }] },
      ...sum("8 sweets are shared equally between 2 children. How many does each child get?", "4"),
    };
    expect(rule("word-problem", joins, shares)).toContain("task");
  });
  it("half a sentence on the board, and a money sum without its R", () => {
    const board = (text: string) =>
      brokenLines([
        {
          say: "You pay R6 and R2.",
          scene: { kind: "lines", lines: [[{ text }]] } as { kind: string },
        },
      ]);
    expect(board("2 make 18, so one is 18 ÷ 2 = 9")).toHaveLength(1);
    expect(board("18 ÷ 2 = 9")).toEqual([]);
    expect(board("6 + R2 = R8")).toHaveLength(1);
  });
  it("a step that is only a label and the answer again", () => {
    const list = { templateKey: "order-numbers", prompt: "Which list?", answer: "9, 5, 1" };
    expect(faultsIn("9 is the biggest. From biggest to smallest: 9, 5, 1.", list)).toContain(
      "repeats",
    );
    expect(faultsIn("Check each pair: the one before is always bigger.", list)).toEqual([]);
    const who = { templateKey: "compare-collections", prompt: "Who has more?", answer: "Johan" };
    expect(faultsIn("Count each row: Johan 3, Sipho 1. So: Johan.", who)).toContain("repeats");
  });
});

describe("words for young children", () => {
  const words = (t: string) => t.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  it("Grades 1 to 3: short sentences and a short explanation", () => {
    const long: string[] = [];
    for (const x of helped(5, (r) => r.grade <= 3)) {
      const text = plain(
        whyFor({ ...x.q, templateKey: x.key }, x.lang, x.grade)?.workedStep ?? x.q.workedStep,
      );
      // A row of numbers to count aloud is not reading.
      const read = text
        .replace(/(?:\d+\p{L}*, )+\d+\p{L}*/gu, "#")
        .replace(/half (past|\p{L}+) ?\p{L}* \d+/gu, "#")
        .replace(/\p{L}+ (o'clock|uur) \d+/gu, "#");
      if (words(read) > 45) long.push(`${words(read)} words, ${x.at}: ${text}`);
      for (const one of read.split(/(?<=[.?]) /))
        if (words(one) > 18) long.push(`${words(one)} in one sentence, ${x.at}: ${one}`);
    }
    expect(long).toEqual([]);
  }, 60_000);

  it("three numbers that start the same are all named", () => {
    const text = plain(
      whyFor(
        {
          templateKey: "order-numbers",
          prompt: "Which list goes from smallest to biggest?",
          answer: "41, 45, 48, 90",
          workedStep: "",
        },
        "en",
        3,
      )!.workedStep,
    );
    expect(text).toContain("41, 45 and 48");
    expect(text).not.toContain("41, 45, 48, 90");
  });

  it("Afrikaans: 'niks bly oor' always gets its second 'nie'", () => {
    const wrong: string[] = [];
    for (const x of helped(3)) {
      if (x.lang !== "af") continue;
      const text = [
        whyFor({ ...x.q, templateKey: x.key }, "af", x.grade)?.workedStep ?? "",
        ...(x.example?.steps ?? firstMoves(x.key, x.setting, x.q, "af")).map((s) => s.say),
      ].join(" ");
      for (const one of text.split(/(?<=[.?:]) /))
        if (/\bniks (bly|word|kom)\b/.test(one) && !/\bnie\b/.test(one))
          wrong.push(`${x.at}: ${one}`);
    }
    expect(wrong).toEqual([]);
  }, 60_000);
});
