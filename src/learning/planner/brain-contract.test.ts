import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { adviceFromTutor } from "./brain-v43";
import { plan } from "./plan";
import type { BrainAdvice, PlannerFacts } from "./types";

/**
 * The planner must not be tied to the limits of the v4.3 Brain (founder, 24 December 2026). These
 * tests hold the line: the core reads only the Brain-neutral contract, and advice from any Brain
 * version flows to every surface unchanged. They add no educational rule or threshold.
 */
const facts = (brain: BrainAdvice[], over: Partial<PlannerFacts> = {}): PlannerFacts => ({
  today: "2027-03-10",
  dayKind: "instructional",
  allowDraftContent: false,
  subjects: ["MATH"],
  classTopics: {},
  brain,
  assessments: [],
  noEvidenceYet: false,
  ...over,
});

describe("one Brain, any version: the planner core is not coupled to v4.3", () => {
  it("the core files import no Brain, engine, evidence or database module", () => {
    for (const f of ["plan.ts", "types.ts"]) {
      const src = readFileSync(`src/learning/planner/${f}`, "utf8");
      const imports = [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
      expect(
        imports.every((i) => i === "./types"),
        `${f}: ${imports.join(", ")}`,
      ).toBe(true);
    }
  });

  it("only brain-v43.ts knows the v4.3 tutor's shape", () => {
    const src = readFileSync("src/learning/planner/brain-v43.ts", "utf8");
    expect(src).toMatch(/from "\.\.\/tutor"/);
  });

  it("advice from a later Brain (a purpose and strategy v4.3 never gives) passes through untouched", () => {
    const later: BrainAdvice = {
      topicId: "t1",
      subjectCode: "MATH",
      approved: true,
      brain: "later-test",
      advice: "activity",
      kind: "checkup",
      purpose: "transfer_check",
      skillId: "s1",
      strategy: "strategy-under-test",
    };
    for (const surface of ["home", "welcome", "mission"] as const) {
      const p = plan(facts([later]), surface);
      expect(p.primary).toMatchObject({
        purpose: "transfer_check",
        strategy: "strategy-under-test",
        source: "brain:later-test",
      });
    }
  });

  it("a later Brain's hold is honoured exactly like v4.3's: nothing gets round it", () => {
    const p = plan(
      facts([
        {
          topicId: "t1",
          subjectCode: "MATH",
          approved: true,
          brain: "later-test",
          advice: "hold",
          why: "resting",
        },
        {
          topicId: "t1",
          subjectCode: "MATH",
          approved: true,
          brain: "later-test",
          advice: "activity",
          kind: "practice",
          purpose: "practice",
        },
      ]),
      "home",
    );
    expect(p.primary).toBeNull();
    expect(p.excluded.map((e) => e.why)).toEqual(["resting", "resting"]);
  });
});

describe("the v4.3 translation is complete and adds nothing", () => {
  const t = { topicId: "t", subjectCode: "MATH", approved: true, hasPractice: true };
  it.each([
    [{ kind: "none" }, { advice: "not_led" }],
    [
      { kind: "checkup", topicId: "t", resume: true, why: "carry_on" },
      { purpose: "resume", open: true },
    ],
    [{ kind: "checkup", topicId: "t", resume: false, why: "discover" }, { purpose: "diagnose" }],
    [
      { kind: "checkup", topicId: "t", resume: false, why: "more_evidence" },
      { purpose: "diagnose" },
    ],
    [
      { kind: "checkup", topicId: "t", resume: false, why: "memory_check" },
      { purpose: "retention_check" },
    ],
    [
      { kind: "checkup", topicId: "t", resume: false, why: "look_back", skillIds: ["a"] },
      { purpose: "diagnose" },
    ],
    [
      { kind: "journey", topicId: "t", skillId: "s", why: "carry_on" },
      { purpose: "resume", open: true },
    ],
    [
      { kind: "journey", topicId: "t", skillId: "s", why: "memory_check" },
      { purpose: "retention_check" },
    ],
    [{ kind: "journey", topicId: "t", skillId: "s", why: "next_sitting" }, { purpose: "teach" }],
    [{ kind: "journey", topicId: "t", skillId: "s", why: "teach" }, { purpose: "teach" }],
    [
      {
        kind: "step",
        topicId: "t",
        skillId: "s",
        step: "lesson",
        explanation: 2,
        why: "another_way",
      },
      { purpose: "teach", strategy: "explanation-2" },
    ],
    [
      { kind: "step", topicId: "t", skillId: "s", step: "retest", explanation: 1, why: "first" },
      { purpose: "independent_check" },
    ],
    [
      { kind: "practice", topicId: "t", skillId: "s", why: "until", on: null },
      { purpose: "practice" },
    ],
    [{ kind: "rest", topicId: "t", on: null, why: "well_done" }, { advice: "done" }],
    [
      { kind: "rest", topicId: "t", on: null, why: "grown_up" },
      { advice: "hold", why: "resting" },
    ],
    [
      { kind: "rest", topicId: "t", on: null, why: "today" },
      { advice: "hold", why: "stopped" },
    ],
  ] as const)("%j", (step, expected) => {
    expect(adviceFromTutor(t, step as never)).toMatchObject({ ...expected, brain: "v4.3" });
  });
});
