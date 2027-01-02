/**
 * FD-0098 (#146) and looking back at older work: the order of the one planner, with made-up facts.
 * The two real cases first: division with nothing right over two days was followed by addition, and
 * a poor round on integers by something unrelated.
 */
import { describe, expect, it } from "vitest";
import type { TutorStep } from "../tutor";
import { adviceFromTutor } from "./brain-v43";
import {
  nextHelp,
  NO_WAY_LEFT,
  plan,
  WAYS_TRIED,
  type Difficulty,
  type HelpFacts,
  type SequenceFacts,
} from "./plan";
import type { BrainAdvice, PlannerFacts, Surface } from "./types";
import { childView } from "./view";

const DIV = "division";
const ADD = "addition";
const INT = "integers";
const ENG = "english-reading";

type All = PlannerFacts & SequenceFacts & HelpFacts;
const facts = (over: Partial<All> = {}): All => ({
  today: "2027-03-10",
  dayKind: "instructional",
  allowDraftContent: false,
  subjects: ["MATH", "ENG_HL"],
  classTopics: {},
  brain: [],
  assessments: [],
  noEvidenceYet: false,
  ...over,
});
const said = (topicId: string, step: TutorStep, subjectCode = "MATH"): BrainAdvice =>
  adviceFromTutor({ topicId, subjectCode, approved: true, hasPractice: true }, step);
const firstLook = (topicId: string) =>
  said(topicId, { kind: "checkup", topicId, why: "discover", resume: false } as TutorStep);
const memoryCheck = (topicId: string) =>
  said(topicId, { kind: "journey", topicId, skillId: `s-${topicId}`, why: "memory_check" });
const teach = (topicId: string) =>
  said(topicId, { kind: "journey", topicId, skillId: `s-${topicId}`, why: "teach" });
const inClass = (topicId: string, subjectCode = "MATH") =>
  said(topicId, { kind: "none" }, subjectCode);
const hard = (topicId: string, over: Partial<Difficulty> = {}): Difficulty => ({
  topicId,
  subjectCode: "MATH",
  approved: true,
  persistent: true,
  ways: ["lesson", "second_way", "smaller"],
  failed: [],
  ...over,
});
const look = { subjectCode: "MATH", topicId: "old", approved: true };
const home = (over: Partial<All>, surface: Surface = "home") => plan(facts(over), surface, "MATH");
const brief = (over: Partial<All>, surface?: Surface) => {
  const p = home(over, surface);
  const way = (p.primary?.detail as { way?: string } | undefined)?.way;
  return p.primary && [p.primary.topicId, way ?? p.primary.purpose, p.chosenBy].join(" ");
};

describe("the two real cases", () => {
  it("nothing right in division over two days: help with division, not addition", () => {
    const brain = [firstLook(ADD)];
    expect(brief({ brain })).toBe("addition diagnose brain_order");
    expect(brief({ brain, difficulties: [hard(DIV)] })).toBe("division lesson difficulty");
    // Its own check-up is there too: teaching first, the check-up stays a choice.
    const p = home({ brain: [firstLook(ADD), firstLook(DIV)], difficulties: [hard(DIV)] });
    expect(p.primary).toMatchObject({ topicId: DIV, source: "difficulty", purpose: "teach" });
    expect(p.alternatives.map((c) => c.topicId)).toEqual([ADD, DIV]);
  });

  it("one poor round on integers: that topic again with its lesson, not an unrelated check-up", () => {
    const once = hard(INT, { persistent: false });
    expect(brief({ brain: [firstLook(ADD)], difficulties: [once] })).toBe(
      "integers lesson hard_round",
    );
    expect(home({ difficulties: [once] }).situation).toBe("brain_next");
    // One sitting never outranks the class work, and never becomes a conclusion.
    const p = home({
      classTopics: { ENG_HL: ENG },
      brain: [inClass(ENG, "ENG_HL")],
      difficulties: [once],
    });
    expect(p.primary?.topicId).toBe(ENG);
    expect(p.forAdults).toEqual([]);
  });
});

