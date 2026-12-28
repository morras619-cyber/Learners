/** What the rounds after help say (difficulty.ts, `pastHelp`), with made-up rounds. */
import { describe, expect, it } from "vitest";
import { helpWayOf } from "./own-work";
import { pastHelp } from "./difficulty";
import type { HelpWay } from "./plan";

const DAY1 = new Date("2027-03-01T08:00:00Z").getTime();
const at = (day: number) => new Date(DAY1 + (day - 1) * 86_400_000);
/** A finished round of five, the first with its lesson open where the round is help. */
const round = (day: number, way: HelpWay | null, right: number) => {
  const unaided = way ? 4 : 5;
  return {
    id: `${day}`,
    topicId: "t",
    startedAt: at(day),
    way,
    used: null,
    offered: way !== null,
    finished: true,
    opened: way !== null,
    answered: 5,
    unaided,
    unaidedRight: Math.min(right, unaided),
  };
};

describe('a round the child began with "Show me first" is help', () => {
  it("is read from the plan like the planner's own help round", () => {
    expect(helpWayOf({ lessonFirst: true, helpWay: "smaller" })).toBe("smaller");
    expect(helpWayOf({ lessonFirst: true })).toBe("lesson");
    expect(helpWayOf({ lessonFirst: true, secondWay: true })).toBe("second_way");
    expect(helpWayOf({ items: [] })).toBeNull();
    expect(helpWayOf(null)).toBeNull();
  });

  it("going well does not end the difficulty: an ordinary round still does", () => {
    const mine = helpWayOf({ lessonFirst: true });
    const rounds = [round(1, "lesson", 4), round(2, mine, 5)];
    expect(pastHelp(rounds, at(3))).toMatchObject({ alone: true, unseen: true, aloneToday: false });
    expect(pastHelp([...rounds, round(3, null, 5)], at(4))).toMatchObject({ unseen: false });
  });
});
