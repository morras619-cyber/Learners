/**
 * A-SAF-5 guard (CAR1 ASM-04): no question in data/questions prints a right answer under its
 * picture. Every file, every language block, through the server's own tap view (tapVariant), as
 * web and phone receive it.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tapVariant } from "@/practice/session";
import { seededRng } from "@/practice/numbers";
import { readQuestionFile, storedContent } from "./import";
import { pictureWordGivesAnswer, plainWord } from "./picture-word-leak";
import type { QuestionDef } from "./formats";

const files = readdirSync("data/questions", { recursive: true })
  .map(String)
  .filter((f) => f.endsWith(".json"))
  .map((f) => join("data/questions", f))
  .flatMap((path) => {
    try {
      return [{ path, file: readQuestionFile(path) }];
    } catch {
      return []; // not a tap question file (written questions have their own checks)
    }
  });

type Tap = {
  tap?: {
    options: { key: string; text: string }[];
    picture?: { word: string; wordHidden?: boolean };
    showWords?: boolean;
  };
  answer: unknown;
};

/** The printed words a child sees under the picture, or null when none are printed. */
const printed = (v: Tap) =>
  v.tap?.picture && v.tap.showWords !== false && !v.tap.picture.wordHidden
    ? v.tap.picture.word
    : null;

function served(q: QuestionDef, file: (typeof files)[number]["file"], lang: "en" | "af") {
  return tapVariant(q.id, storedContent(q, file), lang, seededRng(1)) as unknown as Tap;
}

describe("no picture prints a right answer under it", () => {
  const withPicture = files.flatMap(({ file }) =>
    file.questions.filter((q) => q.picture).map((q) => ({ q, file })),
  );

  it("reads the question files", () => {
    expect(withPicture.length).toBeGreaterThan(800);
  });

  it("every served question: the printed picture name is never a right answer", () => {
    const leaks: string[] = [];
    let hidden = 0;
    for (const { q, file } of withPicture)
      for (const lang of ["en", "af"] as const) {
        if (!q[lang]) continue;
        const v = served(q, file, lang);
        if (v.tap?.picture?.wordHidden) hidden++;
        const word = printed(v);
        if (word === null) continue;
        const right = q.format === "build_word" || q.format === "spell" ? [String(q.answer)] : [];
        const keys = (Array.isArray(q.answer) ? q.answer : [q.answer]).map(String);
        for (const o of v.tap!.options) if (keys.includes(o.key)) right.push(o.text);
        if (right.some((r) => plainWord(r) === plainWord(word)))
          leaks.push(`${q.id} ${lang}: "${word}"`);
      }
    expect(leaks).toEqual([]);
    // The questions found on 24 December 2026 (Grade 1 "Which word matches the picture?").
    expect(hidden).toBeGreaterThanOrEqual(30);
  });

  it("refuses a planted answer under a picture, and leaves other pictures' names printed", () => {
    // An English-language file, so the picture's name is the English word.
    const { file } = files.find(
      ({ file }) =>
        file.questions[0]?.en && storedContent(file.questions[0], file).ownLanguage === "en",
    )!;
    const planted = {
      id: "PLANTED-Q1",
      objective: file.questions[0].objective,
      format: "choose_one",
      en: {
        prompt: "Which word matches the picture?",
        options: { a: "dog", b: "cat" },
        hint: "Look.",
        why: "It is a cat.",
      },
      answer: "b",
      picture: "cat",
    } as unknown as QuestionDef;
    expect(pictureWordGivesAnswer(planted, "en")).toBe(true);
    expect(printed(served(planted, file, "en"))).toBeNull();
    // Same picture, but its name is not the answer: the name stays printed.
    const fine = {
      ...planted,
      en: { ...planted.en, prompt: "Which one is a dog?" },
      answer: "a",
    } as QuestionDef;
    expect(pictureWordGivesAnswer(fine, "en")).toBe(false);
    expect(printed(served(fine, file, "en"))).toBe("cat");
    // An article or a full stop does not hide a match.
    const article = {
      ...planted,
      en: { ...planted.en, options: { a: "A dog.", b: "A cat." } },
    } as QuestionDef;
    expect(pictureWordGivesAnswer(article, "en")).toBe(true);
    // Spelling the picture's name: the name is the answer.
    const spell = {
      ...planted,
      format: "build_word",
      answer: "cat",
      en: { ...planted.en, options: { a: "c", b: "a", c: "t" } },
    } as unknown as QuestionDef;
    expect(pictureWordGivesAnswer(spell, "en")).toBe(true);
    // Typing the picture's name (spell) is the same.
    const typed = {
      ...planted,
      format: "spell",
      answer: "cat",
      wordLanguage: "en",
    } as unknown as QuestionDef;
    expect(pictureWordGivesAnswer(typed, "en")).toBe(true);
    // A caption whose one difference is the picture's name gives it away...
    const caption = {
      ...planted,
      en: { ...planted.en, options: { a: "It is a dog.", b: "It is a cat." } },
    } as QuestionDef;
    expect(pictureWordGivesAnswer(caption, "en")).toBe(true);
    // ...but not when a wrong caption has the word too, or the prompt already says it.
    const both = {
      ...planted,
      en: { ...planted.en, options: { a: "A cat runs.", b: "A cat sleeps." } },
    } as QuestionDef;
    expect(pictureWordGivesAnswer(both, "en")).toBe(false);
    const said = {
      ...caption,
      en: { ...caption.en, prompt: "What is the cat doing?" },
    } as QuestionDef;
    expect(pictureWordGivesAnswer(said, "en")).toBe(false);
    // A curly "’n" and quotes are stripped too.
    const curly = {
      ...planted,
      en: { ...planted.en, options: { a: "“dog”", b: "“cat”" } },
    } as QuestionDef;
    expect(pictureWordGivesAnswer(curly, "en")).toBe(true);
    expect(plainWord("’n Kat.")).toBe("kat");
  });

  it("the web screen hides a hidden picture word (QuestionCard)", () => {
    const card = readFileSync("src/app/kids/practice/[sessionId]/QuestionCard.tsx", "utf8");
    expect(card).toMatch(
      /q\.tap\.showWords === false \|\| q\.tap\.picture\.wordHidden\s*\?\s*"sr-only"/,
    );
  });
});
