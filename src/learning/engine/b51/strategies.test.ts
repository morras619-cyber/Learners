/**
 * A-B51-3 G1a: the slice-1 strategy register (spec 0.9.1; FD-0078 OQ326). Pure.
 */
import { describe, expect, it } from "vitest";
import {
  ANOTHER_WAY,
  EXPLANATION_A,
  EXPLANATION_B,
  REGISTER,
  availability,
  availableStrategies,
  earlierLesson,
  kindOf,
  strategyOfCheckupLesson,
  strategyOfLesson,
  strategyOfMethod,
  strategyOfScene,
  strategyOfStepBack,
} from "./strategies";

describe("the register (G1a)", () => {
  it("lists exactly the four approved slice-1 strategies, each version 1", () => {
    expect(REGISTER.map((r) => `${r.kind}@${r.version}`)).toEqual([
      "explanation-A@1",
      "explanation-B@1",
      "another-way@1",
      "earlier-lesson@1",
    ]);
    expect(REGISTER.find((r) => r.kind === "earlier-lesson")!.inSlice).toBe(false);
    expect(REGISTER.filter((r) => r.inSlice)).toHaveLength(3);
  });

  it("identities: strategy and version, never a scene id, label or journey id", () => {
    expect(EXPLANATION_A).toBe("explanation-A@1");
    expect(EXPLANATION_B).toBe("explanation-B@1");
    expect(ANOTHER_WAY).toBe("another-way@1");
    expect(earlierLesson("FR5-EQUIV", 1)).toBe("earlier-lesson:FR5-EQUIV:1@1");
    // Both "why"s of a scene map to a register strategy; no scene id appears in any identity.
    expect(strategyOfScene("another-way")).toBe(ANOTHER_WAY);
    expect(strategyOfScene("lesson")).toBe(EXPLANATION_A);
  });

  it("kindOf knows only register strategies", () => {
    expect(kindOf(EXPLANATION_A)).toBe("explanation-A");
    expect(kindOf(EXPLANATION_B)).toBe("explanation-B");
    expect(kindOf(ANOTHER_WAY)).toBe("another-way");
    expect(kindOf(earlierLesson("FR5-EQUIV", 2))).toBe("earlier-lesson");
    for (const other of ["explanation-A@2", "another-way:FR-003@1", "language-probe@1", ""])
      expect(kindOf(other)).toBeNull();
  });

  it("the engine's lessons map to A and B; a step back to the earlier lesson", () => {
    expect(strategyOfMethod("A")).toBe(EXPLANATION_A);
    expect(strategyOfMethod("B")).toBe(EXPLANATION_B);
    expect(strategyOfLesson({ method: "A", explanation: 1 }, null)).toBe(EXPLANATION_A);
    expect(strategyOfLesson({ method: "B", explanation: 2 }, "FR5-EQUIV")).toBe(EXPLANATION_B);
    expect(strategyOfLesson({ method: "A", explanation: 2, stepBack: true }, "FR5-EQUIV")).toBe(
      "earlier-lesson:FR5-EQUIV:2@1",
    );
    expect(strategyOfStepBack("FR5-EQUIV", 1)).toBe("earlier-lesson:FR5-EQUIV:1@1");
    expect(strategyOfStepBack("FR5-EQUIV", 3)).toBe("earlier-lesson:FR5-EQUIV:2@1");
  });

  it("OQ326: the check-up's explanation 1 and 2 are journey explanations A and B", () => {
    expect(strategyOfCheckupLesson(1)).toBe(EXPLANATION_A);
    expect(strategyOfCheckupLesson(2)).toBe(EXPLANATION_B);
  });
});

describe("availability (drafts off is the caller's content filter)", () => {
  it("everything approved: A, B and another way; never the earlier lesson", () => {
    const all = { lesson1: true, lesson2: true, anotherScene: true };
    expect(availableStrategies(all)).toEqual([EXPLANATION_A, EXPLANATION_B, ANOTHER_WAY]);
    const rows = availability(all, "FR5-EQUIV");
    expect(rows.at(-1)).toEqual({
      strategy: "earlier-lesson:FR5-EQUIV:1@1",
      available: false,
      reason: "not-in-slice",
    });
  });

  it("missing content is not available, with its reason (never invented)", () => {
    expect(availableStrategies({ lesson1: false, lesson2: true, anotherScene: false })).toEqual([
      EXPLANATION_B,
    ]);
    expect(availableStrategies({ lesson1: false, lesson2: false, anotherScene: false })).toEqual(
      [],
    );
    const rows = availability({ lesson1: false, lesson2: false, anotherScene: false }, null);
    expect(rows.map((r) => r.reason)).toEqual([
      "lesson-not-approved",
      "lesson-not-approved",
      "scene-not-released",
    ]);
  });
});
