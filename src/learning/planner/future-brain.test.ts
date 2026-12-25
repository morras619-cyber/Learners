/**
 * The neutral Brain contract, exercised by a SYNTHETIC later Brain (founder approval, 24 December
 * 2026: uncertainty, Brain-set priorities, intervention identities, qualified human-support
 * recommendations, eligibility and provenance). These tests show the planner carries and honours
 * such advice. They do not pretend any such Brain exists: v4.3 produces none of these fields, and
 * no threshold, referral criterion or ranking weight is introduced.
 */
import { describe, expect, it } from "vitest";
import { plan } from "./plan";
import type { BrainAdvice, PlannerFacts } from "./types";

const facts = (brain: BrainAdvice[], over: Partial<PlannerFacts> = {}): PlannerFacts => ({
  today: "2027-03-10",
  dayKind: "instructional",
  allowDraftContent: false,
  subjects: ["MATH", "ENG_HL"],
  classTopics: {},
  brain,
  assessments: [],
  noEvidenceYet: false,
  ...over,
});
const later = (topicId: string, over: Record<string, unknown> = {}): BrainAdvice =>
  ({
    topicId,
    subjectCode: "MATH",
    approved: true,
    brain: "later-synthetic",
    advice: "activity",
    kind: "journey",
    purpose: "teach",
    skillId: "s",
    ...over,
  }) as BrainAdvice;

