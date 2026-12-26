import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sameIdea } from "./same-idea";

type Q = { key: string; mixUps?: Record<string, string>; format: string } & Record<string, unknown>;
const all = (file: string) =>
  (JSON.parse(readFileSync(`data/questions/${file}.json`, "utf8")) as { questions: Q[] }).questions;

const q = (prompt: string, format = "choose_one", mixUps: string[] = [], passage?: string) => ({
  format,
  ownLanguage: "en",
  en: { prompt },
  mixUps: Object.fromEntries(mixUps.map((m, i) => [String(i), m])),
  ...(passage && { passage }),
});

describe("the second question after help is about the same idea (same-idea.ts)", () => {
  it("a shared mix-up is the same idea; other mix-ups are not (the reviewer's three)", () => {
    const metaphor = q("'The sky is a bruise.' What is this?", "choose_one", ["SIMILE_METAPHOR"]);
    expect(sameIdea(metaphor, q("Which one is a simile?", "choose_one", ["SIMILE_METAPHOR"]))).toBe(
      true,
    );
    const comma = q("Which sentence uses commas correctly?", "choose_one", ["COMMA_LIST"]);
    expect(sameIdea(metaphor, comma)).toBe(false);
    expect(sameIdea(q("I ate ___ apple.", "word_bank", ["A_AN"]), comma)).toBe(false);
    const verb = q("Watter woord is die werkwoord?", "choose_one", ["WOORDSOORT"]);
    expect(sameIdea(verb, q("Watter een is ’n spreekwoord?", "choose_one", ["FIGUURLIK"]))).toBe(
      false,
    );
  });
  it("without mix-ups: asked in the same way, or about the same word, in the same format", () => {
    expect(sameIdea(q("Who is happy?"), q("Who is sad?"))).toBe(true);
    expect(sameIdea(q("What is a habitat?"), q("Which habitat has reeds?"))).toBe(true);
    expect(sameIdea(q("What is a habitat?"), q("Which animal has no bones?"))).toBe(false);
    expect(sameIdea(q("Who is happy?"), q("Who is sad?", "match"))).toBe(false);
    expect(sameIdea(null, q("Who is sad?"))).toBe(false);
  });
  it("'not in the text' is one idea only about the same text", () => {
    const a = q("Why did Sipho lie?", "choose_one", ["NOT_IN_TEXT"], "bus");
    expect(sameIdea(a, q("How did Thabo feel?", "choose_one", ["NOT_IN_TEXT"], "bus"))).toBe(true);
    expect(sameIdea(a, q("What do bees need?", "choose_one", ["NOT_IN_TEXT"], "bees"))).toBe(false);
  });
  it("in the real questions, two with different named mix-ups never go together", () => {
    const own = (x: Q) => Object.values(x.mixUps ?? {});
    const reading =
      /NOT_IN_TEXT|CONTRADICTS_TEXT|MISREAD_DETAIL|LITERAL_READING|CONTEXT_CLUES_MISSED/;
    let checked = 0;
    for (const file of ["enghl/grade7", "ns/grade7"])
      for (const [i, a] of all(file).entries())
        for (const b of all(file).slice(i + 1, i + 8)) {
          const [x, y] = [own(a), own(b)].map((m) => m.filter((c) => !reading.test(c)));
          if (!x.length || !y.length || x.some((c) => y.includes(c))) continue;
          if (a.passage && a.passage === b.passage) continue;
          checked++;
          expect(sameIdea(a, b), JSON.stringify([a.en, b.en])).toBe(false);
        }
    expect(checked).toBeGreaterThan(100);
  });
});
