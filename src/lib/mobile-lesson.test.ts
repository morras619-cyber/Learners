/**
 * The lesson the phone app gets is the website's lesson: the same things to do, words and pictures,
 * over every maths question kind, grade and language. And the app knows every picture kind.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { askWords, describePic } from "@/components/kids/lesson-words";
import { cardLook } from "@/components/kids/card-look";
import { messagesFor } from "@/i18n";
import { doItMessagesFor } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "@/practice/how-to";
import { actsFor, asksIn, handsOn } from "@/practice/how-to/act";
import { questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import { ownSolution, SOLVED_KINDS } from "@/practice/own-solution";
import { clueLesson } from "@/practice/words/clue";
import type { StepView } from "@/practice/words/open";
import { explain, type Step } from "@/practice/tutor";
import { phoneLesson, phoneWordLesson } from "./mobile-lesson";

const load = createRequire(import.meta.url);
const { SCENE_KINDS, VISUAL_KINDS, TAP_ASKS, MARKS, cardSign, playable, playableWords } = load(
  "../../mobile/sceneParts/lessonState.cjs",
) as Record<"SCENE_KINDS" | "VISUAL_KINDS" | "TAP_ASKS" | "MARKS", string[]> & {
  cardSign: (card: object, tapped: boolean) => string | null;
  playable: (x: unknown) => unknown;
  playableWords: (x: unknown) => unknown;
};

type Row = { grade: number; templateKey: string; params: unknown };
const ROWS: Row[] = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) => {
  const file = `data/curriculum/grade${grade}_maths_question_templates.json`;
  const { questions } = JSON.parse(readFileSync(file, "utf8")) as { questions: Row[] };
  return questions.map((q) => ({ ...q, grade }));
});

type Case = {
  lang: string;
  grade: number;
  own: string;
  prompt: string;
  steps: Step[];
  another?: Step[];
  onesHeading?: string;
};
/** As showMeHow does it: the drafted lesson where there is one, else the template's own example. */
function* lessons(): Generator<Case> {
  let seed = 0;
  for (const lang of ["en", "af"])
    for (const { grade, templateKey: key, params } of ROWS)
      for (const level of [1, 3] as const) {
        const m = messagesFor(lang);
        const h = howToMessagesFor(lang);
        const own = questionAtLevel(key, params, level, seededRng(++seed), m);
        const drafted = howToLesson(key, {
          own: {
            prompt: own.prompt,
            choices: own.type === "multiple_choice" ? own.choices : undefined,
            answer: String(own.answer),
            visual: own.visual,
            says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
          },
          params,
          grade,
          rng: seededRng(seed),
          m,
          h,
        });
        const base = { lang, grade, own: String(own.answer) };
        if (drafted)
          yield { ...base, ...drafted, ...(grade <= 3 && { onesHeading: h.onesLetter }) };
        const other = questionAtLevel(key, params, level, seededRng(seed + 5000), m);
        yield { ...base, prompt: other.prompt, steps: explain(other.facts, m).steps };
      }
}

