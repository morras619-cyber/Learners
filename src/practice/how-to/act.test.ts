/**
 * What a child does in a lesson, over every maths question kind, grade, level and language: always
 * something true, never too much, never the child's own answer, and always a way on.
 */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { askWords, describePic } from "@/components/kids/lesson-words";
import { TutorDo } from "@/components/kids/TutorDo";
import { messagesFor } from "@/i18n";
import { doItMessagesFor, doItWords } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { questionAtLevel } from "../levels";
import { seededRng } from "../numbers";
import { explain, type Scene, type Step } from "../tutor";
import type { Visual } from "../visuals";
import {
  actsFor,
  asksIn,
  blocksOf,
  handsOn,
  MAX_TAPS,
  maxActs,
  maxQuestions,
  maxScreens,
  screensOf,
  type Act,
  type Blocks,
  type DoStep,
  type Pic,
} from "./act";
import { HOW_TO_KINDS, howToLesson } from "./index";
import { lessons as drafted } from "./test-lessons";
import { equationIn, equationOf, fractionOptions, optionsFor } from "./wrong-ideas";

type Row = { grade: number; templateKey: string; params: unknown };
const ROWS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) => {
  const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
  const { questions } = JSON.parse(readFileSync(file, "utf8")) as { questions: Row[] };
  return questions.map((q) => ({ grade, templateKey: q.templateKey, params: q.params }));
});
type Case = {
  steps: DoStep[];
  grade: number;
  yours: boolean;
  own: string;
  lang: string;
  key: string;
};

/** The template's own example, and the drafted lesson both ways, for every link in the bank. */
function* lessons(times = 1): Generator<Case> {
  let seed = 0;
  for (const lang of ["en", "af"])
    for (const { grade, templateKey: key, params } of ROWS)
      for (const level of [1, 2, 3] as const)
        for (let k = 0; k < times; k++) {
          const m = messagesFor(lang);
          const own = questionAtLevel(key, params, level, seededRng(++seed), m);
          const other = questionAtLevel(key, params, level, seededRng(seed + 5000), m);
          const base = { grade, lang, key, own: String(own.answer) };
          yield { ...base, steps: explain(other.facts, m).steps, yours: false };
          const drafted = howToLesson(key, {
            own: {
              prompt: own.prompt,
              choices: own.type === "multiple_choice" ? own.choices : undefined,
              answer: base.own,
              says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
              visual: own.visual,
            },
            params,
            grade,
            rng: seededRng(seed),
            m,
            h: howToMessagesFor(lang),
          });
          if (drafted) {
            yield { ...base, steps: drafted.steps, yours: true };
            if (drafted.another.length) yield { ...base, steps: drafted.another, yours: true };
          }
        }
}
const plain = (t: string) => t.replace(/[ \u00a0]/g, "");
/** The most screens of one way, per grade: a child in Grade 2 had up to 19 for 3 × 2. */
describe("how long a lesson is", () => {
  // The template's own column sums can take 17 screens: so a child gets the lesson, not those.
  it("a sum with zeros in the way has its own lesson, also with five and six digits", () => {
    const m = messagesFor("en");
    for (const [prompt, answer] of [
      ["96 800 − 18 317 = □", "78483"],
      ["900 141 − 576 114 = □", "324027"],
      ["500 000 − 123 456 = □", "376544"],
    ])
      for (let seed = 1; seed <= 20; seed++) {
        const lesson = howToLesson("subtract", {
          own: { prompt, answer, says: [] },
          params: { max: 999999 },
          grade: 6,
          rng: seededRng(seed),
          m,
          h: howToMessagesFor("en"),
        });
        expect(lesson, prompt).not.toBeNull();
        for (const way of [lesson!.steps, lesson!.another])
          expect(screensOf(actsFor(way, 6, { yours: true })), prompt).toBeLessThanOrEqual(12);
      }
  });
  it("no way of any kind has more than 10 screens in Grades 1 to 3, 12 after that", () => {
    const long = new Set<string>();
    let cut = 0;
    for (const { steps, grade, yours, key, lang } of lessons(2)) {
      const acts = actsFor(steps, grade, { yours });
      const n = screensOf(acts);
      // Sums in columns without a draft lesson: one step for every digit, up to 17 of them, from the
      // template itself (Grades 4 to 6). Those steps cannot be left out here.
      const fromTemplate = !yours && grade > 3 && ["subtract", "multiply"].includes(key);
      if (n > maxScreens(grade) && !fromTemplate) long.add(`${key} grade ${grade} ${lang}: ${n}`);
      if (n === maxScreens(grade)) cut++;
      // Every thing to do stays: only its long run of taps gets shorter.
      for (const a of acts) if (a?.kind === "tap") expect(a.taps).toBeGreaterThanOrEqual(1);
    }
    expect([...long]).toEqual([]);
    expect(cut).toBeGreaterThan(0);
  }, 60_000);
});
const doing = (a: Act | null) => a !== null && a.kind !== "look";

