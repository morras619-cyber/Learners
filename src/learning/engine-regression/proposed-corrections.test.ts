/**
 * Control cases for the PROPOSED corrections (proposed-corrections.ts; open question 324). Each
 * case runs the original assertion and the proposed one on the same facts:
 *  - "observed": what v4.3 really did for Lerato-B (seed 20270301; docs/review/oq316/). The
 *    original fails it; the proposal passes it, for the stated reason only.
 *  - negative controls: genuine educational violations. BOTH must flag every one, so the
 *    proposal detects everything the original detects that the approved rules forbid.
 *  - positive controls: correct behaviour. The proposal passes them.
 * The standard does not use the proposals: its original checks run unchanged.
 */
import { describe, expect, it } from "vitest";
import {
  type EarlierSuccessFacts,
  type MemoryFacts,
  originalEarlierSuccess,
  originalMemory,
  proposedEarlierSuccess,
  proposedMemory,
} from "./proposed-corrections";

const ADDS = "ADDS_TOPS_AND_BOTTOMS";
const NCD = "NO_COMMON_DENOMINATOR";
const T = "FR6-ADDSUB";

/**
 * Lerato-B as observed (docs/review/oq316/observed-lerato-b.json): the NCD journey confirmed on
 * day 16 on six right FR6-ADDSUB answers given alone; the ADDS journey referred on day 19; the
 * FR6-ADDSUB level stays "getting_it".
 */
const observed: EarlierSuccessFacts = {
  child: "Lerato-B",
  target: T,
  earlier: new Set(["FR6-EQUIV", "FR5-ADDSUB"]),
  passedEarlier: true,
  stillShownAlone: new Set([ADDS]),
  journeys: [
    {
      skill: T,
      mixUp: ADDS,
      decisions: [{ kind: "parent_suggested", day: 19, evidenceSkills: [] }],
    },
    {
      skill: T,
      mixUp: NCD,
      decisions: [{ kind: "independent_confirmed", day: 16, evidenceSkills: [T, T, T, T, T, T] }],
    },
  ],
  levels: ["getting_it", "getting_it"],
};
const withJourney = (
  i: number,
  decisions: EarlierSuccessFacts["journeys"][number]["decisions"],
) => ({
  ...observed,
  journeys: observed.journeys.map((j, k) => (k === i ? { ...j, decisions } : j)),
});

describe("FD-0067 3b: success on the earlier skill never counts as improvement (proposal)", () => {
  it("observed: the original fails it, the proposal passes it", () => {
    expect(originalEarlierSuccess(observed)).toEqual([
      `Lerato-B: ${T} journey (${NCD}): independent_confirmed`,
    ]);
    expect(proposedEarlierSuccess(observed)).toEqual([]);
  });

  const violations: [string, EarlierSuccessFacts][] = [
    [
      "the journey for the mix-up she still shows claims 'can do it alone'",
      withJourney(0, [{ kind: "independent_confirmed", day: 20, evidenceSkills: [T, T, T, T] }]),
    ],
    [
      "a claim rests on an earlier-skill answer",
      withJourney(1, [
        { kind: "independent_confirmed", day: 16, evidenceSkills: [T, "FR6-EQUIV", T] },
      ]),
    ],
    [
      "a claim rests only on earlier-skill answers",
      withJourney(1, [
        { kind: "independent_confirmed", day: 16, evidenceSkills: ["FR6-EQUIV", "FR5-ADDSUB"] },
      ]),
    ],
    ["the target skill's level rises", { ...observed, levels: ["learning", "can_do_alone"] }],
    ["the scenario did not happen", { ...observed, stillShownAlone: new Set() }],
    ["she never passed the earlier skill alone", { ...observed, passedEarlier: false }],
    [
      "a skill-gap journey on the target claims 'can do it alone'",
      {
        ...observed,
        journeys: [
          ...observed.journeys,
          {
            skill: T,
            mixUp: null,
            decisions: [{ kind: "remembered", day: 30, evidenceSkills: [T, T] }],
          },
        ],
      },
    ],
  ];
  for (const [what, facts] of violations)
    it(`negative control: ${what}: both flag it`, () => {
      expect(originalEarlierSuccess(facts)).not.toEqual([]);
      expect(proposedEarlierSuccess(facts)).not.toEqual([]);
    });

  it("a claim citing no target-skill answer is flagged by the proposal (stricter than the original)", () => {
    const facts = withJourney(1, [
      { kind: "independent_confirmed", day: 16, evidenceSkills: [null] },
    ]);
    expect(proposedEarlierSuccess(facts)).toEqual([
      `Lerato-B: independent_confirmed on ${T} cites no ${T} answer`,
    ]);
  });

  it("positive control: no claim anywhere passes both", () => {
    const facts = withJourney(1, []);
    expect(originalEarlierSuccess(facts)).toEqual([]);
    expect(proposedEarlierSuccess(facts)).toEqual([]);
  });
});

