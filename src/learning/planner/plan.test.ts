import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { filterCandidates, plan } from "./plan";
import { adviceFromTutor } from "./brain-v43";
import type { BrainAdvice, Candidate, PlannerFacts, Surface } from "./types";

// Made-up topic IDs (no real curriculum is implied).
const MATH_FR = "math-fractions";
const MATH_DEC = "math-decimals";
const ENG_READ = "eng-reading";
const NS_MATTER = "ns-matter";

// Every test goes through the v4.3 translation, as the live facts will.
const topic = (
  topicId: string,
  subjectCode: string,
  step: TutorStep,
  extra: { approved?: boolean; hasPractice?: boolean } = {},
): BrainAdvice =>
  adviceFromTutor({ topicId, subjectCode, approved: true, hasPractice: true, ...extra }, step);

const facts = (over: Partial<PlannerFacts> = {}): PlannerFacts => ({
  today: "2027-03-10",
  dayKind: "instructional",
  allowDraftContent: false,
  subjects: ["MATH", "ENG_HL", "NS"],
  classTopics: {},
  brain: [],
  assessments: [],
  noEvidenceYet: false,
  ...over,
});

const ALL: Surface[] = ["home", "welcome", "mission"];

describe("LE2-AC01: each homepage situation", () => {
  it("first login with no evidence: a short, low-pressure check-up, not a long diagnostic", () => {
    const p = plan(
      facts({
        noEvidenceYet: true,
        brain: [
          topic(MATH_FR, "MATH", {
            kind: "checkup",
            topicId: MATH_FR,
            resume: false,
            why: "discover",
          }),
        ],
      }),
      "home",
    );
    expect(p.situation).toBe("first_login");
    expect(p.primary).toMatchObject({ kind: "checkup", purpose: "diagnose" });
  });

  it("valid unfinished learning: offered first, with every other choice still open", () => {
    const p = plan(
      facts({
        classTopics: { ENG_HL: ENG_READ },
        brain: [
          topic(MATH_FR, "MATH", {
            kind: "checkup",
            topicId: MATH_FR,
            resume: true,
            why: "carry_on",
          }),
          topic(ENG_READ, "ENG_HL", { kind: "none" }),
        ],
      }),
      "home",
    );
    expect(p.situation).toBe("valid_resume");
    expect(p.primary).toMatchObject({ topicId: MATH_FR, inProgress: true });
    // Never forced: the class topic is the first direct choice.
    expect(p.alternatives[0]).toMatchObject({ topicId: ENG_READ, classTopic: true });
  });

  it("evidence-supported difficulty: teaching from the Brain's own plan step", () => {
    const p = plan(
      facts({
        brain: [
          topic(MATH_FR, "MATH", {
            kind: "step",
            topicId: MATH_FR,
            skillId: "s1",
            step: "lesson",
            explanation: 1,
            why: "first",
          }),
        ],
      }),
      "home",
    );
    expect(p.situation).toBe("difficulty");
    expect(p.primary).toMatchObject({ kind: "step", skillId: "s1" });
  });

  it("retention due with nothing else: the memory check is the invitation", () => {
    const p = plan(
      facts({
        brain: [
          topic(MATH_FR, "MATH", {
            kind: "journey",
            topicId: MATH_FR,
            skillId: "s1",
            why: "memory_check",
          }),
        ],
      }),
      "home",
    );
    expect(p.situation).toBe("retention_due");
  });

  it("upcoming assessment: only a recorded test with a recorded topic makes a card", () => {
    const withTest = plan(
      facts({
        assessments: [
          { topicId: MATH_DEC, subjectCode: "MATH", day: "2027-03-15", approved: true },
        ],
      }),
      "home",
    );
    expect(withTest.situation).toBe("upcoming_assessment");
    expect(withTest.showsTestCard).toBe(true);
    expect(withTest.primary).toMatchObject({ testDay: "2027-03-15" });
  });

  it("no tests recorded: no empty test card", () => {
    expect(plan(facts(), "home").showsTestCard).toBe(false);
  });

  it("everything going well: celebrate and stop (no invitation invented)", () => {
    const p = plan(
      facts({
        brain: [
          topic(MATH_FR, "MATH", { kind: "rest", topicId: MATH_FR, on: null, why: "well_done" }),
        ],
      }),
      "home",
    );
    expect(p.situation).toBe("completed");
    expect(p.primary).toBeNull();
  });

  it("nothing due today is not a safeguard: it holds nothing and blocks no test preparation", () => {
    const p = plan(
      facts({
        brain: [topic(MATH_FR, "MATH", { kind: "rest", topicId: MATH_FR, on: null, why: "today" })],
      }),
      "home",
    );
    expect(p.situation).toBe("nothing_due");
    expect(p.excluded).toEqual([]);
    const withTest = plan(
      facts({
        brain: [topic(MATH_FR, "MATH", { kind: "rest", topicId: MATH_FR, on: null, why: "today" })],
        assessments: [{ topicId: MATH_FR, subjectCode: "MATH", day: "2027-03-12", approved: true }],
      }),
      "home",
    );
    expect(withTest.showsTestCard).toBe(true);
    expect(withTest.situation).toBe("upcoming_assessment");
  });

  it("stopping safeguard: a grown-up rest holds the topic, with the reason recorded", () => {
    const p = plan(
      facts({
        brain: [
          topic(MATH_FR, "MATH", { kind: "rest", topicId: MATH_FR, on: null, why: "grown_up" }),
        ],
      }),
      "home",
    );
    expect(p.situation).toBe("safeguard_rest");
    expect(p.excluded.map((e) => e.why)).toEqual(["resting"]);
  });

  it("school holiday: no required invitation, voluntary choices stay open", () => {
    const p = plan(
      facts({
        dayKind: "school_holiday",
        classTopics: { MATH: MATH_FR },
        brain: [topic(MATH_FR, "MATH", { kind: "none" })],
      }),
      "home",
    );
    expect(p.situation).toBe("holiday");
    expect(p.primary).toBeNull();
    expect(p.alternatives).toHaveLength(1);
  });

  it("a weekend is not a holiday", () => {
    const p = plan(
      facts({
        dayKind: "weekend",
        classTopics: { MATH: MATH_FR },
        brain: [topic(MATH_FR, "MATH", { kind: "none" })],
      }),
      "home",
    );
    expect(p.primary).not.toBeNull();
  });

  it("feature unavailable: a safe empty answer, not an error", () => {
    const p = plan(
      facts({
        classTopics: { NS: NS_MATTER },
        brain: [topic(NS_MATTER, "NS", { kind: "none" }, { hasPractice: false })],
      }),
      "home",
    );
    expect(p.situation).toBe("unavailable");
    expect(p.primary).toBeNull();
    expect(p.excluded.map((e) => e.why)).toEqual(["unavailable"]);
  });

  it("the school calendar is inactive: the holiday rule is recorded as pending, not guessed", () => {
    expect(plan(facts({ dayKind: "unknown" }), "home").pending).toContain(
      "holiday_calendar_inactive",
    );
  });
});