describe("the teaching changes, and never the same round again", () => {
  it("lesson, second way, the topic's own check-up, else a smaller step, then a grown-up", () => {
    const failed = (...f: Difficulty["failed"]) => hard(DIV, { failed: f });
    expect(nextHelp(failed(), true)).toBe("lesson");
    expect(nextHelp(failed("lesson"), true)).toBe("second_way");
    expect(nextHelp(failed("lesson", "second_way"), true)).toBe("checkup");
    expect(nextHelp(failed("lesson", "second_way"), false)).toBe("smaller");
    expect(nextHelp(failed("lesson", "second_way", "smaller"), false)).toBeNull();
    expect(nextHelp(hard(DIV, { ways: [] }), false)).toBeNull();
  });

  it("after help that went well: an ordinary round to see it alone, not the lesson again", () => {
    const p = home({
      brain: [firstLook(ADD)],
      difficulties: [hard(DIV, { failed: ["lesson"], alone: true })],
    });
    expect(p.primary).toMatchObject({ topicId: DIV, source: "difficulty", purpose: "practice" });
    expect(p.primary?.detail).toEqual({ alone: true });
    expect(p.forAdults).toEqual([]);
  });

  it("the check-up of the topic itself leads when both ways of the lesson did not help", () => {
    const difficulties = [hard(DIV, { failed: ["lesson", "second_way"] })];
    expect(brief({ brain: [firstLook(ADD), firstLook(DIV)], difficulties })).toBe(
      "division diagnose difficulty",
    );
  });

  it("a check-up that did not help either never leads twice: a choice, and adults are told", () => {
    const failed = ["lesson", "second_way"] as const;
    const over = { failed, shown: failed, ways: failed, checked: true };
    const brain = [firstLook(DIV), firstLook(ADD)];
    expect(brief({ brain, difficulties: [hard(DIV, over)] })).toBe("addition diagnose brain_order");
    const p = home({ brain, difficulties: [hard(DIV, over)] });
    expect(p.alternatives.map((c) => c.topicId)).toContain(DIV);
    expect(p.forAdults).toMatchObject([{ topicId: DIV, reason: WAYS_TRIED }]);
    const unseen = home({ brain, difficulties: [hard(DIV, { ...over, shown: [] })] });
    expect(unseen.forAdults).toMatchObject([{ topicId: DIV, reason: NO_WAY_LEFT }]);
    // Also as the class topic, and looking back goes before it.
    const inClassToo = { brain, difficulties: [hard(DIV, over)], classTopics: { MATH: DIV } };
    expect(brief(inClassToo)).toBe("addition diagnose brain_order");
    expect(brief({ ...inClassToo, brain: [firstLook(DIV)], lookBack: [look] })).toBe(
      "old explore look_back",
    );
    // A smaller step that is left comes first; a new round of help begins with the lesson again.
    const smaller = hard(DIV, { ...over, ways: ["lesson", "second_way", "smaller"] });
    expect(brief({ brain, difficulties: [smaller] })).toBe("division smaller difficulty");
  });

  it("the Brain's own teaching in the topic is the offer where it has one", () => {
    const p = home({ brain: [firstLook(ADD), teach(DIV)], difficulties: [hard(DIV)] });
    expect(p.primary).toMatchObject({ topicId: DIV, kind: "journey", purpose: "teach" });
    expect(p.alternatives.some((c) => c.source === "difficulty")).toBe(false);
  });

  it("a hard class topic or test topic is never offered as an ordinary round", () => {
    for (const difficulties of [[hard(DIV)], [hard(DIV, { persistent: false })]]) {
      const p = home({
        classTopics: { MATH: DIV },
        brain: [inClass(DIV)],
        assessments: [{ topicId: DIV, subjectCode: "MATH", day: "2027-03-15", approved: true }],
        difficulties,
      });
      expect(p.primary).toMatchObject({ source: "difficulty", classTopic: true });
      expect(p.alternatives).toEqual([]);
      expect(p.excluded.map((e) => e.candidate.source).sort()).toEqual(["calendar", "class_topic"]);
    }
  });

  it("every way tried: adults are told, the child gets something else and no such round", () => {
    const failed = ["lesson", "second_way", "smaller"] as const;
    const tried = hard(DIV, { failed, shown: ["lesson", "second_way"] });
    const p = home({
      classTopics: { MATH: DIV },
      brain: [inClass(DIV), firstLook(ADD)],
      difficulties: [tried],
    });
    expect(p.primary?.topicId).toBe(ADD);
    expect(p.forAdults).toMatchObject([{ kind: "qualified_support", topicId: DIV }]);
    expect(JSON.stringify(childView(p))).not.toMatch(/support|help_ways|tried/);
    expect(p.forAdults[0].reason).toBe(WAYS_TRIED);
    // Only what was really shown in both ways: the smaller step is the first lesson again.
    for (const shown of [[], ["lesson"], ["lesson", "smaller"]] as const)
      expect(home({ difficulties: [hard(DIV, { failed, shown })] }).forAdults[0].reason).toBe(
        NO_WAY_LEFT,
      );
    // The same is known at the end of the last round itself, on the day of that help.
    expect(home({ difficulties: [tried], helpedToday: [DIV] }).forAdults).toMatchObject([
      { topicId: DIV, reason: WAYS_TRIED },
    ]);
    // With no lesson for the topic, the parent is never told that several ways were tried.
    const none = home({ difficulties: [hard(DIV, { ways: [] })] });
    expect(none.forAdults[0].reason).toBe(NO_WAY_LEFT);
    // After one hard sitting nobody is told anything.
    expect(home({ difficulties: [{ ...tried, persistent: false }] }).forAdults).toEqual([]);
  });

  it("the Brain's checks went well: a flag from practice alone does not lead or tell adults", () => {
    const done: BrainAdvice = {
      topicId: DIV,
      subjectCode: "MATH",
      approved: true,
      brain: "v4.3",
      advice: "done",
    };
    const p = home({
      classTopics: { ENG_HL: ENG },
      brain: [done, inClass(ENG, "ENG_HL")],
      difficulties: [hard(DIV)],
    });
    expect(p.primary?.topicId).toBe(ENG);
  });
});

