import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { cardsOf, lessonsFor, textOf } from "./choose";
import { wordKind } from "./kinds";
import { SCIENCE_IDS, SCIENCE_KINDS, scienceKind } from "./kinds-science-more";
import { LESSONS_AF } from "./lessons-af";
import { LESSONS_EN } from "./lessons-en";
import { SCIENCE_LESSONS_AF } from "./lessons-science-more-af";
import { SCIENCE_LESSONS_EN } from "./lessons-science-more-en";
import { SECOND_SCIENCE_MORE_AF } from "./second-science-more-af";
import { SECOND_SCIENCE_MORE_EN } from "./second-science-more-en";

const questions = askedQuestions(process.cwd());
const at = (id: string) => questions.filter((q) => q.id === id);

describe("more questions of science and technology with a lesson", () => {
  it("names each question once, in both languages, and gives it this lesson with a second way", () => {
    expect(new Set(SCIENCE_IDS).size).toBe(SCIENCE_IDS.length);
    for (const id of SCIENCE_IDS) {
      expect(
        at(id)
          .map((q) => q.language)
          .sort(),
        id,
      ).toEqual(["af", "en"]);
      for (const q of at(id)) {
        // A more certain kind may come first: then the question is not ours to name.
        expect(wordKind(q), `${id} ${q.language}`).toBe(scienceKind(q));
        expect(lessonsFor(q).length, `${id} ${q.language}`).toBe(1);
        expect(lessonsFor(q)[0].another, `${id} ${q.language}`).toBeTruthy();
      }
    }
  });

  it("has a lesson for every kind, in both languages and in the same order", () => {
    for (const lessons of [SCIENCE_LESSONS_EN, SCIENCE_LESSONS_AF])
      expect(lessons.map((l) => l.kind)).toEqual([...SCIENCE_KINDS]);
  });

  it("stays in science and technology, Grades 4 to 7", () => {
    for (const id of SCIENCE_IDS) expect(id).toMatch(/^(NST-G[4-6]|NS-G7|TECH-G7)-/);
  });

  // Left out on purpose, after they were read next to the lesson of their goal.
  it.each([
    ["NST-G4-T4-03-01-Q3", "how many planets there are is a fact to know"],
    ["NST-G6-T3-04-09-Q8", "the lesson would give the answer"],
    ["NS-G7-T1-03-11-Q7", "the lesson would give the answer"],
    ["NS-G7-T4-01-02-Q7", "solar panels: feeling or seeing does not decide it"],
    ["NS-G7-T4-01-02-Q5", "summer and winter: the lesson does not say"],
    ["NS-G7-T4-01-04-Q6", "the equator is not in the lesson"],
    ["NST-G6-T4-01-02-Q4", "the sentence has no place for the asteroid belt"],
    ["NS-G7-T2-03-06-Q8", "sorting by material: the lesson does not do that"],
    ["NS-G7-T1-03-12-Q5", "pods that burst: the lesson does not show that"],
    ["NST-G6-T4-01-02-Q1", "as above"],
    ["NST-G5-T1-02-03-Q6", "which bones move: not which protect"],
  ])("leaves %s alone: %s", (id) => {
    expect(at(id).length).toBe(2);
    for (const q of at(id)) expect(scienceKind(q)).toBeNull();
  });

  it("does not know another version of a question: its text was not read", () => {
    const [q] = at("NST-G6-T2-03-04-Q1");
    expect(scienceKind({ ...q, id: "NST-G6-T2-03-04-Q1v2" })).toBeNull();
    expect(scienceKind({ ...q, id: undefined })).toBeNull();
  });

  it("names the planets nowhere: the sentence only holds their first letters, in order", () => {
    for (const [lessons, names] of [
      [SCIENCE_LESSONS_EN, "Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune"],
      [SCIENCE_LESSONS_AF, "Mercurius Venus Aarde Mars Jupiter Saturnus Uranus Neptunus"],
    ] as const) {
      const l = lessons.find((x) => x.kind === "sci-row-of-names")!;
      const sentence = l.steps[0].show![0];
      const first = (s: string) => s.split(" ").map((w) => w[0]);
      expect(first(sentence)).toEqual(first(names));
      for (const n of names.split(" ")) expect(textOf(l)).not.toContain(n);
    }
  });
});

describe("second ways for science ideas that had only one", () => {
  const sets = [
    ["en", SECOND_SCIENCE_MORE_EN, LESSONS_EN],
    ["af", SECOND_SCIENCE_MORE_AF, LESSONS_AF],
  ] as const;

  it("are there for the same ideas in both languages", () => {
    const kinds = sets.map(([, ways, all]) =>
      Object.keys(ways).map((p) => all.find((l) => l.prompt === p)?.kind),
    );
    expect(kinds[0]).toEqual(kinds[1]);
    expect(kinds[0]).not.toContain(undefined);
  });

  it.each(sets)("%s: every one is shown with at least four questions", (language, ways) => {
    // Each question once: asking for all lessons again for every second way is slow.
    const shown = new Map<string, number>();
    for (const q of questions) {
      if (q.language !== language || !/^(NST|NS|TECH)$/.test(q.subject)) continue;
      for (const l of lessonsFor(q))
        if (l.another) shown.set(l.prompt, (shown.get(l.prompt) ?? 0) + 1);
    }
    for (const prompt of Object.keys(ways))
      expect(shown.get(prompt) ?? 0, prompt).toBeGreaterThanOrEqual(4);
  });

  it.each(sets)("%s: no card of the first way comes back in the second", (_language, ways, all) => {
    for (const prompt of Object.keys(ways)) {
      const l = all.find((x) => x.prompt === prompt)!;
      const first = new Set(cardsOf({ ...l, another: undefined }).map((c) => c.reply));
      for (const c of cardsOf({ ...l, steps: [] })) expect(first.has(c.reply), c.reply).toBe(false);
    }
  });
});
