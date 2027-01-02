import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor, textOf } from "./choose";
import { askedSide, wordKind, type Ask } from "./kinds";
import { ENG_KINDS, engAsk } from "./kinds-eng";
import { moreAsk } from "./kinds-eng-more";
import { LESSONS_EN } from "./lessons-en";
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
    ["gap-read word", gap("The bird sits in the ___.", ["tree", "with", "had"])],
    ["gap-read meaning", gap("Dad opens a ___ of beans.", ["can", "fan", "van", "man"])],
    ["gap-read small-helper", gap("A bird ___ fly.", ["can", "cow", "small"])],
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

  /** The faults the independent audit found on 1 January 2027, on the questions where it found them. */
  const byId = (id: string) => all.find((q) => q.id === id)!;
  const again = (q: Ask) =>
    lessonsFor(q).map((l) =>
      [...(l.another ?? [])].map((s) => `${s.say} ${s.show ?? ""}`).join(" "),
    );
  const text = (id: string) => lessonsFor(byId(id)).map(textOf).join(" ");

  it("never shows the answer inside the sentence of a card that fits", () => {
    const plain = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}' ]/gu, "")} `;
    for (const { q, found } of mine) {
      if (q.format === "true_false") continue;
      for (const l of lessonsFor(q).filter((x) => lessons.some((y) => y.prompt === x.prompt)))
        for (const s of [...l.steps, ...(l.another ?? [])])
          for (const c of s.act?.kind === "try" ? s.act.cards.filter((x) => x.fits) : [])
            for (const r of q.right)
              expect(plain(c.text), `${q.id} ${found.kind}`).not.toContain(plain(r));
    }
    // Is and are stand inside a whole sentence there.
    for (const { q } of mine.filter((x) => x.found.ask === "be")) {
      const verb = /\b(is|are|am)\b/.exec(q.right[0])![1];
      for (const l of lessonsFor(q))
        if (verb !== "am")
          expect(textOf(l), q.id).not.toContain(verb === "are" ? "The plates are" : "The soup is");
    }
    for (const id of ["ENGHL-G1-T3-04-06-Q5", "ENGFAL-G3-T4-07-06-Q3", "ENGHL-G1-T4-04-06-Q4"])
      expect(lessonsFor(byId(id)).length, id).toBeGreaterThan(0);
  });

  it("does not send a child to the letters when a wrong word has them too", () => {
    const teams = mine.filter(({ found }) => found.kind === "letter-team");
    let seen = 0;
    for (const { q } of teams) {
      const letters = / (?:has|have) (\p{L}{2,4})\b/u.exec(q.prompt)?.[1];
      const wrong = q.options.filter((o) => !q.right.includes(o));
      if (!letters || !wrong.some((o) => o.includes(letters))) continue;
      seen++;
      for (const way of again(q)) {
        expect(way, q.id).toMatch(/mouth the same/i);
        expect(way, q.id).not.toMatch(/heaps/i);
        expect(way, q.id).not.toMatch(/do you need those|look for the team/i);
      }
    }
    expect(seen).toBe(4);
  });

  it("does not send a child to the ear when a wrong word sounds the same", () => {
    for (const [id, kind] of [
      ["ENGHL-G2-T2-02-03-Q6", "end-eye"],
      ["ENGHL-G2-T1-02-06-Q4", "start-eye"],
      ["ENGFAL-G3-T3-05-09-Q1", "in-eye"],
    ]) {
      expect(engAsk(byId(id))?.ask, id).toBe(kind);
      for (const way of again(byId(id))) {
        expect(way, id).toMatch(/slip/);
        expect(way, id).not.toMatch(/listen|sounds? the same|ends the same/i);
      }
      expect(again(byId(id)).length, id).toBeGreaterThan(0);
    }
  });

  it("gives a small word the lesson for its own job", () => {
    for (const [id, ask] of [
      ["ENGFAL-G3-T1-02-39-Q2", "small-helper"],
      ["ENGFAL-G1-T2-02-46-Q6", "small-helper"],
      ["ENGFAL-G3-T1-02-39-Q4", "small-join"],
      ["ENGFAL-G1-T3-02-47-Q7", "small-whose"],
      ["ENGFAL-G1-T1-02-38-Q4", "small-be"],
    ]) {
      expect(engAsk(byId(id))?.ask, id).toBe(ask);
      expect(lessonsFor(byId(id)).length, id).toBeGreaterThan(0);
      expect(text(id), id).not.toMatch(/two doing words/i);
      if (ask !== "small-who") expect(text(id), id).not.toMatch(/good swimmers/);
    }
  });

  it("teaches whose only where a thing or a person follows the gap", () => {
    for (const [n, ask] of [
      ["1-T4-02-38-Q1", "small-mine"],
      ["1-T2-02-44-Q6", "small-point"],
      ["2-T4-02-29-Q5", "small-point"],
      ["3-T3-02-34-Q3", "small-point"],
      // So, too and very make the next word stronger.
      ["1-T1-02-38-Q5", "small-much"],
      ["1-T4-02-40-Q6", "small-much"],
      ["2-T2-02-49-Q5", "small-much"],
      ["1-T2-02-41-Q3", "small-much"],
    ]) {
      const q = byId(`ENGFAL-G${n}`);
      expect(askedSide(q), n).toBe(ask);
      expect(lessonsFor(q).length, n).toBe(1);
      expect(lessonsFor(q)[0].another, n).toBeTruthy();
    }
    for (const n of ["1-T1-02-33-Q6", "1-T4-02-38-Q7", "3-T4-05-01-Q7"])
      expect(engAsk(byId(`ENGFAL-G${n}`))?.ask, n).toBe("small-whose");
  });

  it("asks for two short sentences only where there are two", () => {
    for (const { q, found } of mine.filter((x) => /^small-(join|link)$/.test(x.found.ask))) {
      const whole = /but|because|then/i.test(q.right[0]);
      expect(text(q.id).includes("two short sentences"), `${q.id} ${found.ask}`).toBe(whole);
      expect(lessonsFor(q).length, q.id).toBeGreaterThan(0);
    }
  });

  it("does not take a word without s for one, and says what a group without me is", () => {
    expect(text("ENGFAL-G3-T2-07-08-Q3")).toMatch(/people: more than one/);
    expect(text("ENGFAL-G3-T2-07-08-Q3")).not.toMatch(/one soup, two soups/);
    for (const { q } of mine.filter(
      (x) => x.found.ask === "others" && /^they$/i.test(x.q.right[0]),
    ))
      expect(text(q.id), q.id).toMatch(/I am not in the group: they/);
  });

  it("builds a word from parts that are not a word with another sound", () => {
    const team = lessons.filter((l) => l.kind === "blend").map((l) => JSON.stringify(l.another));
    for (const way of team) expect(way).not.toMatch(/I have she|\bshe\b/i);
  });

  it("never teaches that money and hours can be told by pouring", () => {
    for (const id of ["ENGFAL-G3-T3-07-06-Q2", "ENGFAL-G3-T3-07-06-Q3", "ENGFAL-G3-T3-07-06-Q6"]) {
      const found = lessonsFor(byId(id));
      expect(found.length, id).toBeGreaterThan(0);
      for (const l of found) {
        expect(l.another, id).toBeTruthy();
        expect(textOf(l), id).not.toMatch(/one by one|pour/i);
      }
    }
  });

  it("knows a name by what it names, and a group by its members", () => {
    expect(text("ENGHL-G1-T2-03-08-Q7")).not.toMatch(/label|road sign/);
    const crew = LESSONS_EN.find((l) => l.prompt.startsWith("Which word is a collective noun"))!;
    expect(textOf(crew)).not.toMatch(/with many people or things in it/);
  });

  it("uses brackets on the board to light something up, never as a drawing", () => {
    for (const l of LESSONS_EN)
      for (const s of [...l.steps, ...(l.another ?? [])])
        for (const line of s.show ?? []) expect(line, l.prompt).not.toMatch(/\[\s*\]/);
  });

  it("asks nobody to act out something unkind or unsafe, and cuts nobody", () => {
    for (const id of ["ENGFAL-G3-T2-02-27-Q2", "ENGFAL-G2-T4-02-25-Q1", "ENGFAL-G2-T3-05-08-Q2"]) {
      expect(text(id).length, id).toBeGreaterThan(0);
      expect(text(id), id).not.toMatch(/\bact\b/i);
    }
    expect(LESSONS_EN.map(textOf).join(" ")).not.toMatch(/bread knife/);
  });
});

