import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor, textOf } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { SAYS_A_LINE } from "./kinds-scan";

const PLAY = "THABO (laughing): Come in!\nMum puts 2 cups and 3 plates on the table.";
const RECIPE = "1. Wash the beans.\n2. Boil them.\n3. Cook for an hour.\n4. Add salt.";
const ask = (
  format: Ask["format"],
  prompt: string,
  right: string,
  hint: string,
  q: Partial<Ask> = {},
): Ask => ({
  subject: "ENGFAL",
  grade: 5,
  language: /\b(die|die|hoe|volgens)\b/i.test(prompt) ? "af" : "en",
  format,
  passage: PLAY,
  prompt,
  options: format === "true_false" ? ["True", "False"] : [right, "something else", "another"],
  right: [right],
  hint,
  ...q,
});

describe("finding, checking and comparing in a text", () => {
  it.each<[string, Ask]>([
    ["read-true", ask("true_false", "Volgens die teks kook Ma.", "true", "Lees die laaste sin.")],
    ["read-true", ask("true_false", "True or false: In 'Tea', Mum sets the table.", "true", "x")],
    // One sentence says it, although it has a comparing word.
    [
      "read-true",
      ask("true_false", "True or false: Most of it took less time.", "true", "Scan line two."),
    ],
    [
      "read-compare",
      ask(
        "true_false",
        "True or false: The table shows fewer cups than plates.",
        "true",
        "Compare.",
      ),
    ],
    ["read-compare", ask("true_false", "Volgens die tabel is dit die warmste dag.", "true", "x")],
    [
      "stage-notes",
      ask("choose_one", "What do the words in brackets tell you?", "what he does", "x"),
    ],
    ["stage-notes", ask("choose_one", "How should the actor say 'Come in!'?", "laughing", "x")],
    [
      "read-find",
      ask("choose_one", "How are the beans cooked?", "for an hour", "Scan step 3.", {
        passage: RECIPE,
      }),
    ],
  ])("%s: %#", (kind, q) => {
    expect(wordKind(q)).toBe(kind);
    expect(lessonsFor(q).length).toBeGreaterThan(0);
  });

  it.each<[string, Ask]>([
    ["a rhyme", ask("true_false", "In the poem, the two words rhyme.", "true", "Say them.")],
    [
      "a person who is not one",
      ask("true_false", "In die gedig is die son soos 'n mens.", "true", "x"),
    ],
    [
      "what the brackets show about someone",
      ask("choose_one", "What do the words in brackets tell Thabo to show?", "joy", "x"),
    ],
    [
      "an answer that is not in the text",
      ask("choose_one", "How are the beans cooked?", "slowly", "Scan step 3.", { passage: RECIPE }),
    ],
    [
      "the most of a list",
      ask("choose_one", "Which step takes longest?", "3. Cook for an hour", "Scan them.", {
        passage: RECIPE,
      }),
    ],
    [
      "the young grades",
      ask("true_false", "Volgens die teks kook Ma meer.", "true", "x", { grade: 3 }),
    ],
  ])("gives none of these lessons for %s", (_, q) => {
    expect(["read-compare", "stage-notes", "read-find"]).not.toContain(wordKind(q));
  });

  it("gives no lesson of these where a review found that it misleads", () => {
    const bank = askedQuestions(process.cwd());
    const kind = (id: string) => wordKind(bank.find((q) => q.id === id)!);
    for (const id of [
      "AFRHL-G5-T1-02-05-Q7", // like a person: no sentence says so
      "AFRHL-G5-T3-02-05-Q8",
      "ENGHL-G7-T3-02-04-Q3", // the sentence with the same words says the opposite
      "AFRHL-G7-T2-02-01-Q8", // the text does not say
      "ENGFAL-G6-T3-02-01-Q6", // two facts
      "ENGHL-G6-T4-02-03-Q8", // a mood
      "AFRHL-G4-T3-02-02-Q8", // a definition
      "ENGFAL-G7-T4-02-04-Q4", // more than four times
      "ENGFAL-G7-T4-02-02-Q8", // parts of a circle, no numbers
      "ENGFAL-G7-T3-02-01-Q4", // the name of the words in brackets
      "ENGHL-G7-T3-02-01-Q1",
      "ENGFAL-G6-T1-02-05-Q3", // the lesson would tell the answer
      "AFRFAL-G5-T2-02-03-Q3", // also where the scene is
    ])
      expect(kind(id), id).toBeNull();
    // Notes about plays: one sentence of the notes says it.
    for (const id of ["AFRFAL-G6-T3-02-02-Q2", "ENGFAL-G6-T3-02-02-Q3", "ENGHL-G5-T3-02-02-Q3"])
      expect(kind(id), id).toBe("read-true");
  });

  it("shows the lesson that fits the comparison", () => {
    const text = (prompt: string) =>
      lessonsFor(ask("true_false", prompt, "true", "Compare the numbers."))
        .map(textOf)
        .join();
    expect(text("True or false: There are twice as many cups as plates.")).toContain("3 × 8");
    expect(text("True or false: It was the driest day.")).toContain("-est");
    expect(text("True or false: The table shows more cups than plates.")).toContain("34 and 28");
  });

  it("knows the question about a line in both languages (the letter ê ends a word too)", () => {
    expect(SAYS_A_LINE.test("How should the actor say it?")).toBe(true);
    expect(SAYS_A_LINE.test("Hoe moet die akteur dit sê?")).toBe(true);
    expect(SAYS_A_LINE.test("Wat doen die akteur hier?")).toBe(false);
  });

  it("finds a good number of questions in the question files, in both languages", () => {
    const n: Record<string, number> = {};
    for (const q of askedQuestions(process.cwd())) {
      const kind = wordKind(q);
      if (kind === "read-compare" || kind === "stage-notes") {
        n[`${kind} ${q.language}`] = (n[`${kind} ${q.language}`] ?? 0) + 1;
        expect(lessonsFor(q).length, q.id).toBeGreaterThan(0);
      }
    }
    for (const c of Object.values(n)) expect(c).toBeGreaterThanOrEqual(4);
    expect(Object.keys(n)).toHaveLength(4);
  });
});
