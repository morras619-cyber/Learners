/**
 * Is the teaching working? (Stage 49b-2, plan section 7.) Made-up children; "straight after" is
 * never improvement, and "improved after teaching" needs a gap before and success on another day.
 */
import { describe, expect, it } from "vitest";
import { teachingRecord, type IdeaAnswer, type TeachingEpisode } from "./teaching-record";

const day = (d: number, minute = 0) => new Date(Date.UTC(2027, 2, 1 + d, 8, minute));
const alone = (d: number, correct: boolean, minute = 0): IdeaAnswer => ({
  at: day(d, minute),
  correct,
  independent: true,
});
const episode = (more: Partial<TeachingEpisode> = {}): TeachingEpisode => ({
  idea: "I3",
  taughtAt: day(2),
  explanations: ["A"],
  checks: [{ at: day(2, 5), correct: true, after: "A" }],
  stopped: false,
  retry: { at: day(2, 6), correct: true },
  ...more,
});
const gap = [alone(0, false), alone(1, false)];

describe("the five moments", () => {
  it("Kea: right straight after teaching, wrong alone 2 days later: not improved yet", () => {
    const r = teachingRecord(episode(), [...gap, alone(4, false), alone(4, false, 5)]);
    expect(r.before).toMatchObject({ answers: 2, right: 0, gapShown: true });
    expect(r.straightAfter).toEqual({ correct: true });
    expect(r.anotherDay).toMatchObject({ answers: 2, right: 0 });
    expect(r.verdict).toBe("not_improved_yet");
    expect(r.helped).toBeNull();
  });

  it("straight after alone is never improvement: waiting for another day", () => {
    const r = teachingRecord(episode(), [...gap, alone(2, true, 30)]);
    expect(r.verdict).toBe("not_checked_another_day");
    expect(r.anotherDay.answers).toBe(0);
  });

  it("Palesa: A, wrong; B, right; on another day 2 of 3 right alone: improved after teaching", () => {
    const ep = episode({
      explanations: ["A", "B"],
      checks: [
        { at: day(2, 5), correct: false, after: "A" },
        { at: day(2, 9), correct: true, after: "B" },
      ],
    });
    const r = teachingRecord(ep, [...gap, alone(4, true), alone(4, false, 3), alone(4, true, 6)]);
    expect(r.during).toEqual({
      explanations: ["A", "B"],
      checks: { right: 1, of: 2 },
      stopped: false,
    });
    expect(r.verdict).toBe("improved_after_teaching");
    expect(r.helped).toBe("B");
    expect(r.later).toBeNull();
  });

  it("one right answer on another day is not enough to say", () => {
    expect(teachingRecord(episode(), [...gap, alone(4, true)]).verdict).toBe(
      "not_checked_another_day",
    );
  });

  it("no gap shown before teaching: 'improved' is never said", () => {
    const r = teachingRecord(episode(), [alone(0, false), alone(4, true), alone(4, true, 3)]);
    expect(r.before.gapShown).toBe(false);
    expect(r.verdict).toBe("no_gap_before");
  });

  it("answers with help never count, before or after", () => {
    const helped = (d: number, correct: boolean): IdeaAnswer => ({
      at: day(d),
      correct,
      independent: false,
    });
    const r = teachingRecord(episode(), [helped(0, false), helped(1, false), helped(4, true)]);
    expect(r.before.answers).toBe(0);
    expect(r.anotherDay.answers).toBe(0);
  });

  it("later: still able 6+ days on (2 of the first 3)", () => {
    const answers = [...gap, alone(4, true), alone(4, true, 3), alone(9, true), alone(9, true, 3)];
    const r = teachingRecord(episode(), answers);
    expect(r.verdict).toBe("improved_after_teaching");
    expect(r.later).toMatchObject({ answers: 2, right: 2, passed: true });
    const failed = teachingRecord(episode(), [
      ...gap,
      alone(4, true),
      alone(4, true, 3),
      alone(9, false),
      alone(9, false, 3),
    ]);
    expect(failed.later?.passed).toBe(false);
  });

  it("taught again: answers after that belong to the next record", () => {
    const r = teachingRecord(episode(), [...gap, alone(4, true), alone(4, true, 3)], day(3));
    expect(r.anotherDay.answers).toBe(0);
    expect(r.verdict).toBe("not_checked_another_day");
  });

  it("the child stopped: recorded, nothing concluded", () => {
    const r = teachingRecord(episode({ stopped: true, retry: null }), gap);
    expect(r.during.stopped).toBe(true);
    expect(r.straightAfter).toBeNull();
    expect(r.verdict).toBe("not_checked_another_day");
  });
});