describe("every lesson", () => {
  it("asks only the lesson's own questions in the second way, and never with the own answer", () => {
    let asked = 0;
    for (const key of HOW_TO_KINDS)
      for (const { row, own, lesson } of drafted(key, 1)) {
        if (!lesson.another.length) continue;
        const x = handsOn(lesson.steps, row.grade, true, String(own.answer), lesson.another);
        const acts = actsFor(lesson.another, row.grade, { ask: asksIn(x, true), yours: true });
        acts.forEach((a, i) => {
          if (a?.kind !== "pick") return;
          asked++;
          expect(lesson.another[i].choose, `${key}: ${own.prompt}`).toBeDefined();
          expect(a.options.map((o) => plain(o.text))).not.toContain(plain(String(own.answer)));
        });
        // The answer is known: then nothing is asked in either way.
        expect(asksIn({ ...x, ask: false }, true)).toBe(false);
      }
    expect(asked).toBeGreaterThan(500);
  });

  it("has true, few, distinct things to do, and never the child's own answer", () => {
    const kinds = new Set<string>();
    const asks = new Set<string>();
    let questions = 0;
    for (const c of lessons()) {
      const { grade, yours, own, steps } = c;
      const { ask } = handsOn(steps, grade, yours, own);
      const acts = actsFor(steps, grade, { ask, yours });
      const where = `${c.key} grade ${grade} ${c.lang}`;
      expect(acts.length).toBe(steps.length);
      // First: I show you. Only in a bar graph the child can find the bar that is asked.
      if (doing(acts[0])) expect(acts[0], where).toMatchObject({ kind: "pick", ask: "bar" });
      if (yours) expect(doing(acts[acts.length - 1]), where).toBe(false); // last: the child's own
      expect(acts.filter(doing).length, where).toBeLessThanOrEqual(maxActs(grade));
      const picks = acts.filter((a) => a?.kind === "pick");
      expect(picks.length, where).toBeLessThanOrEqual(maxQuestions(grade));
      if (acts.some(doing)) kinds.add(c.key);
      acts.forEach((a, i) => {
        if (!a || a.kind === "look") return;
        asks.add(a.ask);
        const words = askWords(a, doItMessagesFor(c.lang));
        expect(words, where).toMatch(/\S/);
        expect(words, where).not.toMatch(/undefined|NaN/);
        if (a.kind === "tap") {
          expect(a.taps, where).toBeGreaterThanOrEqual(1);
          expect(a.taps, where).toBeLessThanOrEqual(MAX_TAPS);
          expect(a.taps, where).toBeLessThan(a.frames.length);
          expect(JSON.stringify(a.frames[0]), where).not.toBe(JSON.stringify(a.frames.at(-1)));
          return;
        }
        questions++;
        const texts = a.options.map((o) => plain(o.text));
        if (a.ask === "bar" && a.pic.kind === "graph") {
          // Every bar can be tapped; before that no bar is lit, and the reply names the wrong one.
          expect(texts, where).toEqual(a.pic.graph.bars.map((b) => plain(b.label)));
          expect(a.pic.lit, where).toBeUndefined();
          for (const o of a.options) if (o.why) expect(o.n).toBe(o.text);
        }
        expect(a.options.length, where).toBeGreaterThanOrEqual(2);
        expect(
          a.options.findIndex((o) => !o.why && !o.tip),
          where,
        ).toBe(a.right);
        expect(a.options.filter((o) => !o.why && !o.tip).length, where).toBe(1);
        // A digit or a number in the picture may stand there twice only as a place, not an answer.
        if (!a.spots) {
          expect(new Set(texts).size, where).toBe(texts.length);
          expect(texts.length, where).toBeLessThanOrEqual(3);
          expect(
            texts.map((t) => t.replace(/^R/, "")),
            where,
          ).not.toContain(plain(own));
          // The answer is what the step then says or shows.
          const later = plain(steps[i].say + JSON.stringify(steps[i].scene)).replace(/\D+/g, " ");
          // A drawing may stay the same: the question is about what it shows (is a side curved?).
          if (a.pic.kind !== "drawn") expect(a.pic, where).not.toEqual(a.after);
          if (
            a.pic.kind !== "drawn" &&
            steps[i].scene.kind === "lines" &&
            // "Yes" and "no" are answered in the words, not in the sum.
            /\d/.test(texts[a.right]) &&
            !texts[a.right].includes("/")
          ) {
            // "10 ÷ 5" is a sum to choose: all of it is said, with its sign.
            if (/\d ?[+−×÷] ?\d/.test(texts[a.right]))
              expect(plain(steps[i].say).replace(/ /g, ""), where).toContain(
                texts[a.right].replace(/ /g, ""),
              );
            else expect(` ${later} `, where).toContain(` ${texts[a.right].replace(/^R/, "")} `);
          }
        }
      });
    }
    // Hands on for the kinds that have pictures or sums; the rest need a better lesson first.
    expect(kinds.size).toBeGreaterThan(40);
    expect(questions).toBeGreaterThan(500);
    for (const x of ["jump", "deal", "openTen", "openTenBlock", "cut", "colour", "gap", "box"])
      expect([...asks]).toContain(x);
  });

  it("does the same in both languages", () => {
    const shape = (lang: string) =>
      [...lessons()]
        .filter((c) => c.lang === lang)
        .map(({ steps, grade, yours }) =>
          actsFor(steps, grade, { yours })
            .map((a) => (a && a.kind !== "look" ? a.ask : ""))
            .join(),
        );
    // Different random numbers per language, so compare what can be done, not where.
    const [en, af] = ["en", "af"].map((l) => new Set(shape(l).join().split(",")));
    expect([...af].sort()).toEqual([...en].sort());
  });

  it("asks nothing where the answer is known: the second way, the child's own question", () => {
    for (const { steps, grade } of lessons())
      expect(actsFor(steps, grade, { ask: false }).some((a) => a?.kind === "pick")).toBe(false);
  });

  it("every picture has words for a child who listens, and they do not tell the answer", () => {
    for (const { steps, grade, yours, lang } of lessons())
      for (const a of actsFor(steps, grade, { yours })) {
        if (!a || a.kind === "look") continue;
        const pic = a.kind === "tap" ? a.frames[0] : a.pic;
        const words = describePic(pic, lang, grade <= 3);
        expect(words).not.toMatch(/undefined|NaN|□/);
        if (a.kind === "pick" && !a.spots && pic.kind === "lines" && pic.lines.length === 1)
          expect(words.split(/ [=] /)[1] ?? "").not.toContain(a.options[a.right].text);
      }
  });
});

