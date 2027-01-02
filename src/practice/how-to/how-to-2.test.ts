/**
 * The second set of draft lessons (26 December 2026). how-to.test.ts checks every kind for the
 * child's own answer, true sums and both languages; here: is the example the child's kind of
 * question, with the same difficulty, and is its answer right? Everything is worked out again.
 */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TutorDo } from "@/components/kids/TutorDo";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { howTo2Af } from "@/i18n/how-to-2-af";
import { howTo2En } from "@/i18n/how-to-2-en";
import { questionAtLevel } from "../levels";
import { seededRng } from "../numbers";
import type { GeneratedQuestion } from "../template-kit";
import type { Scene, Step } from "../tutor";
import { actsFor, pictureOf, type DoStep, type Pic } from "./act";
import { sameFromLeft } from "./compare";
import { howToLesson, HOW_TO_KINDS } from "./index";
import { numbersIn, type HowTo } from "./kit";
import { inTheBox, readSentence } from "./missing";
import { findRule, readRow } from "./patterns";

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
type Made = { own: GeneratedQuestion; row: Row; lang: Lang; lesson: HowTo };

function* lessons(kind: string, times: number, langs: Lang[] = ["en"]): Generator<Made> {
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
              visual: own.visual,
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
const value = (t: string) => numbersIn(t)[0];
const visual = <K extends string>(scene: Scene, kind: K) =>
  scene.kind === "visual" && scene.visual.kind === kind ? scene.visual : null;

describe("the words of the second set", () => {
  it("English and Afrikaans have the same shape", () => {
    const shape = (x: unknown): unknown =>
      typeof x === "object" && x !== null
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)]))
        : typeof x;
    expect(shape(howTo2Af)).toEqual(shape(howTo2En));
  });
  it("counts one thing as one: never '1 rows' or '1 volle draaie'", () => {
    for (const kind of ["measure-story", "time-passed", "read-pictograph", "money"])
      for (const { lesson } of lessons(kind, 6, ["en", "af"]))
        expect(both(lesson).map(said).join("\n")).not.toMatch(
          /(^|[^\d/ ]|[^\d] )1 (rows|full rounds|jumps|pictures|rye|volle draaie|spronge)\b/m,
        );
  });
});

