import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind } from "./kinds";
import { SUB_IDS, SUB_KINDS, SUB_SIDES, subjectKind, subjectSide } from "./kinds-sub";
import { SUB_LESSONS_AF } from "./lessons-sub-af";
import { SUB_LESSONS_EN } from "./lessons-sub-en";

const questions = askedQuestions(process.cwd());
const named = new Set(SUB_IDS);
const helped = questions.filter((q) => named.has(q.id!));
const isSkill = (kind: string | null) => (SUB_KINDS as readonly string[]).includes(kind ?? "");
const at = (id: string) => questions.filter((q) => q.id === id);

describe("questions of the other subjects that share a way of thinking", () => {
  it("names each question once, and only questions that exist in both languages", () => {
    expect(named.size).toBe(SUB_IDS.length);
    for (const id of SUB_IDS)
      expect(
        at(id)
          .map((q) => q.language)
          .sort(),
        id,
      ).toEqual(["af", "en"]);
  });

  it("gives every named question a lesson, in both languages", () => {
    for (const q of helped) {
      // A more certain kind may come first ("why", "order"): then the question is not ours to name.
      expect(wordKind(q), `${q.id} ${q.language}`).toBe(subjectKind(q));
      expect(lessonsFor(q).length, `${q.id} ${q.language}`).toBe(1);
    }
  });

  it("has a lesson with a really other second way for every skill, in both languages", () => {
    for (const lessons of [SUB_LESSONS_EN, SUB_LESSONS_AF]) {
      expect(new Set(lessons.map((l) => l.kind))).toEqual(new Set(SUB_KINDS));
      for (const l of lessons) {
        const first = new Set(l.steps.map((s) => s.say));
        expect(l.another?.length, l.kind).toBeGreaterThan(2);
        for (const s of l.another!) expect(first.has(s.say), s.say).toBe(false);
      }
    }
    const bands = (lessons: typeof SUB_LESSONS_EN) => lessons.map((l) => `${l.kind} ${l.band}`);
    expect(bands(SUB_LESSONS_EN).sort()).toEqual(bands(SUB_LESSONS_AF).sort());
  });

  it("goes by the thinking, not by the subject", () => {
    expect(at("EMS-G7-T3-01-04-Q5").map(wordKind)).toEqual(["sub-made-stage", "sub-made-stage"]);
    expect(at("SSG-G6-T2-01-04-Q8").map(wordKind)).toEqual(["sub-made-stage", "sub-made-stage"]);
    expect(at("SSG-G7-T3-01-04-Q4").map(wordKind)).toEqual(["sub-germ-road", "sub-germ-road"]);
  });

  // Read next to the lessons: these stand beside questions that are helped, and are not.
  it.each([
    ["EMS-G7-T1-03-01-Q2", "whose need it is, not whether it is a need"],
    ["EMS-G7-T1-03-02-Q3", "wants without end: not the test of the lesson"],
    ["EMS-G7-T2-02-01-Q3", "in doubt: see the content findings"],
    ["EMS-G7-T2-03-02-Q2", "in doubt: see the content findings"],
    ["SSG-G6-T1-01-04-Q2", "in doubt: see the content findings"],
    ["SSG-G6-T1-01-03-Q4", "the number of the Pole is a fact to know"],
    ["SSG-G6-T2-01-05-Q2", "where cocoa grows is a fact to know"],
    ["SSG-G4-T3-01-04-Q2", "places in a city to grow food: not for whom"],
    ["SSG-G5-T2-01-06-Q3", "which way one river flows is a fact to know"],
    ["SSG-G7-T2-01-02-Q4", "which countries have volcanoes is a fact to know"],
    ["SSH-G4-T1-01-04-Q2", "whom to ask, not what a source tells"],
    ["SSH-G4-T4-01-05-Q1", "how the telegraph worked is a fact to know"],
    ["TECH-G7-T2-04-01-Q3", "the name of the design brief"],
    ["CAMUSIC-G7-T1-01-01-Q3", "the names of the lines of the clef"],
    ["CAVISUAL-G7-T2-02-03-Q4", "the colour wheel"],
    ["LS-G6-T4-01-05-Q8", "which illness has a virus is a fact to know"],
    ["LS-G3-T2-04-04-Q6", "less food: not water"],
    ["LS-G1-T3-05-01-Q1", "what is food at all"],
    // Taken out after the audit of 1 January 2027.
    ["EMS-G7-T1-03-02-Q5", "wants keep changing: not taught"],
    ["SSG-G4-T3-01-01-Q5", "which crop, not plant or animal"],
    ["SSG-G5-T1-01-04-Q1", "what the colours of a physical map mean, without a key"],
    ["SSG-G5-T1-01-04-Q6", "the same colours, without a key"],
    ["SSG-G5-T2-01-06-Q2", "which ocean is a fact to know"],
    ["SSG-G5-T2-01-06-Q4", "which ocean is a fact to know"],
    ["SSG-G6-T3-01-04-Q2", "which region has that climate is a fact to know"],
    ["SSG-G6-T3-01-06-Q1", "which region has that climate is a fact to know"],
    ["SSG-G6-T3-01-06-Q4", "when it is hot in the Sahara is a fact to know"],
    ["SSG-G6-T3-01-08-Q2", "which region has that climate is a fact to know"],
    ["SSG-G6-T3-01-08-Q7", "which region has that climate is a fact to know"],
    ["SSG-G6-T4-01-06-Q3", "which province comes first is a fact to know"],
    ["SSG-G7-T4-01-05-Q1", "who uses the most water is a fact to know"],
    ["CAVISUAL-G7-T2-02-07-Q5", "mixing a darker blue: not taught"],
    ["CAMUSIC-G7-T1-01-01-Q1", "the board is the answer"],
    ["CAMUSIC-G7-T1-01-01-Q2", "the cards are the answer"],
    ["CAMUSIC-G7-T4-01-02-Q8", "the board is nearly the whole answer"],
    ["LS-G4-T4-11-01-Q2", "the board is the answer"],
    ["TECH-G7-T2-03-02-Q1", "the board is the answer"],
    ["LS-G1-T1-03-04-Q2", "what we wash with: the lesson says soap"],
  ])("leaves %s alone: %s", (id) => {
    expect(at(id).length).toBe(2);
    for (const q of at(id)) expect(isSkill(wordKind(q))).toBe(false);
  });

  it("no longer names two questions of the sciences that an older lesson did not fit", () => {
    // Eggs as a trace fossil go against its rule; the other has half its pairs on the board.
    for (const id of ["NST-G5-T4-04-04-Q1", "NST-G6-T3-04-05-Q6"])
      for (const q of at(id)) expect(subjectKind(q), id).toBeNull();
  });

  it("knows which side of a kind a question is about, and only where the sides differ", () => {
    const sided = Object.entries(SUB_SIDES).flatMap(([kind, sides]) =>
      Object.values(sides).flatMap((named) =>
        Object.entries(named).flatMap(([g, n]) =>
          n.split(" ").map((x) => ({ kind, id: `${g}-Q${x}` })),
        ),
      ),
    );
    expect(new Set(sided.map((s) => s.id)).size).toBe(sided.length);
    for (const { kind, id } of sided)
      for (const q of at(id)) {
        expect(subjectKind(q), id).toBe(kind);
        expect(subjectSide(q), id).toBeTruthy();
      }
    const side = (id: string) => subjectSide(at(id)[0]);
    expect(side("SSG-G4-T2-01-02-Q7")).not.toBe(side("SSG-G4-T2-01-03-Q8"));
    expect(side("SSG-G7-T4-01-05-Q4")).not.toBe(side("SSG-G6-T4-01-06-Q4"));
    // All four kinds of money stand in this one: either side is a fair check.
    expect(side("EMS-G7-T2-03-02-Q1")).toBeNull();
    expect(side("LS-G3-T3-02-02-Q1")).toBeNull();
    expect(subjectSide({ ...at("SSG-G4-T2-01-02-Q7")[0], id: undefined })).toBeNull();
  });

  it("stays out of personal, social and religious topics and Life Orientation", () => {
    const own = helped.filter((q) => isSkill(wordKind(q)));
    expect(own.filter((q) => q.subject === "LO")).toEqual([]);
    const goals = new Set(own.filter((q) => q.subject === "LS").map((q) => q.id!.slice(0, 11)));
    for (const g of ["LS-G4-T2-01", "LS-G4-T3-01", "LS-G5-T2-01", "LS-G6-T2-01", "LS-G3-T1-02"])
      expect(goals.has(g), g).toBe(false);
  });

  it("does not know another version of a question: its text was not read", () => {
    const [q] = at("LS-G1-T2-04-04-Q3v2");
    expect(subjectKind(q)).toBeNull();
    expect(subjectKind({ ...q, id: undefined })).toBeNull();
  });
});