describe("LE2-AC02: conflicts cannot bypass safeguards", () => {
  const conflict = facts({
    classTopics: { MATH: MATH_FR },
    brain: [
      topic(MATH_FR, "MATH", { kind: "rest", topicId: MATH_FR, on: null, why: "grown_up" }),
      topic(MATH_DEC, "MATH", {
        kind: "journey",
        topicId: MATH_DEC,
        skillId: "s2",
        why: "memory_check",
      }),
    ],
    assessments: [{ topicId: MATH_FR, subjectCode: "MATH", day: "2027-03-12", approved: true }],
  });

  it("a resting skill stays excluded and its release is left to #51", () => {
    const p = plan(conflict, "home");
    expect(p.excluded).toContainEqual(expect.objectContaining({ why: "resting" }));
    expect(p.pending).toContain("b51_policy");
    // Nothing at all on the resting topic: not a journey, check-up, step or test preparation.
    const offered = [p.primary, ...p.alternatives].filter(Boolean) as Candidate[];
    expect(offered.filter((c) => c.topicId === MATH_FR)).toEqual([]);
    expect(p.excluded.map((e) => e.why)).toEqual(["resting", "resting"]);
  });
});

describe("safety and eligibility come first (LE2 section 5, LE3-AC06)", () => {
  const c = (over: Partial<Candidate>): Candidate => ({
    kind: "practice",
    subjectCode: "MATH",
    topicId: MATH_FR,
    purpose: "practice",
    classTopic: false,
    source: "brain:v4.3",
    approved: true,
    ...over,
  });

  it("removes ineligible subjects (HL/FAL, grade), drafts, restarts and duplicates, with reasons", () => {
    const { eligible, excluded } = filterCandidates(
      [
        c({ subjectCode: "AFR_HL" }),
        c({ approved: false }),
        c({ kind: "journey", skillId: "s1", inProgress: true, purpose: "resume" }),
        c({ kind: "journey", skillId: "s1", purpose: "teach" }),
        c({}),
        c({}),
      ],
      { subjects: ["MATH"], allowDraftContent: false },
    );
    expect(excluded.map((e) => e.why)).toEqual([
      "not_eligible",
      "not_approved",
      "would_interrupt",
      "duplicate",
    ]);
    expect(eligible).toHaveLength(2);
  });

  it("drafts are allowed only where drafts are allowed", () => {
    const { eligible } = filterCandidates([c({ approved: false })], {
      subjects: ["MATH"],
      allowDraftContent: true,
    });
    expect(eligible).toHaveLength(1);
  });

  it("a class topic marked in a subject the child does not take is never offered", () => {
    const p = plan(
      facts({ classTopics: { AFR_HL: "afr" }, brain: [topic("afr", "AFR_HL", { kind: "none" })] }),
      "home",
    );
    expect(p.primary).toBeNull();
    expect(p.excluded.map((e) => e.why)).toEqual(["not_eligible"]);
  });
});