describe("times-table", () => {
  const read = (prompt: string) => {
    const [, a, op, b] = /^(\d+) ([×÷]) (\d+) = □$/.exec(plain(prompt))!;
    return { a: Number(a), op, b: Number(b) };
  };
  it("every number is right, in groups and in the turned dots", () => {
    let divides = 0;
    for (const { own, row, lesson } of lessons("times-table", 4, ["en", "af"])) {
      const { a, op, b } = read(lesson.prompt);
      expect(op).toBe(read(own.prompt).op);
      const [k, all] = op === "×" ? [a, a * b] : [a / b, a];
      if (op === "÷") divides++;
      expect(value(lesson.answer)).toBe(op === "×" ? all : k);
      expect(k).toBeGreaterThan(1); // never 1 group
      expect(k).not.toBe(b); // a turn that shows nothing
      expect(lesson.steps.length).toBeLessThanOrEqual(5);
      for (const s of both(lesson).flat()) {
        const p = pictureOf(s);
        if (p.kind === "plates") expect([p.count, p.size]).toEqual([k, b]);
        if (p.kind === "groups") expect([p.total, p.size]).toEqual([all, b]);
        if (p.kind === "dots") expect([p.rows, p.cols].sort()).toEqual([k, b].sort());
        for (const [x, y, z, w] of plain(s.say).matchAll(/(\d+) × (\d+) = (\d+)/g))
          expect(Number(y) * Number(z), x).toBe(Number(w));
      }
      const words = both(lesson).map(said).join("\n");
      expect(words).toContain(String(all));
      if (op === "×") {
        const run = Array.from({ length: k }, (_, i) => (i + 1) * b).join(", ");
        const other = Array.from({ length: b }, (_, i) => (i + 1) * k).join(", ");
        expect(words).toContain(run);
        // Counted the other way too, unless the child's own answer is one of those numbers.
        if (other.split(", ").includes(String(own.answer))) expect(words).not.toContain(other);
        else expect(words).toContain(other);
      }
      expect(row.grade).toBeGreaterThan(1);
    }
    expect(divides).toBeGreaterThan(20);
  });
  it("the example is about as big as the child's own: no 4 × 10 for 3 × 2", () => {
    let small = 0;
    for (const { own, lesson, row } of lessons("times-table", 20)) {
      const dots = (prompt: string) => {
        const { a, op, b } = read(prompt);
        return op === "×" ? a * b : a;
      };
      const [mine, theirs] = [dots(plain(own.prompt)), dots(plain(lesson.prompt))];
      const where = `Grade ${row.grade}: ${own.prompt} ${lesson.prompt}`;
      // 20 is the smallest that is left for a few: 3 × 4 with 2, 3, 4, 6 and 12 shut out.
      expect(theirs, where).toBeLessThanOrEqual(Math.max(20, 2 * mine));
      if (mine <= 10 && row.grade <= 3) {
        small++;
        expect(theirs, where).toBeLessThanOrEqual(20);
      }
    }
    expect(small).toBeGreaterThan(20);
  });
  it("the child fills the boxes, counts them, and turns the dots", () => {
    for (const { row, lesson, own } of lessons("times-table", 1)) {
      const does = both(lesson).map((steps) =>
        actsFor(steps, row.grade, { ask: true, yours: true }).flatMap((a) =>
          a?.kind === "tap" ? [a.ask] : [],
        ),
      );
      const first = own.prompt.includes("×") ? ["plate", "sayPlate"] : ["group"];
      expect(does).toEqual([first, ["turn"]]);
    }
  });
  it("every times-table question in the files gets the lesson", () => {
    const asked = ROWS.filter((r) => r.templateKey === "times-table").length * 3 * 10;
    expect([...lessons("times-table", 10)].length).toBe(asked);
  });
});

describe("compare-symbol", () => {
  it("says it both ways every time, so it does not point at the child's sign or words", () => {
    for (const { own, lang, lesson } of lessons("compare-symbol", 5, ["en", "af"])) {
      const [a, b] = numbersIn(lesson.prompt);
      expect(a).not.toBe(b);
      const [hi, lo] = [Math.max(a, b), Math.min(a, b)];
      const { more, less } = messagesFor(lang).mq.compareWord;
      for (const steps of both(lesson)) {
        const end = plain(steps.at(-2)!.say).replace(/(\d) (?=\d{3})/g, "$1");
        if (own.prompt.includes("____")) {
          expect(end).toContain(`${hi} is ${more} ${lo}`);
          expect(end).toContain(`${lo} is ${less} ${hi}`);
        } else {
          expect(end).toContain(`${hi} > ${lo}`);
          expect(end).toContain(`${lo} < ${hi}`);
        }
        // The last step is about the child's numbers and does not say which is more.
        const last = steps.at(-1)!.say;
        expect(last).not.toMatch(/[<>]/);
        expect(numbersIn(last)).toEqual([]);
      }
    }
  });
  it("the example differs in the same place as the child's numbers, and is as long or shorter", () => {
    for (const { own, lesson } of lessons("compare-symbol", 10)) {
      const [x, y] = numbersIn(own.prompt);
      const [a, b] = numbersIn(lesson.prompt);
      if (Math.max(x, y) <= 10) {
        expect(Math.max(a, b)).toBeLessThanOrEqual(7);
        continue;
      }
      const alike = String(x).length === String(y).length;
      expect(String(a).length === String(b).length, own.prompt).toBe(alike);
      expect(Math.max(a, b)).toBeLessThanOrEqual(9999);
      if (alike && x !== y && String(x).length <= 4)
        expect(sameFromLeft(a, b), `${own.prompt} / ${lesson.prompt}`).toBe(sameFromLeft(x, y));
    }
  });
});

