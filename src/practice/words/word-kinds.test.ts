/** The kind of task is only named when the stored question makes it certain. */
import { describe, expect, it } from "vitest";
import { wordKind, type Ask } from "./kinds";

const ask = (q: Partial<Ask>): Ask => ({
  subject: "ENGHL",
  grade: 2,
  language: "en",
  format: "choose_one",
  prompt: "",
  options: [],
  right: [],
  hint: "",
  ...q,
});

describe("wordKind", () => {
  it.each<[string, Partial<Ask>]>([
    [
      "gap-word",
      {
        format: "word_bank",
        prompt: "Sam drinks a cup of ___.",
        options: ["tea", "bed", "hat"],
        hint: "Read the sentence with each word.",
      },
    ],
    ["rhyme", { prompt: "Which word rhymes with cat?", options: ["hat", "dog", "sun"] }],
    ["sound-first", { prompt: "Which word starts with m?", options: ["moon", "sun", "cat"] }],
    [
      "sound-first",
      {
        language: "af",
        subject: "AFRHL",
        prompt: "Watter woord begin met m?",
        options: ["maan", "son", "kat"],
      },
    ],
    [
      "true-all",
      { subject: "NST", grade: 5, format: "true_false", prompt: "All metals are magnetic." },
    ],
    [
      "clue",
      {
        subject: "LS",
        format: "choose_all",
        prompt: "Which are fruit? Tap all.",
        options: ["apple", "pear", "bread", "milk"],
      },
    ],
    [
      "clue",
      {
        subject: "NST",
        grade: 5,
        format: "match",
        prompt: "Match each animal to its home.",
        options: ["bird", "bee", "dog"],
      },
    ],
  ])("knows %s", (kind, q) => {
    expect(wordKind(ask({ right: q.options?.slice(0, 1) ?? ["true"], ...q }))).toBe(kind);
  });

  it.each<[string, Partial<Ask>]>([
    [
      "a finer class than the four",
      {
        grade: 6,
        prompt: "Which word is a proper noun?",
        options: ["Durban", "table", "red"],
        right: ["Durban"],
      },
    ],
    [
      "a question it has never seen",
      { prompt: "Which picture is best?", options: ["a", "b"], right: ["a"] },
    ],
    [
      "a choice of spellings",
      {
        language: "af",
        subject: "AFRFAL",
        format: "word_bank",
        prompt: "Die skeidsregter blaas sy ___.",
        options: ["fliet", "fluit", "floet"],
        right: ["fluit"],
        hint: "Lees die sin met elke woord.",
      },
    ],
    [
      "notes of a scale: there is no before and after in it",
      {
        subject: "CAMUSIC",
        grade: 7,
        format: "order",
        prompt: "Put the tonic sol-fa names in order, going up.",
        options: ["do", "re", "mi"],
      },
    ],
    [
      "how something feels to the touch",
      {
        format: "choose_one",
        passage: "The sand is hot.",
        prompt: "How does the sand feel?",
        options: ["hot", "cold", "wet"],
        right: ["hot"],
      },
    ],
    [
      "what a whole text is mainly about, for the young grades",
      {
        grade: 3,
        format: "choose_one",
        passage: "A trip to the zoo.",
        prompt: "What is the email mainly about?",
        options: ["a trip to the zoo", "lunch", "a bus"],
        right: ["a trip to the zoo"],
      },
    ],
    [
      "how many more: that is a sum",
      {
        format: "choose_one",
        passage: "12 come by bus, 6 walk.",
        prompt: "How many more come by bus?",
        options: ["6", "12", "18"],
        right: ["6"],
      },
    ],
    [
      "a sentence with a missing word whose hint teaches something else",
      {
        format: "word_bank",
        prompt: "He ___ here.",
        options: ["is", "am", "be"],
        right: ["is"],
        hint: "Listen.",
      },
    ],
  ])("says nothing sure about %s", (_, q) => {
    expect(wordKind(ask(q))).toBeNull();
  });
});