describe("askedSide", () => {
  const all = askedQuestions(process.cwd());
  const side = (id: string) => askedSide(all.find((q) => q.id === id)!);
  it.each([
    ["ENGHL-G2-T2-02-03-Q6", "end"],
    ["ENGFAL-G3-T3-05-09-Q1", "in"],
    ["ENGFAL-G2-T3-05-09-Q8", "hear"],
    ["ENGFAL-G2-T2-05-01-Q3", "vowel"],
    ["ENGFAL-G1-T2-04-08-Q7", "start-one"],
    ["ENGHL-G1-T3-02-04-Q8", "start-pair"],
    ["ENGFAL-G1-T3-04-06-Q5", null],
    ["ENGFAL-G1-T4-02-42-Q3", "small-whose"],
    ["ENGHL-G1-T1-03-13-Q5", "small-be"],
    ["ENGFAL-G1-T2-02-46-Q6", "small-helper"],
    ["ENGFAL-G1-T1-02-35-Q5", "small-join"],
    ["ENGFAL-G2-T2-05-05-Q1", "add"],
    ["ENGHL-G2-T3-04-07-Q1", "later"],
    ["ENGHL-G1-T3-04-05-Q4", "past"],
    // One thing to learn: no side.
    ["ENGHL-G3-T2-02-05-Q1", null],
    ["ENGFAL-G3-T2-07-09-Q1", null],
  ])("%s: %s", (id, expected) => expect(side(id)).toBe(expected));

  it("says nothing about English after Grade 3", () => {
    for (const q of all.filter((x) => x.subject.startsWith("ENG")))
      // kinds-eng-more.ts has sides for every grade.
      if (askedSide(q) !== null && moreAsk(q)?.kind !== wordKind(q))
        expect(`${q.language} ${q.grade}`).toMatch(/^en [123]$/);
  });
});

