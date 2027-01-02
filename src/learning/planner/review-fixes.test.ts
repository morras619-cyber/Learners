/**
 * Fixes from the independent planner reviews of 24 December 2026 (assessment and architecture).
 * Each test pins one finding, so a later change to it is deliberate.
 */
import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { adviceFromTutor, pausedHolds } from "./brain-v43";
import { plan } from "./plan";
import type { BrainAdvice, PlannerFacts } from "./types";
import { differenceFrom, firstOpenStep } from "./shadow";
import { adultView, childView } from "./view";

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
const topic = { topicId: "t", subjectCode: "MATH", approved: true };
const v43 = (step: TutorStep) => adviceFromTutor({ ...topic, hasPractice: true }, step);
const rest = pausedHolds(topic, ["S"]);
const test = { topicId: "t", subjectCode: "MATH", day: "2027-03-11", approved: true };

describe("a rested skill keeps the approved #51 rest, whatever v4.3 itself offers", () => {
  it("practice and a second open journey on the rested skill are withheld (confirmed #51 blocker)", () => {
    for (const step of [
      { kind: "practice", topicId: "t", skillId: "S", why: "until", on: null },
      { kind: "journey", topicId: "t", skillId: "S", why: "carry_on" },
    ] as TutorStep[]) {
      const p = plan(facts([...rest, v43(step)]), "home");
      expect(p.primary).toBeNull();
      expect(p.excluded.map((e) => e.why)).toEqual(["resting", "resting"]);
      expect(p.pending).toContain("b51_policy");
    }
  });

  it("a due memory check stays voluntarily available during the rest (open question 323, approved)", () => {
    const check: TutorStep = { kind: "journey", topicId: "t", skillId: "S", why: "memory_check" };
    const practice: TutorStep = {
      kind: "practice",
      topicId: "t",
      skillId: "S",
      why: "until",
      on: null,
    };
    const p = plan(facts([...rest, v43(check), v43(practice)]), "home");
    expect(p.primary).toMatchObject({ skillId: "S", purpose: "retention_check" });
    // Practice on the resting skill stays withheld; only the memory check gets through.
    expect(p.excluded.length).toBeGreaterThan(0);
    for (const e of p.excluded) {
      expect(e.why).toBe("resting");
      expect(e.candidate.purpose).not.toBe("retention_check");
    }
    expect(childView(p).invitation).toMatchObject({ continues: false });
  });

  it("the stored mission is compared from the step the child sees (the first not yet done)", () => {
    const steps = [
      { kind: "remember", topic: { id: "a" }, doneBy: "book" },
      { kind: "study", topic: { id: "b" }, doneBy: null },
    ];
    expect(firstOpenStep(steps)).toEqual({ kind: "study", topicId: "b" });
    expect(firstOpenStep([{ kind: "study", topic: { id: "a" }, doneBy: "x" }])).toBeNull();
  });

  it("a difference from the tutor carries the rule that chose and why the tutor's step was left out", () => {
    const practice: TutorStep = {
      kind: "practice",
      topicId: "t",
      skillId: "S",
      why: "until",
      on: null,
    };
    const p = plan(facts([...rest, v43(practice)]), "home");
    expect(differenceFrom(p, { topicId: "t" })).toEqual({
      chosenBy: null,
      tutorStepExcluded: "resting",
    });
    expect(differenceFrom(p, null)).toBeNull();
  });

  it("another skill on the same topic goes on; calendar test practice on the topic stays withheld", () => {
    const step: TutorStep = { kind: "journey", topicId: "t", skillId: "OTHER", why: "teach" };
    const p = plan(facts([...rest, v43(step)], { assessments: [test] }), "home");
    expect(p.primary).toMatchObject({ skillId: "OTHER" });
    expect(p.showsTestCard).toBe(false);
  });

  it("held open work still blocks a fresh start on the same skill (the safe direction)", () => {
    const p = plan(
      facts([
        ...rest,
        v43({ kind: "journey", topicId: "t", skillId: "S", why: "carry_on" }),
        {
          ...topic,
          brain: "later",
          advice: "activity",
          kind: "journey",
          purpose: "teach",
          skillId: "S",
        },
      ]),
      "home",
    );
    expect(p.primary).toBeNull();
  });

  it("the v4.3 translation never produces a method restriction (that is #51's revised policy)", () => {
    const steps: TutorStep[] = [
      { kind: "none" },
      { kind: "checkup", topicId: "t", resume: true, why: "carry_on" },
      { kind: "checkup", topicId: "t", resume: false, why: "look_back", skillIds: ["a"] },
      { kind: "journey", topicId: "t", skillId: "s", why: "memory_check" },
      {
        kind: "step",
        topicId: "t",
        skillId: "s",
        step: "lesson",
        explanation: 2,
        why: "another_way",
      },
      { kind: "practice", topicId: "t", skillId: "s", why: "until", on: null },
      { kind: "rest", topicId: "t", on: null, why: "grown_up" },
      { kind: "rest", topicId: "t", on: null, why: "today" },
    ] as TutorStep[];
    const all = [...steps.map(v43), ...rest];
    expect(all.some((a) => a.advice === "hold" && a.why === "method_restricted")).toBe(false);
  });
});

