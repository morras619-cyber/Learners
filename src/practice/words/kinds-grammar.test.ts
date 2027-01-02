import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { GRAMMAR_KINDS } from "./kinds-grammar";
import { languageAsk } from "./kinds-language";
import type { WordLesson } from "./lesson";
import { GRAMMAR_LESSONS_AF } from "./lessons-grammar-af";
import { GRAMMAR_LESSONS_EN } from "./lessons-grammar-en";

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
  hint: "",
  pictures: [],
  hideWords: false,
  ...q,
});
const plural = (one: string, ...options: string[]) =>
  ask("af", `Wat is die meervoud van '${one}'?`, options);
const small = (one: string, ...options: string[]) =>
  ask("af", `Wat is die verkleinwoord van '${one}'?`, options);

describe("the exact difficulty", () => {
  it.each<[string, Ask]>([
    [
      "comma list",
      ask("en", "Which sentence uses commas correctly?", [
        "I see red, blue and pink.",
        "I, see red blue and pink.",
      ]),
    ],
    [
      "comma call",
      ask("en", "Which sentence uses commas correctly?", [
        "No, I am not coming.",
        "No I am, not coming.",
      ]),
    ],
    [
      "colon find",
      ask("af", "In watter sin is die dubbelpunt reg gebruik?", [
        "Bring die volgende: 'n pen en 'n boek.",
        "Bring: die volgende 'n pen en 'n boek.",
      ]),
    ],
    [
      "semicolon find",
      ask("en", "Which sentence uses a semi-colon correctly?", [
        "It was late; we left.",
        "It was; late we left.",
      ]),
    ],
    [
      "adverb-kind place",
      ask("en", "In 'He sat upstairs', what kind of adverb is 'upstairs'?", [
        "an adverb of place",
        "an adverb of time",
      ]),
    ],
    ["abstract-noun touch", ask("en", "Which noun is a concrete noun?", ["spoon", "joy", "love"])],
    [
      "helper-verb main",
      ask("af", "'Sy wil lees.' Wat is die hoofwerkwoord?", ["lees", "wil", "sy"]),
    ],
    [
      "finite-verb finite",
      ask("en", "'She wants to dance.' Which verb is the finite verb?", [
        "wants",
        "to dance",
        "She",
      ]),
    ],
    [
      "told yes-no",
      ask("af", 'Pa vra: "Is jy klaar?" Watter sin is die indirekte rede?', [
        "Pa vra of ek klaar is.",
        "Pa vra is ek klaar.",
      ]),
    ],
    [
      "told question-word",
      ask("en", 'Change to reported speech: Sam asked, "Where is Mia?"', [
        "Sam asked where Mia was.",
        "Sam asked where is Mia.",
      ]),
    ],
    [
      "told order",
      ask("en", 'Change to indirect speech: Dad said, "Sit down."', [
        "Dad told me to sit down.",
        "Dad said sit down.",
      ]),
    ],
    [
      "swap-word we",
      ask("en", "Which pronoun can take the place of 'Mia and I'?", ["We", "Us", "They"]),
    ],
    ["plural-form vowel", plural("skip", "skepe", "skippe")],
    ["plural-form g", plural("oog", "oë", "oge")],
    ["plural-form own", plural("kind", "kinders", "kinde")],
    ["plural-form s-mark", plural("foto", "foto's", "fotos")],
    ["plural-form tail", plural("boek", "boeke", "boeks")],
    ["small-form jie", small("hond", "hondjie", "hondtjie")],
    ["small-form pie", small("boom", "boompie", "boomtjie")],
    ["small-form etjie", small("ring", "ringetjie", "ringtjie")],
    [
      "word-order second",
      ask("af", "Watter sin het die regte woordorde?", [
        "Gister het ons gespeel.",
        "Gister ons het gespeel.",
      ]),
    ],
    [
      "make-question question",
      ask("af", "Maak 'n vraagsin van: Sy lees.", ["Lees sy?", "Sy lees?"]),
    ],
  ])("%s", (want, q) => {
    const found = languageAsk(q);
    expect(`${found?.kind} ${found?.ask}`).toBe(want);
    expect(wordKind(q)).toBe(want.split(" ")[0]);
  });

  it.each<[string, Ask]>([
    ["a plural that follows no rule taught here", plural("hemp", "hemde", "hemps")],
    [
      "what a semicolon does",
      ask("en", "What does a semi-colon do?", ["joins two sentences", "ends a question"]),
    ],
    [
      "a clause that works as an adverb",
      ask("en", "What kind of adverbial clause is this?", ["time", "place"]),
    ],
    [
      "how often",
      ask("en", "What kind of adverb of frequency is 'often'?", ["how often", "where"]),
    ],
    [
      "a list before the colon makes sense",
      ask("en", "Which sentence uses the colon correctly?", [
        "I need: a pen and a ruler.",
        "I: need a pen and a ruler.",
      ]),
    ],
    [
      "an indirect order in Afrikaans",
      ask("af", 'Ma sê: "Jy moet slaap." Watter sin is die indirekte rede?', [
        "Ma sê dat ek moet slaap.",
        "Ma sê ek slaap.",
      ]),
    ],
  ])("is not sure about %s", (_, q) => {
    expect(languageAsk(q)).toBeNull();
  });
});

