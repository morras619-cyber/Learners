import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor, textOf } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { COMPREHENSION_KINDS, comprehensionAsk } from "./kinds-comprehension";
import { COMPREHENSION_LESSONS_AF } from "./lessons-comprehension-af";
import { COMPREHENSION_LESSONS_EN } from "./lessons-comprehension-en";

const ask = (language: "en" | "af", prompt: string, q: Partial<Ask> = {}): Ask => ({
  subject: language === "af" ? "AFRHL" : "ENGHL",
  grade: 6,
  language,
  format: "choose_one",
  prompt,
  options: ["one", "two"],
  right: ["one"],
  passage: "A small text.",
  hint: "",
  ...q,
});

describe("which comprehension skill is asked", () => {
  it.each<[string, Ask]>([
    ["read-words", ask("en", "'The stars begin to peep.' What does this mean?")],
    ["read-words", ask("en", "'The wind howled.' What does 'howled' tell you about the wind?")],
    ["read-words", ask("af", "'Haar knieë was jellie.' Wat beteken dit?")],
    ["read-words", ask("af", "'Die mense stroom soos water.' Wat sê dit oor die mense?")],
    ["read-shows", ask("en", "What does 'She gritted her teeth' show?")],
    ["read-shows", ask("en", "What does Jack's bright red face in Frame 3 show?")],
    ["read-shows", ask("af", "'Haar oë het gebrand.' Wat wys dit oor Anke?")],
    ["read-mood", ask("en", "What is the mood of the poem?")],
    ["read-mood", ask("af", "Watter woorde beskryf die gevoel by die mark die beste?")],
    ["read-setting", ask("en", "What is the setting of the story?")],
    ["read-setting", ask("af", "Waar speel die uittreksel af?")],
    ["read-problem", ask("en", "What is the main conflict in the extract?")],
    ["read-problem", ask("af", "Wat was die dorpie se probleem?")],
    ["read-teller", ask("en", "Who is telling the story?")],
    ["read-teller", ask("af", "Hersiening: Wie is die verteller in 'Seun van die see'?")],
    ["read-summary", ask("en", "Which sentence best sums up this play?")],
    ["read-summary", ask("af", "Watter sin som die verhaal die beste op?")],
    ["read-design", ask("en", "Why is 'NOOO!' written in big, jagged letters?")],
    ["read-design", ask("af", "Hoekom het die koerant juis hierdie foto gekies?")],
    ["read-words", ask("en", "What does 'passed on by word of mouth' mean?")],
    ["read-words", ask("en", "What does 'a dull thud' tell you about the sound of the drum?")],
    [
      "read-shows",
      ask("af", "'Haar stem was nie so seker soos haar woorde nie.' Wat leer ons oor Marli?"),
    ],
  ])("%s: %#", (kind, q) => {
    expect(comprehensionAsk(q)).toBe(kind);
    expect(wordKind(q)).toBe(kind);
  });

  it.each<[string, Ask]>([
    ["what a poem's message is", ask("en", "What is the main message of the poem 'Old Hands'?")],
    ["a turning point", ask("af", "Wat is die keerpunt in 'Ouma se resep'?")],
    ["what is broken", ask("en", "What was the problem with the radio?")],
    ["how it was solved", ask("en", "How is the conflict in the play solved?")],
    ["how a mood changes", ask("en", "How does the mood change at the end?")],
    [
      "who passed a legend on",
      ask("en", "Who is the narrator of this legend (the one telling it)?"),
    ],
    ["the tone of a tweet", ask("af", "Watter woord beskryf die toon van die twiet die beste?")],
    ["small print", ask("af", "Hoekom staan 'Bevat suiker' in baie klein letters?")],
    ["the effect of words", ask("en", "'Hooters honking' - what effect do these words have?")],
    ["the kind of language", ask("en", "'Light as a feather.' What kind of language is this?")],
    ["the writer's opinion", ask("af", "Wat is die skrywer se standpunt oor skermtyd?")],
    ["a drawing to summarise with", ask("af", "Lebo wil dit opsom. Watter grafiek pas die beste?")],
    ["no text at all", ask("en", "What is the mood of the poem?", { passage: undefined })],
    ["the young grades", ask("en", "What is the setting of the story?", { grade: 3 })],
    ["true or false", ask("en", "The mood of the poem is sad.", { format: "true_false" })],
  ])("is not sure about %s", (_, q) => {
    expect(comprehensionAsk(q)).toBeNull();
  });
});

describe("next to the texts children read", () => {
  const found = askedQuestions(process.cwd()).filter((q) =>
    (COMPREHENSION_KINDS as readonly string[]).includes(wordKind(q) ?? ""),
  );
  const lessons = [...COMPREHENSION_LESSONS_EN, ...COMPREHENSION_LESSONS_AF];

  it("knows many of them, and each opens its lesson", () => {
    expect(found.length).toBeGreaterThan(170);
    expect(found.filter((q) => lessonsFor(q).length === 0).map((q) => q.prompt)).toEqual([]);
  });

  it("has a question for every lesson", () => {
    // By prompt: a lesson with a second way (lessons-second-en.ts) is a copy of the one listed here.
    const used = new Set(found.flatMap(lessonsFor).map((l) => l.prompt));
    expect(lessons.map((l) => l.prompt).filter((p) => !used.has(p))).toEqual([]);
    expect(new Set(lessons.map((l) => l.prompt)).size).toBe(lessons.length);
  });

  it("teaches the skill in one language as in the other", () => {
    const shape = (l: (typeof lessons)[number]) => [
      l.kind,
      l.steps.map((s) => (s.act && "cards" in s.act ? s.act.cards.map((c) => c.fits) : null)),
    ];
    expect(COMPREHENSION_LESSONS_AF.map(shape)).toEqual(COMPREHENSION_LESSONS_EN.map(shape));
  });

  it("never opens the child's own text", () => {
    for (const q of found)
      for (const l of lessonsFor(q)) {
        const own = q.passage!.toLowerCase();
        for (const c of cardsOf(l))
          if (c.text.split(" ").length > 3) expect(own).not.toContain(c.text.toLowerCase());
        expect(textOf(l)).not.toContain(q.right[0]);
      }
  });
});
