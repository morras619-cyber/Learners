/** No question twice in a round (third walk, B1), over every maths topic, both languages. */
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { LEVELS, nextLevel, type Level } from "./levels";
import {
  givenBefore,
  kindsApart,
  questionKey,
  servedKey,
  withoutRepeats,
  type Asked,
} from "./no-repeats";
import { seededRng, shuffle, type Rng } from "./numbers";
import { SESSION_LENGTH, templateVariant } from "./session";
import { SETTINGS } from "./true-draws";

type Row = { templateKey: string; params: never; objectiveCode: string };
const rows = SETTINGS as unknown as Row[];
const topics = [...new Set(rows.map((r) => r.objectiveCode.split("-").slice(0, 3).join("-")))];
const inTopic = (t: string) => rows.filter((r) => r.objectiveCode.startsWith(`${t}-`));

type Slot = {
  questionId: string;
  objectiveId: string;
  templateKey: string;
  variants: Asked[];
  level?: Level;
};

/** A round as session.ts makes it, answered as a child would; `fresh`: opened through the door. */
function round(topic: string, rng: Rng, language: "en" | "af", fresh: boolean, right: number) {
  const m = messagesFor(language);
  const kinds = inTopic(topic).filter((r) => !r.templateKey.startsWith("puzzle."));
  const draw = (s: Slot, i: number) => {
    const r = rows[Number(s.questionId)];
    return templateVariant(r.templateKey, r.params, LEVELS[i], rng, m);
  };
  let items: Slot[] = [];
  while (kinds.length > 0 && items.length < SESSION_LENGTH)
    for (const r of shuffle(rng, kinds)) {
      if (items.length === SESSION_LENGTH) break;
      const slot = {
        questionId: String(rows.indexOf(r)),
        objectiveId: r.objectiveCode,
        templateKey: r.templateKey,
        variants: [] as Asked[],
      };
      items.push({ ...slot, variants: LEVELS.map((_, i) => draw(slot, i)) });
    }
  if (items.length === 0) return { keys: [], length: 0 };
  items[0].level = 1;
  let level = { level: 1 as Level, streak: 0 };
  if (fresh) items = kindsApart(items);
  for (let c = 0; c < items.length; c++) {
    if (fresh) {
      const next = [1, level.level, nextLevel(level, true).level, nextLevel(level, false).level];
      items = withoutRepeats(
        items,
        { shown: c + 1, next: [...new Set(next)].map((l) => l - 1) },
        draw,
      );
    }
    level = nextLevel(level, rng() < right);
    if (items[c + 1]) items[c + 1].level = level.level;
  }
  return { keys: items.map(servedKey), length: items.length };
}

const repeats = (keys: string[]) => keys.length - new Set(keys).size;

describe("no question twice in a round", () => {
  it("every topic of Grades 1 to 7, in both languages, for a child who gets few or many right", () => {
    const now = { rounds: 0, repeats: 0, short: 0, shortest: 10 };
    const before = { rounds: 0, repeats: 0 };
    let seed = 0;
    for (const topic of topics)
      for (const language of ["en", "af"] as const)
        for (const right of [0.2, 0.9]) {
          const old = round(topic, seededRng(++seed), language, false, right);
          before.rounds++;
          before.repeats += repeats(old.keys) > 0 ? 1 : 0;
          const r = round(topic, seededRng(seed), language, true, right);
          expect(repeats(r.keys), `${topic} ${language}`).toBe(0);
          expect(r.length, topic).toBeGreaterThan(0);
          now.rounds++;
          if (r.length < SESSION_LENGTH) now.short++;
          now.shortest = Math.min(now.shortest, r.length);
        }
    // Control: as the round is made without it, many rounds ask something twice.
    expect(before.repeats).toBeGreaterThan(before.rounds / 10);
    // A shorter round only where the kinds really have no other question.
    expect(now.short).toBeLessThan(now.rounds / 5);
  }, 300_000);
});

