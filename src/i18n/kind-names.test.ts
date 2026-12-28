import { expect, it } from "vitest";
import { HOW_TO_KINDS } from "@/practice/how-to";
import { LESSONS_AF } from "@/practice/words/lessons-af";
import { LESSONS_EN } from "@/practice/words/lessons-en";
import { kindNameFor } from "./kind-names";

it("every kind of question with a lesson has a short name in both languages", () => {
  const words = [...LESSONS_EN, ...LESSONS_AF].map((l) => l.kind);
  // A puzzle is never part of a round that starts with a lesson.
  const kinds = [...HOW_TO_KINDS.filter((k) => !k.startsWith("puzzle.")), ...words];
  for (const kind of new Set(kinds))
    for (const language of ["en", "af"]) {
      const name = kindNameFor(kind, language);
      expect(name, `${kind} ${language}`).toBeTruthy();
      expect(name!.length, name!).toBeLessThanOrEqual(42);
    }
  expect(kindNameFor("clue", "en")).toBeNull();
});