describe("next to the questions children get", () => {
  const lessons = [...GRAMMAR_LESSONS_EN, ...GRAMMAR_LESSONS_AF];
  // Making a question is shared with kinds-usage.ts; its Afrikaans lesson is one of these.
  const kinds: readonly string[] = [...GRAMMAR_KINDS, "make-question"];
  const found = askedQuestions(process.cwd())
    .map((q) => ({ q, ask: languageAsk(q) }))
    .filter(({ q, ask }) => ask && kinds.includes(wordKind(q) ?? ""));

  it("knows many of them, and each but two has a lesson that does not give its answer away", () => {
    expect(found.length).toBeGreaterThan(150);
    const without = found.filter(({ q }) => lessonsFor(q).length === 0);
    // These two lost theirs on 2 January 2027: the only linking-verb lesson names the term and puts in
    // "is", their own answers. A question without a fitting lesson stays; the loss is shown here.
    expect(without.map(({ q, ask }) => `${ask!.kind} ${ask!.ask}: ${q.prompt}`)).toEqual([
      "helper-verb link: 'Lerato se suster is 'n dokter.' Watter woord is die koppelwerkwoord?",
      "helper-verb link: 'Die sop lyk heerlik.' Watter soort werkwoord is 'lyk'?",
    ]);
  });

  it("has a question for every lesson: none is written for nobody", () => {
    // A shared rule may copy a lesson (lessons-afr-af.ts): its prompt, kind and band stay.
    const name = (l: WordLesson) => `${l.kind} ${l.band}: ${l.prompt}`;
    const used = new Set(found.flatMap(({ q }) => lessonsFor(q)).map(name));
    expect(lessons.map(name).filter((n) => !used.has(n))).toEqual([]);
  });

  it("never opens a lesson about another side of the concept", () => {
    const sides = (l: string) => found.filter(({ q }) => lessonsFor(q).some((x) => x.prompt === l));
    const of = (l: string) => [...new Set(sides(l).map(({ ask }) => ask!.ask))];
    expect(of("Wat is die meervoud van 'lid'?")).toEqual(["vowel"]);
    expect(of("Wat is die verkleinwoord van 'raam'?")).toEqual(["pie"]);
    expect(of('Lwazi asked, "Is the shop open?" Which is the indirect (reported) speech?')).toEqual(
      ["yes-no"],
    );
    expect(of("'Zodwa your shoe is loose.' Where does the comma go?")).toEqual(["call"]);
  });
});
