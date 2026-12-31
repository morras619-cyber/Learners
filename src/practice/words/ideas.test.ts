import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { IDEA_KINDS, NOT_THESE, ideaKind } from "./ideas";
import { wordKind, type Ask } from "./kinds";
import { IDEA_LESSONS_AF } from "./lessons-ideas-af";
import { IDEA_LESSONS_EN } from "./lessons-ideas-en";

const questions = askedQuestions(process.cwd());
const helped = questions.filter((q) => ideaKind(q));

const ask = (id: string, q: Partial<Ask> = {}): Ask => ({
  id,
  subject: "NS",
  grade: 7,
  language: "en",
  format: "choose_one",
  prompt: "Which way does heat move?",
  options: ["to the cooler one", "to the hotter one"],
  right: ["to the cooler one"],
  hint: "",
  ...q,
});

describe("which idea of the subject is asked", () => {
  it("goes by the goal of the school plan, before any way to work", () => {
    expect(ideaKind(ask("NS-G7-T3-03-01-Q1"))).toBe("idea-heat-direction");
    expect(wordKind(ask("NS-G7-T3-03-01-Q3", { format: "true_false", options: [] }))).toBe(
      "idea-heat-direction",
    );
  });

  it("is not sure of another goal, another subject, or a question without an id", () => {
    expect(ideaKind(ask("NS-G7-T1-01-01-Q1"))).toBeNull();
    expect(ideaKind(ask("NST-G6-T3-03-01-Q1"))).toBeNull();
    expect(ideaKind({ ...ask("x"), id: undefined })).toBeNull();
  });

  it("leaves putting in order, matching and choosing all to their own lessons", () => {
    for (const format of ["order", "match", "choose_all"] as const)
      expect(ideaKind(ask("NS-G7-T3-03-01-Q1", { format }))).toBeNull();
  });

  it("leaves out the questions it does not fit, or whose answer it says", () => {
    const ids = new Set(questions.map((q) => q.id));
    for (const id of NOT_THESE) {
      expect(ids.has(id), id).toBe(true);
      expect(ideaKind(ask(id)), id).toBeNull();
    }
  });
});

describe("the lessons", () => {
  it("are there for every idea, in both languages, and are used", () => {
    for (const lessons of [IDEA_LESSONS_EN, IDEA_LESSONS_AF])
      expect(lessons.map((l) => l.kind)).toEqual([...IDEA_KINDS]);
    for (const kind of IDEA_KINDS)
      for (const language of ["en", "af"]) {
        const own = helped.filter((q) => q.language === language && ideaKind(q) === kind);
        expect(
          own.filter((q) => lessonsFor(q).length > 0).length,
          `${kind} ${language}`,
        ).toBeGreaterThan(3);
      }
  });

  it("help the same questions in both languages, but for a word that would give one away", () => {
    const ids = (language: string) =>
      helped.filter((q) => q.language === language).map((q) => q.id);
    expect(ids("en")).toEqual(ids("af"));
  });

  it("never show the child's own right answer on a card", () => {
    const low = (s: string) => s.toLowerCase().replace(/[.!?]$/, "");
    for (const q of helped)
      for (const l of lessonsFor(q))
        for (const s of l.steps)
          if (s.act && "cards" in s.act)
            for (const c of s.act.cards)
              expect(q.right.map(low), `${q.id} ${q.language}`).not.toContain(low(c.text));
  });
});
