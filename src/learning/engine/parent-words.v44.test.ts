/**
 * v4.4's pause wording (founder decisions 268-270): the parent is told only about teaching that
 * actually happened.
 */
import { describe, expect, it } from "vitest";
import { decisionWords } from "./parent-words";

const pause = (note: string) =>
  decisionWords(
    {
      kind: "parent_suggested",
      decidedOn: new Date("2027-03-01"),
      evidence: [],
      note,
      laterCheck: null,
      mixUpShown: null,
      practiceSessions: null,
    },
    "Ana",
    [],
  );

describe("v4.4 pause wording", () => {
  it("mentions the earlier step only when a step back was given", () => {
    const all = pause(
      "explanations A and B and the step back have not worked: pause and tell the parent",
    );
    expect(all).toMatch(/two different ways and gone back to an earlier step/);
    for (const note of [
      "explanations A and B have not worked; the earlier step is not the gap: pause and tell the parent",
      "explanations A and B have not worked; there is no earlier step to go back to: pause and tell the parent",
    ]) {
      const w = pause(note);
      expect(w).toMatch(/two different ways/);
      expect(w).not.toMatch(/earlier step/);
    }
  });
});

describe("v4.4 finished status after an early pause", () => {
  it("never says every kind of help was tried", async () => {
    const { journeyForParent } = await import("./parent-words");
    const v = journeyForParent(
      {
        mixUp: null,
        episode: 1,
        phase: "finished",
        startedOn: new Date("2027-02-20"),
        nextDueOn: null,
        finished: true,
        answers: [],
        observations: [],
        decisions: [
          {
            kind: "parent_suggested",
            decidedOn: new Date("2027-03-01"),
            evidence: [],
            note: "explanations A and B have not worked; there is no earlier step to go back to: pause and tell the parent",
            laterCheck: null,
            mixUpShown: null,
            practiceSessions: null,
          },
        ],
      } as unknown as Parameters<typeof journeyForParent>[0],
      "Ana",
      "2027-03-02",
    );
    expect(v.status).not.toMatch(/done what it can/);
    expect(v.status).toMatch(/paused/);
  });
});