describe("missing-number", () => {
  it("the same kind of sentence with the box in the same place; the answer is right", () => {
    const seen = new Set<string>();
    for (const { own, lesson } of lessons("missing-number", 40)) {
      const [mine, x] = [readSentence(own.prompt)!, readSentence(lesson.prompt)!];
      expect([x.op, x.x === null, x.y === null]).toEqual([
        mine.op,
        mine.x === null,
        mine.y === null,
      ]);
      expect(inTheBox(mine)).toBe(Number(own.answer));
      expect(value(lesson.answer)).toBe(inTheBox(x));
      expect(Number.isInteger(inTheBox(x))).toBe(true);
      seen.add(`${x.op}${x.x === null ? "first" : "second"}`);
      // The answer is put back in the sentence in both ways.
      const full = plain(lesson.prompt.split("\n")[1].replace("□", lesson.answer));
      for (const steps of both(lesson)) expect(said(steps)).toContain(full);
      if (mine.op === "+" && mine.end > 20) {
        const part = (mine.x ?? mine.y)!;
        const shown = (x.x ?? x.y)!;
        const over = (p: number, whole: number) => (p % 10) + ((whole - p) % 10) > 10;
        expect(over(shown, x.end), lesson.prompt).toBe(over(part, mine.end));
      }
    }
    expect(seen.size).toBe(8);
  });
});

describe("expand-number and number-names", () => {
  it("the parts make the number; the same place is missing; the ten of a teen is never printed", () => {
    for (const { own, lesson } of lessons("expand-number", 20)) {
      const mine = Number(own.answer);
      if (!lesson.prompt.includes("□")) {
        expect(mine).toBe(10);
        const [n] = numbersIn(lesson.prompt);
        expect(numbersIn(lesson.answer)).toEqual([1, n - 10]);
        continue;
      }
      const [n, ...parts] = numbersIn(lesson.prompt);
      expect(parts.reduce((a, b) => a + b, 0) + value(lesson.answer)).toBe(n);
      const [ownN] = numbersIn(own.prompt);
      const digits = String(ownN).length;
      const place = String(mine).length;
      // Longer numbers get a shorter example, so the place moves too.
      if (digits > 4) continue;
      expect(String(value(lesson.answer)).length).toBe(place);
      expect(place === digits).toBe(String(value(lesson.answer)).length === String(n).length);
    }
  });
  it("names: the word and the number belong together, the same way round as the question", () => {
    for (const { own, lang, lesson } of lessons("number-names", 12, ["en", "af"])) {
      const name = messagesFor(lang).mq.numberName;
      const toWords = numbersIn(own.prompt).length === 1;
      expect(numbersIn(lesson.prompt).length === 1).toBe(toWords);
      const n = value(toWords ? lesson.prompt : lesson.answer);
      expect(toWords ? lesson.answer : lesson.prompt).toContain(name(n));
      // A 0 in the child's number is a 0 in the example too.
      const mine = value(toWords ? own.prompt : String(own.answer));
      if (mine >= 100) {
        expect(n % 10 === 0).toBe(mine % 10 === 0);
        expect(Math.floor(n / 10) % 10 === 0).toBe(Math.floor(mine / 10) % 10 === 0);
      } else if (mine >= 20) expect(n % 10 === 0).toBe(mine % 10 === 0);
    }
  });
});

