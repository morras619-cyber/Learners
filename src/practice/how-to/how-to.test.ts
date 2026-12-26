/**
 * The draft "how to" lessons say HOW, with the right numbers, and never the child's own answer.
 * Every kind is made thousands of times, with the settings of every grade, in both languages.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToAf } from "@/i18n/how-to-af";
import { howToEn } from "@/i18n/how-to-en";
import { questionAtLevel } from "../levels";
import { seededRng } from "../numbers";
import { placesOf } from "../place-names";
import type { GeneratedQuestion } from "../template-kit";
import { valueOf } from "../maths/kit";
import type { Step } from "../tutor";
import { pictureOf, type DoStep } from "./act";
import { HOW_TO_KINDS, howToLesson, SAYS_BOTH_WAYS } from "./index";
import { cap, f, numbersIn, type HowTo } from "./kit";
import { passesTen, shapeOf } from "./add-subtract";
import { orderOwn, pickNumbers } from "./order";
import { printedIn } from "./own-answer";

type Row = { grade: number; templateKey: string; params: unknown };
const ROWS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) =>
  (
    JSON.parse(
      readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
    ) as { questions: Row[] }
  ).questions
    .filter((q) => HOW_TO_KINDS.includes(q.templateKey))
    .map((q) => ({ grade, templateKey: q.templateKey, params: q.params })),
);
const plain = (t: string) => t.replace(/[ \u00a0]/g, " ");
const LANGS = ["en", "af"] as const;

function lessonFor(own: GeneratedQuestion, row: Row, lang: "en" | "af", seed: number) {
  return howToLesson(row.templateKey, {
    own: {
      prompt: own.prompt,
      choices: own.type === "multiple_choice" ? own.choices : undefined,
      answer: String(own.answer),
      says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
      visual: own.visual,
    },
    params: row.params,
    grade: row.grade,
    rng: seededRng(seed),
    m: messagesFor(lang),
    h: howToMessagesFor(lang),
  });
}
/** Questions the drafts do not cover on purpose: those keep the steps from before. */
function noLessonYet(kind: string, own: GeneratedQuestion): boolean {
  const says = own.facts.kind === "steps" ? own.facts.steps[0].say : "";
  if (kind === "word-problem" && /^(Equal|Gelyke|Share|Deel)/.test(says)) {
    const [a, b] = numbersIn(own.prompt);
    return /^(Equal|Gelyke)/.test(says) ? a > 10 || b > 10 : b > 10 || a / b > 10;
  }
  return false;
}
/** Every row of one kind, at every level, many times. */
function* lessons(kind: string, lang: "en" | "af", times: number) {
  let seed = 1;
  for (const row of ROWS.filter((r) => r.templateKey === kind))
    for (const level of [1, 2, 3] as const)
      for (let i = 0; i < times; i++) {
        const own = questionAtLevel(kind, row.params, level, seededRng(++seed), messagesFor(lang));
        yield { own, row, lang, seed, lesson: lessonFor(own, row, lang, seed) };
      }
}
const both = (x: HowTo) => [x.steps, x.another];
const said = (steps: Step[]) => steps.map((s) => plain(s.say)).join("\n");

describe("small sums always find an example", () => {
  it("every sum up to 20, both ways, that a Grade 1 or 2 child can get", () => {
    const none: string[] = [];
    for (const grade of [1, 2])
      for (let x = 1; x <= 20; x++)
        for (let y = 1; y <= 20; y++)
          for (const add of [true, false]) {
            const answer = add ? x + y : x - y;
            if (answer < 1 || answer > 20 || x + y < 4) continue;
            const row = { grade, templateKey: "add-subtract-within", params: { max: 20 } };
            const own = {
              type: "multiple_choice",
              prompt: `${x} ${add ? "+" : "−"} ${y} = □`,
              choices: [],
              answer: String(answer),
              facts: { kind: "none" },
            };
            if (!lessonFor(own as unknown as GeneratedQuestion, row, "en", x * 100 + y))
              none.push(`Grade ${grade}: ${own.prompt}`);
          }
    expect(none).toEqual([]);
  });
});

describe("the search has room: found by trying every kind (26 December 2026)", () => {
  const none = (kind: string, grade: number, max: number, asked: [string, string][]) =>
    asked.filter(([prompt, answer], i) => {
      const own = { type: "number", prompt, answer, facts: { kind: "none" } };
      const row = { grade, templateKey: kind, params: { max } };
      return !lessonFor(own as unknown as GeneratedQuestion, row, "en", i + 1);
    });
  it("sums that just pass a hundred", () => {
    const asked: [string, string][] = [];
    for (const total of [201, 203, 208, 304, 309])
      for (let y = 11; y < total - 10; y++)
        if (y % 10 && (total - y) % 10) asked.push([`${total - y} + ${y} = □`, String(total)]);
    expect(asked.length).toBeGreaterThan(100);
    expect(none("add-subtract-within", 3, 400, asked)).toEqual([]);
  });
  it("comparing under a low limit", () => {
    const asked: [string, string][] = [];
    for (let a = 101; a < 400; a += 7)
      for (let b = 104; b < 400; b += 31)
        if (a !== b) asked.push([messagesFor("en").mq.whichSign(f(a), f(b)), a > b ? ">" : "<"]);
    expect(none("compare-symbol", 3, 400, asked)).toEqual([]);
  });
  it("change from R5", () => {
    const asked = [
      [1, 1, 3],
      [1, 2, 2],
      [2, 1, 2],
      [2, 2, 1],
      [1, 3, 1],
      [3, 1, 1],
    ].map(([a, b, left]): [string, string] => [
      `You buy a pen for R${a} and a pie for R${b}. You pay with R5. How many rand change do you get?`,
      String(left),
    ]);
    expect(none("money", 1, 20, asked)).toEqual([]);
  });
});

