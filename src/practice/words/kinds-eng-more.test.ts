import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind } from "./kinds";
import { moreAsk } from "./kinds-eng-more";
import { ENG_MORE_LESSONS } from "./lessons-eng-more-en";

const all = askedQuestions(process.cwd()).filter((q) => q.language === "en");
const found = (id: string) => {
  const q = all.find((x) => x.id === id);
  if (!q) throw new Error(`${id} is not asked`);
  const ask = moreAsk(q);
  return ask && `${ask.kind} ${ask.ask}`;
};

describe("moreAsk", () => {
  it.each([
    ["ENGFAL-G3-T3-07-05-Q1", "the-one the"],
    ["ENGFAL-G3-T3-07-05-Q2", "the-one a"],
    ["ENGFAL-G3-T3-07-08-Q1", "measure-word one"],
    ["ENGFAL-G3-T4-07-04-Q1", "compare two"],
    ["ENGFAL-G3-T4-07-04-Q2", "compare all"],
    ["ENGHL-G3-T3-04-05-Q1", "joining young"],
    ["ENGHL-G3-T3-04-02-Q1", "be-ing one"],
    ["ENGFAL-G3-T4-07-07-Q3", "who-word he-his"],
    ["ENGHL-G3-T1-04-02-Q1", "step-word start"],
    ["ENGHL-G3-T1-04-02-Q5", "step-word later"],
    ["ENGHL-G4-T4-04-02-Q3", "speech-indirect one"],
    ["ENGHL-G4-T4-04-02-Q4", "speech-indirect one"],
    ["ENGHL-G2-T4-02-05-Q1", "how-word young"],
    ["ENGHL-G3-T3-04-04-Q1", "sentence-job young"],
    ["ENGHL-G2-T3-02-09-Q3", "word-family odd"],
    ["ENGHL-G3-T3-02-05-Q2", "two-senses young"],
    ["ENGHL-G4-T2-04-01-Q1", "noun-kind touch"],
    ["ENGHL-G5-T1-04-03-Q1", "noun-kind name"],
    ["ENGHL-G5-T2-04-04-Q8", "tense-name one"],
    ["ENGHL-G7-T3-04-05-Q5", "speaker-trick again"],
  ])("%s: %s", (id, expected) => expect(found(id)).toBe(expected));

  it.each([
    // A word meaning, not a part that was added.
    "ENGFAL-G3-T2-02-26-Q8",
    "ENGFAL-G3-T3-02-29-Q7",
    // "Which house is very strong?" is about a story.
    "ENGFAL-G1-T2-02-39-Q7",
    // "Stream" starts like "scream" too: the first sound does not decide.
    "ENGHL-G2-T3-02-06-Q8",
    // The lesson would have to name the three kinds.
    "ENGHL-G3-T3-04-04-Q8",
  ])("%s is left alone", (id) => expect(found(id)).toBeNull());

  it("is only for English questions without a reading text", () => {
    for (const q of askedQuestions(process.cwd()))
      if (moreAsk(q))
        expect(`${q.subject} ${q.language} ${Boolean(q.passage)}`).toMatch(
          /^ENG(HL|FAL) en false$/,
        );
  });
});

describe("the lessons", () => {
  it.each([
    ["ENGHL-G4-T4-04-02-Q3", "boys"],
    ["ENGHL-G6-T1-04-03-Q3", "boys"],
    ["ENGFAL-G4-T4-04-02-Q1", "boys"],
    ["ENGFAL-G6-T1-04-03-Q1", "boys"],
    ["ENGFAL-G6-T1-04-03-Q7", "boys"],
    ["ENGHL-G7-T2-04-01-Q1", "boys"],
    ["ENGHL-G4-T4-04-02-Q4", "Musa"],
    ["ENGFAL-G5-T2-04-03-Q1", "Musa"],
    ["ENGFAL-G7-T2-04-01-Q2", "Musa"],
    ["ENGHL-G5-T2-04-03-Q2", "Musa"],
  ])("%s has the example about %s, with a second way", (id, who) => {
    const found = lessonsFor(all.find((q) => q.id === id)!);
    expect(found.map((l) => l.prompt.includes(who))).toEqual([true]);
    expect(found[0].another).toBeDefined();
  });

  it("each have a second way, and each stand beside a question", () => {
    const used = new Set(all.flatMap((q) => lessonsFor(q)).map((l) => l.prompt));
    for (const l of ENG_MORE_LESSONS) {
      expect(l.another?.length ?? 0, l.prompt).toBeGreaterThanOrEqual(2);
      expect(used.has(l.prompt), l.prompt).toBe(true);
    }
  });

  it("a question that only this file knows has a lesson with a second way", () => {
    for (const q of all) {
      if (!moreAsk(q) || wordKind(q) !== moreAsk(q)?.kind) continue;
      expect(
        lessonsFor(q).some((l) => l.another),
        q.id,
      ).toBe(true);
    }
  });
});