describe("clocks", () => {
  it("every step says the time that its clock shows", () => {
    for (const { own, lesson } of lessons("read-clock", 40)) {
      const clock = visual(lesson.steps[0].scene, "clock") as { hour: number; minute: number };
      const m = messagesFor("en").mq;
      const digits = `${clock.hour}:${String(clock.minute).padStart(2, "0")}`;
      expect(lesson.answer).toBe(
        String(own.answer).includes(":") ? digits : m.clockWords(clock.hour, clock.minute),
      );
      for (const steps of both(lesson))
        if (steps.length) expect(steps.at(-2)!.say, lesson.answer).toContain(lesson.answer);
      // The last picture is the child's own clock, without its time in words or numbers.
      expect(steps(lesson).every((x) => !x.say.includes(String(own.answer)))).toBe(true);
    }
  });
  const steps = (x: HowTo) =>
    both(x)
      .filter((s) => s.length > 0)
      .map((s) => s.at(-1)!);

  it("a party: the rounds and halves add up to the time between start and end", () => {
    const at = new Map<string, number>();
    const m = messagesFor("en").mq;
    for (let h = 1; h <= 12; h++)
      for (const min of [0, 30]) at.set(m.clockWords(h, min), h * 60 + min);
    for (const { own, lesson } of lessons("time-passed", 40)) {
      const times = (t: string) => {
        const [, a, b] = /starts at (.+) and ends at (.+?)\. /.exec(t)!;
        return [at.get(a)!, at.get(b)!];
      };
      const [a, b] = times(lesson.prompt);
      const minutes = (b - a + 720) % 720;
      expect(lesson.answer).toBe(m.hoursLong(Math.floor(minutes / 60), minutes % 60 === 30));
      const [x, y] = times(own.prompt);
      expect((x % 60) + (y % 60)).toBe((a % 60) + (b % 60)); // the same halves
      expect(a > b).toBe(x > y); // past 12, or not
    }
  });
});

describe("measure-story and money", () => {
  it("a measuring story of the same kind, with the same unit and a right answer", () => {
    const words = (t: string) => t.replace(/[\d\u00a0 ]+/g, "#");
    for (const { own, lesson } of lessons("measure-story", 25)) {
      expect(words(lesson.prompt)).toBe(words(own.prompt));
      const [p, q] = numbersIn(own.prompt);
      const [x, y] = numbersIn(lesson.prompt);
      const mine = Number(own.answer);
      const op = [p + q, p - q, p * q, p / q].indexOf(mine);
      const right = [x + y, x - y, x * y, x / y];
      // 2 + 2 = 2 × 2: then the story says which one it was.
      expect(right).toContain(value(lesson.answer));
      if (p !== 2 || q !== 2) {
        const same = [p + q, p - q, p * q, p / q].filter((v) => v === mine).length === 1;
        if (same) expect(value(lesson.answer)).toBe(right[op]);
      }
      // Two numbers close together stay close together; then the first way counts up.
      if (/left/.test(own.prompt) && p > 20 && mine <= 10) {
        expect(value(lesson.answer)).toBeLessThanOrEqual(10);
        expect(lesson.steps[0].scene.kind).toBe("jumps");
      }
    }
  });
  it("money: the total or the change is right, and the note is the one you need", () => {
    for (const { own, lesson } of lessons("money", 30)) {
      const [a, b, paid] = numbersIn(lesson.prompt);
      expect(paid === undefined).toBe(numbersIn(own.prompt).length === 2);
      expect(value(lesson.answer)).toBe(paid === undefined ? a + b : paid - a - b);
      if (paid) expect(paid).toBeGreaterThan(a + b);
      const [x, y] = numbersIn(own.prompt);
      if (x !== y) expect(a > b).toBe(x > y);
    }
  });
});

describe("patterns and tables", () => {
  it.each(["number-pattern", "puzzle.number-chain"])("%s: one rule fits every number", (kind) => {
    for (const { own, lesson } of lessons(kind, 25)) {
      const [mine, row] = [own.prompt, lesson.prompt].map(readRow);
      const full = row.map((n) => n ?? value(lesson.answer));
      expect(findRule(full), lesson.prompt).toEqual(findRule(row));
      const [r, x] = [findRule(mine)!, findRule(row)!];
      expect(x.kind).toBe(r.kind);
      if (r.kind === "difference") expect(Math.sign(x.by)).toBe(Math.sign(r.by));
      expect(row.length).toBe(mine.length);
      expect(row.indexOf(null)).toBe(mine.indexOf(null));
    }
  });
  it("table-rule: the rule fits the four columns and gives the answer", () => {
    for (const { own, lesson } of lessons("table-rule", 60)) {
      const nums = numbersIn(lesson.prompt);
      const [out, target] = [nums.slice(4, 8), nums[8]];
      const a = out[1] - out[0];
      expect(out).toEqual([1, 2, 3, 4].map((n) => a * n + out[0] - a));
      expect(value(lesson.answer)).toBe(a * target + out[0] - a);
      const far = value(own.facts.kind === "steps" ? own.facts.steps[1].say.split("For ")[1] : "");
      expect(target > 5).toBe(far > 5);
    }
  });
});

