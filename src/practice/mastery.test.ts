import { describe, expect, it } from "vitest";
import { computeMastery } from "./mastery";

const answers = (right: number, wrong: number) => [
  ...Array(wrong).fill(false),
  ...Array(right).fill(true),
];

describe("mastery is cautious", () => {
  it("nothing answered yet", () => {
    expect(computeMastery({ attempts: 0, sessions: 0, recent: [] })).toEqual({
      level: "not_started",
      needsPractice: false,
    });
  });

  it("NEVER flags 'needs practice' from one session, even if every answer was wrong", () => {
    for (let n = 1; n <= 50; n++) {
      const r = computeMastery({ attempts: n, sessions: 1, recent: answers(0, n) });
      expect(r.needsPractice).toBe(false);
    }
  });

  it("does not flag after only a few answers across two sessions", () => {
    expect(computeMastery({ attempts: 5, sessions: 2, recent: answers(0, 5) }).needsPractice).toBe(
      false,
    );
  });

  it("flags after 6+ answers over 2+ sessions with under half right", () => {
    expect(computeMastery({ attempts: 6, sessions: 2, recent: answers(2, 4) }).needsPractice).toBe(
      true,
    );
    // exactly half right is not weak
    expect(computeMastery({ attempts: 6, sessions: 2, recent: answers(3, 3) }).needsPractice).toBe(
      false,
    );
  });

  it("'strong' also needs more than one session", () => {
    expect(computeMastery({ attempts: 10, sessions: 1, recent: answers(10, 0) }).level).toBe(
      "building_confidence",
    );
    expect(computeMastery({ attempts: 10, sessions: 2, recent: answers(10, 0) }).level).toBe(
      "strong",
    );
  });

  it("uses recent answers, so improvement clears the flag", () => {
    // 10 old wrong answers, then 6 right: the last 10 are 6 right, 4 wrong
    const r = computeMastery({ attempts: 16, sessions: 3, recent: answers(6, 10) });
    expect(r.needsPractice).toBe(false);
    expect(r.level).toBe("building_confidence");
  });

  it("a few answers is always 'getting started'", () => {
    expect(computeMastery({ attempts: 3, sessions: 1, recent: answers(3, 0) }).level).toBe(
      "getting_started",
    );
  });

  it("is never 'Strong' while the child is on an easier level", () => {
    const input = { attempts: 10, sessions: 2, recent: Array(10).fill(true) };
    expect(computeMastery(input).level).toBe("strong");
    expect(computeMastery({ ...input, atTopLevel: false }).level).toBe("building_confidence");
  });
});