describe("the words", () => {
  it("English and Afrikaans have the same shape, with nothing empty", () => {
    const shape = (x: unknown): unknown =>
      typeof x === "object" && x !== null
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)]))
        : typeof x;
    expect(shape(howToAf)).toEqual(shape(howToEn));
  });

  it("has no empty praise and no keyword tricks", () => {
    const all = LANGS.flatMap((lang) =>
      HOW_TO_KINDS.flatMap((k) =>
        [...lessons(k, lang, 1)].flatMap(({ lesson }) => (lesson ? both(lesson).map(said) : [])),
      ),
    ).join("\n");
    expect(all).not.toMatch(
      /great job|well done|awesome|you can do|knap gedaan|keyword|sleutelwoord/i,
    );
    expect(all).not.toMatch(/undefined|NaN|\$\{/);
  });
});

describe.each(HOW_TO_KINDS)("%s", (kind) => {
  it("makes a lesson for nearly every question, the same steps in both languages", () => {
    let made = 0;
    let asked = 0;
    const en = [...lessons(kind, "en", 8)];
    const af = [...lessons(kind, "af", 8)];
    en.forEach((e, i) => {
      if (noLessonYet(kind, e.own)) {
        expect(e.lesson, e.own.prompt).toBeNull(); // the template's own steps are used
        expect(af[i].lesson).toBeNull();
        return;
      }
      asked++;
      if (e.lesson) made++;
      expect(!!af[i].lesson).toBe(!!e.lesson);
      if (!e.lesson || !af[i].lesson) return;
      // "3 hours" and "3 uur": the same number; a clock time or a number name is only words.
      if (/^[\d /<>=\u00a0]+$/.test(e.lesson.answer))
        expect(af[i].lesson!.answer).toBe(e.lesson.answer);
      else expect(numbersIn(af[i].lesson!.answer)).toEqual(numbersIn(e.lesson.answer));
      both(e.lesson).forEach((steps, way) => {
        const other = both(af[i].lesson!)[way];
        // The same pictures; a drawing has the same number of parts and is as far on.
        const look = (s: Step) => {
          const p = pictureOf(s);
          return p.kind === "drawn" ? [p.kind, p.parts.length, p.lit] : [p.kind];
        };
        expect(other.map(look)).toEqual(steps.map(look));
        // The same numbers are said in both languages, step by step.
        steps.forEach((s, k) =>
          expect(numbersIn(plain(other[k].say)).sort(), s.say).toEqual(
            numbersIn(plain(s.say)).sort(),
          ),
        );
      });
    });
    // The rest keep the template's own lesson (very small ranges have no other example).
    expect(made / asked).toBeGreaterThan(0.9);
  });

  it("never the child's own question or answer; short steps; two different ways", () => {
    for (const lang of LANGS)
      for (const { own, lesson } of lessons(kind, lang, 25)) {
        if (!lesson) continue;
        const answer = plain(String(own.answer));
        expect(lesson.prompt).not.toBe(own.prompt);
        expect(plain(lesson.answer)).not.toBe(answer);
        // A list of numbers or a fraction is the whole answer: it may not be said at all.
        if (own.type === "multiple_choice" && kind === "order-numbers")
          expect(both(lesson).map(said).join("\n")).not.toContain(answer);
        for (const steps of both(lesson)) {
          if (steps.length === 0) continue; // no honest second way (how-to-2.test.ts says where)
          expect(steps.length).toBeGreaterThanOrEqual(3);
          expect(steps.length).toBeLessThanOrEqual(7);
          for (const s of steps)
            expect(
              plain(s.say)
                .replace(/(\d) (?=\d{3})/g, "$1")
                .split(" ").length,
              s.say,
            ).toBeLessThanOrEqual(30);
        }
        // A different picture or method, not the same steps in other words.
        if (lesson.another.length === 0) continue;
        expect(said(lesson.another)).not.toBe(said(lesson.steps));
        const pictures = (steps: DoStep[]) =>
          new Set(steps.map((s) => JSON.stringify(pictureOf(s))));
        const [a, b] = both(lesson).map(pictures);
        expect([...b].filter((x) => !a.has(x)).length).toBeGreaterThan(0);
      }
  });

  it("every sum that is written is true", () => {
    for (const { lesson } of lessons(kind, "en", 25)) {
      if (!lesson) continue;
      for (const s of both(lesson).flat())
        for (const [, left, right] of plain(s.say).matchAll(
          /(?<![\d,])((?:\d[\d ]*)(?: [+−×÷] \d[\d ]*)+) = (\d[\d ]*(?: \+ \d[\d ]*)*)(?!,?\d)/g,
        ))
          expect(valueOf(left), s.say).toBe(valueOf(right.trim()));
    }
  });
});

