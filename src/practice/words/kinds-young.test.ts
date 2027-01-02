import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import type { Ask } from "./kinds";
import { asksYoung, youngAsk } from "./kinds-young";

const ask = (prompt: string, options: string[], right: string[], more: Partial<Ask> = {}): Ask =>
  ({
    subject: "ENGHL",
    grade: 2,
    format: "choose_one",
    language: "en",
    prompt,
    options,
    right,
    passage: "",
    ...more,
  }) as Ask;
const kind = (q: Ask) => {
  const a = youngAsk(q);
  return a && `${a.kind} ${a.ask}`;
};
const af = { language: "af", subject: "AFRHL" } as Partial<Ask>;

describe("which writing or spelling lesson a young child gets", () => {
  it("tells the marks of a sentence apart", () => {
    const q = (o: string[], more = {}) => kind(ask("Which sentence is right?", o, [o[0]], more));
    expect(q(["We ran.", "we ran.", "We ran"])).toBe("sentence-marks start-end");
    expect(q(["Is it far?", "Is it far.", "is it far?"])).toBe("sentence-marks asking");
    expect(q(["Sam is in Durban.", "Sam is in durban."])).toBe("sentence-marks name");
    expect(q(["eggs, tea and jam", "eggs tea and jam"])).toBe("sentence-marks list");
    expect(q(["We won!", "We won?"])).toBe("sentence-marks shout");
  });
  it("leaves out speech marks, grammar, and two things wrong at once", () => {
    const q = (...o: string[]) => kind(ask("Which sentence is right?", o, [o[0]]));
    expect(q('Mom said, "Come."', 'Mom said "come"')).toBeNull();
    expect(q("He jumps high.", "He jump high.")).toBeNull();
    expect(q("We went home.", "we went home.", "We goed home.")).toBeNull();
    expect(q("Is Sam in Durban?", "Is Sam in durban.")).toBeNull();
    expect(q("I ran. I fell.", "I ran I fell.")).toBeNull();
  });
  it("puts words in ABC order by the first letter that differs", () => {
    const order = (o: string[]) =>
      kind(ask("Put the words in ABC order.", o, [], { format: "order" }));
    expect(order(["pen", "leg", "nut"])).toBe("abc first");
    expect(order(["sad", "sea", "sit"])).toBe("abc second");
    expect(
      kind(ask("What does a dictionary tell us?", ["meanings", "prices"], ["meanings"])),
    ).toBeNull();
    // Fiets or vis: the ear cannot tell which page.
    expect(kind(ask("Watter woord hoort onder v?", ["vis", "pop"], ["vis"], af))).toBeNull();
  });
  it("sorts nouns, verbs and adjectives, and nothing else", () => {
    const q = (p: string) => kind(ask(p, ["a", "b"], ["a"]));
    expect(q("Which word is a verb?")).toBe("word-sort verb");
    expect(q("Find the noun: Birds sing.")).toBe("word-sort noun");
    for (const p of [
      "Which word is a pronoun?",
      "Which word is an adverb?",
      "Which word is a proper noun?",
    ])
      expect(q(p)).toBeNull();
  });
  it("teaches a plural rule only to words that follow it", () => {
    const q = (one: string, right: string, ...other: string[]) =>
      kind(ask(`Een ${one}, twee ...`, [right, ...(other.length ? other : [one])], [right], af));
    expect(q("bok", "bokke")).toBe("plural-af short-long");
    expect(q("maan", "mane")).toBe("plural-af short-long");
    expect(q("tafel", "tafels")).toBe("plural-af s-or-e");
    expect(q("hond", "honde")).toBe("plural-af s-or-e");
    for (const [a, b] of [
      ["kind", "kinders"],
      ["dag", "dae"],
      ["vlag", "vlae"],
      ["arm", "arms"],
      ["wolf", "wolwe"],
    ])
      expect(q(a, b)).toBeNull();
    expect(q("glas", "glase", "glas", "glasse")).toBeNull();
    // Voete or voede asks t or d.
    expect(q("voet", "voete", "voede")).toBeNull();
  });
  it("gives each small form its own rule", () => {
    const q = (w: string) => kind(ask(`Verkleinwoord van ${w}?`, [], [], af));
    expect(["ring", "koning", "boom", "stoel", "kas"].map(q)).toEqual([
      "small-form ng-one",
      "small-form ng-more",
      "small-form end",
      "small-form end",
      "small-form double",
    ]);
    // Blommetjie, mannetjie, karretjie: short, and none of these rules.
    for (const w of ["blom", "man", "kar", "bal", "see", "leerling"]) expect(q(w)).toBeNull();
  });
  it("breaks up a word by letters that work together, or one by one", () => {
    const q = (right: string) => kind(ask("Which shows the sounds in it?", [right], [right]));
    expect(q("s-l-ee-p")).toBe("sound-parts together");
    expect(q("f-l-a-g")).toBe("sound-parts each");
    expect(q("sw-i-m")).toBeNull();
  });
  it("holds silent letters where another letter is hard to hear too", () => {
    expect(kind(ask("Which letter is silent in knot?", ["k", "n"], ["k"]))).toBe(
      "silent-letter letter",
    );
    for (const w of ["know", "hour"])
      expect(kind(ask(`Which letter is silent in ${w}?`, ["k", "w"], ["k"]))).toBeNull();
  });
  it("says nothing above Grade 3 or about a story", () => {
    const p = "Which word is a verb?";
    expect(kind(ask(p, ["a"], ["a"], { grade: 4 }))).toBeNull();
    expect(kind(ask(p, ["a"], ["a"], { passage: "A story." } as Partial<Ask>))).toBeNull();
    expect(asksYoung("verb")(ask(p, ["a"], ["a"]))).toBe(true);
  });
  it("has a lesson for every question in the bank it speaks up for", () => {
    const met = askedQuestions(process.cwd()).filter(
      (q) => /^(ENG|AFR)/.test(q.subject) && youngAsk(q),
    );
    expect(met.length).toBeGreaterThanOrEqual(440);
    expect(met.filter((q) => !lessonsFor(q).length)).toEqual([]);
  });
});