describe("conflicts, duplicates and inputs", () => {
  const ranked = (topicId: string, rank: number): BrainAdvice => ({
    topicId,
    subjectCode: "MATH",
    approved: true,
    brain: "later",
    advice: "activity",
    kind: "journey",
    purpose: "teach",
    skillId: "s",
    priority: { rank, scope: "all", reason: "r" },
  });

  it("a class topic the Brain does not lead, put before a Brain priority, is recorded as a conflict", () => {
    const p = plan(
      facts(
        [
          {
            topicId: "k",
            subjectCode: "MATH",
            approved: true,
            brain: "v4.3",
            advice: "not_led",
            hasPractice: true,
          },
          ranked("a", 1),
        ],
        { classTopics: { MATH: "k" } },
      ),
      "home",
    );
    expect(p.chosenBy).toBe("class_topic");
    expect(p.conflicts).toEqual([
      { rule: "class_topic", over: expect.objectContaining({ topicId: "a" }) },
    ]);
  });

  it("no conflict is recorded against ranks that do not compare", () => {
    const p = plan(
      facts(
        [
          { ...ranked("a", 1), priority: { rank: 1, scope: "topic", reason: "r" } } as BrainAdvice,
          ranked("b", 0),
          {
            topicId: "k",
            subjectCode: "MATH",
            approved: true,
            brain: "v4.3",
            advice: "not_led",
            hasPractice: true,
          },
        ],
        { classTopics: { MATH: "k" } },
      ),
      "home",
    );
    expect(p.conflicts).toEqual([]);
  });

  it("a rank that is not a finite number is ignored (never read as first)", () => {
    const p = plan(facts([ranked("a", 1), ranked("b", Number.NaN)]), "home");
    expect(p.pending).toContain("brain_priority_not_comparable");
    expect(p.primary).toMatchObject({ topicId: "a" });
  });

  it("two genuinely different methods for one skill both stay; a method restriction removes one", () => {
    const way = (id: string): BrainAdvice =>
      ({
        ...ranked("t", 0),
        priority: undefined,
        intervention: { id, version: "1" },
      }) as BrainAdvice;
    const both = plan(facts([way("m1"), way("m2")]), "home");
    expect([both.primary, ...both.alternatives].map((c) => c?.intervention?.id)).toEqual([
      "m1",
      "m2",
    ]);
    const one = plan(
      facts([
        {
          ...topic,
          brain: "later",
          advice: "hold",
          why: "method_restricted",
          skillId: "s",
          intervention: { id: "m1", version: "9" },
        },
        way("m1"),
        way("m2"),
      ]),
      "home",
    );
    expect(one.primary?.intervention?.id).toBe("m2");
    expect(one.alternatives).toEqual([]);
  });

  it("the subject surface without a chosen subject is refused, not silently empty", () => {
    expect(() => plan(facts([]), "subject")).toThrow();
  });

  it("adult-only recommendations keep their rule and evidence kind", () => {
    const p = plan(
      facts([
        {
          ...topic,
          brain: "later",
          advice: "human_support",
          who: "teacher",
          reason: "r",
          provenance: { rule: "approved-ref", basis: "independent" },
          evidence: "sufficient",
        },
      ]),
      "home",
    );
    expect(p.forAdults[0]).toMatchObject({
      provenance: { rule: "approved-ref" },
      evidence: "sufficient",
    });
  });

  it("a recorded test on a topic the Brain said nothing about is offered as today and recorded", () => {
    const p = plan(facts([], { assessments: [{ ...test, topicId: "z" }] }), "home");
    expect(p.showsTestCard).toBe(true);
    expect(p.pending).toContain("test_topic_not_led");
    // A hold there (the adapter now asks the Brain about test topics) still wins.
    const held = plan(
      facts(pausedHolds({ ...topic, topicId: "z" }, ["q"]), {
        assessments: [{ ...test, topicId: "z" }],
      }),
      "home",
    );
    expect(held.showsTestCard).toBe(false);
  });
});

describe("child and adult views keep audit and adult data off the child's screen", () => {
  const input = facts(
    [
      ...rest,
      v43({ kind: "checkup", topicId: "t", resume: true, why: "carry_on" }),
      { ...topic, brain: "later", advice: "human_support", who: "parent", reason: "secret reason" },
      { ...topic, topicId: "u", brain: "later", advice: "insufficient_evidence" },
    ],
    { assessments: [{ ...test, topicId: "w" }] },
  );
  const p = plan(input, "home");
  const FORBIDDEN = [
    "excluded",
    "conflicts",
    "pending",
    "forAdults",
    "uncertain",
    "provenance",
    "detail",
    "reason",
    "evidence",
    "priority",
    "intervention",
    "strategy",
    "skillId",
    "source",
    "brain",
  ];

  it("no audit, adult-only or launch-detail key reaches the child view, on any surface", () => {
    for (const surface of ["home", "welcome", "mission"] as const) {
      const view = childView(surface === "home" ? p : plan(input, surface));
      const json = JSON.stringify(view);
      for (const k of FORBIDDEN) expect(json).not.toContain(`"${k}"`);
    }
    const json = JSON.stringify(childView(p));
    expect(json).not.toContain("secret reason");
    expect(childView(p).invitation).toMatchObject({ kind: "checkup", continues: true });
  });

  it("the child view has exactly the approved keys (a new key must be added here on purpose)", () => {
    const view = childView(p);
    expect(Object.keys(view).sort()).toEqual([
      "choices",
      "invitation",
      "showsTestCard",
      "situation",
    ]);
    const allowed = ["continues", "kind", "purpose", "subjectCode", "testDay", "topicId"];
    for (const a of [view.invitation, ...view.choices])
      for (const k of Object.keys(a ?? {})) expect(allowed).toContain(k);
  });

  it("the adult view carries only what the Brain addressed to adults", () => {
    expect(adultView(p).forAdults.map((f) => f.reason)).toEqual(["secret reason"]);
    expect(Object.keys(adultView(p))).toEqual(["forAdults", "uncertain"]);
  });
});
