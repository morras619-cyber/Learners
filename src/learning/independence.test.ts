/**
 * The one rule for "independent or supported" (Stage 49, founder decisions 2, 6 and 9), path
 * by path, as in the table in docs/specs/stage-49-learning-brain.md section 4.10.
 */
import { describe, expect, it } from "vitest";
import { DX_KINDS, EVIDENCE_KINDS } from "@/diagnosis/checkup";
import { independence, type AnswerFacts } from "./independence";

const paths: [string, AnswerFacts, boolean][] = [
  ["first try, no help, question new to them", { attempt: "first" }, true],
  ["first try after opening the hint", { attempt: "first", hintBefore: true }, false],
  ["first try after 'Show me how'", { attempt: "first", exampleBefore: true }, false],
  ["first try on a question seen before", { attempt: "first", familiar: true }, false],
  ["retry of the same question after help", { attempt: "after_help" }, false],
  ["twin after the explanation", { attempt: "after_help" }, false],
  ["'Show me the answer'", { attempt: "after_help", gaveUp: true }, false],
  ["fractions 'practise with hints'", { attempt: "first", supportedActivity: true }, false],
  ["idea check after the idea was taught (49b)", { attempt: "first", afterTeaching: true }, false],
  [
    "a reason the child chose (49b): a clue, never evidence",
    { attempt: "first", said: true },
    false,
  ],
  [
    "everything at once is still just supported",
    { attempt: "after_help", hintBefore: true, exampleBefore: true, familiar: true },
    false,
  ],
];

describe("independent or supported: every path", () => {
  for (const [name, facts, expected] of paths) {
    it(name, () => {
      const r = independence(facts);
      expect(r.independent).toBe(expected);
      // Supported always says why; independent never has a reason.
      expect(r.support.length === 0).toBe(expected);
    });
  }

  it("agrees with which fractions sessions count as evidence", () => {
    for (const kind of DX_KINDS) {
      const r = independence({ attempt: "first", supportedActivity: kind === "guided" });
      expect(r.independent, kind).toBe((EVIDENCE_KINDS as readonly string[]).includes(kind));
    }
  });
});
