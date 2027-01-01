import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { READING_KINDS, readingAsk } from "./kinds-reading";
import { READING_LESSONS_AF } from "./lessons-reading-af";
import { READING_LESSONS_EN } from "./lessons-reading-en";

const ask = (
  language: "en" | "af",
  prompt: string,
  options: string[],
  q: Partial<Ask> = {},
): Ask => ({
  subject: language === "af" ? "AFRHL" : "ENGHL",
  grade: 5,
  language,
  format: "choose_one",
  prompt,
  options,
  right: [options[0]],
  passage: "A small text.",
  hint: "",
  ...q,
});

describe("which reading skill is asked", () => {
  it.each<[string, Ask]>([
    ["read-theme", ask("en", "What is the message of the story?", ["Be kind", "Dogs bark"])],
    ["read-theme", ask("af", "Wat is die tema van die storie?", ["eerlikheid", "sport"])],
    ["read-predict", ask("en", "Read only the title. What will it be about?", ["a kite", "tea"])],
    ["read-person", ask("en", "Which word best describes Sam?", ["honest", "rude"])],
    ["read-person", ask("af", "Watter woord beskryf Sam die beste?", ["eerlik", "lui"])],
    ["read-rhyme", ask("af", "Watter woord in die gedig rym met 'boom'?", ["droom", "blaar"])],
    ["read-most", ask("en", "Which pet got the fewest votes?", ["fish", "hamster"])],
    ["read-most", ask("af", "Watter stad is die koudste?", ["Bloemfontein", "Durban"])],
    ["read-more", ask("af", "Hoeveel meer kinders loop as wat ry?", ["9", "12"])],
    ["read-purpose", ask("en", "What is the purpose of this flyer?", ["to invite", "to sell"])],
    ["read-reader", ask("af", "Vir wie is hierdie advertensie?", ["ouers", "boere"])],
    ["read-choice", ask("en", "Why does the poet repeat this line?", ["for rhythm", "to rhyme"])],
    [
      "read-all",
      ask("en", "Choose ALL the things Sam packs.", ["a hat", "a map", "a dog"], {
        format: "choose_all",
        right: ["a hat", "a map"],
      }),
    ],
  ])("%s", (kind, q) => {
    expect(readingAsk(q)).toBe(kind);
    expect(wordKind(q)).toBe(kind);
  });

  it.each<[string, Ask]>([
    [
      "a lesson that has a name",
      ask("en", "What is the lesson of a folktale called?", ["a moral"]),
    ],
    ["the setting", ask("en", "Which words describe the setting?", ["a cold night", "a beach"])],
    ["the tone", ask("af", "Watter woord beskryf die toon die beste?", ["verlig", "kwaad"])],
    ["what will help the most", ask("en", "Which note helps most to answer it?", ["1", "2"])],
    ["the second most", ask("af", "Watter groep het die tweede meeste boeke gelees?", ["B", "A"])],
    [
      "metres next to kilometres",
      ask("af", "Watter roete is die langste?", ["Blou", "Groen"], {
        passage: "Blou: 3 km. Groen: 800 m.",
      }),
    ],
    ["the reader of a diary", ask("en", "Who is the audience of a diary entry?", ["herself"])],
    ["the message of a poem", ask("en", "What is the main message of the poem?", ["love"])],
    ["what a comparison means", ask("af", "Hoekom noem die digter die dak 'n trom?", ["klank"])],
    [
      "how a title starts",
      ask("en", "Before reading: the title starts with 'Why the Hare...'. What will it do?", ["a"]),
    ],
    ["no text at all", ask("en", "What is the purpose of this flyer?", ["a"], { passage: "" })],
    ["the young grades", ask("en", "Which word rhymes with 'cat'?", ["hat"], { grade: 3 })],
    [
      "what two texts share",
      ask("af", "Kies AL die dinge wat albei tekste gemeen het.", ["a", "b"], {
        format: "choose_all",
        right: ["a", "b"],
      }),
    ],
  ])("is not sure about %s", (_, q) => {
    expect(readingAsk(q)).toBeNull();
  });
});

describe("next to the texts children read", () => {
  const found = askedQuestions(process.cwd()).filter((q) =>
    (READING_KINDS as readonly string[]).includes(wordKind(q) ?? ""),
  );
  const lessons = [...READING_LESSONS_EN, ...READING_LESSONS_AF];

  it("knows many of them, and each opens its lesson", () => {
    expect(found.length).toBeGreaterThan(240);
    expect(found.filter((q) => lessonsFor(q).length === 0).map((q) => q.prompt)).toEqual([]);
  });

  it("has a question for every lesson", () => {
    const used = new Set(found.flatMap(lessonsFor).map((l) => l.prompt));
    expect(lessons.map((l) => l.prompt).filter((p) => !used.has(p))).toEqual([]);
  });
});
