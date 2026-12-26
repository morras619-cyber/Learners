import { expect, it } from "vitest";
import { failedWays, secondWayFirst } from "./way-that-failed";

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
const first = (lesson: boolean, wrong: boolean) => ({ step: "first" as const, lesson, wrong });
const round = (...tries: [lesson: boolean, wrong: boolean][]): Rounds[number] => ({
  secondWay: false,
  questions: tries.map(([l, w], index) => ({ index, tries: [first(l, w)] })),
});
const failed = (...rounds: Rounds) => [...failedWays(rounds)];

it("a way failed only when a wrong answer followed the lesson, also in a later round", () => {
  expect(failed(round([true, false], [true, false]))).toEqual([]);
  expect(failed(round([false, true], [true, false]))).toEqual([]);
  expect(failed(round([true, false], [false, true]))).toEqual(["lesson"]);
  // The next lesson that day is the second way; one more wrong answer and both have failed.
  expect(failed(round([true, true]), round([true, false]))).toEqual(["lesson"]);
  expect(failed(round([true, true]), round([true, true]))).toEqual(["lesson", "second_way"]);
  // Wrong again without opening the second way: that way was not tried.
  expect(failed(round([true, true]), round([false, true]))).toEqual(["lesson"]);
});

it("a round that begins with the second way says so itself", () => {
  expect(failed({ ...round([true, true]), secondWay: true })).toEqual(["second_way"]);
});
