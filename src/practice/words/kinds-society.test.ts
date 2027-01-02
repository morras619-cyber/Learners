import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { wordKind } from "./kinds";
import { SOC_IDS, SOC_KINDS, societyKind } from "./kinds-society";
import { SUB_IDS } from "./kinds-sub";
import { SOC_LESSONS_AF } from "./lessons-society-af";
import { SOC_LESSONS_EN } from "./lessons-society-en";

const questions = askedQuestions(process.cwd());
const named = new Set(SOC_IDS);
const helped = questions.filter((q) => named.has(q.id!));
const at = (id: string) => questions.filter((q) => q.id === id);
const isSociety = (kind: string | null) => (SOC_KINDS as readonly string[]).includes(kind ?? "");

describe("Geography, History and Life Skills questions that share a way of thinking", () => {
  it("names each question once, in both languages, and none that kinds-sub.ts names", () => {
    expect(named.size).toBe(SOC_IDS.length);
    for (const id of SOC_IDS)
      expect(
        at(id)
          .map((q) => q.language)
          .sort(),
        id,
      ).toEqual(["af", "en"]);
    expect(SUB_IDS.filter((id) => named.has(id))).toEqual([]);
  });

  it("gives every named question one lesson with a second way, in both languages", () => {
    for (const q of helped) {
      expect(wordKind(q), `${q.id} ${q.language}`).toBe(societyKind(q));
      const found = lessonsFor(q);
      expect(found.length, `${q.id} ${q.language}`).toBe(1);
      expect(found[0].another, `${q.id} ${q.language}`).toBeTruthy();
    }
  });

  it("has a second way that repeats no sentence of the first, for every skill", () => {
    for (const lessons of [SOC_LESSONS_EN, SOC_LESSONS_AF]) {
      expect(lessons.map((l) => l.kind).sort()).toEqual([...SOC_KINDS].sort());
      for (const l of lessons) {
        const first = new Set(l.steps.map((s) => s.say));
        expect(l.another?.length, l.kind).toBeGreaterThan(2);
        for (const s of l.another!) expect(first.has(s.say), s.say).toBe(false);
      }
    }
  });

  it("serves only Geography, History and Life Skills, Grades 4 to 7", () => {
    for (const q of helped) {
      expect(["SSG", "SSH", "LS"], q.id).toContain(q.subject);
      expect(q.grade, q.id).toBeGreaterThanOrEqual(4);
    }
    // Feelings, character, conflict and how a child behaves: no right or wrong from a lesson.
    for (const id of SOC_IDS)
      expect(id).not.toMatch(/^LS-G4-T[23]-01-|^LS-G[56]-T2-01-|^SSH-G7-T[234]-/);
  });

  it("does not know a newer version of a question, or a question without a number", () => {
    const q = at("SSG-G4-T1-01-02-Q1")[0];
    expect(societyKind(q)).toBe("soc-front-doors");
    expect(societyKind({ ...q, id: "SSG-G4-T1-01-02-Q1v2" })).toBeNull();
    expect(societyKind({ ...q, id: undefined })).toBeNull();
  });

  it("never sets black, brown, white or a colour of skin beside clean or dirty", () => {
    const COLOUR = /\b(black|white|brown|dark|swart|wit|bruin|donker)\b/i;
    const CLEAN = /\b(clean|dirty|wash\w*|skoon|vuil|skin|face|vel|gesig)\b/i;
    for (const l of [...SOC_LESSONS_EN, ...SOC_LESSONS_AF])
      for (const s of [...l.steps, ...l.another!]) {
        const text = JSON.stringify(s);
        expect(COLOUR.test(text) && CLEAN.test(text), text).toBe(false);
      }
  });

  // Read next to the lessons, and left out on purpose.
  it.each([
    ["SSG-G4-T3-01-06-Q6", "the lesson would say it outright"],
    ["SSG-G5-T1-01-03-Q3", "as above"],
    ["SSG-G6-T1-01-02-Q4", "as above"],
    ["SSG-G7-T2-01-03-Q5", "the board would name every pair"],
    ["SSG-G7-T3-01-04-Q5", "people who died of AIDS: not next to torches that go out"],
    ["SSG-G6-T4-01-03-Q2", "people moved by force: a History teacher must help"],
    ["SSG-G6-T3-01-02-Q1", "in doubt: see doubted-questions.ts"],
    ["SSH-G5-T3-01-02-Q1", "in doubt: see doubted-questions.ts"],
    ["SSH-G6-T4-01-02-Q1", "healers: belief and knowledge, a teacher must help"],
    ["SSH-G7-T3-01-02-Q6", "why the Cape was taken: a History teacher must help"],
  ])("leaves %s alone: %s", (id) => {
    expect(at(id).length).toBe(2);
    for (const q of at(id)) expect(isSociety(wordKind(q))).toBe(false);
  });
});
