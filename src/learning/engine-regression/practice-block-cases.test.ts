/**
 * The approved practice-block decision cases (D4) are pinned as data before any classifier
 * exists (__fixtures__/practice-block-cases.ts). G4 stays off in slice 1: these tests check the
 * table, not the engine. The classifier itself is "not yet testable" (A-B51-2 report).
 */
import { describe, expect, it } from "vitest";
import { D4_REQUIRED, PRACTICE_BLOCK_CASES } from "./__fixtures__/practice-block-cases";

describe("D4 practice-block cases (acceptance table for A-B51-3; G4 off)", () => {
  it("every case D4 requires is present", () => {
    for (const r of D4_REQUIRED)
      expect(
        PRACTICE_BLOCK_CASES.some((c) => c.required === r),
        r,
      ).toBe(true);
  });
  it("each case is one block of 3 questions, with one expected outcome", () => {
    for (const c of PRACTICE_BLOCK_CASES) {
      expect(c.questions, c.name).toHaveLength(3);
      expect(["P-a", "P-b", "P-c", "P-d", "P-e", "open"]).toContain(c.expected);
    }
  });
  it("D4's precedence holds in the table: a voluntary stop first, then nothing right (B2), then repeated errors", () => {
    for (const c of PRACTICE_BLOCK_CASES) {
      const answered = c.questions.filter((x) => x.answered);
      const none = answered.every((x) => !x.firstTryRight && !x.rightAfterHelp);
      const codes = answered.flatMap((x) => (x.mixUp ? [x.mixUp] : []));
      const repeated = codes.some((m, i) => codes.indexOf(m) !== i);
      if (c.stopped) expect(c.expected, c.name).toBe("P-d");
      else if (none) expect(c.expected, c.name).toBe("P-c");
      else if (repeated) expect(c.expected, c.name).toBe("P-b");
    }
  });
  it("the cases D4 decides by its precedence are pinned: all wrong with no code is B2 (P-c); right only after escalating help is not P-a, because help rose, and unclear cases are P-e (D4, approved)", () => {
    expect(PRACTICE_BLOCK_CASES.find((c) => c.required === "all wrong, no code")!.expected).toBe(
      "P-c",
    );
    expect(
      PRACTICE_BLOCK_CASES.find((c) => c.required === "correct only after escalating help")!
        .expected,
    ).toBe("P-e");
    // Supported success is never independent evidence (D4): no case outcome is an evidence
    // record, and the classifier that would judge one does not exist yet (G4 off).
  });
  it("the case waiting for open question 325 keeps its outcome open", () => {
    // Whether P-a needs a right answer at the first try, and whether right answers only after
    // help can ever make a block P-a, are open question 325, not invariants of this table.
    expect(
      PRACTICE_BLOCK_CASES.find(
        (c) => c.name === "all right after the lightest help, help not rising",
      )!.expected,
    ).toBe("open");
  });
});
