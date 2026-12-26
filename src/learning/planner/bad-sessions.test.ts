/** "Persistent" is never said after one bad session (FD-0098; CLAUDE.md: never from one session). */
import { describe, expect, it } from "vitest";
import { moreThanOneBadSession } from "./bad-sessions";

/** Sessions as they were played, oldest first: right answers out of all. Newest answer first. */
const played = (...sessions: [right: number, of: number][]) =>
  sessions
    .flatMap(([right, of], s) =>
      Array.from({ length: of }, (_, i) => ({ practiceSessionId: `${s}`, isCorrect: i < right })),
    )
    .reverse();

describe("more than one session that went badly", () => {
  it.each<[string, [number, number][], boolean]>([
    [
      "a slip in a good session, then a bad one",
      [
        [4, 5],
        [0, 5],
      ],
      false,
    ],
    [
      "two good ones, then a bad one that is short",
      [
        [10, 10],
        [9, 10],
        [1, 9],
      ],
      false,
    ],
    [
      "one bad one, then one wrong answer and stopped",
      [
        [10, 10],
        [2, 10],
        [0, 1],
      ],
      false,
    ],
    ["one bad one only", [[0, 10]], false],
    [
      "two rounds that each fill the window",
      [
        [0, 10],
        [0, 10],
      ],
      true,
    ],
    [
      "two short bad ones",
      [
        [1, 5],
        [0, 5],
      ],
      true,
    ],
    [
      "two bad ones with a good one between, in the window",
      [
        [1, 3],
        [3, 3],
        [0, 4],
      ],
      true,
    ],
    [
      "bad ones long ago, before many right answers",
      [
        [0, 5],
        [0, 5],
        [10, 10],
        [2, 5],
      ],
      false,
    ],
  ])("%s", (_, sessions, expected) => {
    expect(moreThanOneBadSession(played(...sessions))).toBe(expected);
  });
});