describe("the questions that replaced a wrong one keep a lesson", () => {
  const bank = new Map(
    askedQuestions(".")
      .filter((q) => q.language === "en")
      .map((q) => [q.id, q]),
  );
  it.each([
    ["ENGFAL-G2-T1-02-33-Q2v2", "My shoes are wet. I ___ in the puddle."],
    ["ENGHL-G1-T4-04-05-Q2v2", "We visit Gogo ___. (every month, last month)"],
    ["ENGHL-G3-T1-04-06-Q3v2", "We visit Gogo ___. (every month, last month)"],
    ["ENGHL-G5-T3-04-02-Q1v2", "Next month Gogo ___ a new stove."],
    ["ENGHL-G5-T3-04-02-Q6v2", "These days our neighbour ___ two stray cats."],
    ["ENGHL-G7-T1-04-01-Q6v2", "These days our neighbour ___ two stray cats."],
  ])("%s", (id, prompt) => {
    const [lesson] = lessonsFor(bank.get(id)!);
    expect(lesson?.prompt).toBe(prompt);
    expect(lesson.another?.length).toBeGreaterThan(0);
  });

  it("leaves a time word alone when the verb does not decide", () => {
    expect(side(ask("We ate ___.", ["yesterday", "every day"], { format: "word_bank" }))).not.toBe(
      "time-now time-word",
    );
  });
});
