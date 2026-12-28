import { expect, it } from "vitest";
import { failedWays, secondWayFirst, type Way } from "./way-that-failed";

it("turns the two ways round, and keeps a lesson with one way as it is", () => {
  expect(secondWayFirst({ prompt: "p", steps: [1, 2], another: [3] })).toEqual({
    prompt: "p",
    steps: [3],
    another: [1, 2],
  });
  const none: { steps: number[]; another?: number[] } = { steps: [1] };
  expect(secondWayFirst(none)).toBe(none);
  const empty = { steps: [1], another: [] };
  expect(secondWayFirst(empty)).toBe(empty);
});

type Rounds = Parameters<typeof failedWays>[0];
/** `way`: the way of a lesson on the screen last before the answer; false: no lesson opened. */
const round = (...tries: [way: Way | false | "not known", wrong: boolean][]): Rounds[number] => ({
  questions: tries.map(([way, wrong], index) => ({
    index,
    tries: [
      {
        step: "first",
        lesson: way !== false,
        ...(way && way !== "not known" && { way }),
        wrong,
      },
    ],
  })),
});
const failed = (...rounds: Rounds) => [...failedWays(rounds)];

it("a way failed only when a wrong answer followed the lesson, also in a later round", () => {
  const [way1, way2] = ["lesson", "second_way"] as const;
  expect(failed(round([way1, false], [way1, false]))).toEqual([]);
  expect(failed(round([false, true], [way1, false]))).toEqual([]);
  expect(failed(round([way1, false], [false, true]))).toEqual([way1]);
  // The next lesson that day is the second way; one more wrong answer and both have failed.
  expect(failed(round([way1, true]), round([way2, false]))).toEqual([way1]);
  expect(failed(round([way1, true]), round([way2, true]))).toEqual([way1, way2]);
  // Wrong again without opening the second way: that way was not tried.
  expect(failed(round([way1, true]), round([false, true]))).toEqual([way1]);
});

it("the way the child was on failed, not the one that was offered first (#67, Q07)", () => {
  // Changed to the second way by hand, then wrong: the first way is not said to have failed.
  expect(failed(round(["second_way", true]))).toEqual(["second_way"]);
  // A lesson whose way nobody told us (an older round, a page opened again) says nothing, and takes
  // away what was known before it: the wrong answer followed that lesson.
  expect(failed(round(["not known", true]))).toEqual([]);
  expect(failed(round(["lesson", false], ["not known", true]))).toEqual([]);
});
