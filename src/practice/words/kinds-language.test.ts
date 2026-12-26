/**
 * Which language concept is asked (kinds-language.ts), on questions of the question files that were
 * read by hand (AI-checked, 26 December 2026): the ones the rules must know, and every one they
 * first got wrong. And: no lesson works with the child's own words.
 */
import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor, textOf } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { LANGUAGE_KINDS, languageAsk } from "./kinds-language";
import { LANGUAGE_LESSONS_AF } from "./lessons-language-af";
import { LANGUAGE_LESSONS_EN } from "./lessons-language-en";

const isLanguage = (k: string | null) => (LANGUAGE_KINDS as readonly string[]).includes(k ?? "");
const ask = (q: Partial<Ask>): Ask => ({
  subject: q.language === "af" ? "AFRHL" : "ENGHL",
  grade: 5,
  language: "en",
  format: "choose_one",
  prompt: "",
  options: ["one", "two", "three"],
  right: ["one"],
  hint: "",
  pictures: [],
  hideWords: false,
  ...q,
});
const gap = (language: "en" | "af", prompt: string, options: string[]) =>
  ask({ language, format: "word_bank", prompt, options, right: [options[0]] });

describe("languageAsk", () => {
  it.each<[string, Ask]>([
    [
      "figure:name simile",
      ask({
        prompt: "'She is as brave as a lion.' What is this?",
        options: ["a simile", "a metaphor", "a plural"],
        right: ["a simile"],
      }),
    ],
    [
      "figure:find personification",
      ask({
        language: "af",
        prompt: "Watter sin het personifikasie?",
        options: ["Die son glimlag vir ons.", "Die son is warm.", "Ons speel in die son."],
        right: ["Die son glimlag vir ons."],
      }),
    ],
    ["joining:because", gap("en", "We took umbrellas ___ the sky was grey.", ["because", "or"])],
    ["joining:verb-place", gap("af", "Ons speel binne ___ dit reën.", ["omdat", "want", "dus"])],
    ["agree:far one", gap("en", "One of the boys ___ a red bicycle.", ["has", "have"])],
    ["agree:more", gap("en", "The boys ___ soccer after school.", ["play", "plays"])],
    ["time-verb:past", gap("en", "Yesterday we ___ to the shop.", ["went", "go", "will go"])],
    ["compare:two", gap("en", "Zola is ___ than her brother.", ["taller", "tall", "tallest"])],
    ["compare:all", gap("af", "Die olifant is die ___ dier.", ["grootste", "groter", "groot"])],
    ["adj-form:long", gap("af", "Thandi het 'n ___ hond.", ["goeie", "goed"])],
    ["adj-form:short", gap("af", "Oupa ry op sy ___ fiets.", ["ou", "oud"])],
    ["who-does:object", ask({ prompt: "In 'Lerato kicked the ball', what is the object?" })],
    ["who-does:verb", ask({ language: "af", prompt: "'Die kat drink melk.' Wat is die gesegde?" })],
    [
      "sentence-job:do",
      ask({ format: "true_false", prompt: "True or false: 'Pass the salt.' is a command." }),
    ],
    ["word-parts:stem", ask({ prompt: "What is the stem of 'playing'?" })],
    ["word-parts:part", ask({ prompt: "What does the prefix 'un-' mean in 'unhappy'?" })],
    ["split-word:count", ask({ prompt: "How many syllables does 'butterfly' have?" })],
  ])("%s", (expected, q) => {
    const a = languageAsk(q);
    expect(`${a?.kind}:${a?.ask}`).toBe(expected);
  });

  it.each<[string, Ask]>([
    ["the, not a verb", gap("en", "I saw ___ moon last night.", ["the", "a", "an"])],
    ["a place in a row", gap("af", "Sy het in die ___ plek gekom.", ["agtste", "agter", "ag"])],
    [
      "finite verbs",
      ask({ prompt: "Which word in 'She sings' is the finite verb (it has a subject)?" }),
    ],
    [
      "a graphic organiser",
      ask({ prompt: "Which graphic organiser would show how a simile and a metaphor differ?" }),
    ],
    [
      "a spelling of a word with a prefix",
      ask({
        prompt: "What is the opposite of 'possible'?",
        options: ["impossible", "unpossible", "dispossible"],
      }),
    ],
    [
      "facts in a project",
      ask({ prompt: "When you use facts from a book in your project, what must you do?" }),
    ],
    ["the stem of a singer", ask({ language: "af", prompt: "Hoe klink 'n sagte stem?" })],
    [
      "the kind of clause",
      ask({ language: "af", prompt: "'Ek slaap as ek moeg is.' Watter soort bysin is dit?" }),
    ],
    ["the young grades", { ...gap("en", "We ran ___ it rained.", ["because", "or"]), grade: 3 }],
  ])("is not sure about %s", (_, q) => {
    expect(languageAsk(q)).toBeNull();
  });

  it("is only asked in the language subjects, and only where no other rule knows the task", () => {
    const q = gap("en", "We took umbrellas ___ the sky was grey.", ["because", "or", "but"]);
    expect(wordKind(q)).toBe("joining");
    expect(wordKind({ ...q, subject: "NST" })).not.toBe("joining");
  });
});