describe("graphs", () => {
  it.each(["read-bar-graph", "read-pictograph", "read-double-bar-graph"])(
    "%s: the answer is what the example's own picture shows",
    (kind) => {
      for (const { own, lesson } of lessons(kind, 25)) {
        const text = lesson.prompt.split("\n")[1];
        const pictures = both(lesson)
          .flat()
          .map((s) => s.scene);
        const graph = pictures
          .map((s) => visual(s, "barGraph") ?? visual(s, "pictograph"))
          .filter((v) => v !== null)
          .sort((x, y) => JSON.stringify(y).length - JSON.stringify(x).length)[0];
        const rows: { label: string; value: number; value2?: number }[] =
          graph.kind === "barGraph"
            ? graph.bars
            : graph.kind === "pictograph"
              ? graph.rows.map((r) => ({ label: r.label, value: r.count }))
              : [];
        const second =
          graph.kind === "barGraph" && !!graph.legend && text.includes(graph.legend[1]);
        const of = (label: string) => {
          const r = rows.find((x) => x.label === label)!;
          return second ? r.value2! : r.value;
        };
        const named = rows
          .map((r) => r.label)
          .filter((l) => text.includes(l))
          .sort((x, y) => text.indexOf(x) - text.indexOf(y));
        const right = text.includes("in one grade")
          ? Math.abs(of(named[0]) - rows.find((r) => r.label === named[0])!.value2!)
          : named.length === 2
            ? of(named[0]) - of(named[1])
            : named.length === 1
              ? of(named[0])
              : rows.reduce((n, r) => n + of(r.label), 0);
        expect(value(lesson.answer), text).toBe(right);
        // The same kind of question as the child's, about other fruit.
        const shape = (t: string) =>
          messagesFor("en").mq.fruits.reduce((x, fruit) => x.replace(fruit, "#"), t);
        expect(shape(text).replace(/Grade \d/, "")).toBe(
          shape(own.prompt.split("\n")[1]).replace(/Grade \d/, ""),
        );
      }
    },
  );
});

describe("percent-of and time-interval", () => {
  it("the same percentage and the same story; the result is worked out again", () => {
    const seen = new Set<string>();
    for (const { own, lesson } of lessons("percent-of", 40)) {
      const words = (x: string) => x.replace(/[\d\u00a0]+/g, "#");
      expect(words(lesson.prompt)).toBe(words(own.prompt));
      const [x, y] = numbersIn(lesson.prompt);
      const of = lesson.prompt.startsWith("What is");
      const up = lesson.prompt.includes("goes up");
      const [p, amount] = of ? [x, y] : [y, x];
      const [mineX, mineY] = numbersIn(own.prompt);
      expect(p).toBe(of ? mineX : mineY);
      const part = (amount * p) / 100;
      expect(value(lesson.answer)).toBe(of ? part : up ? amount + part : amount - part);
      expect(value(lesson.answer) % 1).toBe(0);
      seen.add(`${of ? "of" : up ? "up" : "down"}`);
    }
    expect(seen.size).toBe(3);
  });
  it("the minutes between two times, past the hour only when the child's times do that", () => {
    const times = (x: string) =>
      [...x.matchAll(/(\d\d):(\d\d)/g)].map((t) => Number(t[1]) * 60 + Number(t[2]));
    let oneHour = 0;
    for (const { own, lesson } of lessons("time-interval", 60)) {
      const [a, b] = times(lesson.prompt);
      const [x, y] = times(own.prompt);
      expect(value(lesson.answer)).toBe(b - a);
      if (y - x === 60) {
        // Every example with a full hour in it says 60: a shorter one that crosses the hour.
        expect(b - a).toBeLessThan(60);
        expect(Math.floor(b / 60)).toBe(Math.floor(a / 60) + 1);
        oneHour++;
        continue;
      }
      expect(b % 60 < a % 60).toBe(y % 60 < x % 60);
      expect(Math.floor(a / 60) === Math.floor(b / 60)).toBe(
        Math.floor(x / 60) === Math.floor(y / 60),
      );
    }
    expect(oneHour).toBeGreaterThan(0);
  });
});

