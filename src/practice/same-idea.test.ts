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
    const simile = q("Which one is a simile?", "choose_one", ["SIMILE_METAPHOR"]);
    expect(sameIdea(q("Which one is a metaphor?", "choose_one", ["SIMILE_METAPHOR"]), simile)).toBe(
      true,
    );
    // Naming what you read and picking one out are two tasks (third walk).
    expect(sameIdea(metaphor, simile)).toBe(false);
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
    // The same telling word is enough in a content subject, not in a language.
    const nst = (prompt: string) => ({ ...q(prompt), ownLanguage: undefined });
    expect(sameIdea(nst("What is a habitat?"), nst("Which habitat has reeds?"))).toBe(true);
    expect(sameIdea(q("What is a habitat?"), q("Which habitat has reeds?"))).toBe(false);
    expect(sameIdea(q("What is a habitat?"), q("Which animal has no bones?"))).toBe(false);
    expect(sameIdea(q("Who is happy?"), q("Who is sad?", "match"))).toBe(false);
    expect(sameIdea(null, q("Who is sad?"))).toBe(false);
  });
  it("in a language subject the task is the same too, not only the mix-up (third walk)", () => {
    const af = (prompt: string, mixUps: string[] = [], format = "choose_one") => ({
      format,
      ownLanguage: "af",
      af: { prompt },
      mixUps: Object.fromEntries(mixUps.map((m, i) => [String(i), m])),
    });
    const both = ["SYNONYM_ANTONYM_MIXED", "HOMONYM_HOMOPHONE_MIXED"];
    const homophones = af("Watter twee woorde is homofone?", both);
    const meanings = af("Die woord 'kop' het verwante betekenisse. Wat noem ons dit?", both);
    expect(sameIdea(homophones, meanings)).toBe(false);
    expect(sameIdea(af("Watter woord is 'n sinoniem van 'gou'?", both), meanings)).toBe(false);
    expect(sameIdea(homophones, af("Watter twee woorde is nie homofone nie?", both.slice(1)))).toBe(
      true,
    );
    // Two gaps: only with exactly the same mix-ups.
    const gap = (x: string[]) => af("Hy ___ gister.", x, "word_bank");
    expect(sameIdea(gap(["TENSE"]), gap(["TENSE"]))).toBe(true);
    expect(sameIdea(gap(["TENSE"]), gap(["TENSE", "SPELLING"]))).toBe(false);
    expect(sameIdea(gap([]), gap([]))).toBe(false);
    // A mix-up about one rule names the task: one list may then hold the other.
    expect(sameIdea(gap(["LIDWOORD"]), gap(["LIDWOORD", "SPELLING"]))).toBe(true);
    expect(sameIdea(gap(["LIDWOORD", "TENSE"]), gap(["LIDWOORD", "SPELLING"]))).toBe(false);
    expect(sameIdea(gap(["SIN_PAS_NIE"]), gap(["SIN_PAS_NIE", "SPELLING"]))).toBe(false);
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
    const together: unknown[] = [];
    for (const qs of [all("enghl/grade7"), all("ns/grade7")])
      for (const [i, a] of qs.entries())
        for (const b of qs.slice(i + 1, i + 8)) {
          const [x, y] = [own(a), own(b)].map((m) => m.filter((c) => !reading.test(c)));
          if (!x.length || !y.length || x.some((c) => y.includes(c))) continue;
          if (a.passage && a.passage === b.passage) continue;
          checked++;
          if (sameIdea(a, b)) together.push([a.en, b.en]);
        }
    expect(together).toEqual([]);
    expect(checked).toBeGreaterThan(100);
  });
});