describe("a later Brain through the same contract (synthetic adapter)", () => {
  it("absent fields mean 'not said': v4.3-shaped advice keeps every existing behaviour", () => {
    const p = plan(facts([later("a"), later("b")]), "home");
    expect(p.primary).toMatchObject({ topicId: "a" });
    expect(p.chosenBy).toBe("brain_order");
    expect(p.primary).not.toHaveProperty("priority");
    expect(p.uncertain).toEqual([]);
    expect(p.forAdults).toEqual([]);
  });

  it("uncertainty is carried and listed, never turned into a conclusion", () => {
    const p = plan(
      facts([
        later("a", { evidence: "insufficient", purpose: "diagnose", kind: "checkup" }),
        {
          topicId: "b",
          subjectCode: "MATH",
          approved: true,
          brain: "later-synthetic",
          advice: "insufficient_evidence",
          skillId: "q",
        },
      ]),
      "home",
    );
    expect(p.primary).toMatchObject({
      topicId: "a",
      evidence: "insufficient",
      purpose: "diagnose",
    });
    expect(p.uncertain).toEqual([
      { topicId: "a", skillId: "s" },
      { topicId: "b", skillId: "q" },
    ]);
  });

  it("comparable Brain priorities order the Brain's own activities; absent is not zero", () => {
    const pr = (rank: number) => ({ priority: { rank, scope: "all", reason: "brain's own" } });
    const p = plan(facts([later("a", pr(2)), later("b", pr(1))]), "home");
    expect(p.primary).toMatchObject({ topicId: "b" });
    expect(p.chosenBy).toBe("brain_priority");
    // Only some ranked: the Brain's list order stands, and that is recorded.
    const mixed = plan(facts([later("a"), later("b", pr(0))]), "home");
    expect(mixed.primary).toMatchObject({ topicId: "a" });
    expect(mixed.pending).toContain("brain_priority_not_comparable");
    // Different scopes do not compare.
    const scopes = plan(
      facts([
        later("a", { priority: { rank: 1, scope: "topic", reason: "r" } }),
        later("b", pr(0)),
      ]),
      "home",
    );
    expect(scopes.primary).toMatchObject({ topicId: "a" });
    expect(scopes.pending).toContain("brain_priority_not_comparable");
  });

  it("a class topic still leads over a Brain priority, and the conflict is recorded, not silent", () => {
    const p = plan(
      facts(
        [
          later("a", { priority: { rank: 1, scope: "all", reason: "outstanding difficulty" } }),
          later("c", { priority: { rank: 2, scope: "all", reason: "class" } }),
        ],
        { classTopics: { MATH: "c" } },
      ),
      "home",
    );
    expect(p.primary).toMatchObject({ topicId: "c" });
    expect(p.chosenBy).toBe("class_topic");
    expect(p.conflicts).toEqual([
      { rule: "class_topic", over: expect.objectContaining({ topicId: "a" }) },
    ]);
    expect(p.alternatives[0]).toMatchObject({ topicId: "a" }); // kept as a choice
  });

  it("open work is never interrupted by a priority, and the conflict is recorded", () => {
    const p = plan(
      facts([
        later("a", { priority: { rank: 1, scope: "all", reason: "r" } }),
        later("b", {
          purpose: "resume",
          open: true,
          skillId: "z",
          priority: { rank: 5, scope: "all", reason: "r" },
        }),
      ]),
      "home",
    );
    expect(p.chosenBy).toBe("open_work");
    expect(p.conflicts.map((c) => c.rule)).toEqual(["open_work"]);
  });

  it("versioned intervention identity reaches the candidate", () => {
    const p = plan(
      facts([later("a", { intervention: { id: "bundle-tens", version: "2" } })]),
      "home",
    );
    expect(p.primary?.intervention).toEqual({ id: "bundle-tens", version: "2" });
  });

  it("a failed-method restriction blocks that method only; another approved method stays", () => {
    const p = plan(
      facts([
        {
          topicId: "a",
          subjectCode: "MATH",
          approved: true,
          brain: "later-synthetic",
          advice: "hold",
          why: "method_restricted",
          skillId: "s",
          intervention: { id: "m1", version: "1" },
        },
        later("a", { intervention: { id: "m1", version: "1" } }),
        later("a", { intervention: { id: "m2", version: "1" } }),
      ]),
      "home",
    );
    expect(p.primary?.intervention?.id).toBe("m2");
    expect(p.excluded.map((e) => e.why)).toEqual(["method_restricted", "method_restricted"]);
    expect(p.pending).toContain("b51_policy");
  });

  it("a method restriction naming no method blocks the skill (the safe reading)", () => {
    const p = plan(
      facts([
        {
          topicId: "a",
          subjectCode: "MATH",
          approved: true,
          brain: "later-synthetic",
          advice: "hold",
          why: "method_restricted",
          skillId: "s",
        },
        later("a", { intervention: { id: "m2", version: "1" } }),
      ]),
      "home",
    );
    expect(p.primary).toBeNull();
    expect(p.situation).toBe("safeguard_rest");
  });

  it("unknown eligibility is withheld (never assumed allowed); eligible alternatives stay", () => {
    const p = plan(
      facts([
        later("a", { eligibility: "unknown" }),
        later("b", { eligibility: "restricted" }),
        later("c"),
      ]),
      "home",
    );
    expect(p.excluded.map((e) => [e.candidate.topicId, e.why])).toEqual([
      ["a", "eligibility_unknown"],
      ["b", "restricted"],
    ]);
    expect(p.primary).toMatchObject({ topicId: "c" });
  });

  it("qualified human support is for adults only, separate from information, never the invitation", () => {
    const p = plan(
      facts([
        {
          topicId: "a",
          subjectCode: "MATH",
          approved: true,
          brain: "later-synthetic",
          advice: "human_support",
          who: "teacher",
          reason: "brain's own reason",
          skillId: "s",
        },
        {
          topicId: "a",
          subjectCode: "MATH",
          approved: true,
          brain: "later-synthetic",
          advice: "parent_update",
          reason: "progress note",
        },
        later("b"),
      ]),
      "home",
    );
    expect(p.forAdults.map((f) => [f.kind, f.who ?? null])).toEqual([
      ["qualified_support", "teacher"],
      ["information", null],
    ]);
    expect([p.primary, ...p.alternatives].every((c) => c?.topicId === "b")).toBe(true);
  });

  it("provenance is carried so every shadow difference can be traced to an approved rule", () => {
    const p = plan(
      facts([later("a", { provenance: { rule: "approved-rule-ref", basis: "independent" } })]),
      "home",
    );
    expect(p.primary?.provenance).toEqual({ rule: "approved-rule-ref", basis: "independent" });
    expect(p.chosenBy).toBe("brain_order");
  });

  it("drafts and other subjects are still filtered first, whatever a later Brain says", () => {
    const p = plan(
      facts([
        later("a", { approved: false, priority: { rank: 0, scope: "all", reason: "r" } }),
        later("b", { subjectCode: "SS", priority: { rank: 1, scope: "all", reason: "r" } }),
        later("c", { priority: { rank: 2, scope: "all", reason: "r" } }),
      ]),
      "home",
    );
    expect(p.excluded.map((e) => e.why)).toEqual(["not_approved", "not_eligible"]);
    expect(p.primary).toMatchObject({ topicId: "c" });
  });
});
