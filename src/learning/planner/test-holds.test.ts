import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { heldTopics } from "./test-holds";

/** A fake Brain: each topic's step, and the skills it rests after grown-up help. */
function brain(steps: Record<string, { step: TutorStep; paused?: string[] }>) {
  return async (topicId: string, pausedOut: string[]) => {
    const s = steps[topicId];
    pausedOut.push(...(s.paused ?? []));
    return s.step;
  };
}

const rest = (why: string) =>
  ({ kind: "rest", topicId: "t", on: null, why }) as unknown as TutorStep;
const none = { kind: "none" } as unknown as TutorStep;
const practice = { kind: "practice", topicId: "t", skillId: "s" } as unknown as TutorStep;

describe("test practice and Brain holds (planner decision 1)", () => {
  it("a topic resting after grown-up help is held", async () => {
    expect(await heldTopics(["a"], brain({ a: { step: rest("grown_up") } }))).toEqual(
      new Set(["a"]),
    );
  });
  it("one resting skill holds the whole test topic, even while another skill is offered", async () => {
    expect(await heldTopics(["a"], brain({ a: { step: practice, paused: ["s2"] } }))).toEqual(
      new Set(["a"]),
    );
  });
  it("nothing due today, done, not led or an activity is not a hold", async () => {
    const read = brain({
      a: { step: rest("today") },
      b: { step: rest("well_done") },
      c: { step: none },
      d: { step: practice },
    });
    expect((await heldTopics(["a", "b", "c", "d"], read)).size).toBe(0);
  });
  it("one held topic among several is enough to withhold the test practice", async () => {
    const read = brain({ a: { step: practice }, b: { step: rest("grown_up") } });
    expect(await heldTopics(["a", "b"], read)).toEqual(new Set(["b"]));
  });
});