const say = (text: string, scene: Scene, more: object = {}): DoStep => ({
  say: text,
  scene,
  ...more,
});
const words = say("Look.", { kind: "lines", lines: [] });
const line = (text: string): Scene => ({ kind: "lines", lines: [[{ text }]] });
const act = (steps: Step[], i: number, grade = 4) => actsFor(steps, grade)[i];

describe("one kind at a time", () => {
  const line5 = (shown: number): Scene => ({
    kind: "jumps",
    stops: [3, 4, 5, 6, 7, 8, 9, 10, 11],
    labels: Array(8).fill("+1"),
    shown,
  });

  it("I show the first jump, the child makes the next ones; a long count finishes itself", () => {
    const steps = [say("a", line5(0)), say("b", line5(1)), say("c", line5(4)), say("d", line5(8))];
    expect(act(steps, 1)).toBeNull();
    expect(act(steps, 2)).toMatchObject({ kind: "tap", ask: "jump", taps: 3 });
    const long = act([say("a", line5(0)), say("b", line5(8))], 1);
    expect(long).toMatchObject({ taps: 3 });
    expect(long?.kind === "tap" && long.frames.length).toBe(9);
    // Grade 7 makes them in one go.
    expect(act([say("a", line5(0)), say("b", line5(8))], 1, 7)).toMatchObject({ taps: 1 });
  });

  it("sharing deals one to each child; grouping makes groups; the two never mix", () => {
    const round = (total: number): Scene => ({ kind: "groups", total, size: 3 });
    const share = [
      say("12 and 3", line("12   3")),
      say("a", round(3), { share: 3 }),
      say("b", round(12), { share: 3 }),
    ];
    const [known, first, rest] = actsFor(share, 2);
    expect(known).toEqual({
      kind: "look",
      pic: { kind: "sharing", total: 12, kids: 3, rounds: 0 },
    });
    expect(first).toEqual({
      kind: "look",
      pic: { kind: "sharing", total: 12, kids: 3, rounds: 1 },
    });
    expect(rest).toMatchObject({ kind: "tap", ask: "deal", taps: 3 });
    const pairs = [say("a", round(7)), say("b", round(7))];
    expect(actsFor(pairs, 2)).toMatchObject([
      { kind: "look", pic: { kind: "grouping", made: 0 } },
      { kind: "tap", ask: "group", n: "3", taps: 3 },
    ]);
  });

  it("opens and ties a ten: the number stays the same", () => {
    const sticks = (tens: number, ones: number): Scene => ({
      kind: "visual",
      visual: { kind: "bundles", tens, ones },
    });
    expect(act([say("a", sticks(4, 2)), say("b", sticks(3, 12))], 1)).toMatchObject({
      ask: "openTen",
    });
    expect(act([say("a", sticks(3, 12)), say("b", sticks(4, 2))], 1)).toMatchObject({
      ask: "tieOnes",
    });
    expect(act([say("a", sticks(3, 5)), say("b", sticks(3, 2))], 1)).toMatchObject({
      ask: "takeSticks",
      n: "3",
      taps: 3,
    });
    // More than one change at once is shown, not done.
    expect(act([say("a", sticks(3, 5)), say("b", sticks(2, 2))], 1)).toBeNull();
    expect(
      act([words, say("a", line("7 + 5 = 12")), say("b", line("12 = 10 + 2"))], 2),
    ).toMatchObject({
      ask: "makeTen",
      frames: [{ blocks: { tens: 0, ones: 12 } }, { blocks: { tens: 1, ones: 2 } }],
    });
  });

  it("a swap never changes the number, in any lesson: 10 loose ones are 1 ten, both ways", () => {
    const worth = (pic: Pic): number | null => {
      const p = pic as { kind: string; visual?: Visual; blocks?: Blocks };
      if (p.kind === "blocks" && p.blocks)
        return p.blocks.hundreds * 100 + p.blocks.tens * 10 + p.blocks.ones;
      const v = p.kind === "visual" ? p.visual : undefined;
      // Bigger numbers stay a sum on the board: 200 + 110 + 5 is still 315.
      const open = p.kind === "lines" ? blocksOf(pic) : null;
      if (open) return open.hundreds * 100 + open.tens * 10 + open.ones;
      return v?.kind === "bundles" ? (v.hundreds ?? 0) * 100 + v.tens * 10 + v.ones : null;
    };
    const SWAPS =
      /^(openTen|openHundred|openTenBlock|openHundredBlock|tieOnes|makeTen|makeHundred)$/;
    const done = new Map<string, number>();
    for (const { steps, grade, yours, key, lang } of lessons(3))
      for (const [i, a] of actsFor(steps, grade, { yours }).entries()) {
        if (a?.kind !== "tap" || !SWAPS.test(a.ask)) continue;
        const all = a.frames.map(worth);
        const about = `${key} grade ${grade} ${lang}, ${a.ask}: ${steps[i].say}`;
        expect(all, about).not.toContain(null);
        expect(new Set(all).size, about).toBe(1);
        done.set(a.ask, (done.get(a.ask) ?? 0) + 1);
        // Opening a ten: the words say it is still the same number, and which.
        if (a.ask === "openTen" && /^(Open one ten\.|Maak een tien los\.)/.test(steps[i].say))
          expect(steps[i].say, about).toMatch(new RegExp(`(Still|Steeds) ${all[0]}:`));
      }
    // Both ways round: a ten is opened, and ten loose ones are tied.
    expect(done.get("openTen") ?? 0).toBeGreaterThan(5);
    expect(done.get("tieOnes") ?? 0).toBeGreaterThan(5);
  }, 60_000);

  it("another number is a new picture: nothing is 'taken away' to get there", () => {
    const sticks = (tens: number, ones: number): Scene => ({
      kind: "visual",
      visual: { kind: "bundles", tens, ones },
    });
    const two = [say("Make 15.", sticks(1, 5)), say("Make 5.", sticks(0, 5), { fresh: true })];
    expect(act(two, 1)).toBeNull();
    // In every real lesson: sticks are only taken away where something is taken away.
    for (const { key, steps, grade, yours } of lessons())
      if (["compare-symbol", "expand-number", "number-names"].includes(key))
        for (const a of actsFor(steps, grade, { yours }))
          expect(a && a.kind === "tap" ? a.ask : "", key).not.toMatch(/^take/);
  });

  it("an end of the line that the child knows stays printed; one we look for is a '?'", () => {
    const line = (shown: number, hideLast: boolean): Scene => ({
      kind: "jumps",
      stops: [93, 97, 100],
      labels: ["+4", "+3"],
      shown,
      hideLast,
    });
    const hidden = (list: Step[], i: number) => {
      const a = act(list, i);
      return a?.kind === "tap"
        ? a.frames.map((p) => p.kind === "jumps" && p.hideLast === true)
        : null;
    };
    expect(hidden([say("a", line(0, false)), say("b", line(2, false))], 1)).toEqual([
      false,
      false,
      false,
    ]);
    expect(hidden([say("a", line(0, true)), say("b", line(2, false))], 1)).toEqual([
      true,
      true,
      false,
    ]);
  });

  it("shows the blocks that are left, place by place", () => {
    const part = (n: number, tone: "hundreds" | "tens" | "units" | "answer") => ({
      text: `${n}`,
      tone,
    });
    const plus = { text: "+", tone: "muted" as const };
    const top = [part(300, "hundreds"), plus, part(30, "tens"), plus, part(12, "units")];
    const take = [
      { text: "− (", tone: "muted" as const },
      part(100, "hundreds"),
      plus,
      part(5, "units"),
    ];
    const dots = { text: "…", tone: "muted" as const };
    const found = [
      { text: "=", tone: "muted" as const },
      dots,
      plus,
      dots,
      plus,
      part(7, "answer"),
    ];
    expect(blocksOf({ kind: "lines", lines: [top, take] })).toEqual({
      hundreds: 3,
      tens: 3,
      ones: 12,
    });
    expect(blocksOf({ kind: "lines", lines: [top, take, found] })).toEqual({
      hundreds: 3,
      tens: 3,
      ones: 7,
    });
    expect(blocksOf({ kind: "lines", lines: [top] })).toBeNull();
  });

  it("does not ask what was already told", () => {
    expect(
      act([say("Start at 3.", line("3")), say("So 3 + 4 = 7.", line("3 + 4 = 7"))], 1),
    ).toMatchObject({
      kind: "pick",
    });
    expect(
      act([say("You land on 7.", line("3")), say("So 3 + 4 = 7.", line("3 + 4 = 7"))], 1),
    ).toBeNull();
  });
});

