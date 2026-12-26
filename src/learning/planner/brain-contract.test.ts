import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { adviceFromTutor, pausedHolds } from "./brain-v43";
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
      // The weekly check-up is not the fixed milestone memory check: diagnosis, not retention.
      { kind: "checkup", topicId: "t", resume: false, why: "memory_check" },
      { purpose: "diagnose" },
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
    [{ kind: "rest", topicId: "t", on: null, why: "today" }, { advice: "nothing_due" }],
    [
      { kind: "step", topicId: "t", skillId: "s", step: "guided", explanation: 1, why: "first" },
      { purpose: "teach" },
    ],
    [
      {
        kind: "step",
        topicId: "t",
        skillId: "s",
        step: "independent",
        explanation: 1,
        why: "first",
      },
      { purpose: "independent_check" },
    ],
  ] as const)("%j", (step, expected) => {
    expect(adviceFromTutor(t, step as never)).toMatchObject({ ...expected, brain: "v4.3" });
  });
});

describe("review fixes (assessment and architecture reviews, 24 December 2026)", () => {
  const act = (over: Partial<BrainAdvice> & { topicId: string }): BrainAdvice =>
    ({
      subjectCode: "MATH",
      approved: true,
      brain: "later-test",
      advice: "activity",
      kind: "checkup",
      purpose: "diagnose",
      ...over,
    }) as BrainAdvice;

  it("with no class topic, a retention check the Brain lists first stays the invitation", () => {
    const p = plan(
      facts([
        act({ topicId: "a", kind: "journey", skillId: "s1", purpose: "retention_check" }),
        act({ topicId: "b" }),
      ]),
      "home",
    );
    expect(p.primary).toMatchObject({ topicId: "a", purpose: "retention_check" });
  });

  it("a skill hold blocks that skill only; a topic hold blocks the whole topic", () => {
    const skillHold = plan(
      facts([
        {
          topicId: "t",
          subjectCode: "MATH",
          approved: true,
          brain: "later-test",
          advice: "hold",
          why: "resting",
          skillId: "x",
        },
        act({ topicId: "t" }),
        act({ topicId: "t", kind: "journey", skillId: "x", purpose: "teach" }),
      ]),
      "home",
    );
    expect(skillHold.primary).toMatchObject({ topicId: "t", kind: "checkup" });
    expect(skillHold.excluded.map((e) => e.why)).toEqual(["resting", "resting"]);
    expect(skillHold.pending).toContain("b51_policy");
  });

  it("open work on a skill blocks a new topic-level check-up on the same topic (no restart)", () => {
    const p = plan(
      facts([
        act({ topicId: "t", kind: "journey", skillId: "s1", purpose: "resume", open: true }),
        act({ topicId: "t", kind: "checkup", purpose: "diagnose" }),
      ]),
      "home",
    );
    expect(p.excluded.map((e) => e.why)).toEqual(["would_interrupt"]);
  });

  it("a recorded test competing with any other learning is recorded as an undecided order", () => {
    const p = plan(
      facts([act({ topicId: "a" })], {
        assessments: [{ topicId: "b", subjectCode: "MATH", day: "2027-03-11", approved: true }],
      }),
      "home",
    );
    expect(p.pending).toContain("assessment_vs_other_order");
  });

  it("a finished topic with no next topic known: completed, and nothing invented", () => {
    const p = plan(
      facts([{ topicId: "t", subjectCode: "MATH", approved: true, brain: "v4.3", advice: "done" }]),
      "home",
    );
    expect(p.situation).toBe("completed");
    expect(p.primary).toBeNull();
    expect(p.excluded).toEqual([]);
  });

  it("the Brain's launch detail reaches the candidate unchanged (the planner never reads it)", () => {
    const detail = { anything: ["a later Brain's own shape"] };
    const p = plan(facts([act({ topicId: "t", detail })]), "home");
    expect(p.primary?.detail).toBe(detail);
    const step: TutorStep = {
      kind: "checkup",
      topicId: "t",
      resume: false,
      why: "look_back",
      skillIds: ["a"],
    };
    expect(
      adviceFromTutor(
        { topicId: "t", subjectCode: "MATH", approved: true, hasPractice: true },
        step,
      ),
    ).toMatchObject({ detail: step });
  });

  it("paused skills become skill holds", () => {
    expect(
      pausedHolds({ topicId: "t", subjectCode: "MATH", approved: true }, ["x", "y"]).map((h) =>
        h.advice === "hold" ? [h.skillId, h.why] : null,
      ),
    ).toEqual([
      ["x", "resting"],
      ["y", "resting"],
    ]);
  });
});

describe("re-check follow-ups (24 December 2026)", () => {
  const hold = (skillId?: string): BrainAdvice => ({
    topicId: "t",
    subjectCode: "MATH",
    approved: true,
    brain: "v4.3",
    advice: "hold",
    why: "resting",
    ...(skillId ? { skillId } : {}),
  });
  const test = { topicId: "t", subjectCode: "MATH", day: "2027-03-11", approved: true };
  const act = (topicId: string, over: Record<string, unknown> = {}): BrainAdvice =>
    ({
      topicId,
      subjectCode: "MATH",
      approved: true,
      brain: "v4.3",
      advice: "activity",
      kind: "checkup",
      purpose: "diagnose",
      ...over,
    }) as BrainAdvice;

  it("approved: a test date never bypasses a hold, on a skill or on the whole topic", () => {
    for (const h of [hold("x"), hold()]) {
      const p = plan(facts([h, act("t")], { assessments: [test] }), "home");
      expect(p.showsTestCard).toBe(false);
      expect(p.excluded.map((e) => [e.why, e.candidate.source])).toContainEqual([
        "resting",
        "calendar",
      ]);
      // A skill hold leaves the topic's other work eligible; a topic hold blocks it too.
      if (h.advice === "hold" && h.skillId) expect(p.primary).toMatchObject({ kind: "checkup" });
      else expect(p.primary).toBeNull();
      expect(p.pending).toContain("b51_policy");
    }
  });

  it("approved: a test on another topic is not blocked by a hold elsewhere", () => {
    const p = plan(facts([hold()], { assessments: [{ ...test, topicId: "other" }] }), "home");
    expect(p.showsTestCard).toBe(true);
  });

  it("approved: practice for a test on a held topic runs only when the Brain itself offers it", () => {
    const p = plan(
      facts(
        [
          hold("x"),
          act("t", {
            kind: "test_preparation",
            purpose: "test_preparation",
            eligibility: "allowed",
          }),
        ],
        {
          assessments: [test],
        },
      ),
      "home",
    );
    expect(p.showsTestCard).toBe(true);
    expect(p.primary).toMatchObject({ source: "brain:v4.3", purpose: "test_preparation" });
  });

  it("a grown-up rest with paused skills records one topic hold and one hold per skill", () => {
    const p = plan(facts([hold("x"), hold("y"), hold()]), "home");
    expect(p.excluded.map((e) => [e.why, e.candidate.skillId ?? null])).toEqual([
      ["resting", "x"],
      ["resting", "y"],
      ["resting", null],
    ]);
  });
});