describe("order-numbers: the first digit that differs decides", () => {
  it.each(LANGS)("names the deciding digit and place, and it is right (%s)", (lang) => {
    const names = placesOf(messagesFor(lang));
    const words = howToMessagesFor(lang);
    let checked = 0;
    for (const { own, row, lesson } of lessons("order-numbers", lang, 60)) {
      if (!lesson) continue;
      const nums = numbersIn(lesson.prompt.split("\n")[1]);
      expect(new Set(nums).size).toBe(3);
      const sorted = [...nums].sort((a, b) => a - b);
      const up = own.prompt === messagesFor(lang).mq.orderUp;
      expect(numbersIn(lesson.answer)).toEqual(up ? sorted : [...sorted].reverse());
      if (!lesson.steps.some((s) => s.scene.kind === "chart")) continue;
      checked++;
      const [short, low, high] = sorted.map(String);
      expect(low.length).toBe(high.length);
      expect(short.length).toBeLessThan(low.length);
      // Worked out here on its own: walk from the left to the first digit that differs.
      let at = 0;
      while (low[at] === high[at]) at++;
      const place =
        low.length - 1 - at === 0 && row.grade <= 3 ? words.ones : names[low.length - 1 - at];
      const ask = lesson.steps.findIndex((s) => s.say.startsWith(cap(place)));
      expect(ask, `${low} ${high}`).toBeGreaterThan(0);
      expect(numbersIn(lesson.steps[ask].say).sort()).toEqual([+low[at], +high[at]].sort());
      expect(lesson.steps[ask].scene).toMatchObject({ highlight: low.length - 1 - at });
      const decide = lesson.steps[ask + 1].say;
      // The place once, and both digits: "4 ones is less than 7."
      const [x, y] = up ? [low[at], high[at]] : [high[at], low[at]];
      expect(decide).toMatch(new RegExp(`^${x} ${place} \\D+ ${y}\\.`));
      expect(decide).toContain(f(up ? +low : +high));
      expect(decide).not.toContain(f(up ? +high : +low));
      // Every place before it is shown to be the same, one place per step.
      for (let i = 0; i < at; i++)
        expect(numbersIn(lesson.steps[ask - at + i].say)).toEqual([+low[i], +low[i]]);
    }
    expect(checked).toBeGreaterThan(1500);
  });

  it("20 000 random pairs: right order, inside the limit, never a number already taken", () => {
    const rng = seededRng(7);
    for (let i = 0; i < 20_000; i++) {
      const digits = 2 + (i % 3);
      const max = [99, 999, 9999][i % 3];
      const x = pickNumbers(digits, max, rng, [45, 345, 3456])!;
      expect(x.short < x.low && x.low < x.high && x.high <= max).toBe(true);
      const [a, b] = [String(x.low), String(x.high)];
      expect(a.slice(0, x.at)).toBe(b.slice(0, x.at));
      expect(Number(b[x.at]) - Number(a[x.at])).toBeGreaterThanOrEqual(3);
      expect([45, 345, 3456]).not.toContain(x.low);
    }
  });

  it("ends with the child's own numbers lined up, not in the order asked for", () => {
    for (const { own, lesson } of lessons("order-numbers", "en", 25)) {
      const scene = lesson?.steps.at(-1)?.scene;
      if (scene?.kind !== "chart") continue;
      expect(scene.numbers.map(f).join(", ")).not.toBe(own.answer);
      expect([...scene.numbers].sort()).toEqual(numbersIn(String(own.answer)).sort());
    }
  });
});

/** "1 3/5" is 1.6. */
const valuesIn = (t: string) =>
  [...plain(t).matchAll(/(?:(\d+) )?(\d+)\/(\d+)/g)].map((x) => +(x[1] ?? 0) + +x[2] / +x[3]);

