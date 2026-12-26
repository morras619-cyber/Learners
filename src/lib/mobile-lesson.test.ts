/**
 * The lesson the phone app gets is the website's lesson: the same things to do, words and pictures,
 * over every maths question kind, grade and language. And the app knows every picture kind.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { askWords, describePic } from "@/components/kids/TutorDo";
import { messagesFor } from "@/i18n";
import { doItMessagesFor } from "@/i18n/do-it";
import { howToMessagesFor } from "@/i18n/how-to";
import { howToLesson } from "@/practice/how-to";
import { actsFor, handsOn } from "@/practice/how-to/act";
import { questionAtLevel } from "@/practice/levels";
import { seededRng } from "@/practice/numbers";
import { explain, type Step } from "@/practice/tutor";
import { askLine, phoneLesson, phoneWordLesson, pictureWords } from "./mobile-lesson";

const load = createRequire(import.meta.url);
const { SCENE_KINDS, VISUAL_KINDS, TAP_ASKS } = load(
  "../../mobile/sceneParts/lessonState.cjs",
) as Record<string, string[]>;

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
    let twoWays = 0;
    for (const c of lessons()) {
      const { lang, grade, steps, another } = c;
      const ones = c.onesHeading !== undefined;
      const ho = handsOn(steps, grade, !!another, c.own);
      const lesson = phoneLesson({ ...c, handsOn: ho }, lang);
      expect(lesson.ways.length).toBe(another ? 2 : 1);
      if (another) twoWays++;
      [steps, another ?? []].slice(0, lesson.ways.length).forEach((way, w) => {
        const acts = actsFor(way, grade, { ask: ho.ask && w === 0, yours: !!another });
        lesson.ways[w].forEach((s, i) => {
          const act = acts[i];
          expect(s.say).toBe(way[i].say);
          for (const p of [s.show, ...(s.act?.kind === "tap" ? s.act.frames : [])]) {
            if (!p) continue;
            kinds.add(p.picture.kind);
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
      pictureWords(
        { kind: "blocks", text: "12", blocks: { hundreds: 0, tens: 1, ones: 2 } },
        "en",
        true,
      ),
    ).toMatch(/^12\. /);
    expect(askLine({ kind: "tap", ask: "row", n: "4", frames: [], taps: 1 }, "en")).toContain("4");
  });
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