describe("the order", () => {
  const all: Partial<All> = {
    classTopics: { ENG_HL: ENG },
    brain: [inClass(ENG, "ENG_HL"), firstLook(ADD), memoryCheck("mem")],
    difficulties: [hard(DIV), hard(INT, { persistent: false })],
    lookBack: [look],
  };
  const test = (day: string) => ({
    assessments: [{ topicId: "tested", subjectCode: "MATH", day, approved: true }],
    testedSoon: day <= "2027-03-11" ? ["tested"] : [],
  });

  it("open work, a test tomorrow, the difficulty, the class topic, a memory check, the rest", () => {
    const open = { ...firstLook("begun"), kind: "checkup", open: true, purpose: "resume" };
    const withOpen = [...all.brain!, open as BrainAdvice];
    expect(brief({ ...all, ...test("2027-03-11"), brain: withOpen })).toBe(
      "begun resume open_work",
    );
    expect(brief({ ...all, ...test("2027-03-11") })).toBe("tested test_preparation test_very_soon");
    expect(brief({ ...all, ...test("2027-03-12") })).toBe("division lesson difficulty");
    const others = { ...all, difficulties: [hard(INT, { persistent: false })] };
    expect(brief(others)).toBe("english-reading practice class_topic");
    expect(home(others).alternatives.map((c) => c.topicId)).toEqual(["mem", INT, ADD, "old"]);
  });

  it("a test tomorrow on the hard topic itself: help with it, not a test round", () => {
    const p = home({
      ...all,
      assessments: [{ topicId: DIV, subjectCode: "MATH", day: "2027-03-11", approved: true }],
      testedSoon: [DIV],
    });
    expect(p.primary).toMatchObject({ topicId: DIV, source: "difficulty" });
  });

  it("comparable priorities of a later Brain keep their order", () => {
    const ranked = (a: BrainAdvice, rank: number) =>
      ({ ...a, priority: { rank, scope: "all", reason: "x" } }) as BrainAdvice;
    const p = home({ brain: [ranked(memoryCheck("mem"), 2), ranked(firstLook(ADD), 1)] });
    expect(p.primary?.topicId).toBe(ADD);
  });
});

describe("one day at a time", () => {
  it("after a help sitting today the planner moves on, also to no other hard topic", () => {
    const p = home({
      brain: [firstLook(ADD), firstLook(DIV)],
      difficulties: [hard(DIV), hard(INT)],
      helpedToday: [DIV],
    });
    expect(p.primary?.topicId).toBe(ADD);
    // The other hard topic waits behind everything else; the helped one comes last of all.
    expect(p.alternatives.map((c) => c.topicId)).toEqual([INT, DIV]);
  });

  it("a hard class topic that was helped today is not offered as a round after it", () => {
    const p = home({
      classTopics: { MATH: DIV },
      brain: [inClass(DIV), firstLook(ADD)],
      difficulties: [hard(DIV)],
      helpedToday: [DIV],
    });
    expect(p.primary?.topicId).toBe(ADD);
    expect(p.alternatives).toEqual([]);
  });

  it("today's unfinished help round is carried on with, the same one", () => {
    const p = home({ brain: [firstLook(ADD)], difficulties: [hard(DIV, { open: true })] });
    expect(p.primary).toMatchObject({ topicId: DIV, inProgress: true, purpose: "resume" });
    expect(p.chosenBy).toBe("open_work");
  });

  it("several hard topics: only the first leads, the facts say whose turn it is", () => {
    expect(brief({ difficulties: [hard(INT), hard(DIV)] })).toBe("integers lesson difficulty");
  });
});