describe("the wrong answers", () => {
  const texts = (sum: string) =>
    optionsFor(equationOf(sum)!)!.map((o) => `${o.text} ${o.why ?? "right"}`);
  it.each([
    ["28 + 17 = 45", ["11 add", "35 lostTen", "45 right"]],
    ["42 − 17 = 25", ["25 right", "35 swapped", "59 take"]],
    ["20 + 90 = 110", ["11 zeros", "70 add", "110 right"]],
    ["54 ÷ 6 = 9", ["8 tooFew", "9 right", "10 tooMany"]],
    ["R11 × 6 = R66", ["R17 groups", "R55 oneGroup", "R66 right"]],
    ["4 + 10 × 6 = 64", ["64 right", "84 order"]],
  ])("%s", (sum, options) => expect(texts(sum)).toEqual(options));

  it("reads only sums that are true and whole", () => {
    expect(equationOf("3 + 4 = 8")).toBeNull();
    expect(equationOf("1/5 + 2/5 = 3/5")).toBeNull();
    expect(equationOf("8 × 26 = 8 × 20 + 8 × 6")).toBeNull();
    expect(equationIn("Now there are enough ones: 12 − 7 = 5.", 5)).toEqual({
      sum: "12 − 7",
      result: "5",
    });
    expect(equationIn("Make it 3,5 + 2 = 5", 5)).toBeNull();
    expect(fractionOptions("1/5 + 2/5 = 3/5")!.map((o) => o.text)).toEqual(["3/5", "3/10"]);
  });
});

