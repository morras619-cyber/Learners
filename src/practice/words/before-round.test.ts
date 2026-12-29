/** What the app knows of a question's lesson before the question is in a round (words/open.ts). */
import { expect, it } from "vitest";
import { MAPS, subjectLessons } from "../subjects";
import { askedQuestions } from "./bank";
import { hasWordLesson, wordLessonsFor } from "./open";

type Item = Parameters<typeof wordLessonsFor>[0];

it("the drawn lesson of a question is seen when a way of helping is chosen, with its second way", () => {
  let seen = 0;
  for (const q of askedQuestions(process.cwd())) {
    const drawn = subjectLessons(q);
    // A map cannot be told in words, and the same round may be opened on the phone.
    if (drawn.length === 0 || MAPS.includes(drawn[0].kind)) continue;
    const options = q.options.map((text, i) => ({ key: `${i}`, text }));
    const item = {
      authoredKey: q.id,
      tap: { ...q, options, targets: q.targets.map((text) => ({ text })) },
      mark: { answer: q.right.map((r) => options.find((o) => o.text === r)?.key ?? r) },
    } as unknown as Item;
    const found = wordLessonsFor(item, q.subject, q.grade);
    expect(
      found.map((l) => l.kind),
      q.id,
    ).toEqual(drawn.map((l) => l.kind));
    expect(
      found.every((l) => !!l.another?.length),
      q.id,
    ).toBe(true);
    expect(hasWordLesson(item, q.subject, q.grade), q.id).toBe(true);
    seen++;
  }
  expect(seen).toBeGreaterThan(90);
});
