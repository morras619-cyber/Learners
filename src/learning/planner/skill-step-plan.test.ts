/** The shared skill step (FD-0127) in the one planner: what it goes before, and what stops it. */
import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { adviceFromTutor } from "./brain-v43";
import {
  isQuiet,
  plan,
  skillOf,
  type HelpFacts,
  type SequenceFacts,
  type SkillCheck,
} from "./plan";
import type { BrainAdvice, PlannerFacts, Surface } from "./types";

type All = PlannerFacts & SequenceFacts & HelpFacts;
const SURFACES = ["home", "welcome", "mission", "subject"] as const;
const said = (topicId: string, step: object): BrainAdvice =>
  adviceFromTutor({ topicId, subjectCode: "MATH", approved: true, hasPractice: true }, {
    topicId,
    ...step,
  } as TutorStep);
const later: SkillCheck = {
  ...{ topicId: "rounding", subjectCode: "MATH", approved: true },
  ...{ kind: "round-off", step: "later" },
};
const hard = (topicId: string, persistent = false) => ({
  ...{ topicId, subjectCode: "MATH", approved: true, persistent },
  ways: ["lesson", "second_way"] as const,
  failed: [],
});
const made = (over: Partial<All>, surface: Surface = "home") =>
  plan(
    {
      today: "2027-03-10",
      dayKind: "instructional",
      allowDraftContent: true,
      subjects: ["MATH"],
      classTopics: {},
      brain: [],
      assessments: [],
      noEvidenceYet: false,
      skillChecks: [later],
      ...over,
    },
    surface,
    "MATH",
  );
const first = (over: Partial<All>, surface?: Surface) => {
  const p = made(over, surface).primary;
  return p ? `${p.topicId} ${p.source} ${p.purpose}` : "nothing";
};
const offered = (over: Partial<All>) => {
  const p = made(over);
  return [p.primary, ...p.alternatives].some((c) => skillOf(c));
};
const LATER = "rounding skill_check retention_check";

describe("the shared skill step in the planner", () => {
  it("is offered on every surface, says what it asks, and tells no adult anything", () => {
    for (const s of SURFACES) expect(first({}, s), s).toBe(LATER);
    const p = made({});
    expect(skillOf(p.primary)).toEqual({ kind: "round-off", step: "later" });
    expect(p).toMatchObject({ forAdults: [], chosenBy: "skill_check" });
    expect(first({ skillChecks: [{ ...later, step: "alone" }] })).toBe(
      "rounding skill_check independent_check",
    );
  });

  it("goes before a topic whose last round was hard, never before a lasting difficulty", () => {
    expect(first({ difficulties: [hard("adding")] })).toBe(LATER);
    expect(first({ difficulties: [hard("adding", true)] })).toBe("adding difficulty teach");
  });

  it("the Brain's own memory check and the class topic keep their place before it", () => {
    const due = said("fractions", { kind: "journey", skillId: "s", why: "memory" });
    expect(first({ brain: [due] })).toMatch(/^fractions brain:/);
  });

  it("stands in the place of an ordinary round on the same topic", () => {
    const p = made({ classTopics: { MATH: "rounding" } });
    expect(p.primary?.source).toBe("skill_check");
    expect([p.primary, ...p.alternatives].filter((c) => c?.topicId === "rounding")).toHaveLength(1);
  });

  it("help on the topic, help today, a rest or the Brain's own step come instead of it", () => {
    expect(offered({})).toBe(true);
    expect(offered({ difficulties: [hard("rounding")] })).toBe(false);
    expect(offered({ helpedToday: ["rounding"] })).toBe(false);
    for (const why of ["today", "stopped"])
      expect(offered({ brain: [said("rounding", { kind: "rest", on: null, why })] }), why).toBe(
        false,
      );
    expect(offered({ brain: [said("rounding", { kind: "checkup", why: "discover" })] })).toBe(
      false,
    );
  });

  it("what waits is not practised by invitation: without it, or no ordinary round at all", () => {
    const wait = (left: boolean, over: Partial<All> = {}) => ({
      skillChecks: [],
      classTopics: { MATH: "rounding" },
      quietParts: [{ topicId: "rounding", objectives: ["o1"], left }],
      ...over,
    });
    // (The class topic is invited to when the Brain does not lead it.)
    const notLed = { brain: [said("rounding", { kind: "none" })] };
    expect(made({ ...wait(true, notLed), quietParts: [] }).primary?.detail).toBeUndefined();
    expect(made(wait(true, notLed)).primary).toMatchObject({ source: "class_topic" });
    expect(isQuiet(made(wait(true, notLed)).primary)).toBe(true);
    expect(first(wait(false, notLed))).toBe("nothing");
    // A test very soon, help and the Brain's own step never look at it.
    const soon = made(wait(false, { ...notLed, testedSoon: ["rounding"] })).primary;
    expect(soon?.topicId).toBe("rounding");
    expect(isQuiet(soon)).toBe(false);
    expect(first(wait(false, { difficulties: [hard("rounding")] }))).toMatch(
      /^rounding difficulty/,
    );
    const checkup = { brain: [said("rounding", { kind: "checkup", why: "discover" })] };
    expect(first(wait(false, checkup))).toMatch(/^rounding brain:/);
  });

  it("a school holiday has no invitation, and drafts off offers no draft", () => {
    expect(first({ dayKind: "school_holiday" })).toBe("nothing");
    const draft = { skillChecks: [{ ...later, approved: false }], allowDraftContent: false };
    expect(offered(draft)).toBe(false);
  });
});
