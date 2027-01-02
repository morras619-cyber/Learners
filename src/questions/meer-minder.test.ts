/**
 * Curriculum audit (3g-G07): the Afrikaans FAL objectives "Leer leerders die woord: meer /
 * minder" teach the WORDS, by comparing groups (the plan draws circles on the board). Their
 * questions compare groups the child can see, never bare numbers (that is place value, maths).
 */
import { describe, expect, it } from "vitest";
import { readQuestionFile } from "./import";

const OBJECTIVES = [
  "AFRFAL-G1-T1-02-22",
  "AFRFAL-G2-T1-02-34",
  "AFRFAL-G2-T1-02-35",
  "AFRFAL-G3-T1-02-31",
  "AFRFAL-G3-T1-02-32",
];

describe("Afrikaans FAL meer/minder questions", () => {
  it.each([1, 2, 3])("Grade %i compares groups, not numbers", (grade) => {
    const qs = readQuestionFile(`data/questions/afrfal/grade${grade}.json`).questions.filter(
      (q) => OBJECTIVES.includes(q.objective) && /\b(meer|minder)\b/.test(q.af.prompt),
    );
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      expect(JSON.stringify([q.af.prompt, q.af.options]), q.id).not.toMatch(/\d/);
      const opts = Object.values(q.af.options ?? {}).map((o) => o.split(" ").length);
      const right = q.af.options![q.answer as string].split(" ").length;
      const wantMore = /\bmeer\b/.test(q.af.prompt);
      expect(right, q.id).toBe(wantMore ? Math.max(...opts) : Math.min(...opts));
    }
  });
});