describe("the rules", () => {
  const q = (prompt: string): Asked => ({ prompt });
  const slot = (id: string, prompt: string, templateKey?: string) => ({
    questionId: id,
    objectiveId: id,
    templateKey,
    ...q(prompt),
  });
  const at = { shown: 1, next: [0] };

  it("a hand-written question that comes again gives its place to a sum, or goes", () => {
    const own = slot("a", "What is a habitat?");
    expect(withoutRepeats([own, slot("b", "Who?"), own], at, () => null)).toHaveLength(2);
    const sums = { ...slot("s", ""), templateKey: "add", prompt: undefined, variant: q("1 + 1") };
    let n = 1;
    const items = withoutRepeats([own, sums, { ...own }] as never[], at, (s) =>
      (s as typeof sums).templateKey ? q(`1 + ${++n}`) : null,
    );
    expect(items.map(servedKey)).toEqual(
      [q("What is a habitat?"), q("1 + 1"), q("1 + 2")].map(questionKey),
    );
  });
  it("the question on the screen never changes, also when it is a repeat already", () => {
    const items = [slot("a", "x"), slot("a", "x"), slot("b", "y")];
    expect(withoutRepeats(items, { ...at, shown: 2 }, () => null)).toEqual(items);
  });
  it("the same sum with its choices in another order is the same; another picture is not", () => {
    const pick = (choices: string[]) => questionKey({ prompt: "Which is bigger?", choices });
    expect(pick(["1/2", "1/3"])).toBe(pick(["1/3", "1/2"]));
    expect(pick(["1/2", "1/3"])).not.toBe(pick(["1/2", "1/4"]));
    // The database keeps the parts of a picture in another order.
    expect(questionKey({ prompt: "How many?", visual: { n: 3, kind: "row" } })).toBe(
      questionKey({ prompt: "How many?", visual: { kind: "row", n: 3 } }),
    );
    expect(questionKey({ prompt: "How many?", visual: { n: 3 } })).not.toBe(
      questionKey({ prompt: "How many?", visual: { n: 4 } }),
    );
  });
  it("a second question after help is not asked again later in the round", () => {
    const items = [slot("a", "x"), slot("b", "2 + 5"), slot("c", "y")];
    const given = givenBefore([{ prompt: "2 + 5", correctAnswer: "7" }]);
    expect(withoutRepeats(items, { ...at, given }, () => null).map((s) => s.questionId)).toEqual([
      "a",
      "c",
    ]);
  });
  it("a picture that was just explained is the same question, although the record has no picture", () => {
    const given = givenBefore([{ prompt: "How many apples?", correctAnswer: "4" }]);
    const apples = (n: number) => ({
      prompt: "How many apples?",
      visual: { n },
      answer: String(n),
    });
    expect(given(apples(4))).toBe(true);
    expect(given(apples(5))).toBe(false);
    expect(given({ prompt: "2 + 2", answer: "4" })).toBe(false);
  });
  it("another picture is another question, once the record keeps the picture (WP02, Q01 and Q02)", () => {
    const flat = { kind: "shape", sides: 4, side: 2 };
    const same = { prompt: "What is this shape called?", answer: "square" };
    const record = { prompt: same.prompt, correctAnswer: same.answer, visual: flat };
    const given = givenBefore([{ ...record, choices: ["square", "circle"] }]);
    expect(given({ ...same, visual: { ...flat, side: 5 } })).toBe(false);
    expect(given({ ...same, visual: { side: 2, sides: 4, kind: "shape" } })).toBe(true);
    expect(given({ ...same, visual: flat, choices: ["circle", "square"] })).toBe(true);
    // One old record without a picture is enough to stay careful (Q03).
    const older = { prompt: same.prompt, correctAnswer: same.answer };
    expect(givenBefore([record, older])({ ...same, visual: { ...flat, side: 5 } })).toBe(true);
    expect(givenBefore([{ ...older, visual: null }])({ ...same, visual: flat })).toBe(false);
  });
  it("work the child has begun keeps its number of questions", () => {
    const items = [slot("a", "x"), slot("b", "y"), slot("b", "y"), slot("c", "z")];
    expect(withoutRepeats(items, at, () => null)).toHaveLength(3);
    expect(withoutRepeats(items, { ...at, keepAll: true }, () => null)).toEqual(items);
  });
  it("kinds stand apart where they can, and the first question stays first", () => {
    const of = (ks: string) => [...ks].map((k, i) => slot(`${k}${i}`, "", k));
    const apart = kindsApart(of("aabbcc"));
    expect(apart[0].questionId).toBe("a0");
    expect(apart.filter((x, i) => i > 0 && x.templateKey === apart[i - 1].templateKey)).toEqual([]);
    expect(kindsApart(of("aaa"))).toHaveLength(3);
    expect(kindsApart(apart)).toEqual(apart);
  });
});
