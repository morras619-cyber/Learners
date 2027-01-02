import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor, textOf } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { languageAsk } from "./kinds-language";
import { USAGE_KINDS } from "./kinds-usage";

const ask = (
  language: "en" | "af",
  prompt: string,
  options: string[],
  q: Partial<Ask> = {},
): Ask => ({
  subject: language === "af" ? "AFRHL" : "ENGHL",
  grade: 6,
  language,
  format: prompt.includes("___") ? "word_bank" : "choose_one",
  prompt,
  options,
  right: [options[0]],
  hint: "",
  ...q,
});
const found = (q: Ask) => {
  const a = languageAsk(q);
  return a && `${a.kind} ${a.ask}`;
};

describe("which grammar or word-use concept is asked", () => {
  it.each<[string, Ask]>([
    ["group-word which", ask("en", "A ___ of birds flew by.", ["flock", "herd", "swarm"])],
    ["group-word which", ask("af", "'n ___ bye woon daar.", ["swerm", "trop", "kudde"])],
    ["group-word find", ask("af", "Watter woord is 'n versamelnaam?", ["kudde", "koei", "melk"])],
    ["short-form full", ask("en", "What does 'Dr' stand for?", ["Doctor", "Drive", "Dear"])],
    ["short-form full", ask("af", "Waarvoor staan die afkorting 'mev.'?", ["mevrou", "meneer"])],
    ["noun-phrase find", ask("en", "Which words make the noun phrase?", ["The old hut", "stood"])],
    [
      "noun-phrase core",
      ask("af", "'die vet kat' Wat is die kern van hierdie naamwoordgroep?", ["kat", "vet"]),
    ],
    [
      "two-senses sentence",
      ask("en", "In which sentence does 'bat' mean an animal?", [
        "A bat slept in the cave.",
        "Hit it with the bat.",
      ]),
    ],
    [
      "two-senses sentence",
      ask("af", "In watter sin beteken 'kop' 'n beker?", [
        "Ouma drink 'n kop tee.",
        "Hy skud sy kop.",
      ]),
    ],
    ["two-ways why", ask("en", "'I saw her duck.' Why is it ambiguous?", ["Two meanings", "x"])],
    [
      "loaded-word feeling",
      ask("af", "Watter sin gebruik gevoelstaal?", ["Ag, die arme dier!", "Dit is Maandag."]),
    ],
    [
      "loaded-word side",
      ask("en", "Why is this report biased?", ["It takes a side.", "It rhymes."]),
    ],
    ["special-mark dots", ask("en", "What does the ellipsis (...) show?", ["a pause", "a list"])],
    [
      "make-question swap",
      ask("en", "Change to a question: 'He can go.'", ["Can he go?", "He go?"]),
    ],
    [
      "make-question do",
      ask("en", "Change to a question: 'They sing.'", ["Do they sing?", "Sing they?"]),
    ],
    [
      "ing-noun job",
      ask("en", "In 'Singing is fun', what is 'singing'?", ["a gerund", "a colour"]),
    ],
    [
      "verb-describer find",
      ask("af", "Watter woord is 'n deelwoord?", ["gekookte", "eier", "eet"]),
    ],
    ["new-paragraph when", ask("en", "When do you start a new paragraph?", ["new idea", "never"])],
    ["word-feel jargon", ask("en", "Which word is jargon?", ["offside", "ball", "game"])],
    ["strong-word maybe", ask("en", "It is cloudy. It ___ rain.", ["might", "must", "did"])],
    ["strong-word rule", ask("en", "You ___ wear a helmet.", ["must", "mustn't", "won't"])],
    ["verb-object without", ask("en", "Which verb is intransitive?", ["slept", "cut", "broke"])],
    ["apostrophe its", ask("en", "The dog wagged ___ tail.", ["its", "it's", "its'"])],
    [
      "adj-place after",
      ask("af", "Watter een staan predikatief?", ["Die hond is groot.", "x y z"]),
    ],
    ["clause-job noun", ask("en", "What kind of clause is it?", ["a noun clause", "x clause"])],
    ["plural-form own", ask("en", "Three ___ ran away.", ["mice", "mouses", "mices"])],
    ["plural-form f", ask("en", "What is the plural of 'knife'?", ["knives", "knifes", "knifs"])],
    ["agree after", ask("en", "There ___ three cows.", ["are", "is", "am"])],
    ["agree after", ask("en", "___ the bus leave at six?", ["Does", "Do", "Is"])],
    ["agree as one", ask("en", "The team ___ ready.", ["is", "are", "be"])],
    ["agree far more", ask("en", "The children in my class ___ by bus.", ["go", "goes", "going"])],
    ["agree more", ask("en", "The children ___ playing.", ["are", "is", "was"])],
  ])("%s: %#", (wanted, q) => {
    expect(found(q)).toBe(wanted);
    expect(lessonsFor(q).length).toBeGreaterThan(0);
  });

  it.each<[string, Ask]>([
    [
      "a symbol, not a short form",
      ask("en", "A heart is a symbol. What does it stand for?", ["x"]),
    ],
    ["Latin letters", ask("en", "What does the abbreviation 'e.g.' mean?", ["for example", "x"])],
    ["how to write it", ask("af", "Wat is die afkorting vir 'byvoorbeeld'?", ["bv.", "byv"])],
    ["a verb, not a plural", ask("en", "Uncle Joe ___ in Durban.", ["lives", "lived", "live"])],
    [
      "a or an",
      ask("en", "Which sentence uses 'a' or 'an' correctly?", ["I saw an owl.", "x y z"]),
    ],
    ["the time decides too", ask("en", "They ___ here yesterday.", ["were", "are", "was", "is"])],
    [
      "a short form that every word starts with",
      ask("af", "'Foto' is 'n verkorting van watter woord?", ["fotografie", "fotostaat"]),
    ],
    ["a passage", ask("en", "Why is this report biased?", ["a", "b"], { passage: "A text." })],
    ["the young grades", ask("en", "A ___ of birds.", ["flock", "herd"], { grade: 3 })],
  ])("gives none of these lessons for %s", (_, q) => {
    expect([...USAGE_KINDS, "agree", "plural-form"]).not.toContain(wordKind(q));
  });

  it("never shows a pair that the child still has to match", () => {
    const last = (x: string) => x.toLowerCase().split(" ").at(-1)!;
    for (const q of askedQuestions(process.cwd()))
      if (q.format === "match" && ["group-word", "short-form"].includes(wordKind(q) ?? ""))
        for (const l of lessonsFor(q))
          for (const step of l.steps)
            for (const line of (step.show ?? []).map((x) => x.toLowerCase().replace(/[[\]]/g, "")))
              expect(
                q.options.some((o) => line.includes(last(o))) &&
                  (q.targets ?? []).some((t) => line.includes(last(t))),
                `${q.id}: ${line}`,
              ).toBe(false);
  });

  it("helps questions of both languages, and never with the child's own group word", () => {
    const bank = askedQuestions(process.cwd());
    const helped = (language: string) =>
      bank.filter(
        (q) =>
          q.language === language &&
          (USAGE_KINDS as readonly string[]).includes(wordKind(q) ?? "") &&
          lessonsFor(q).length > 0,
      );
    expect(helped("en").length).toBeGreaterThan(100);
    expect(helped("af").length).toBeGreaterThan(70);
    for (const q of [...helped("en"), ...helped("af")])
      if (languageAsk(q)?.kind === "group-word" && q.right[0])
        for (const l of lessonsFor(q))
          expect(textOf(l).toLowerCase(), q.id).not.toMatch(
            new RegExp(`\\b${q.right[0].replace(/^('n|a) /, "")}\\b`),
          );
  });
});
