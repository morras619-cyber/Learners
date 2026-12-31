/** #143: practice in the topic just checked first, and at most one first check-up a day. */
import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { adviceFromTutor } from "./brain-v43";
import {
  NO_WAY_LEFT,
  plan,
  type FirstCheckFacts,
  type HelpFacts,
  type SequenceFacts,
} from "./plan";
import type { BrainAdvice, PlannerFacts, Surface } from "./types";

const [ADD, FRAC, ENG] = ["addition", "fractions", "english-reading"];
type All = PlannerFacts & SequenceFacts & HelpFacts;
const said = (topicId: string, step: object, subjectCode = "MATH"): BrainAdvice =>
  adviceFromTutor({ topicId, subjectCode, approved: true, hasPractice: true }, {
    topicId,
    ...step,
  } as TutorStep);
const check = (topicId: string, why = "discover") =>
  said(topicId, { kind: "checkup", why, resume: false });
const rest = (topicId: string, why = "today") => said(topicId, { kind: "rest", on: null, why });
const journey = (topicId: string, why: string) =>
  said(topicId, { kind: "journey", skillId: `s-${topicId}`, why });

const plans = (over: Partial<All>, surface: Surface = "home") =>
  plan(
    {
      today: "2027-03-10",
      dayKind: "instructional",
      allowDraftContent: false,
      subjects: ["MATH", "ENG_HL"],
      classTopics: {},
      brain: [],
      assessments: [],
      noEvidenceYet: false,
      ...over,
    },
    surface,
    "MATH",
  );
const brief = (over: Partial<All>, surface?: Surface) => {
  const p = plans(over, surface);
  return p.primary ? `${p.primary.topicId} ${p.primary.purpose} ${p.chosenBy}` : "nothing";
};

const justChecked = { topicId: ADD, subjectCode: "MATH", approved: true };
/** Straight after the first check-up of addition; fractions was never looked at. */
const after: Partial<All> & FirstCheckFacts = {
  brain: [rest(ADD), check(FRAC)],
  firstLooks: [FRAC],
  firstLookToday: true,
  checkedToday: true,
  workedToday: [ADD],
  justChecked,
};
/** The next day: the round has still not been done. */
const nextDay: Partial<All> = {
  ...after,
  brain: [check(ADD, "more_evidence"), check(FRAC)],
  firstLookToday: false,
  checkedToday: false,
  workedToday: [],
};

describe("after a topic's first check-up", () => {
  it("practice in that topic leads on every surface, never the next first check-up", () => {
    for (const s of ["home", "welcome", "mission", "subject"] as const)
      expect(brief(after, s), s).toBe("addition practice just_checked");
    expect(
      brief({ ...after, justChecked: undefined, checkedToday: false, firstLookToday: false }),
    ).toBe("fractions diagnose brain_order");
  });

  it("the next day it still comes before another check-up, in this topic or another", () => {
    expect(brief(nextDay)).toBe("addition practice just_checked");
    expect(brief({ ...nextDay, justChecked: undefined })).toBe("addition diagnose brain_order");
    // The class topic's own first check-up waits for the round too, and is still a choice.
    const inClass = { ...nextDay, classTopics: { MATH: FRAC } };
    expect(brief(inClass)).toBe("addition practice just_checked");
    expect(plans(inClass).alternatives.map((c) => c.topicId)).toContain(FRAC);
  });

  it("after the round there is no second first check-up on that day; tomorrow there is", () => {
    const practised = { ...after, justChecked: undefined };
    const p = plans(practised);
    expect(p.primary).toBeNull();
    expect(p.situation).toBe("nothing_due");
    expect(p.alternatives).toEqual([]);
    expect(p.excluded.map((e) => [e.candidate.topicId, e.why])).toEqual([[FRAC, "unavailable"]]);
    expect(brief({ ...practised, firstLookToday: false, checkedToday: false })).toBe(
      "fractions diagnose brain_order",
    );
  });

  it("a first check-up already begun is carried on with", () => {
    const open = said(FRAC, { kind: "checkup", why: "carry_on", resume: true });
    expect(brief({ ...after, brain: [rest(ADD), open], firstLooks: [] })).toBe(
      "fractions resume open_work",
    );
  });

  it("teaching, a due memory check and the class lesson keep their places", () => {
    for (const [why, purpose] of [
      ["teach", "teach"],
      ["memory_check", "retention_check"],
    ])
      expect(brief({ ...after, brain: [journey("x", why), ...after.brain!] })).toBe(
        `x ${purpose} brain_order`,
      );
    const work = {
      ...after,
      classTopics: { ENG_HL: ENG },
      brain: [...after.brain!, said(ENG, { kind: "none" }, "ENG_HL")],
    };
    expect(brief(work)).toBe("english-reading practice class_topic");
    // Once the class round is done, the topic just checked, not the same class round again.
    expect(brief({ ...work, workedToday: [ADD, ENG] })).toBe("addition practice just_checked");
  });

  it("every rest wins: no practice there", () => {
    const resting = { ...after, brain: [rest(ADD, "grown_up"), check(FRAC)] };
    expect(brief(resting)).toBe("nothing");
    expect(brief({ ...after, subjects: ["ENG_HL"] })).toBe("nothing");
    expect(brief({ ...after, justChecked: { ...justChecked, approved: false } })).toBe("nothing");
  });

  it("help the topic already gets comes instead, and waiting never tells adults it ran out", () => {
    const hard = (topicId: string, ways: ("lesson" | "second_way")[], failed = ways) => ({
      ...{ topicId, subjectCode: "MATH", approved: true, persistent: true, ways, failed },
    });
    const helped = { ...nextDay, difficulties: [hard(ADD, ["lesson"], [])] };
    expect(brief(helped)).toBe("addition teach difficulty");
    // Fractions is hard, both ways were tried, and its first check-up would be the next help.
    const stuck = { ...after, difficulties: [hard(FRAC, ["lesson", "second_way"])] };
    const p = plans(stuck);
    expect(p.primary).toMatchObject({ topicId: ADD, source: "just_checked" });
    expect(p.forAdults.filter((a) => a.reason === NO_WAY_LEFT)).toEqual([]);
  });
});