describe("next to every question", () => {
  const found = askedQuestions(process.cwd())
    .map((q) => ({ q, kind: wordKind(q), lessons: lessonsFor(q) }))
    .filter((x) => isLanguage(x.kind));

  it("covers many questions, in both languages and all four grades", () => {
    for (const subject of ["ENGHL", "ENGFAL", "AFRHL", "AFRFAL"])
      for (const grade of [4, 5, 6, 7])
        expect(
          found.filter((x) => x.q.subject === subject && x.q.grade === grade && x.lessons.length)
            .length,
          `${subject} ${grade}`,
        ).toBeGreaterThan(30);
  });

  it("the example never has the child's sentence or word, and never the child's answer", () => {
    const flat = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^\p{L}\p{N}? ]/gu, "")
        .trim();
    for (const { q, lessons } of found)
      for (const l of lessons) {
        const where = `${q.id} ${q.language}: ${l.prompt}`;
        const fits = cardsOf(l)
          .filter((c) => c.fits)
          .map((c) => flat(c.text));
        for (const r of q.right.map(flat)) expect(fits, where).not.toContain(r);
        const text = ` ${flat(textOf(l))} `;
        // "What does 'sound' mean?" never gets the lesson about that same word.
        const word = (p: string) => /'(\p{L}+)'/u.exec(p.replace(/'n\b/g, "n"))?.[1].toLowerCase();
        if (word(q.prompt)) expect(word(l.prompt), where).not.toBe(word(q.prompt));
        // What the question quotes, and its choices: the example is about something else.
        const quoted = q.prompt.replace(/'n\b/g, "n").split(/['"“”]/);
        for (const o of [...q.options, ...quoted.filter((_, i) => i % 2 === 1)])
          if (flat(o).split(" ").length >= 3)
            expect(text.includes(` ${flat(o)} `), `${where}: ${o}`).toBe(false);
      }
  });

  it("figures: the example is another figure than the one to find", () => {
    const names = { simile: /'(?:like|as [\w ]+ as|soos)'/, metaphor: /\bIS\b/ };
    for (const { q, kind, lessons } of found) {
      if (kind !== "figure") continue;
      expect(lessons.length, q.prompt).toBeGreaterThan(0);
      const side = languageAsk(q)!.ask;
      for (const l of lessons) {
        const first = cardsOf(l).find((c) => c.fits)!.text;
        if (/simile/.test(side)) expect(first, q.prompt).not.toMatch(names.simile);
        if (/metaphor/.test(side)) expect(first, q.prompt).not.toMatch(names.metaphor);
      }
    }
  });

  it("the word that fits is not always the first card", () => {
    const places = [...LANGUAGE_LESSONS_EN, ...LANGUAGE_LESSONS_AF]
      .flatMap((l) => l.steps)
      .flatMap((s) => (s.act?.kind === "try" ? [s.act.cards.findIndex((c) => c.fits)] : []));
    expect(places.filter((p) => p === 0).length / places.length).toBeLessThan(0.5);
  });
});
