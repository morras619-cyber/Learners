import { describe, expect, it } from "vitest";
import { askedQuestions } from "./bank";
import { lessonsFor } from "./choose";
import { LESSONS_AF } from "./lessons-af";
import { LESSONS_EN } from "./lessons-en";
import { SECOND_WAYS_AF } from "./lessons-second-af";
import { SECOND_WAYS_EN } from "./lessons-second-en";

const sides = [
  ["en", LESSONS_EN, SECOND_WAYS_EN],
  ["af", LESSONS_AF, SECOND_WAYS_AF],
] as const;

describe("second ways kept apart", () => {
  it.each(sides)(
    "%s: each one belongs to exactly one lesson, and is used there",
    (_l, all, ways) => {
      for (const [prompt, steps] of Object.entries(ways)) {
        const found = all.filter((l) => l.prompt === prompt);
        expect(found.length, prompt).toBe(1);
        expect(found[0].another, prompt).toBe(steps);
      }
    },
  );

  it.each(sides)("%s: a second way does not repeat a sentence of the first", (_l, all, ways) => {
    for (const prompt of Object.keys(ways)) {
      const l = all.find((x) => x.prompt === prompt)!;
      const first = new Set(l.steps.map((s) => s.say));
      for (const s of l.another!) expect(first.has(s.say), s.say).toBe(false);
    }
  });

  it.each(sides)("%s: the right card is not always in the same place", (_l, _all, ways) => {
    const at = Object.values(ways)
      .flat()
      .flatMap((s) => (s.act?.kind === "try" ? [s.act.cards.findIndex((c) => c.fits)] : []));
    for (const place of [0, 1])
      expect(at.filter((x) => x === place).length).toBeGreaterThan(at.length / 5);
  });

  it("a word that ends with x gets no lesson about one last sound: k and s are heard there", () => {
    const x = askedQuestions(process.cwd()).filter((q) => /ends with x\?$/i.test(q.prompt));
    expect(x.length).toBeGreaterThan(0);
    for (const q of x) expect(lessonsFor(q)).toEqual([]);
  });

  it("the torch experiment is no help for the question about that experiment", () => {
    const torches = askedQuestions(process.cwd()).filter(
      (q) => /torch|flits/i.test(q.prompt) && lessonsFor(q).some((l) => l.kind === "idea-seasons"),
    );
    expect(torches.length).toBeGreaterThan(0);
    for (const q of torches) for (const l of lessonsFor(q)) expect(l.another).toBeUndefined();
  });

  it("a second way that shows the child's answer goes, and the first way stays", () => {
    const fewer = askedQuestions(process.cwd()).filter((q) =>
      lessonsFor(q).some(
        (l) =>
          !l.another &&
          [...LESSONS_EN, ...LESSONS_AF].some((x) => x.prompt === l.prompt && x.another),
      ),
    );
    expect(fewer.length).toBeGreaterThan(0);
    for (const q of fewer) for (const l of lessonsFor(q)) expect(l.steps.length).toBeGreaterThan(1);
  });
});