describe("phoneLesson", () => {
  it("sends the website's words and things to do, and only pictures the app can draw", () => {
    const kinds = new Set<string>();
    const visuals = new Set<string>();
    const asks = new Set<string>();
    const marks = new Set<string>();
    let twoWays = 0;
    for (const c of lessons()) {
      const { lang, grade, steps, another } = c;
      const ones = c.onesHeading !== undefined;
      const ho = handsOn(steps, grade, !!another, c.own, another);
      const lesson = phoneLesson({ ...c, handsOn: ho }, lang);
      expect(playable(lesson), `${lang} ${c.prompt}`).toBe(lesson);
      expect(lesson.ways.length).toBe(another?.length ? 2 : 1);
      if (another?.length) twoWays++;
      [steps, another ?? []].slice(0, lesson.ways.length).forEach((way, w) => {
        const acts = actsFor(way, grade, { ask: asksIn(ho, w === 1), yours: !!another });
        lesson.ways[w].forEach((s, i) => {
          const act = acts[i];
          expect(s.say).toBe(way[i].say);
          for (const p of [s.show, ...(s.act?.kind === "tap" ? s.act.frames : [])]) {
            if (!p) continue;
            kinds.add(p.picture.kind);
            if (p.picture.mark) marks.add(p.picture.mark.on);
            if (p.picture.kind === "visual") visuals.add(p.picture.visual.kind);
            expect(p.words).toBe(describePic(p.picture, lang, ones));
            expect(p.words).not.toMatch(/undefined|NaN|□/);
          }
          expect(s.act?.kind ?? "look").toBe(act?.kind ?? "look");
          if (!s.act || !act || act.kind === "look") return;
          expect(s.act.say).toBe(askWords(act, doItMessagesFor(lang)));
          if (s.act.kind === "tap") {
            asks.add(s.act.ask);
            // The step's own picture is the last frame: it is not sent twice.
            expect(s.act.frames.length + 1).toBe(act.kind === "tap" ? act.frames.length : 0);
          } else {
            kinds.add(s.act.before.picture.kind);
            // Every wrong tap gets a reason, the right one needs none.
            s.act.options.forEach((o, k) =>
              expect(!!o.reply).toBe(k !== (act.kind === "pick" ? act.right : -1)),
            );
          }
        });
      });
    }
    expect(twoWays).toBeGreaterThan(200);
    expect([...kinds].filter((k) => !SCENE_KINDS.includes(k))).toEqual([]);
    expect([...visuals].filter((k) => !VISUAL_KINDS.includes(k))).toEqual([]);
    expect([...asks].filter((k) => !TAP_ASKS.includes(k))).toEqual([]);
    expect([...marks].filter((k) => !MARKS.includes(k))).toEqual([]);
    expect(marks.size).toBeGreaterThan(12);
  });

  it("looks as the website does for each age", () => {
    const steps: Step[] = [{ say: "x", scene: { kind: "lines", lines: [] } }];
    const at = (grade: number) =>
      phoneLesson({ prompt: null, steps, handsOn: { grade, ask: false } }, "af");
    expect([1, 3, 4, 6, 7].map((g) => at(g).band)).toEqual([
      "young",
      "young",
      "middle",
      "middle",
      "older",
    ]);
    // The child's own question, in Afrikaans; a step with only words has no picture.
    expect(at(6)).toMatchObject({ heading: "Jou vraag", prompt: null });
    expect(at(6).ways[0][0]).toEqual({
      say: "x",
      count: "Stap 1 van 1",
      part: "Ek wys jou",
      show: null,
    });
    expect(
      describePic(
        { kind: "blocks", text: "12", blocks: { hundreds: 0, tens: 1, ones: 2 } },
        "en",
        true,
      ),
    ).toMatch(/^12\. /);
    expect(
      askWords({ kind: "tap", ask: "row", n: "4", frames: [], taps: 1 }, doItMessagesFor("en")),
    ).toContain("4");
  });
});

it("a pictograph has the same little pictures as on the website", () => {
  const source = readFileSync("mobile/PracticeVisual.js", "utf8");
  const things = /const things = \{([\s\S]*?)\};/.exec(source)![1];
  const mine = Object.fromEntries(
    [...things.matchAll(/(\w+): "([^"]+)"/g)].map((x) => [x[1], x[2]]),
  );
  expect(mine).toEqual(messagesFor("en").mq.thingEmoji);
});

/** The app's own tests play lessons with these words, so they must be the real ones. */
it("the words in the app's tests are the ones sent", () => {
  const file = "mobile/tests/fixtures/lessonWords.json";
  const kept = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  const steps: Step[] = [{ say: "x", scene: { kind: "lines", lines: [] } }];
  for (const lang of ["en", "af"]) {
    const of = (prompt: string | null) =>
      phoneLesson({ prompt, steps, handsOn: { grade: 4, ask: false } }, lang);
    const lesson = { language: "en" as const, prompt: "x", steps: [] };
    expect(kept[lang]).toEqual({
      example: of("x").heading,
      own: of(null).heading,
      headings: of("x").headings,
      watch: of("x").ways[0][0].part,
      words: of("x").words,
      wordLesson: phoneWordLesson(lesson, { language: lang, gradeNumber: 4 }).words,
    });
  }
});

