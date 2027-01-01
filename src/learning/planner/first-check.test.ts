/** #143: practice in the topic just checked first, and at most one first check-up a day. */
import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { adviceFromTutor } from "./brain-v43";
import {
  NO_WAY_LEFT,
  plan,
  type Difficulty,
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
    expect(brief({ ...nextDay, classTopics: { MATH: ADD } })).toBe(
      "addition practice just_checked",
    );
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
    // Also when the topic just checked is the class topic.
    const own = { ...after, classTopics: { MATH: ADD } };
    expect(brief(own)).toBe("addition practice just_checked");
    expect(brief({ ...own, brain: [rest(ADD), journey(FRAC, "memory_check")] })).toBe(
      "fractions retention_check brain_order",
    );
    expect(brief({ ...own, brain: [rest(ADD), journey("x", "teach")] })).toBe(
      "x teach brain_order",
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

  it("the Brain's next look comes before another general explanation, once practice was done", () => {
    const d = (over: Partial<Difficulty> = {}): Difficulty => ({
      ...{ topicId: ADD, subjectCode: "MATH", approved: true, persistent: false },
      ...{ ways: ["lesson", "second_way", "smaller"], failed: [], ...over },
    });
    const day = (over: Partial<Difficulty> = {}, closerLooks = [ADD]) =>
      plans({ ...nextDay, justChecked: undefined, closerLooks, difficulties: [d(over)] }).primary;
    const look = { topicId: ADD, kind: "checkup" };
    expect(day()).toMatchObject(look);
    expect(day({ persistent: true })).toMatchObject(look);
    // Also after a check-up that went badly: a round with its lesson came since.
    expect(day({ checked: true, failed: ["lesson"] })).toMatchObject(look);
    // No practice since the last look: never one check-up straight after the other.
    expect(day({}, [])).toMatchObject({ topicId: ADD, detail: { way: "lesson" } });
    // Help that went well is followed by an ordinary round, and a help round begun is carried on.
    expect(day({ alone: true })).not.toMatchObject(look);
    expect(day({ open: true })).not.toMatchObject(look);
    // The smaller step, kept for when both explanations were used, is not pushed aside.
    expect(day({ failed: ["lesson", "second_way"], checked: true })).toMatchObject({
      ...{ topicId: ADD, detail: { way: "smaller" } },
    });
  });

  it("the week before a memory check: only the general round waits", () => {
    const d = (over: Partial<Difficulty> = {}): Difficulty => ({
      ...{ topicId: ADD, subjectCode: "MATH", approved: true, persistent: true, quiet: true },
      ...{ ways: ["lesson", "second_way"], failed: [], ...over },
    });
    const calm = { brain: [check(ADD, "more_evidence")], classTopics: { MATH: ADD, ENG_HL: ENG } };
    const ways = { failed: ["lesson", "second_way"] as const, checked: true };
    const day = (over: Partial<All>, hard = d()) =>
      plans({ ...calm, difficulties: [hard], ...over });
    const general = (p: ReturnType<typeof plans>) =>
      [p.primary, ...p.alternatives].some((c) => c?.topicId === ADD && c.purpose !== "diagnose");
    expect(general(day({}, d({ quiet: false })))).toBe(true);
    for (const over of [{}, { persistent: false }, { alone: true }]) {
      const p = day({}, d(over));
      expect(general(p), JSON.stringify(over)).toBe(false);
      expect(p.forAdults).toEqual([]);
    }
    // Teaching on another skill of the topic still leads, also over the class work of today.
    expect(day({ brain: [journey(ADD, "teach")] }).primary).toMatchObject({
      ...{ topicId: ADD, kind: "journey" },
    });
    // So does the Brain's own look, and a round already begun is carried on.
    expect(day({ brain: [check(ADD, "more_evidence")], closerLooks: [ADD] }).primary).toMatchObject(
      {
        ...{ topicId: ADD, kind: "checkup" },
      },
    );
    expect(day({}, d({ open: true })).primary).toMatchObject({ topicId: ADD, inProgress: true });
    // A test very soon needs the lesson more than the memory check needs the break.
    const test = {
      assessments: [{ topicId: ADD, subjectCode: "MATH", day: "2027-03-11", approved: true }],
      testedSoon: [ADD],
    };
    expect(day(test).primary).toMatchObject({ topicId: ADD, detail: { way: "lesson" } });
    // Every way used: adults are still told.
    expect(day({}, d(ways)).forAdults).toMatchObject([{ topicId: ADD, reason: NO_WAY_LEFT }]);
  });

  it("a first check-up kept for tomorrow never takes the topic's help or test practice with it", () => {
    const done = { ...after, justChecked: undefined };
    const hard = (over: Partial<Difficulty>): Difficulty => ({
      ...{ topicId: FRAC, subjectCode: "MATH", approved: true, persistent: true },
      ...{ ways: [], failed: [], ...over },
    });
    const test = {
      assessments: [{ topicId: FRAC, subjectCode: "MATH", day: "2027-03-11", approved: true }],
      testedSoon: [FRAC],
    };
    for (const d of [hard({ persistent: false }), hard({})])
      expect(brief({ ...done, ...test, difficulties: [d] })).toBe(
        "fractions test_preparation test_very_soon",
      );
    const tried = ["lesson", "second_way"] as const;
    const smaller = hard({ ways: [...tried, "smaller"], failed: tried });
    expect(plans({ ...done, difficulties: [smaller] }).primary).toMatchObject({
      ...{ topicId: FRAC, source: "difficulty", detail: { way: "smaller" } },
    });
    const p = plans({ ...done, difficulties: [hard({ ways: tried, failed: tried })] });
    expect([p.primary, p.forAdults]).toEqual([null, []]);
  });
});
