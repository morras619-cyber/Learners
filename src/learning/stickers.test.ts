/**
 * The "Never gave up" sticker rewards persistence, never mistakes (founder, 8 December 2026).
 */
import { describe, expect, it } from "vitest";
import { realEffort, stickerFor, type FinishedSession } from "./stickers";

const day = (d: number, h = 8) => new Date(Date.UTC(2027, 2, 1 + d, h));
function s(
  kind: FinishedSession["kind"],
  d: number,
  right: number,
  more: Partial<FinishedSession> = {},
): FinishedSession {
  return {
    kind,
    startedAt: day(d),
    completedAt: day(d, 9),
    questions: 5,
    right,
    realTries: 5,
    answersShown: 0,
    ...more,
  };
}
const base = {
  earlier: [] as FinishedSession[],
  patternBefore: "none" as const,
  lastActiveBefore: null,
  already: [],
  earnedToday: false,
};

describe("earned for persistence", () => {
  it("kept going: passed 'show what you learnt' after a 'not yet'", () => {
    const r = stickerFor({
      ...base,
      session: s("retest", 3, 5),
      earlier: [s("retest", 1, 2)],
      lastActiveBefore: day(1, 9),
    });
    expect(r).toBe("kept_going");
  });

  it("came back on a later day to a skill that was hard, and finished", () => {
    const r = stickerFor({
      ...base,
      session: s("guided", 2, 2),
      patternBefore: "pattern",
      lastActiveBefore: day(1),
    });
    expect(r).toBe("came_back");
  });

  it("finished a hard no-hints challenge with real effort (whatever the score)", () => {
    const r = stickerFor({
      ...base,
      session: s("independent", 1, 1),
      patternBefore: "pattern",
      lastActiveBefore: day(1, 7),
      already: ["came_back"],
    });
    expect(r).toBe("finished_hard_one");
  });
});

describe("never for mistakes, hints or retries", () => {
  it("not for a wrong answer or a bad session on a skill that was not hard", () => {
    expect(
      stickerFor({ ...base, session: s("independent", 1, 0), lastActiveBefore: day(0) }),
    ).toBeNull();
  });

  it("not for practising with hints, however many", () => {
    const r = stickerFor({ ...base, session: s("guided", 1, 5), lastActiveBefore: day(0) });
    expect(r).toBeNull();
  });

  it("not for coming back the same day (trying again straight away)", () => {
    const r = stickerFor({
      ...base,
      session: s("guided", 1, 3),
      patternBefore: "pattern",
      lastActiveBefore: day(1, 7),
    });
    expect(r).toBeNull();
  });

  it("not without real effort: mostly 'not sure' or 'show me the answer'", () => {
    const skipped = s("independent", 2, 0, { realTries: 2 });
    const shown = s("independent", 2, 0, { answersShown: 3 });
    expect(realEffort(skipped)).toBe(false);
    expect(realEffort(shown)).toBe(false);
    for (const session of [skipped, shown]) {
      expect(
        stickerFor({ ...base, session, patternBefore: "pattern", lastActiveBefore: day(0) }),
      ).toBeNull();
    }
  });

  it("each reason once per skill, and at most one a day", () => {
    const hard = {
      ...base,
      session: s("retest", 3, 5),
      earlier: [s("retest", 1, 2)],
      lastActiveBefore: day(1),
    };
    expect(stickerFor({ ...hard, earnedToday: true })).toBeNull();
    expect(
      stickerFor({ ...hard, already: ["kept_going", "came_back", "finished_hard_one"] }),
    ).toBeNull();
  });
});