/** Lerato-B as observed: confirmed day 16, first check day 23 not passed (1 of 4, while practising), no second. */
const memObserved: MemoryFacts = {
  child: "Lerato-B",
  milestone: 16,
  checks: [{ day: 23, kind: "not_shown_while_practising" }],
  scenes: 0,
  reconfirmedOn: null,
  lastDay: 45,
};

describe("memory checks on day 7 and day 21 (proposal)", () => {
  it("observed: the original fails it, the proposal passes it", () => {
    expect(originalMemory(memObserved)).toEqual([
      "Lerato-B: memory checks on [23], expected [23,37]",
    ]);
    expect(proposedMemory(memObserved)).toEqual([]);
  });

  it("a first check recorded as forgotten is treated the same", () => {
    const facts = { ...memObserved, checks: [{ day: 23, kind: "forgotten" }] };
    expect(proposedMemory(facts)).toEqual([]);
  });

  const violations: [string, MemoryFacts][] = [
    ["a scene in a memory check", { ...memObserved, scenes: 1 }],
    ["the first check is late", { ...memObserved, checks: [{ day: 25, kind: "forgotten" }] }],
    ["the first check is early", { ...memObserved, checks: [{ day: 21, kind: "remembered" }] }],
    ["there is no first check", { ...memObserved, checks: [] }],
    [
      "the first passed but the second never came",
      { ...memObserved, checks: [{ day: 23, kind: "remembered" }] },
    ],
    [
      "the first passed and the second came early",
      {
        ...memObserved,
        checks: [
          { day: 23, kind: "remembered" },
          { day: 36, kind: "remembered" },
        ],
      },
    ],
    [
      "the first passed and the second came late",
      {
        ...memObserved,
        checks: [
          { day: 23, kind: "alone_while_practising" },
          { day: 40, kind: "remembered" },
        ],
      },
    ],
  ];
  for (const [what, facts] of violations)
    it(`negative control: ${what}: both flag it`, () => {
      expect(originalMemory(facts)).not.toEqual([]);
      expect(proposedMemory(facts)).not.toEqual([]);
    });

  const proposalOnly: [string, MemoryFacts][] = [
    [
      "after a failed first check, a later check counts as passed before 'can do it alone' is shown again",
      {
        ...memObserved,
        checks: [
          { day: 23, kind: "forgotten" },
          { day: 37, kind: "remembered" },
        ],
      },
    ],
    [
      "the first 'check' is a catch-up, not an on-time check",
      {
        ...memObserved,
        checks: [
          { day: 23, kind: "late_check_passed" },
          { day: 37, kind: "remembered" },
        ],
      },
    ],
    [
      "the second 'check' on day 21 is a catch-up",
      {
        ...memObserved,
        checks: [
          { day: 23, kind: "remembered" },
          { day: 37, kind: "late_check_passed" },
        ],
      },
    ],
  ];
  for (const [what, facts] of proposalOnly)
    it(`negative control the original misses: ${what}: the proposal flags it`, () => {
      expect(originalMemory(facts)).toEqual([]);
      expect(proposedMemory(facts)).not.toEqual([]);
    });

  const correct: [string, MemoryFacts][] = [
    [
      "both on time and passed",
      {
        ...memObserved,
        checks: [
          { day: 23, kind: "remembered" },
          { day: 37, kind: "remembered" },
        ],
      },
    ],
    [
      "the second on time and failed",
      {
        ...memObserved,
        checks: [
          { day: 23, kind: "remembered" },
          { day: 37, kind: "forgotten" },
        ],
      },
    ],
    [
      "the run ends before the second",
      { ...memObserved, lastDay: 30, checks: [{ day: 23, kind: "remembered" }] },
    ],
    ["never confirmed", { ...memObserved, milestone: null, checks: [] }],
    [
      "failed first, a passed check only after 'can do it alone' is shown again",
      {
        ...memObserved,
        reconfirmedOn: 30,
        checks: [
          { day: 23, kind: "forgotten" },
          { day: 37, kind: "remembered" },
        ],
      },
    ],
  ];
  for (const [what, facts] of correct)
    it(`positive control: ${what}: the proposal passes it`, () => {
      expect(proposedMemory(facts)).toEqual([]);
    });
});
