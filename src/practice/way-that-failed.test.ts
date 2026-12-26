import { expect, it } from "vitest";
import { secondWayFirst } from "./way-that-failed";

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