describe("the other kinds: the example is the child's kind of question, and right", () => {
  it("adds or subtracts like the child's sum, within the objective's limit", () => {
    for (const { own, row, lesson } of lessons("add-subtract-within", "en", 60)) {
      if (!lesson) continue;
      expect(lesson.prompt.includes("+")).toBe(own.prompt.includes("+"));
      const max = (row.params as { max: number }).max;
      expect(valueOf(lesson.prompt.replace(" = □", ""))).toBe(Number(lesson.answer));
      expect(Math.max(...numbersIn(lesson.prompt), +lesson.answer)).toBeLessThanOrEqual(max);
      // Both ways end on the example's answer.
      for (const steps of both(lesson)) expect(said(steps)).toContain(plain(f(+lesson.answer)));
    }
  });

  it("asks just before, after, between, more or less, like the child's question", () => {
    const shape = (t: string) => t.replace(/[\d\u00a0]+/g, "#");
    for (const { own, row, lesson } of lessons("number-neighbours", "en", 25)) {
      if (!lesson) continue;
      expect(shape(lesson.prompt)).toBe(shape(own.prompt));
      expect(Number(lesson.answer)).toBeLessThanOrEqual((row.params as { max: number }).max);
      const [p, q] = numbersIn(lesson.prompt);
      const right = lesson.prompt.includes("after")
        ? p + 1
        : lesson.prompt.includes("before")
          ? p - 1
          : lesson.prompt.includes("between")
            ? (p + q) / 2
            : lesson.prompt.includes("more")
              ? p + q
              : q - p;
      expect(Number(lesson.answer)).toBe(right);
    }
  });

  it("fractions: the answer is right, and pieces are cut only when the sizes differ", () => {
    for (const { own, lesson } of lessons("add-subtract-fractions", "en", 80)) {
      if (!lesson) continue;
      const [a, b] = valuesIn(lesson.prompt);
      expect(valuesIn(lesson.answer)[0]).toBeCloseTo(
        lesson.prompt.includes("+") ? a + b : a - b,
        9,
      );
      const [d1, d2] = [...own.prompt.matchAll(/\/(\d+)/g)].map((x) => x[1]);
      // Mixed numbers with different bottoms have their own lesson and tests (how-to-6.test.ts).
      if (d1 === d2 || !/\d \d+\//.test(plain(own.prompt)))
        expect(said(lesson.steps).includes("Cut each")).toBe(d1 !== d2);
      expect(own.type === "multiple_choice" && own.choices).not.toContain(lesson.answer);
    }
  });

  it("stories: the same kind of story and the right answer; no × or ÷ before it is taught", () => {
    for (const { own, row, lesson } of lessons("word-problem", "en", 40)) {
      if (!lesson) continue;
      const [a, b] = numbersIn(lesson.prompt);
      const says = own.facts.kind === "steps" ? own.facts.steps[0].say : "";
      const value = says.startsWith("More")
        ? a + b
        : says.startsWith("Some")
          ? a - b
          : says.startsWith("Equal")
            ? a * b
            : Math.floor(a / b);
      if (says.startsWith("Shar") || own.prompt.includes("any left over"))
        expect(a % b > 0, `${own.prompt} -> ${lesson.prompt}`).toBe(
          own.prompt.includes("any left over"),
        );
      expect(Number(lesson.answer), lesson.prompt).toBe(value);
      expect(Math.max(a, b, +lesson.answer)).toBeLessThanOrEqual(
        (row.params as { max: number }).max,
      );
      const noSigns = (row.params as { noSigns?: string }).noSigns;
      if (noSigns === "times-divide") expect(said(lesson.steps)).not.toMatch(/[×÷]/);
      if (noSigns) expect(both(lesson).map(said).join()).not.toMatch(/÷/);
    }
  });
});

describe("second round of corrections (26 December 2026)", () => {
  const make = (kind: string, prompt: string, answer: string, grade: number, params: unknown) =>
    LANGS.map((lang) =>
      howToLesson(kind, {
        own: { prompt, answer, says: [] },
        params,
        grade,
        rng: seededRng(5),
        m: messagesFor(lang),
        h: howToMessagesFor(lang),
      })!,
    );

  // compare-symbol always says both directions instead: see how-to-2.test.ts.
  const kinds = HOW_TO_KINDS.filter((k) => !SAYS_BOTH_WAYS.includes(k));
  it.each(kinds)(
    "the child's own answer is nowhere in the example (%s)",
    (kind) => {
      let checked = 0;
      for (const lang of LANGS)
        for (const { own, lesson } of lessons(kind, lang, 25)) {
          if (!lesson) continue;
          const answer = plain(String(own.answer));
          const whole = /^\d[\d ]*$/.test(answer) ? numbersIn(answer)[0] : null;
          // Fractions: the 1 on a number line, or counting 1, 2, 3 rows, gives nothing away.
          const smallest = {
            "add-subtract-fractions": 9,
            "multiply-fractions": 9,
            "equivalent-fraction": 3,
            "squares-cubes": 3,
          };
          if (whole !== null && whole <= (smallest[kind as keyof typeof smallest] ?? -1)) {
            expect(plain(lesson.answer)).not.toBe(answer);
            continue;
          }
          // Pictures and the question itself: every number that is printed. The last step is the
          // child's own question again.
          const printed = both(lesson).flatMap((steps) =>
            steps
              .slice(0, -1)
              .filter((s) => !JSON.stringify(s.scene).includes(JSON.stringify(own.prompt)))
              .flatMap((s: DoStep) => [
                ...printedIn(pictureOf(s)),
                ...(s.choose?.options.map((o) => o.text) ?? []),
              ]),
          );
          for (const t of [lesson.prompt, lesson.answer, ...printed].map(plain)) {
            checked++;
            if (whole === null) expect(` ${t} `).not.toContain(` ${answer} `);
            else
              expect(numbersIn(t.replace(/\d+\/\d+/g, "")), `${own.prompt} / ${t}`).not.toContain(
                whole,
              );
          }
          // Counting words such as "2 jumps" are small; a bigger number would be the answer itself.
          if (whole !== null && whole >= 10)
            for (const s of both(lesson).flatMap((steps) => steps.slice(0, -1)))
              expect(numbersIn(plain(s.say).replace(/\d+\/\d+/g, "")), s.say).not.toContain(whole);
        }
      expect(checked).toBeGreaterThan(500);
    },
    120_000,
  );

  it("up to 20, the example shares at most one number with the child's own list", () => {
    for (const { own, lesson } of lessons("order-numbers", "en", 60)) {
      if (!lesson) continue;
      const mine = numbersIn(String(own.answer));
      const shown = numbersIn(lesson.prompt.split("\n")[1]);
      expect(shown.filter((n) => mine.includes(n)).length).toBeLessThanOrEqual(1);
    }
  });

  it("the example opens and swaps in the same places as the child's sum", () => {
    const seen = new Set<string>();
    for (const { own, row, lesson } of lessons("add-subtract-within", "en", 60)) {
      const [a, b] = numbersIn(own.prompt);
      if (!lesson || Math.max(a, b, Number(own.answer)) <= 20) continue;
      const add = own.prompt.includes("+");
      const big = (x: number, y: number) => (add ? [Math.max(x, y), Math.min(x, y)] : [x, y]);
      const [l, r] = numbersIn(lesson.prompt);
      if (!add && b >= 7 && a - b < 10) {
        expect(l - r, lesson.prompt).toBeLessThan(10); // numbers close together: count up (H2)
        continue;
      }
      const [x, y] = big(l, r);
      const [p, q] = big(a, b);
      const shape = shapeOf(p, q, add);
      expect(shapeOf(x, y, add), `${own.prompt} ${lesson.prompt}`).toBe(shape);
      expect(String(x).length).toBe(
        Math.min(row.grade >= 5 && p >= 1000 ? 4 : 3, String(p).length),
      );
      seen.add(`${add ? "+" : "-"} ${shape}`);
    }
    expect([...seen].sort()).toEqual([
      "+ both",
      "+ hundred",
      "+ none",
      "+ ten",
      "- both",
      "- hundred",
      "- none",
      "- ten",
      "- zero",
    ]);
  });

  it.each([
    [105, 59, "zero"],
    [100, 37, "zero"],
    [9003, 1457, "zero"],
    [342, 176, "both"],
    [437, 162, "hundred"],
    [342, 126, "ten"],
    [356, 124, "none"],
  ])("%i − %i is '%s'", (x, y, shape) => expect(shapeOf(x, y, false)).toBe(shape));

  it("105 − 59: no tens to open, so a hundred first; every line of work is right", () => {
    const [en, af] = make("add-subtract-within", "105 − 59 = □", "46", 3, { max: 999 });
    expect(said(en.another)).toContain(howToEn.sum.noTens);
    expect(said(af.another)).toContain(howToAf.sum.noTens);
    const [x, y] = numbersIn(en.prompt);
    for (const s of en.another.slice(0, -2)) {
      if (s.scene.kind !== "lines") continue;
      const [top, bottom] = s.scene.lines.map((l) =>
        l.map((t) => numbersIn(t.text)[0] ?? 0).reduce((a, b) => a + b, 0),
      );
      // However it is broken up, it is still the same number.
      expect(top).toBe(x);
      expect(bottom).toBe(y);
    }
    expect(make("add-subtract-within", "100 − 37 = □", "63", 3, { max: 100 })[0]).not.toBeNull();
  });

  it("fractions: opens a whole for 4 3/7 − 3 4/7 and makes one for 3/5 + 4/5", () => {
    const [open] = make("add-subtract-fractions", "4 3/7 − 3 4/7 = ?", "6/7", 7, {});
    expect(said(open.steps)).toContain("Open 1 whole");
    const [a, b] = valuesIn(open.prompt);
    expect(a % 1).toBeLessThan(b % 1);
    expect(valuesIn(open.answer)[0]).toBeCloseTo(a - b, 9);
    const [whole] = make("add-subtract-fractions", "3/5 + 4/5 = ?", "1 2/5", 6, {});
    expect(said(whole.steps)).toContain("make 1 whole");
    expect(valuesIn(whole.answer)[0]).toBeGreaterThan(1);
    // Different sizes and a whole to open: the same task, with small bottom numbers.
    const [both] = make("add-subtract-fractions", "5 5/12 − 2 7/11 = ?", "2 103/132", 7, {});
    expect(said(both.steps)).toContain("open 1 whole");
    const [c, d] = valuesIn(both.prompt);
    expect(c % 1).toBeLessThan(d % 1);
    expect(d).toBeGreaterThan(1);
    expect(valuesIn(both.answer)[0]).toBeCloseTo(c - d, 9);
  });

  it("just before, just after and between: the second way is a number line with a gap", () => {
    for (const { own, lesson } of lessons("number-neighbours", "en", 25)) {
      if (!lesson || /more|less/.test(own.prompt)) continue;
      const [first, found] = lesson.another.map((s) => s.scene);
      if (first.kind !== "ruler" || found.kind !== "ruler") throw new Error("no number line");
      const gap = first.marks.find((x) => x.label === "□")!;
      expect(String(gap.at)).toBe(lesson.answer);
      expect(found.marks.find((x) => x.at === gap.at)!.label).toBe(lesson.answer);
      expect(first.marks.filter((x) => x.label !== "□").every((x) => +x.label === x.at)).toBe(true);
    }
  });

  it("never '1 tens', '1 ones' or '1 tiene'; Grades 1 to 3 never say units", () => {
    for (const kind of HOW_TO_KINDS)
      for (const lang of LANGS)
        for (const { row, lesson } of lessons(kind, lang, 15)) {
          if (!lesson) continue;
          const text = both(lesson).map(said).join("\n");
          expect(text).not.toMatch(
            /(^|[^\d/ ]|[^\d] )1 (tens|ones|hundreds|jumps|wholes|tiene|ene|honderde|spronge|heles)\b/m,
          );
          if (row.grade <= 3) expect(text).not.toMatch(/\bunits?\b|\beenhede\b|\beenheid\b/i);
        }
    // Every kind, both languages: slow when other work runs beside it.
  }, 90_000);

  it("after the second mistake: the child's own numbers, compared two at a time", () => {
    for (const lang of LANGS)
      for (const { own, row } of lessons("order-numbers", lang, 40)) {
        const list = numbersIn(String(own.answer));
        const h = howToMessagesFor(lang);
        const steps = orderOwn(list, { grade: row.grade, m: messagesFor(lang), h })!;
        expect(steps, String(own.answer)).not.toBeNull();
        const last = steps[steps.length - 1].scene;
        if (last.kind !== "lines") throw new Error("no list");
        expect(last.lines.map((l) => numbersIn(l[0].text)[0])).toEqual(list);
        if (Math.max(...list) <= 20) continue;
        const up = list[0] < list[1];
        steps.slice(1, -1).forEach((s, i) => {
          const [a, b] = [String(list[i]), String(list[i + 1])];
          const text = plain(s.say);
          const word = lang === "en" ? (up ? "smaller" : "bigger") : up ? "kleiner" : "groter";
          expect(text).toContain(`${plain(f(+a))} ${lang === "en" ? "is " : ""}${word}`);
          if (a.length !== b.length) return expect(numbersIn(text)).toContain(a.length);
          let at = 0;
          while (a[at] === b[at]) at++;
          const long = String(Math.max(...list)).length > 6;
          if (!long) expect(s.scene).toMatchObject({ highlight: a.length - 1 - at });
          else expect(JSON.stringify(s.scene)).toContain('"tone":"answer"');
          expect(text).not.toContain("undefined");
          expect(text).toMatch(new RegExp(`: ${a[at]} (and|en) ${b[at]}\\.`));
        });
      }
  });

  it("a sharing story and its help use the same word: children, or friends", () => {
    for (const { lesson } of lessons("word-problem", "en", 40)) {
      if (!lesson || !lesson.prompt.includes("shared equally")) continue;
      const [word, other] = lesson.prompt.includes("friends")
        ? ["friend", "child"]
        : ["child", "friend"];
      expect(said(lesson.steps)).toContain(word);
      expect(both(lesson).map(said).join()).not.toContain(other);
    }
  });

  it("numbers that are not in order, or are the same, get no lesson", () => {
    const s = { grade: 5, m: messagesFor("en"), h: howToMessagesFor("en") };
    expect(orderOwn([3, 1, 2], s)).toBeNull();
    expect(orderOwn([30, 30, 40], s)).toBeNull();
  });
});

describe("third round of corrections (maths review of 26 December 2026)", () => {
  const make = (
    kind: string,
    prompt: string,
    answer: string,
    grade: number,
    params: unknown,
    lang: "en" | "af" = "en",
    seed = 5,
    says: string[] = [],
  ) =>
    howToLesson(kind, {
      own: { prompt, answer, says },
      params,
      grade,
      rng: seededRng(seed),
      m: messagesFor(lang),
      h: howToMessagesFor(lang),
    })!;
  const sum = (prompt: string, grade: number, max: number, lang: "en" | "af" = "en", seed = 5) =>
    make(
      "add-subtract-within",
      `${prompt} = □`,
      String(valueOf(prompt)),
      grade,
      { max },
      lang,
      seed,
    );
  const seeds = Array.from({ length: 30 }, (_, i) => i + 1);

  it("H1: up to 20 the example goes past a ten exactly when the child's sum does", () => {
    let past = 0;
    for (const { own, row, lesson } of lessons("add-subtract-within", "en", 12)) {
      const [a, b] = numbersIn(own.prompt);
      const add = own.prompt.includes("+");
      if (!lesson || Math.max(a, b, Number(own.answer)) > 20 || (!add && b >= 7 && a - b < 10))
        continue;
      const [x, y] = numbersIn(lesson.prompt);
      const order = (p: number, q: number) => (add ? [Math.max(p, q), Math.min(p, q)] : [p, q]);
      const [p, q] = order(a, b);
      const [v, w] = order(x, y);
      const hard = passesTen(p, q, add);
      expect(passesTen(v, w, add), `${own.prompt} ${lesson.prompt}`).toBe(hard);
      if (hard && row.grade >= 2) {
        past++;
        // Through the ten, not one by one.
        expect(said(lesson.steps)).toMatch(/Jump \d first/);
      }
      if (add && b > a) {
        expect(y, lesson.prompt).toBeGreaterThan(x);
        expect(lesson.steps[0].say).toBe(howToEn.sum.swap(f(y)));
      }
    }
    expect(past).toBeGreaterThan(5);
    expect(passesTen(6, 4, true)).toBe(false);
    expect(passesTen(8, 6, true)).toBe(true);
    expect(passesTen(11, 9, false)).toBe(true);
    expect(passesTen(13, 3, false)).toBe(false);
  });

  it.each([
    ["403 − 398", 3, 999],
    ["41 − 37", 2, 99],
    ["10 − 9", 1, 10],
    ["17 − 13", 1, 20],
    ["4 003 − 3 998", 5, 9999],
  ])("H2: %s are close together, so count up first", (prompt, grade, max) => {
    for (const lang of LANGS) {
      const h = howToMessagesFor(lang);
      const x = sum(prompt, grade, max, lang);
      const [a, b] = numbersIn(x.prompt);
      expect(a - b).toBeLessThan(10);
      expect(plain(x.steps[0].say)).toBe(plain(h.sum.close(f(b), f(a))));
      expect(x.steps.at(-1)!.say).toBe(h.sum.yoursClose);
      expect(x.steps[0].scene).toMatchObject({ kind: "jumps", hideLast: false });
      const last = x.steps.at(-2)!.scene;
      if (last.kind !== "jumps") throw new Error("no jumps");
      expect([last.stops[0], last.stops.at(-1)]).toEqual([b, a]);
      expect(x.another[0].scene).not.toMatchObject({ kind: "jumps", stops: last.stops });
    }
  });

  it("H3: in Grade 3 the jumps come first, and each jump has its reason first", () => {
    for (const p of ["342 − 176", "104 − 7", "356 − 124", "98 + 7"])
      expect(sum(p, 3, 999).steps[0].scene.kind, p).toBe("jumps");
    expect(sum("342 − 176", 4, 9999).steps[0].scene.kind).toBe("lines");
    const text = said(sum("104 − 7", 3, 999).steps);
    expect(text).toMatch(/(\d) is (\d) and (\d)\. Jump \2 first: .*\n.*Jump the other \3: /);
  });

  it("H4: 'where you landed' is only said about jumps", () => {
    const landed = LANGS.map((l) => plain(howToMessagesFor(l).sum.so("|")).split("|")[0]);
    for (const lang of LANGS)
      for (const { lesson } of lessons("add-subtract-within", lang, 12))
        for (const s of lesson ? both(lesson).flat() : [])
          if (landed.some((w) => plain(s.say).startsWith(w))) expect(s.scene.kind).toBe("jumps");
    // One part left, taken away with sticks: the review's 52 − 43 = 9.
    const sticksWay = sum("52 − 43", 3, 99)
      .another.map((s) => plain(s.say))
      .join("\n");
    expect(sticksWay).toMatch(/That leaves (\d): \d+ − \d+ = \1\./);
  });

  it("H5: a fraction line has a tick for every piece, and the start stays on it", () => {
    let lineSteps = 0;
    for (const { lesson } of lessons("add-subtract-fractions", "en", 40)) {
      if (!lesson) continue;
      const d = Number(lesson.prompt.match(/\/(\d+)/)![1]);
      const rulers = lesson.another.flatMap((s) => (s.scene.kind === "ruler" ? [s.scene] : []));
      for (const r of rulers) {
        lineSteps++;
        const at = new Set(r.marks.map((m) => m.at));
        for (let i = r.from; i <= r.to; i++) expect(at.has(i), `${lesson.prompt} ${i}`).toBe(true);
        expect(r.marks.filter((m) => m.label === "").every((m) => m.at % d !== 0)).toBe(true);
        for (const m of r.marks)
          if (m.label.includes("/")) expect(valuesIn(m.label)[0], m.label).toBeCloseTo(m.at / d, 9);
      }
      // The step that lands on the answer still shows where it came from.
      const landing = rulers.filter((r) => r.marks.some((m) => m.tone === "answer")).at(-1);
      if (landing)
        expect(
          landing.marks.filter((m) => m.label.includes("/")).length +
            landing.marks.filter((m) => m.tone === "units").length,
        ).toBeGreaterThanOrEqual(2);
    }
    expect(lineSteps).toBeGreaterThan(300);
  });

  it("H6: a number the child already knows is not hidden behind a '?'", () => {
    for (const { lesson } of lessons("word-problem", "en", 12)) {
      if (!lesson) continue;
      const hides = lesson.another.some((s) => s.scene.kind === "jumps" && s.scene.hideLast);
      // Taking away and sharing: the end is known. Adding and equal groups: it is the answer.
      const known = /left\?|shared equally/.test(lesson.prompt);
      expect(hides, lesson.prompt).toBe(!known);
    }
  });

  it("M3, M4: sticks stop at 99, and the example passes a ten when the child's does", () => {
    for (const { lesson } of lessons("number-neighbours", "en", 12)) {
      if (!lesson) continue;
      for (const s of both(lesson).flat())
        if (s.scene.kind === "visual" && s.scene.visual.kind === "bundles")
          expect(s.scene.visual.tens * 10 + s.scene.visual.ones).toBeLessThanOrEqual(99);
    }
    const q = messagesFor("en").mq;
    const params = { max: 1000, by: [1, 2, 10] };
    for (const seed of seeds) {
      const over = make("number-neighbours", q.more("2", "9"), "11", 2, params, "en", seed);
      const [k, n] = numbersIn(over.prompt);
      expect(Math.floor((n + k - 1) / 10)).toBeGreaterThan(Math.floor(n / 10));
      const down = make("number-neighbours", q.less("10", "903"), "893", 3, params, "en", seed);
      const [ten, m] = numbersIn(down.prompt);
      expect(Math.floor((m - ten) / 100)).toBeLessThan(Math.floor(m / 100));
      expect(down.steps[0].scene.kind).toBe("jumps");
    }
  });

  it("M6: 'the next ten' is only said when the child's own story passes one", () => {
    const h = howToEn.story;
    for (const { own, lesson } of lessons("word-problem", "en", 12)) {
      const text = lesson ? said(lesson.another) : "";
      if (!text.includes(h.yoursTen)) continue;
      const [a, b] = numbersIn(own.prompt);
      const [from, to] = own.prompt.includes("left?") ? [b, a] : [a, a + b];
      expect(Math.ceil((from + 1) / 10) * 10, own.prompt).toBeLessThan(to + (from % 10 ? 0 : 99));
    }
  });

  it("M8: equal groups and shares use two different numbers where there are any", () => {
    let equal = 0;
    let all = 0;
    for (const { row, lesson } of lessons("word-problem", "en", 12)) {
      if (!lesson || (row.params as { max: number }).max < 15) continue;
      const [a, b] = numbersIn(lesson.prompt);
      if (!/bags|pens at|shared/.test(lesson.prompt)) continue;
      all++;
      if (b === (lesson.prompt.includes("shared") ? Number(lesson.answer) : a)) equal++;
    }
    expect(all).toBeGreaterThan(60);
    expect(equal / all).toBeLessThan(0.05);
    const q = messagesFor("en").mq;
    const pens = make(
      "word-problem",
      q.storyTimesMoney("Sipho", "5", "4"),
      "20",
      3,
      { max: 100 },
      "en",
      5,
      [q.whatHappens("×")],
    );
    expect(said(pens.steps)).toContain("each pen costs R");
    expect(said(both(pens).flat())).not.toContain("group");
  });

  it("M11: a second number that is only tens is not to be broken up", () => {
    for (const p of ["28 − 10", "16 + 30", "76 − 40", "300 + 400"]) {
      const text = said(sum(p, 3, 999).steps);
      expect(text, p).not.toContain(howToEn.sum.yoursSplit);
      expect(text, p).toMatch(/in (tens|hundreds) only/);
    }
  });

  it("M13: Grades 5 and 6 from 1 000: columns first, and every column is right", () => {
    let seen = 0;
    const own = [
      "4 732 + 2 586",
      "9 003 − 1 457",
      "8 359 − 124",
      "31 676 − 8 693",
      "45 204 + 3 111",
    ];
    for (const lang of LANGS)
      for (const p of own)
        for (const seed of seeds) {
          const lesson = sum(p, 5, 99999, lang, seed);
          const add = p.includes("+");
          const [x, y] = numbersIn(lesson.prompt);
          const answer = Number(lesson.answer);
          expect(answer).toBe(add ? x + y : x - y);
          expect(lesson.steps.length).toBeLessThanOrEqual(7);
          const tidy = (s: Step) => {
            if (s.scene.kind !== "lines") throw new Error("no columns");
            return s.scene.lines.map((l) => l.map((t) => t.text.trim()));
          };
          // The parts first, and they make the numbers.
          const [a, b] = tidy(lesson.steps[0]).map((r) =>
            r.map((t) => numbersIn(t)[0] ?? 0).reduce((v, w) => v + w, 0),
          );
          expect([a, b]).toEqual([x, y]);
          for (const s of lesson.steps.slice(1, -1)) {
            seen++;
            const rows = tidy(s);
            const cells = rows.filter((r) => r.length > 1);
            // Every row has the same number of cells, so the columns stay under each other.
            expect(new Set(cells.map((r) => r.length)).size).toBe(1);
            const numbers = cells.map((r) => r.slice(1).join(""));
            expect(numbers).toContain(String(x));
            expect(
              cells.some((r) => r[0] === (add ? "+" : "−") && r.slice(1).join("") === String(y)),
            ).toBe(true);
            const done = cells.find((r) => r[0] === "=");
            if (done) expect(String(answer).endsWith(done.slice(1).join(""))).toBe(true);
            // What the digits are worth: both sides are equal.
            const worth = rows.filter((r) => r.length === 1).map((r) => plain(r[0]));
            const [left, right] = worth.join(" ").split(" = ");
            if (right) expect(valueOf(left), left).toBe(valueOf(right));
            // Everything fits on a small phone, and each cell is exactly two digits wide.
            for (const w of worth) expect(w.length, w).toBeLessThanOrEqual(19);
            if (s.scene.kind === "lines")
              for (const r of s.scene.lines.filter((l) => l.length > 1))
                for (const { text } of r)
                  expect(text.length - text.trim().length + 3 * text.trim().length).toBe(6);
          }
          const full = tidy(lesson.steps.at(-2)!).find((r) => r[0] === "=")!;
          expect(full.slice(1).join("")).toBe(String(answer));
          expect(lesson.another[0].scene.kind).toBe("jumps"); // a different second way
        }
    expect(seen).toBeGreaterThan(1000);
    expect(said(sum("4 732 + 2 586", 4, 9999).steps)).not.toContain("columns");
  });
});