describe("FD-0064 behaviours", () => {
  it("1: a newly marked class topic leads the next suitable activity, from any term", () => {
    const before = facts({
      brain: [
        topic(MATH_FR, "MATH", {
          kind: "checkup",
          topicId: MATH_FR,
          resume: false,
          why: "more_evidence",
        }),
        topic(ENG_READ, "ENG_HL", { kind: "none" }),
      ],
    });
    expect(plan(before, "home").primary?.topicId).toBe(MATH_FR);
    const after = { ...before, classTopics: { ENG_HL: ENG_READ } };
    expect(plan(after, "home").primary).toMatchObject({ topicId: ENG_READ, classTopic: true });
  });

  it("2: open work is not interrupted by a new class topic", () => {
    const p = plan(
      facts({
        classTopics: { ENG_HL: ENG_READ },
        brain: [
          topic(MATH_FR, "MATH", {
            kind: "journey",
            topicId: MATH_FR,
            skillId: "s1",
            why: "carry_on",
          }),
          topic(ENG_READ, "ENG_HL", { kind: "none" }),
        ],
      }),
      "home",
    );
    expect(p.primary).toMatchObject({ topicId: MATH_FR, inProgress: true });
  });

  it("3: difficulties and retention checks from earlier topics are kept as choices", () => {
    const p = plan(
      facts({
        classTopics: { ENG_HL: ENG_READ },
        brain: [
          topic(ENG_READ, "ENG_HL", { kind: "none" }),
          topic(MATH_FR, "MATH", {
            kind: "journey",
            topicId: MATH_FR,
            skillId: "s1",
            why: "teach",
          }),
          topic(MATH_DEC, "MATH", {
            kind: "journey",
            topicId: MATH_DEC,
            skillId: "s2",
            why: "memory_check",
          }),
        ],
      }),
      "home",
    );
    expect(p.primary?.topicId).toBe(ENG_READ);
    expect(p.alternatives.map((c) => c.purpose)).toEqual(["teach", "retention_check"]);
  });

  it("several overdue memory checks never block classroom learning", () => {
    const p = plan(
      facts({
        classTopics: { MATH: MATH_DEC },
        brain: [
          topic(MATH_FR, "MATH", {
            kind: "journey",
            topicId: MATH_FR,
            skillId: "a",
            why: "memory_check",
          }),
          topic("math-b", "MATH", {
            kind: "journey",
            topicId: "math-b",
            skillId: "b",
            why: "memory_check",
          }),
          topic("math-c", "MATH", {
            kind: "journey",
            topicId: "math-c",
            skillId: "c",
            why: "memory_check",
          }),
          topic(MATH_DEC, "MATH", { kind: "none" }),
        ],
      }),
      "home",
    );
    expect(p.primary?.topicId).toBe(MATH_DEC);
    expect(p.alternatives.filter((c) => c.purpose === "retention_check")).toHaveLength(3);
  });

  it("8: home, welcome and Today's Mission give the same invitation from the same facts", () => {
    const f = facts({
      classTopics: { MATH: MATH_DEC, ENG_HL: ENG_READ },
      brain: [
        topic(MATH_DEC, "MATH", { kind: "none" }),
        topic(ENG_READ, "ENG_HL", { kind: "none" }),
        topic(MATH_FR, "MATH", { kind: "journey", topicId: MATH_FR, skillId: "s1", why: "teach" }),
      ],
    });
    const primaries = ALL.map((s) => plan(f, s).primary);
    expect(new Set(primaries.map((c) => c && `${c.kind}|${c.topicId}`)).size).toBe(1);
  });

  it("9: a child's own subject choice is answered inside that subject only", () => {
    const f = facts({
      classTopics: { ENG_HL: ENG_READ },
      brain: [
        topic(ENG_READ, "ENG_HL", { kind: "none" }),
        topic(MATH_FR, "MATH", { kind: "journey", topicId: MATH_FR, skillId: "s1", why: "teach" }),
      ],
    });
    const p = plan(f, "subject", "MATH");
    expect(p.primary).toMatchObject({ topicId: MATH_FR });
    expect([p.primary, ...p.alternatives].every((c) => c?.subjectCode === "MATH")).toBe(true);
  });

  it("two class topics in different subjects: the order is recorded as undecided, existing order kept", () => {
    const p = plan(
      facts({
        classTopics: { MATH: MATH_DEC, ENG_HL: ENG_READ },
        brain: [
          topic(MATH_DEC, "MATH", { kind: "none" }),
          topic(ENG_READ, "ENG_HL", { kind: "none" }),
        ],
      }),
      "home",
    );
    expect(p.primary?.topicId).toBe(MATH_DEC);
    expect(p.pending).toContain("between_class_topics_order");
  });

  it("a recorded test and a different class topic: the class topic leads, the order is pending", () => {
    const p = plan(
      facts({
        classTopics: { ENG_HL: ENG_READ },
        brain: [topic(ENG_READ, "ENG_HL", { kind: "none" })],
        assessments: [
          { topicId: MATH_DEC, subjectCode: "MATH", day: "2027-03-12", approved: true },
        ],
      }),
      "home",
    );
    expect(p.primary?.topicId).toBe(ENG_READ);
    expect(p.alternatives[0]).toMatchObject({ purpose: "test_preparation" });
    expect(p.pending).toContain("assessment_vs_other_order");
  });

  it("no ahead/behind labels: a plan carries no such words", () => {
    const p = plan(
      facts({
        classTopics: { MATH: MATH_DEC },
        brain: [topic(MATH_DEC, "MATH", { kind: "none" })],
      }),
      "home",
    );
    expect(JSON.stringify(p)).not.toMatch(/ahead|behind/i);
  });

  it("is deterministic: the same facts give the same plan (web and phone agree, LE2-AC05)", () => {
    const f = facts({
      classTopics: { MATH: MATH_DEC },
      brain: [topic(MATH_DEC, "MATH", { kind: "none" })],
    });
    expect(plan(f, "home")).toEqual(plan(structuredClone(f), "home"));
  });
});
