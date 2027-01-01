import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { ENG_KINDS, engAsk } from "./kinds-eng";
import { ENG_SOUND_LESSONS } from "./lessons-eng-sounds-en";
import { ENG_WORD_LESSONS } from "./lessons-eng-words-en";

const ask = (prompt: string, options: string[], q: Partial<Ask> = {}): Ask => ({
  subject: "ENGFAL",
  grade: 2,
  language: "en",
  format: "choose_one",
  prompt,
  options,
  right: [options[0]],
  hint: "",
  pictures: [],
  hideWords: false,
  ...q,
});
const gap = (prompt: string, options: string[], q: Partial<Ask> = {}) =>
  ask(prompt, options, {
    format: "word_bank",
    hint: "Read the sentence. Which word makes sense?",
    ...q,
  });
const said = (prompt: string) => ask(prompt, [], { format: "true_false", right: ["true"] });
const side = (q: Ask) => {
  const found = engAsk(q);
  return found && `${found.kind} ${found.ask}`;
};

describe("one kind of thinking", () => {
  it.each<[string, Ask]>([
    ["sound-true start-one", said("Mango starts with m.")],
    ["sound-true start-two", said("Frog starts with fl.")],
    ["sound-true end", said("Wish ends with ch.")],
    ["sound-true rhyme", said("Hat and cat rhyme.")],
    ["sound-true start-same", said("Kid and kit start the same.")],
    ["letter-team in", ask("Which word has ea?", ["cream", "crab", "crib"])],
    ["letter-team in-eye", ask("Which word has ph?", ["photo", "foot", "fog"])],
    ["letter-team start", ask("Which word starts with str?", ["straw", "star", "saw"])],
    ["blend team", ask("Blend the sounds: f-ee-t", ["feet", "fat", "fit"])],
    ["blend single", ask("Blend the sounds: d-r-o-p", ["drop", "drip", "dog"])],
    ["spell-look look", ask("Which word is spelt right?", ["green", "gren", "grean"])],
    ["magic-e add", ask("Add e to hop. What word?", ["hope", "hip", "hot"])],
    ["gap-read word", gap("Dad opens a ___ of beans.", ["can", "fan", "van", "man"])],
    ["gap-read clue", gap("The cup is empty. Ben wants ___ juice.", ["more", "famous", "bowl"])],
    ["time-now ing", gap("We are ___ a song.", ["singing", "sing", "sang"])],
    ["agree be", gap("They ___ here.", ["are", "is", "am"], { hint: "They: are. It: is." })],
    ["past-own own", ask("What is the past of eat?", ["ate", "eated", "eats", "eating"])],
    ["who-word one", gap("My cup fell. ___ broke.", ["It", "She", "I"])],
  ])("%s", (expected, q) => expect(side(q)).toBe(expected));
});

describe("says nothing when it is not sure", () => {
  it.each<[string, Ask]>([
    ["a picture to name", ask("Find the dog.", ["dog", "cat", "hen"])],
    ["what a word means", ask("What does brave mean?", ["not afraid", "tired", "small"])],
    ["a fact about the world", said("A clean plate has food.")],
    ["what a child feels is right", ask("What is kind?", ["Share.", "Push.", "Shout."])],
    ["Afrikaans", said("Mango starts with m.")],
    ["an older child", said("Mango starts with m.")],
  ])("%s", (why, q) => {
    const other = why === "Afrikaans" ? { subject: "AFRHL", language: "af" as const } : {};
    expect(engAsk({ ...q, ...other, ...(why === "an older child" && { grade: 5 }) })).toBeNull();
  });
});

describe("with the questions in the bank", () => {
  const all = askedQuestions(process.cwd());
  const mine = all.flatMap((q) => {
    const found = engAsk(q);
    return found && wordKind(q) === found.kind ? [{ q, found }] : [];
  });
  const lessons = [...ENG_SOUND_LESSONS, ...ENG_WORD_LESSONS];

  it("is only for English of Grades 1 to 3", () => {
    expect(mine.length).toBeGreaterThan(600);
    for (const { q } of mine) {
      expect(q.subject).toMatch(/^ENG/);
      expect(q.grade).toBeLessThan(4);
    }
  });

  it("has every kind and every lesson in use, and a second way in every lesson", () => {
    const kinds = new Set(mine.map(({ found }) => found.kind));
    for (const kind of ENG_KINDS) expect(kinds.has(kind), kind).toBe(true);
    const used = new Set(mine.flatMap(({ q }) => lessonsFor(q).map((l) => l.prompt)));
    expect(lessons.filter((l) => !used.has(l.prompt)).map((l) => l.prompt)).toEqual([]);
    for (const l of lessons) expect(l.another, l.prompt).toBeTruthy();
  });

  it("gives nearly every question it knows a lesson", () => {
    const none = mine.filter(({ q }) => lessonsFor(q).length === 0);
    expect(none.length).toBeLessThan(mine.length / 20);
  });

  it("never explains a true or false sentence with the child's own two words", () => {
    const words = (s: string) => new Set(s.toLowerCase().match(/\p{L}{3,}/gu));
    const plain = /^(true|false|starts?|ends?|with|and|the|same|rhyme|word|sound|first)$/;
    for (const { q, found } of mine) {
      if (found.kind !== "sound-true") continue;
      const own = [...words(q.prompt)].filter((w) => !plain.test(w));
      for (const l of lessonsFor(q)) {
        const shown = words(l.prompt);
        expect(
          own.filter((w) => shown.has(w)),
          `${q.id} ${q.prompt} / ${l.prompt}`,
        ).toEqual([]);
      }
    }
  });
});
