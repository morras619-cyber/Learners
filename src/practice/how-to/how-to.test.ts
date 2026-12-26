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
import { HOW_TO_KINDS, howToLesson, SAYS_BOTH_WAYS } from "./index";
import { cap, f, numbersIn, type HowTo } from "./kit";
import { shapeOf } from "./add-subtract";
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
  if (kind !== "add-subtract-fractions" || own.prompt.includes("+")) return false;
  const [a, b] = [...own.prompt.matchAll(/(\d+)\/(\d+)/g)].map((x) => [+x[1], +x[2]]);
  return a[1] !== b[1] && a[0] / a[1] < b[0] / b[1]; // different sizes and a whole to open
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
        expect(other.map((s) => s.scene.kind)).toEqual(steps.map((s) => s.scene.kind));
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
          expect(steps.length).toBeGreaterThanOrEqual(3);
          expect(steps.length).toBeLessThanOrEqual(10);
          for (const s of steps)
            expect(
              plain(s.say)
                .replace(/(\d) (?=\d{3})/g, "$1")
                .split(" ").length,
              s.say,
            ).toBeLessThanOrEqual(30);
        }
        // A different picture or method, not the same steps in other words.
        expect(said(lesson.another)).not.toBe(said(lesson.steps));
        const pictures = (steps: Step[]) => new Set(steps.map((s) => JSON.stringify(s.scene)));
        const [a, b] = both(lesson).map(pictures);
        expect([...b].filter((x) => !a.has(x)).length).toBeGreaterThan(0);
      }
  });

  it("every sum that is written is true", () => {
    for (const { lesson } of lessons(kind, "en", 25)) {
      if (!lesson) continue;
      for (const s of both(lesson).flat())
        for (const [, left, right] of plain(s.say).matchAll(
          /((?:\d[\d ]*)(?: [+−×÷] \d[\d ]*)+) = (\d[\d ]*(?: \+ \d[\d ]*)*)/g,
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
      expect(decide).toContain(`${low[at]} ${place}`);
      expect(decide).toContain(`${high[at]} ${place}`);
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
            : a / b;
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
  it.each(kinds)("the child's own answer is nowhere in the example (%s)", (kind) => {
    let checked = 0;
    for (const lang of LANGS)
      for (const { own, lesson } of lessons(kind, lang, 25)) {
        if (!lesson) continue;
        const answer = plain(String(own.answer));
        const whole = /^\d[\d ]*$/.test(answer) ? numbersIn(answer)[0] : null;
        // Pieces that make exactly 1 whole: the 1 on a number line gives nothing away.
        if (kind === "add-subtract-fractions" && whole !== null) {
          expect(plain(lesson.answer)).not.toBe(answer);
          continue;
        }
        // Pictures and the question itself: every number that is printed. The last step is the
        // child's own question again.
        const printed = both(lesson).flatMap((steps) =>
          steps
            .slice(0, -1)
            .filter((s) => !JSON.stringify(s.scene).includes(JSON.stringify(own.prompt)))
            .flatMap((s) => printedIn(s.scene)),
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
  });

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
    for (const { own, lesson } of lessons("add-subtract-within", "en", 60)) {
      const [a, b] = numbersIn(own.prompt);
      if (!lesson || Math.max(a, b, Number(own.answer)) <= 20) continue;
      const add = own.prompt.includes("+");
      const big = (x: number, y: number) => (add ? [Math.max(x, y), Math.min(x, y)] : [x, y]);
      const [x, y] = numbersIn(lesson.prompt);
      const [p, q] = big(a, b);
      const shape = shapeOf(p, q, add);
      expect(shapeOf(x, y, add), `${own.prompt} ${lesson.prompt}`).toBe(shape);
      expect(String(x).length).toBe(Math.min(3, String(p).length));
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
    expect(said(en.steps)).toContain(howToEn.sum.noTens);
    expect(said(af.steps)).toContain(howToAf.sum.noTens);
    const [x, y] = numbersIn(en.prompt);
    for (const s of en.steps.slice(0, -2)) {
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
    // Different sizes and a whole to open: no lesson yet.
    expect(make("add-subtract-fractions", "4 1/3 − 1 1/2 = ?", "2 5/6", 7, {})[0]).toBeNull();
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
  });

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