describe("the words", () => {
  const every = (w: (typeof doItWords)["en"]) => [
    ...Object.values(w.tap).map((x) => x("12")),
    ...Object.values(w.why).map((x) => x("12", "34")),
    w.pick.box,
    w.pick.find,
    w.pick.differ,
    w.pick.near("795"),
  ];
  it("are short, with the same numbers in both languages", () => {
    const [en, af] = [every(doItWords.en), every(doItWords.af)];
    en.forEach((t, i) => {
      for (const x of [t, af[i]]) expect(x.split(" ").length, x).toBeLessThanOrEqual(17);
      expect(af[i].match(/\d+/g) ?? []).toEqual(t.match(/\d+/g) ?? []);
    });
    expect([...en, ...af].join(" ")).not.toMatch(/wrong|verkeerd|well done|great|score|punt/i);
  });
});

describe("the screen", () => {
  const steps = [
    say("Start.", line("3")),
    say("So 3 + 4 = 7.", line("3 + 4 = 7")),
    say("Now you try.", { kind: "lines", lines: [] }),
  ];
  const page = (grade: number, extra: object = {}, list = steps) =>
    renderToStaticMarkup(
      createElement(TutorDo, {
        heading: "An example",
        prompt: "3 + 4",
        steps: list,
        language: "en",
        handsOn: { grade, ask: true },
        buddy: { avatarKey: "zebra", hat: null, background: null },
        onClose: () => {},
        ...extra,
      }),
    );
  it("says which part of the lesson it is; Grade 7 has no character", () => {
    expect(page(2)).toContain("I show you");
    expect(page(2)).toContain('data-band="young"');
    expect(page(2)).toContain("lion");
    expect(page(7)).toContain('data-band="older"');
    expect(page(7)).not.toContain("lion");
  });
  it("draws every picture there is, to act on and finished", () => {
    let drawn = 0;
    for (const { steps, grade, yours, lang } of lessons()) {
      if (++drawn % 41) continue; // a spread of them, 41 is prime
      // Each step on its own as the first of a lesson: its picture is drawn.
      for (const s of steps)
        expect(page(grade, { language: lang, another: yours ? steps : undefined }, [s])).toContain(
          "tutor-scene",
        );
    }
  });
});