describe("phoneWordLesson", () => {
  it("sends the clue lesson whole, says that it is the child's own, and names no right answer", () => {
    const q = {
      subject: "NST",
      grade: 5,
      language: "en" as const,
      format: "choose_one" as const,
      prompt: "Which one is a mammal?",
      options: ["a dolphin", "a shark", "a snail"],
      right: ["a dolphin"],
      hint: "A mammal is an animal that feeds its babies milk.",
    };
    const { prompt, steps, another } = clueLesson(q)!;
    const view = {
      language: "en",
      prompt,
      own: true,
      steps: steps as StepView[],
      another: another as StepView[],
    } as const;
    const x = phoneWordLesson(view, { language: "af", gradeNumber: 5 });
    expect(x).toMatchObject({ own: true, prompt: "Use your clue" });
    expect(x.ways[0][0].act).toEqual(steps[0].act);
    expect(x.ways[1][0]).toMatchObject({ clue: q.hint, show: [q.prompt] });
    expect(playableWords(x)).toBe(x);
    expect(JSON.stringify(x)).not.toMatch(/"(right|answer|fits|mark)"/);
  });

  it("shows a tick or a cross on the same cards as the website", () => {
    for (const mark of [undefined, "yes", "no"] as const)
      for (const fits of [true, false])
        for (const tapped of [true, false])
          expect(cardSign({ fits, mark }, tapped)).toBe(
            cardLook({ fits, mark }, tapped, true).sign,
          );
  });

  it("keeps the lesson in the language of the question and the buttons in the child's", () => {
    const step = { say: "Listen.", act: { kind: "try" as const, cards: [] } };
    const x = phoneWordLesson(
      { language: "en", prompt: "Which word?", steps: [step], another: [step, step] },
      { language: "af", gradeNumber: 7 },
    );
    expect(x).toMatchObject({ language: "en", band: "older", prompt: "Which word?" });
    expect(x.ways.map((w) => w.map((s) => s.count))).toEqual([
      ["Stap 1 van 1"],
      ["Stap 1 van 2", "Stap 2 van 2"],
    ]);
    expect(x.words.done).toBe("Ek is reg!");
  });
});

describe("the worked solution of the child's own question on the phone", () => {
  it.each(["en", "af"])("the app can play both ways, and no “Now you” follows (%s)", (lang) => {
    const m = messagesFor(lang);
    const q = { prompt: m.mq.primeFactorsOf("278"), answer: "2 × 139" };
    const made = ownSolution("prime-factors", q, { grade: 7, m, h: howToMessagesFor(lang) })!;
    const sent = phoneLesson(
      { prompt: null, ...made, finished: true, handsOn: { grade: 7, ask: false } },
      lang,
    );
    expect(sent.yours).toBe(false);
    expect(sent.wayFrom).toBe(2);
    expect(sent.heading).toBe(m.tutorUi.yourQuestion);
    expect(sent.ways.map((w) => w.map((s) => s.say))).toEqual([
      made.steps.map((s) => s.say),
      made.another!.map((s) => s.say),
    ]);
    for (const step of sent.ways.flat()) {
      expect(SCENE_KINDS).toContain(step.show!.picture.kind);
      expect(step.show!.words).not.toMatch(/\{n\}|undefined/);
      expect(step.act?.kind ?? "tap").toBe("tap");
    }
    const json = JSON.parse(JSON.stringify(sent));
    expect(playable(json)).toEqual(json);
  });

  it("the app can draw and play the solution of every kind that is switched on", () => {
    const sentKinds = new Set<string>();
    let seed = 0;
    for (const lang of ["en", "af"])
      for (const { grade, templateKey: key, params } of ROWS) {
        if (!SOLVED_KINDS.includes(key)) continue;
        const m = messagesFor(lang);
        for (const level of [1, 3] as const) {
          const own = questionAtLevel(key, params, level, seededRng(++seed), m);
          const q = {
            prompt: own.prompt,
            answer: String(own.answer),
            choices: own.type === "multiple_choice" ? own.choices : undefined,
            visual: own.visual,
            says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
            params,
          };
          const made = ownSolution(key, q, { grade, m, h: howToMessagesFor(lang) });
          if (!made) continue;
          sentKinds.add(key);
          const sent = phoneLesson(
            { prompt: null, ...made, finished: true, handsOn: { grade, ask: false } },
            lang,
          );
          expect(sent.yours).toBe(false);
          for (const step of sent.ways.flat()) {
            if (!step.show) continue;
            const pic = step.show.picture;
            expect(SCENE_KINDS, `${key} ${own.prompt}`).toContain(pic.kind);
            if (pic.kind === "visual") expect(VISUAL_KINDS).toContain(pic.visual.kind);
            expect(step.show.words).not.toMatch(/\{n\}|undefined|NaN/);
          }
          const json = JSON.parse(JSON.stringify(sent));
          expect(playable(json), `${key} ${own.prompt}`).toEqual(json);
        }
      }
    expect(SOLVED_KINDS.filter((k) => !sentKinds.has(k))).toEqual([]);
  });
});