/** The maths review of 26 December 2026: one test for each HIGH finding, and for those with a rule. */
describe("corrections after the maths review", () => {
  const SECOND = HOW_TO_KINDS.filter(
    (k) =>
      ![
        "order-numbers",
        "number-neighbours",
        "add-subtract-within",
        "add-subtract-fractions",
        // The same lesson as the one above (first set).
        "add-fractions",
        "word-problem",
      ].includes(k),
  );
  const pics = (x: HowTo) => both(x).flat().map(pictureOf);
  const isClock = (p: Pic) => p.kind === "clock";
  const page = (made: Made, steps: DoStep[]) =>
    renderToStaticMarkup(
      createElement(TutorDo, {
        heading: "An example",
        prompt: made.lesson.prompt,
        steps: steps.slice(-1),
        another: [],
        language: made.lang,
        handsOn: { grade: made.row.grade, ask: true },
        buddy: { avatarKey: "zebra", hat: null, background: null },
        own: made.own.prompt,
        ownVisual: made.own.visual,
        onClose: () => {},
      }),
    );

  it("H1: at the last step the child sees the picture of their own question, in every kind", () => {
    const seen = new Set<string>();
    for (const kind of HOW_TO_KINDS)
      for (const made of lessons(kind, 1, ["en", "af"])) {
        const { visual: own } = made.own;
        if (!own) continue;
        for (const steps of both(made.lesson).filter((s) => s.length > 0)) {
          const html = page(made, steps);
          expect(html, made.own.prompt).toContain('data-testid="own-question"');
          expect(html).toContain('role="img"');
          expect(html).not.toContain('data-testid="act-options"');
        }
        seen.add(own.kind);
      }
    for (const k of ["clock", "barGraph", "pictograph", "table", "numberLine", "placeValue"])
      expect([...seen]).toContain(k);
  });

  it("H2: the hand that is spoken about is in focus, and the numbers said stand at their marks", () => {
    let counted = 0;
    for (const { lesson } of lessons("read-clock", 40))
      for (const s of both(lesson).flat()) {
        const p = pictureOf(s);
        if (!isClock(p) || p.kind !== "clock") continue;
        const short = /short hand/i.test(s.say);
        const long = /long (red )?hand/i.test(s.say);
        if (short !== long) expect(p.focus, s.say).toBe(short ? "short" : "long");
        for (const x of p.rim) expect(x.at).toBe(x.n % 60);
        if (!p.counting) continue;
        counted++;
        const run = p.rim.map((x) => x.n);
        expect(numbersIn(s.say.split(": ")[1])).toEqual(run);
        expect(run).toEqual(run.map((_, i) => 5 * (i + 1)));
        expect(run.at(-1)).toBe(p.minute - (p.minute % 5)); // up to the hand
      }
    expect(counted).toBeGreaterThan(100);
  });
  it("H2: the child taps the numbers while counting in fives", () => {
    for (const { lesson, row } of lessons("read-clock", 10)) {
      const at = lesson.steps.findIndex((s) => {
        const p = pictureOf(s);
        return p.kind === "clock" && p.counting && p.rim.length > 1;
      });
      if (at < 0) continue;
      const act = actsFor(lesson.steps, row.grade, { yours: true })[at];
      expect(act).toMatchObject({ kind: "tap", ask: "fives" });
      if (act?.kind === "tap" && row.grade < 7)
        expect(act.frames.map((p) => (p.kind === "clock" ? p.rim.length : -1))).toEqual(
          act.frames.map((_, i) => i),
        );
    }
  });

  it("H3: from :35 the hour is 'on its way', and the hand near 12 counts from 12", () => {
    const near = new Set<number>();
    for (const { lesson, lang } of lessons("read-clock", 60, ["en", "af"])) {
      const p = pictureOf(lesson.steps[0]);
      if (p.kind !== "clock" || !lesson.answer.includes(":") || p.minute === 0) continue;
      const first = lesson.steps[0].say;
      if (p.minute >= 35)
        expect(first).toMatch(lang === "en" ? /^Not at .+ yet/ : /^Nog nie by .+ nie/);
      if (lesson.another.length < 5 || p.minute % 15 === 0) continue;
      // Worked out here: the place the hand is said to be near is really the nearest one.
      const mark = pictureOf(lesson.another[2]);
      const place = mark.kind === "clock" ? mark.rim[0].n : -1;
      const far = (x: number) => Math.abs(x - p.minute);
      expect(far(place), lesson.answer).toBe(Math.min(...[0, 15, 30, 45, 60].map(far)));
      near.add(place);
    }
    expect([...near].sort((a, b) => a - b)).toEqual([0, 15, 30, 45, 60]);
  });

  it("H4: 'the middle' is only used where every jump is the same size, with the reason first", () => {
    let middle = 0;
    for (const { lesson } of lessons("puzzle.number-chain", 25)) {
      const text = said(lesson.another);
      const same = findRule(readRow(lesson.prompt))!.kind === "difference";
      expect(/middle/.test(text)).toBe(same);
      if (!same) continue;
      middle++;
      expect(lesson.another[0].say).toMatch(/^The jumps are equal\. So/);
      expect(lesson.another.at(-1)!.say).toContain("All jumps equal? Then");
    }
    expect(middle).toBeGreaterThan(50);
  });

  it("H5: once a step says the other part, the bar prints it and has no '?'", () => {
    let printed = 0;
    for (const kind of SECOND)
      for (const { lesson } of lessons(kind, 10))
        for (const s of both(lesson).flat()) {
          const p = pictureOf(s);
          if (p.kind === "parts") printed++;
          const bar = p.kind === "visual" && p.visual.kind === "barModel" ? p.visual : null;
          // Two equal parts: the number that is said is the one already printed.
          if (bar && bar.total !== 2 * bar.part)
            expect(numbersIn(s.say), s.say).not.toContain(bar.total - bar.part);
        }
    expect(printed).toBeGreaterThan(200);
  });

  it("M1: the side of the graph goes up in the child's own steps", () => {
    const other: string[] = [];
    for (const kind of ["read-bar-graph", "read-double-bar-graph"])
      for (const { own, lesson } of lessons(kind, 25)) {
        const mine = own.visual?.kind === "barGraph" ? own.visual.step : 0;
        const graph = pics(lesson)
          .map((p) => (p.kind === "visual" ? p.visual : null))
          .find((v) => v?.kind === "barGraph");
        if (graph?.kind === "barGraph" && graph.step !== mine) other.push(`${mine} ${own.answer}`);
      }
    // Only when the child's answer is exactly one line: "every line is 100" would say it.
    for (const x of other) expect(x.split(" ")[0]).toBe(x.split(" ")[1]);
  });
  it("M2: the lines of a piece are counted, and times one line is how many more", () => {
    let seen = 0;
    for (const { lesson } of lessons("read-bar-graph", 25))
      for (const s of both(lesson).flat()) {
        const p = pictureOf(s);
        if (p.kind !== "graphPiece" || p.from === 0 || p.counted === 0) continue;
        seen++;
        const lines = p.to - p.from;
        expect(p.counted).toBe(lines);
        expect(numbersIn(s.say).at(-1)).toBe(lines * p.graph.step);
        expect(p.graph.bars[p.bar].value).toBe(p.to * p.graph.step);
      }
    expect(seen).toBeGreaterThan(50);
  });

  it("names: another hundred than the child's, and no letters for the number 1", () => {
    for (const { own, row, lesson } of lessons("number-names", 12)) {
      const mine = numbersIn(own.prompt)[0] ?? value(String(own.answer));
      const n = numbersIn(lesson.prompt)[0] ?? value(lesson.answer);
      if (mine >= 100 && (row.params as { max: number }).max >= 500)
        expect(Math.floor(n / 100), own.prompt).not.toBe(Math.floor(mine / 100));
      if (mine === 1 && numbersIn(own.prompt).length) expect(lesson.another).toEqual([]);
      expect(said(lesson.steps)).not.toMatch(/ones first: (three|five)\./);
    }
  });

  it("there is no second way only on the hour and for the number 1", () => {
    for (const kind of HOW_TO_KINDS)
      for (const { own, lesson } of lessons(kind, 5)) {
        if (lesson.another.length > 0) continue;
        expect(["read-clock", "number-names"]).toContain(kind);
        expect(String(own.answer)).toMatch(/o'clock|:00|^one$/);
      }
  });

  it("no two steps next to each other have the same picture: every step points at its words", () => {
    const SMALL = 4;
    for (const kind of SECOND)
      for (const { lesson, lang } of lessons(kind, SMALL, ["en", "af"]))
        for (const steps of both(lesson))
          steps.slice(1, -1).forEach((s, i) => {
            const [was, now] = [steps[i], s].map((x) => JSON.stringify(pictureOf(x)));
            expect(now, `${kind} ${lang}: ${steps[i].say} || ${s.say}`).not.toBe(was);
          });
  });

  it("what a picture points out is what the step says", () => {
    let seen = 0;
    for (const kind of SECOND)
      for (const { lesson } of lessons(kind, 4))
        for (const [i, s] of both(lesson).flat().entries()) {
          const { mark } = pictureOf(s);
          if (!mark || !("text" in mark) || !mark.text) continue;
          seen++;
          // Said now, or just before ("There is nothing left over").
          const said = numbersIn(`${both(lesson).flat()[i - 1]?.say ?? ""} ${s.say}`);
          for (const n of numbersIn(mark.text)) {
            // One more goes in (+1); one thing in each part; a rule as one line.
            if (mark.on === "each" || mark.on === "cols") continue;
            expect(said, `${s.say} / ${mark.text}`).toContain(n);
          }
        }
    expect(seen).toBeGreaterThan(200);
  });

  it("a graph points: the bar that is asked, then the side, then across to the number", () => {
    let seen = 0;
    for (const { lesson } of lessons("read-bar-graph", 20)) {
      const p = lesson.steps.map(pictureOf);
      if (p[0].kind !== "graph" || !p[0].askBar) continue;
      seen++;
      const [bar] = p[0].lit!;
      const { graph } = p[0];
      expect(lesson.steps[0].say).toContain(graph.bars[bar.bar].label);
      for (const x of p.slice(0, 4)) expect(x).toMatchObject({ kind: "graph", lit: [bar] });
      expect(p[1]).toMatchObject({ side: 2 });
      expect(numbersIn(lesson.steps[1].say)).toEqual([graph.step]);
      expect(p[2]).toMatchObject({ guides: true });
      expect(numbersIn(lesson.steps[2].say)).toEqual([graph.bars[bar.bar].value]);
      // The second way keeps the counted boxes while it multiplies.
      const last = pictureOf(lesson.another.at(-2)!);
      expect(last).toMatchObject({ kind: "graphPiece", guide: true, from: 0 });
      if (last.kind === "graphPiece") expect(last.counted).toBe(last.to);
    }
    expect(seen).toBeGreaterThan(20);
  });
});
