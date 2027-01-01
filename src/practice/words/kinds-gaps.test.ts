import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind, type Ask } from "./kinds";
import { GAP_KINDS, gapAsk } from "./kinds-gaps";
import { GAP_LESSONS_AF } from "./lessons-gaps-af";
import { GAP_LESSONS_EN } from "./lessons-gaps-en";

const gap = (language: "en" | "af", prompt: string, options: string[], q: Partial<Ask> = {}) => ({
  subject: language === "af" ? "AFRHL" : "ENGHL",
  grade: 5,
  language,
  format: "word_bank" as const,
  prompt,
  options,
  right: [options[0]],
  hint: "",
  ...q,
});

describe("which small word is asked", () => {
  it.each<[string, Ask]>([
    ["place-word", gap("en", "The cat is ___ the bed.", ["under", "quickly", "and"])],
    ["place-word", gap("af", "Die brug loop ___ die rivier.", ["oor", "in"])],
    ["own-word", gap("en", "This pencil is not mine. It is ___.", ["hers", "her", "she"])],
    ["own-word", gap("af", "Die hond swaai ___ stert.", ["sy", "hy", "hom"])],
    ["point-word", gap("en", "Look at ___ birds over there.", ["those", "these"])],
    ["point-word", gap("af", "___ fiets daar is syne.", ["Daardie", "Hierdie", "Wie"])],
    ["who-which", gap("en", "The phone ___ screen is cracked is hers.", ["whose", "who"])],
    ["who-which", gap("af", "Die man ___ hond blaf, woon daar.", ["wie se", "wat"])],
    ["sounds-alike", gap("en", "The wind ___ the door shut.", ["blew", "blue"])],
    ["sounds-alike", gap("af", "Die koeie ___ in die veld.", ["wei", "wy"])],
    ["ask-word", gap("en", "___ jersey is this?", ["Whose", "Who's", "Who"])],
    ["ask-word", gap("af", "___ se tas is dit?", ["Wie", "Wat", "Waar"])],
    ["how-word", gap("en", "She sang ___.", ["beautifully", "beautiful", "beauty"])],
    ["time-helper", gap("af", "Môre ___ ons swem.", ["sal", "het", "is"])],
    ["time-verb", gap("en", "This time tomorrow, we ___ there.", ["will be sitting", "sat"])],
    ["time-verb", gap("en", "By next year, I ___ it.", ["will have finished", "finished"])],
    ["colon", gap("en", "Bring these___ a hat and a cup.", [":", ";", "?"])],
    ["semicolon", gap("af", "Die son skyn___ ons speel buite.", [";", "?", "!"])],
    ["comma", gap("af", "Sipho___ kom help gou!", [",", ";", ":"])],
    ["count-noun", gap("en", "How ___ sugar is there?", ["much", "many"])],
  ])("%s: %#", (kind, q) => {
    expect(wordKind(q)).toBe(kind);
    expect(lessonsFor(q).length).toBeGreaterThan(0);
  });

  it.each<[string, Ask]>([
    ["she does something", gap("af", "Ma is moeg, daarom gaan ___ vroeg slaap.", ["sy", "haar"])],
    ["somebody gets it", gap("af", "Hy het ___ gegroet.", ["haar", "sy", "hare"])],
    ["a time, not a place", gap("en", "We eat ___ one o'clock.", ["at", "on"])],
    ["a colon before what is said", gap("af", 'Sy sê___ "Was julle hande."', [":", ";"])],
    ["a group word", gap("en", "A ___ of bees flew out.", ["swarm", "herd"])],
    ["another subject", gap("en", "Joints ___ bones.", ["between", "on"], { subject: "NST" })],
    ["the young grades", gap("en", "The cat is ___ the bed.", ["under", "and"], { grade: 3 })],
  ])("gives no lesson of these for %s", (_, q) => {
    expect([...GAP_KINDS, "colon"]).not.toContain(wordKind(q));
  });
});

describe("next to every gap in the question files", () => {
  const found = askedQuestions(process.cwd()).filter(
    (q) => /^(ENG|AFR)/.test(q.subject) && gapAsk(q) && gapAsk(q)!.kind === wordKind(q),
  );
  const lessons = [...GAP_LESSONS_EN, ...GAP_LESSONS_AF];

  it("knows many of them, and each opens its lesson", () => {
    expect(found.length).toBeGreaterThan(140);
    expect(found.filter((q) => lessonsFor(q).length === 0).map((q) => q.prompt)).toEqual([]);
  });

  it("has a question for every lesson", () => {
    // By prompt: a lesson with a second way (lessons-second-en.ts) is a copy of the one listed here.
    const used = new Set(found.flatMap(lessonsFor).map((l) => l.prompt));
    expect(lessons.map((l) => l.prompt).filter((p) => !used.has(p))).toEqual([]);
    expect(new Set(lessons.map((l) => l.prompt)).size).toBe(lessons.length);
  });
});