describe("rests, stops and holds always win", () => {
  const hold = (skillId?: string): BrainAdvice => ({
    topicId: DIV,
    subjectCode: "MATH",
    approved: true,
    brain: "v4.3",
    advice: "hold",
    why: "stopped",
    ...(skillId && { skillId }),
  });
  it.each([undefined, "s1"])("no help and no looking back on a held topic (skill: %s)", (skill) => {
    const p = home({
      brain: [hold(skill), firstLook(ADD)],
      difficulties: [hard(DIV)],
      lookBack: [{ ...look, topicId: DIV }],
    });
    expect(p.primary?.topicId).toBe(ADD);
    expect([p.primary, ...p.alternatives].some((c) => c?.topicId === DIV)).toBe(false);
    expect(p.forAdults).toEqual([]);
  });

  it("where the Brain says nothing more is due today, nothing more is offered", () => {
    const wait: BrainAdvice = {
      topicId: DIV,
      subjectCode: "MATH",
      approved: true,
      brain: "v4.3",
      advice: "nothing_due",
    };
    expect(home({ brain: [wait], difficulties: [hard(DIV)] }).primary).toBeNull();
  });

  it("a school holiday has no invitation; a draft or a subject not taken is never offered", () => {
    expect(home({ dayKind: "school_holiday", difficulties: [hard(DIV)] }).primary).toBeNull();
    expect(home({ difficulties: [hard(DIV, { approved: false })] }).primary).toBeNull();
    expect(home({ difficulties: [hard(DIV, { subjectCode: "NS" })] }).primary).toBeNull();
  });
});

describe("looking back at older work", () => {
  it("comes when nothing more important waits, and is never a memory check", () => {
    const p = home({ lookBack: [look] });
    expect(p.primary).toMatchObject({ source: "look_back", purpose: "explore" });
    expect(p.situation).not.toBe("retention_due");
    expect(brief({ lookBack: [look], brain: [firstLook(ADD)] })).toBe(
      "addition diagnose brain_order",
    );
  });

  it("goes before a second class round or a second check-up on one day, not before the first", () => {
    const work = { classTopics: { MATH: ADD }, brain: [inClass(ADD)], lookBack: [look] };
    expect(brief(work)).toBe("addition practice class_topic");
    expect(brief({ ...work, workedToday: [ADD] })).toBe("old explore look_back");
    const checks = { brain: [firstLook(ADD)], lookBack: [look], checkedToday: true };
    expect(brief(checks)).toBe("old explore look_back");
    // A memory check that is due is more important.
    expect(brief({ ...checks, brain: [memoryCheck("mem"), firstLook(ADD)] })).toBe(
      "mem retention_check brain_order",
    );
  });
});

describe("after a round on a class topic today", () => {
  const two: Partial<All> = {
    classTopics: { MATH: ADD, ENG_HL: ENG },
    brain: [inClass(ADD), inClass(ENG, "ENG_HL"), memoryCheck("mem")],
    lookBack: [look],
  };
  it("the other class topic, then the due check, then looking back, then the class topic", () => {
    expect(brief(two)).toBe("addition practice class_topic");
    expect(brief({ ...two, workedToday: [ADD] })).toBe("english-reading practice class_topic");
    const both = { ...two, workedToday: [ADD, ENG] };
    expect(brief(both)).toBe("mem retention_check brain_order");
    const noCheck = { ...both, brain: two.brain!.slice(0, 2) };
    expect(brief(noCheck)).toBe("old explore look_back");
    expect(brief({ ...noCheck, lookBack: [] })).toBe("addition practice class_topic");
  });
});

it("every surface gives the same answer, and the child's view says nothing of the reason", () => {
  const f = { brain: [firstLook(ADD)], difficulties: [hard(DIV)], lookBack: [look] };
  const surfaces: Surface[] = ["home", "welcome", "mission", "subject"];
  expect(new Set(surfaces.map((s) => brief(f, s))).size).toBe(1);
  const view = JSON.stringify(childView(home(f)));
  expect(view).not.toMatch(/persistent|failed|"way"|look_back|detail|source|chosenBy/);
});
