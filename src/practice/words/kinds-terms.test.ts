import { describe, expect, it } from "vitest";
import { lessonsFor } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { TERM_KINDS } from "./kinds-terms";

const ask = (language: "en" | "af", prompt: string, right: string, q: Partial<Ask> = {}): Ask => ({
  subject: language === "af" ? "AFRFAL" : "ENGFAL",
  grade: 5,
  language,
  format: "choose_one",
  prompt,
  options: [right, "iets anders", "nog iets"],
  right: [right],
  hint: "",
  ...q,
});

describe("which language term is asked", () => {
  it.each<[string, Ask]>([
    ["sound-pattern", ask("en", "Which line has alliteration?", "Ten tall trees")],
    ["sound-pattern", ask("af", "Watter sin het assonansie?", "Die groot boot")],
    ["sound-pattern", ask("af", "Watter woord boots 'n klank na (onomatopee)?", "kraak")],
    ["not-literal", ask("en", "In which sentence is 'hot' used figuratively?", "A hot temper.")],
    ["not-literal", ask("af", "In watter sin word 'warm' letterlik gebruik?", "Die tee is warm.")],
    ["picture-plan", ask("en", "Which graphic organiser fits best?", "a Venn diagram")],
    ["picture-plan", ask("af", "Watter grafiese organiseerder pas?", "'n breinkaart")],
    ["feeling-word", ask("en", "Which word is an interjection?", "Oops")],
    ["before-noun", ask("en", "Which word is a determiner? 'Each cat slept.'", "Each")],
    ["before-noun", ask("af", "Watter woord is 'n bepaalde lidwoord?", "die")],
    ["number-word", ask("af", "Watter woord is 'n rangtelwoord?", "negende")],
  ])("%s: %#", (kind, q) => {
    expect(wordKind(q)).toBe(kind);
    expect(lessonsFor(q).length).toBeGreaterThan(0);
  });

  it.each<[string, Ask]>([
    ["the meaning of the term", ask("en", "What is assonance?", "the same vowel sound")],
    ["what the picture means", ask("en", "'A heart of ice.' What is the figurative meaning?", "x")],
    ["an indefinite number", ask("af", "Watter woord is 'n onbepaalde telwoord?", "baie")],
    ["same sound, but no rhyme", ask("en", "Which pair has assonance but does NOT rhyme?", "x")],
    ["the young grades", ask("en", "Which line has alliteration?", "x", { grade: 3 })],
  ])("gives no lesson of these for %s", (_, q) => {
    expect(TERM_KINDS).not.toContain(wordKind(q));
  });

  it("a question about one drawing never gets the example about that same drawing", () => {
    const right = ["a Venn diagram", "a sequence chart", "a mind map"];
    const prompts = right.map(
      (r) => lessonsFor(ask("en", "Which graphic organiser fits best?", r))[0].prompt,
    );
    expect(prompts[1]).toMatch(/bees and ants/);
    for (const p of [prompts[0], prompts[2]]) expect(p).toMatch(/seed/);
  });
});
