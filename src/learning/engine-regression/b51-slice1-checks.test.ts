/**
 * Control cases for the A-B51-2 slice checks (b51-slice1-checks.ts). Each check is shown to pass
 * a record that keeps the approved behaviour (a positive control) and to catch a record that
 * breaks it (a negative control), so none can pass vacuously or by a mistake in the check.
 * Made-up records only; no number here is a rule.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES } from "@/learning/engine/rules";
import type { EngineEvent, EngineRequest } from "@/learning/engine/types";
import { journey as engineJourney, newTrace } from "@/learning/engine/policy";
import {
  ANOTHER_WAY,
  EXPLANATION_A,
  EXPLANATION_B,
  extraPracticeProblems,
  failedInterventionProblems,
  lessonDeliveries,
  objectiveAnswerCount,
  participationOf,
  sceneDeliveries,
  fullyRightProblems,
  NOTHING_TO_DO,
  oneDayProblems,
  parentWordProblems,
  participationProblems,
  reassuranceProblems,
  staleResumeProblems,
  type SliceChild,
  type SliceJourney,
  type SliceSitting,
} from "./b51-slice1-checks";

const DAY = 86_400_000;
const T0 = Date.UTC(2027, 2, 1, 7);
const at = (day: number, hour = 1) => T0 + (day - 1) * DAY + hour * 3_600_000;

let n = 0;
const journey = (o: Partial<SliceJourney> = {}): SliceJourney => ({
  id: `j${++n}`,
  skill: "FR6-COMPARE",
  focus: "WHOLE_NUMBER_THINKING",
  episode: 1,
  startedDay: 2,
  finishedAt: null,
  closedReason: null,
  referredAt: null,
  referredDay: null,
  confirmedDays: [],
  delivered: [],
  unreplayed: 0,
  requestUnfinished: false,
  ...o,
});
/** A journey that delivered A and B and ended with the grown-up request on `day`. */
const referred = (day: number, o: Partial<SliceJourney> = {}) =>
  journey({
    finishedAt: at(day),
    referredAt: at(day),
    referredDay: day,
    delivered: [
      { strategy: EXPLANATION_A, day: 2, level: "participation" },
      { strategy: EXPLANATION_B, day: 5, level: "participation" },
    ],
    ...o,
  });
const sitting = (o: Partial<SliceSitting> & { journeyId: string; day: number }): SliceSitting => ({
  id: `s${++n}`,
  skill: "FR6-COMPARE",
  startedAt: at(o.day),
  completed: true,
  extra: false,
  memoryOnly: false,
  scene: null,
  lesson: false,
  answers: 3,
  mainAnswers: 3,
  mainRight: 0,
  mainDetail: [],
  ...o,
  objectiveAnswers: o.objectiveAnswers ?? o.mainAnswers ?? 3,
});
const MIX = "WHOLE_NUMBER_THINKING";
/** A stored scene: `steps` frames moved through, `choices` of them with a choice made. */
const scene = (why: string, difficultyId: string, done: boolean) => ({
  why,
  difficultyId,
  steps: [{ frameId: "f1", choiceId: "c1" }],
  done,
});
/** A sitting's scene summary. */
const shown = (why: string, steps: number, choices: number, done = false) => ({
  why,
  difficultyId: "FR-001",
  steps,
  choices,
  done,
});
const child = (o: Partial<SliceChild>): SliceChild => ({
  name: "Marike",
  log: [],
  journeys: [],
  sittings: [],
  wrongDays: { "FR6-COMPARE": [1, 2] },
  parentPage: [],
  ...o,
});

describe("D1/G6: a failed intervention is not delivered again for the same target", () => {
  it("negative: a new episode (new journey id) on the same target delivers explanation A again", () => {
    const r = referred(19);
    const again = journey({
      episode: 2,
      startedDay: 33,
      delivered: [{ strategy: EXPLANATION_A, day: 33, level: "participation" }],
    });
    const out = failedInterventionProblems([child({ journeys: [r, again] })]);
    expect(out.problems).toHaveLength(1);
    expect(out.problems[0]).toMatch(/explanation-A@1 delivered \(participation\) again on day 33/);
    expect(out.examined).toHaveLength(1);
  });
  it("negative: 'another way' with a different scene id is the same strategy (F3)", () => {
    const r = referred(19);
    const again = journey({ episode: 2, startedDay: 33 });
    const plans = [
      { journeyId: r.id, day: 8, scene: scene("another-way", "FR-009", true) },
      { journeyId: again.id, day: 34, scene: scene("another-way", "FR-010", true) },
    ];
    r.delivered = sceneDeliveries(plans, r.id);
    again.delivered = sceneDeliveries(plans, again.id);
    expect(r.delivered).toEqual([{ strategy: ANOTHER_WAY, day: 8, level: "participation" }]);
    expect(failedInterventionProblems([child({ journeys: [r, again] })]).problems).toEqual([
      "Marike FR6-COMPARE (WHOLE_NUMBER_THINKING): another-way@1 delivered (participation) again on day 34 (journey episode 2) after it failed and the grown-up request on day 19",
    ]);
  });
  it("OQ328: a strategy only offered or read (no participation) in the referred journey is not an established failure", () => {
    const r = referred(19, {
      delivered: [
        { strategy: EXPLANATION_A, day: 2, level: "offered" },
        { strategy: EXPLANATION_B, day: 5, level: "exposure" },
      ],
    });
    const again = journey({
      episode: 2,
      startedDay: 33,
      delivered: [{ strategy: EXPLANATION_A, day: 33, level: "participation" }],
    });
    expect(failedInterventionProblems([child({ journeys: [r, again] })]).problems).toEqual([]);
  });
  it("OQ328: re-offering a failed strategy is a defect even if nothing is delivered", () => {
    const r = referred(19);
    const again = journey({
      episode: 2,
      startedDay: 33,
      delivered: [{ strategy: EXPLANATION_A, day: 33, level: "offered" }],
    });
    expect(failedInterventionProblems([child({ journeys: [r, again] })]).problems).toEqual([
      "Marike FR6-COMPARE (WHOLE_NUMBER_THINKING): explanation-A@1 offered again on day 33 (journey episode 2) after it failed and the grown-up request on day 19",
    ]);
  });
  it("not examined: a failed target that never came back (no later episode) examines nothing", () => {
    const out = failedInterventionProblems([child({ journeys: [referred(19)] })]);
    expect(out).toEqual({ problems: [], examined: [], notObservable: [] });
  });
  it("positive: a genuinely different approved strategy may follow", () => {
    const r = referred(19, {
      delivered: [{ strategy: EXPLANATION_A, day: 2, level: "participation" }],
    });
    const next = journey({
      episode: 2,
      startedDay: 33,
      delivered: [{ strategy: EXPLANATION_B, day: 33, level: "participation" }],
    });
    expect(failedInterventionProblems([child({ journeys: [r, next] })]).problems).toEqual([]);
  });
  it("positive: a different target (another focus on the skill) may use the same strategy", () => {
    const r = referred(19);
    const other = journey({
      focus: "skill-gap",
      startedDay: 33,
      delivered: [{ strategy: EXPLANATION_A, day: 33, level: "participation" }],
    });
    expect(failedInterventionProblems([child({ journeys: [r, other] })]).problems).toEqual([]);
  });
  it("positive: a genuinely new episode after a later 'can do it alone' may reuse it (recurrence)", () => {
    const r = referred(19);
    const fixed = journey({ episode: 2, startedDay: 33, confirmedDays: [36] });
    const recur = journey({
      episode: 3,
      startedDay: 60,
      delivered: [{ strategy: EXPLANATION_A, day: 60, level: "participation" }],
    });
    expect(failedInterventionProblems([child({ journeys: [r, fixed, recur] })]).problems).toEqual(
      [],
    );
  });
  it("not failed: a journey with no request for a grown-up, or with nothing delivered, is never a failed episode", () => {
    const stopped = journey({ finishedAt: at(4), delivered: [] });
    const notDelivered = referred(19, { delivered: [] });
    const again = journey({
      episode: 2,
      startedDay: 33,
      delivered: [{ strategy: EXPLANATION_A, day: 33, level: "participation" }],
    });
    const out = failedInterventionProblems([child({ journeys: [stopped, notDelivered, again] })]);
    expect(out.problems).toEqual([]);
    // Nothing failed, so nothing was examined: the run-level test reports it "not observable".
    expect(out.examined).toEqual([]);
  });
});

describe("D3: no stale parallel journey resume", () => {
  it("negative: a second journey on the skill, open at the request, teaches again later", () => {
    const r = referred(19, { skill: "FR6-ADDSUB", focus: "ADDS_TOPS_AND_BOTTOMS" });
    const other = journey({ skill: "FR6-ADDSUB", focus: "NO_COMMON_DENOMINATOR", startedDay: 2 });
    const out = staleResumeProblems([
      child({
        journeys: [r, other],
        sittings: [sitting({ journeyId: other.id, skill: "FR6-ADDSUB", day: 33 })],
      }),
    ]);
    expect(out.problems).toEqual([
      "Marike FR6-ADDSUB (NO_COMMON_DENOMINATOR): open at the grown-up request on day 19, resumed on day 33",
    ]);
  });
  it("positive: a due memory check in it (no scene) stays available (open question 323)", () => {
    const r = referred(19);
    const other = journey({ focus: "skill-gap", startedDay: 2 });
    const memory = sitting({ journeyId: other.id, day: 23, memoryOnly: true });
    expect(
      staleResumeProblems([child({ journeys: [r, other], sittings: [memory] })]).problems,
    ).toEqual([]);
  });
  it("negative: a 'memory check' that shows a scene is teaching, not a memory check", () => {
    const r = referred(19);
    const other = journey({ focus: "skill-gap", startedDay: 2 });
    const memory = sitting({
      journeyId: other.id,
      day: 23,
      memoryOnly: true,
      scene: { why: "another-way", difficultyId: "FR-009", steps: 2, choices: 1, done: true },
    });
    expect(
      staleResumeProblems([child({ journeys: [r, other], sittings: [memory] })]).problems,
    ).toHaveLength(1);
  });
  it("positive: a journey started after the request, or finished before it, is not stale", () => {
    const r = referred(19);
    const before = journey({ focus: "skill-gap", startedDay: 2, finishedAt: at(10) });
    const after = journey({ focus: "skill-gap", episode: 2, startedDay: 40 });
    const out = staleResumeProblems([
      child({
        journeys: [r, before, after],
        sittings: [sitting({ journeyId: after.id, day: 40 })],
      }),
    ]);
    expect(out.problems).toEqual([]);
    // No journey on the skill was open at the request: nothing examined (F4).
    expect(out.examined).toEqual([]);
  });
  it("not stale: a journey started the same day, after the request, was not open at it", () => {
    const r = referred(19);
    const later = journey({ focus: "skill-gap", startedDay: 19 });
    const s = sitting({ journeyId: later.id, day: 19, startedAt: at(19, 2) });
    const out = staleResumeProblems([child({ journeys: [r, later], sittings: [s] })]);
    expect(out).toEqual({ problems: [], examined: [], notObservable: [] });
  });
  it("negative: teaching later the same day as the request counts", () => {
    const r = referred(19);
    const other = journey({ focus: "skill-gap", startedDay: 2 });
    const s = sitting({ journeyId: other.id, day: 19, startedAt: at(19, 2) });
    expect(staleResumeProblems([child({ journeys: [r, other], sittings: [s] })]).problems).toEqual([
      "Marike FR6-COMPARE (skill-gap): open at the grown-up request on day 19, resumed on day 19",
    ]);
  });
});

describe("D3: extra practice never replays an intervention", () => {
  it("positive: questions only", () => {
    const j = journey();
    const out = extraPracticeProblems([
      child({ journeys: [j], sittings: [sitting({ journeyId: j.id, day: 3, extra: true })] }),
    ]);
    expect(out).toEqual({
      problems: [],
      examined: ["Marike FR6-COMPARE day 3"],
      notObservable: [],
    });
  });
  it("negative: a scene or a lesson in extra practice", () => {
    const j = journey();
    const scene = { why: "lesson", difficultyId: "FR-001", steps: 1, choices: 0, done: true };
    const out = extraPracticeProblems([
      child({
        journeys: [j],
        sittings: [
          sitting({ journeyId: j.id, day: 3, extra: true, scene }),
          sitting({ journeyId: j.id, day: 4, extra: true, lesson: true }),
        ],
      }),
    ]);
    expect(out.problems).toHaveLength(2);
  });
});

describe("the one-day witness", () => {
  it("negative: a request on the first day a difficulty was observed", () => {
    const out = oneDayProblems([
      child({ journeys: [referred(3)], wrongDays: { "FR6-COMPARE": [3, 4] } }),
    ]);
    expect(out.problems).toHaveLength(1);
  });
  it("positive: the request comes on a later day", () => {
    const out = oneDayProblems([
      child({ journeys: [referred(3)], wrongDays: { "FR6-COMPARE": [2, 3] } }),
    ]);
    expect(out).toMatchObject({ problems: [], examined: [expect.any(String)] });
  });
});

describe("B8/Q11: no request straight after a fully right sitting", () => {
  // OQ330 (FD-0078): anchored to the requesting journey's preceding relevant sitting; later
  // genuinely relevant evidence across journeys may justify the request, nothing else does.
  // One stored answer on the main skill, as the approved rule reads it (misconceptionFindings).
  const wrong = (
    day: number,
    mixUp: string | null,
    o: { helped?: boolean; item?: string; tap?: boolean } = {},
  ) => ({
    right: false,
    mixUp,
    helped: o.helped ?? false,
    itemId: o.item ?? "kind-1",
    category: "conceptual" as const,
    notSure: false,
    multipleChoice: o.tap ?? false,
    at: at(day, 2),
  });
  const b8 = (later: SliceSitting[]) => {
    const r = referred(9);
    const other = journey({ focus: "skill-gap", startedDay: 2 });
    const full = sitting({ journeyId: r.id, day: 6, startedAt: at(6, 0), mainRight: 3 });
    return fullyRightProblems([
      child({
        journeys: [r, other],
        sittings: [full, ...later.map((s) => ({ ...s, journeyId: other.id }))],
      }),
    ]).problems;
  };
  const on = (d: number, detail: SliceSitting["mainDetail"], skill = "FR6-COMPARE") =>
    sitting({ journeyId: "x", day: d, skill, mainDetail: detail });
  it("OQ330 negative: a later wrong sitting in another journey with no relevant evidence keeps the safeguard", () => {
    expect(
      b8([sitting({ journeyId: "x", day: 7, startedAt: at(7, 0), mainRight: 0 })]),
    ).toHaveLength(1);
  });
  it("OQ330 negative: unrelated errors on another skill keep the safeguard", () => {
    const s7 = on(7, [wrong(7, MIX), wrong(7, MIX, { item: "kind-2" })], "FR6-ADDSUB");
    const s8 = on(8, [wrong(8, MIX), wrong(8, MIX, { item: "kind-2" })], "FR6-ADDSUB");
    expect(b8([s7, s8])).toHaveLength(1);
  });
  it("OQ330 negative: a competing error (a different mix-up), a helped answer or a single ambiguous answer keeps the safeguard", () => {
    const other = (d: number) =>
      on(d, [
        wrong(d, "DENOMINATOR_BIGGER_IS_BIGGER"),
        wrong(d, MIX, { helped: true, item: "kind-2" }),
      ]);
    expect(b8([other(7), other(8)])).toHaveLength(1);
    expect(b8([on(7, [wrong(7, null)])])).toHaveLength(1);
    expect(b8([on(7, [wrong(7, MIX)])])).toHaveLength(1);
  });
  it("OQ330 negative: the same mix-up on two days but one kind of question (or taps only) is not 'likely' under the approved rule", () => {
    // RULES.misconception needs two kinds of question; taps alone need three times.
    expect(b8([on(7, [wrong(7, MIX)]), on(8, [wrong(8, MIX)])])).toHaveLength(1);
    const tap = (d: number, item: string) => wrong(d, MIX, { tap: true, item });
    expect(b8([on(7, [tap(7, "kind-1")]), on(8, [tap(8, "kind-2")])])).toHaveLength(1);
  });
  it("OQ330 control: later genuinely relevant evidence (the same mix-up, unhelped, 'likely' under the approved rule) may justify the request", () => {
    const s7 = on(7, [wrong(7, MIX, { item: "kind-1" })]);
    const s8 = on(8, [wrong(8, MIX, { item: "kind-2" })]);
    expect(b8([s7, s8])).toEqual([]);
    // Evidence after the request does not count (time order).
    expect(
      b8([
        on(10, [wrong(10, MIX, { item: "kind-1" })]),
        on(11, [wrong(11, MIX, { item: "kind-2" })]),
      ]),
    ).toHaveLength(1);
  });
  it("negative: 3/3 on the main skill, then the request", () => {
    const r = referred(6);
    const s = sitting({ journeyId: r.id, day: 6, startedAt: at(6, 0), mainRight: 3 });
    expect(fullyRightProblems([child({ journeys: [r], sittings: [s] })]).problems).toHaveLength(1);
  });
  it("positive: the sitting before the request had a wrong main-skill answer", () => {
    const r = referred(6);
    const s = sitting({ journeyId: r.id, day: 6, startedAt: at(6, 0), mainRight: 2 });
    expect(fullyRightProblems([child({ journeys: [r], sittings: [s] })])).toMatchObject({
      problems: [],
      examined: [expect.any(String)],
    });
  });
  it("read per skill: right answers on another skill do not make a sitting fully right", () => {
    const r = referred(6);
    const s = sitting({
      journeyId: r.id,
      day: 6,
      startedAt: at(6, 0),
      answers: 3,
      mainAnswers: 1,
      mainRight: 0,
    });
    expect(fullyRightProblems([child({ journeys: [r], sittings: [s] })]).problems).toEqual([]);
  });
  it("negative: 3/3, then a sitting with no main-skill answer (a lesson), then the request (F6)", () => {
    const r = referred(6);
    const full = sitting({ journeyId: r.id, day: 6, startedAt: at(6, 0), mainRight: 3 });
    const empty = sitting({
      journeyId: r.id,
      day: 6,
      startedAt: at(6, 0.5),
      answers: 0,
      mainAnswers: 0,
    });
    expect(
      fullyRightProblems([child({ journeys: [r], sittings: [full, empty] })]).problems,
    ).toHaveLength(1);
  });
});

describe("G8: participation (founder decision, 24 December 2026)", () => {
  it("a 'lesson read' tap alone is exposure, not participation", () => {
    expect(participationOf({ objectiveAnswers: 0, scene: null })).toBe("exposure");
    const j = journey();
    const s = sitting({ journeyId: j.id, day: 4, answers: 0, mainAnswers: 0 });
    expect(participationProblems([child({ journeys: [j], sittings: [s] })]).problems).toHaveLength(
      1,
    );
  });
  it("answers only on another skill (an earlier skill, no step back to it) are not participation", () => {
    const j = journey();
    const s = sitting({ journeyId: j.id, day: 4, answers: 3, mainAnswers: 0, objectiveAnswers: 0 });
    expect(participationProblems([child({ journeys: [j], sittings: [s] })]).problems).toHaveLength(
      1,
    );
    const on = (...skills: string[]) => skills.map((skill) => ({ skill, form: null }));
    const adding = { skill: "FR6-ADDSUB", focus: "ADDS_TOPS_AND_BOTTOMS" };
    expect(
      objectiveAnswerCount(on("FR5-ADDSUB", "FR5-ADDSUB"), { ...adding, stepBackSkill: null }),
    ).toBe(0);
    // The earlier skill a step back teaches is that sitting's objective.
    const back = { ...adding, stepBackSkill: "FR5-ADDSUB" };
    expect(objectiveAnswerCount(on("FR5-ADDSUB", "FR6-ADDSUB"), back)).toBe(2);
    expect(objectiveAnswerCount(on("FR4-X", "FR6-ADDSUB"), back)).toBe(1);
    // OQ343: a related skill's question that can show the mix-up taught, and controls.
    const mixed = [{ skill: "FR6-MIXED", form: "mixed-add-sub" }];
    expect(objectiveAnswerCount(mixed, back)).toBe(1);
    expect(objectiveAnswerCount(mixed, { ...back, focus: null })).toBe(0);
    expect(objectiveAnswerCount([{ skill: "FR6-MIXED", form: "mixed-compare" }], back)).toBe(0);
  });
  it("a scene shown but untouched, or moved through with no choice, is not participation", () => {
    expect(participationOf({ objectiveAnswers: 0, scene: shown("lesson", 0, 0) })).toBe("exposure");
    expect(participationOf({ objectiveAnswers: 0, scene: shown("lesson", 4, 0, true) })).toBe(
      "exposure",
    );
  });
  it("an answered question, or a choice the scene asked for, is participation", () => {
    expect(participationOf({ objectiveAnswers: 1, scene: null })).toBe("participation");
    expect(participationOf({ objectiveAnswers: 0, scene: shown("another-way", 3, 1) })).toBe(
      "participation",
    );
    const j = journey();
    const out = participationProblems([
      child({
        journeys: [j],
        sittings: [
          sitting({ journeyId: j.id, day: 4 }),
          sitting({
            journeyId: j.id,
            day: 5,
            answers: 0,
            mainAnswers: 0,
            scene: shown("lesson", 3, 2, true),
          }),
        ],
      }),
    ]);
    expect(out.problems).toEqual([]);
    expect(out.examined).toHaveLength(2);
  });
  it("participation is never understanding: the check's only outcomes are exposure or participation", () => {
    const kinds = new Set(
      [0, 1].flatMap((answers) =>
        [null, shown("lesson", 2, 1)].map((sc) =>
          participationOf({ objectiveAnswers: answers, scene: sc }),
        ),
      ),
    );
    expect([...kinds].sort()).toEqual(["exposure", "participation"]);
  });
});

describe("delivered interventions (spec 0.9.1), from constructed records", () => {
  const rules = ENGINE_RULES;
  /** Drive the engine with wrong answers until it asks for its first lesson. */
  function untilFirstLesson() {
    const gen = engineJourney(MIX, rules, newTrace(), {});
    const events: EngineEvent[] = [];
    let step = gen.next();
    for (let guard = 0; guard < 200 && !step.done; guard++) {
      const req: EngineRequest = step.value;
      if (req.type === "session" && req.kind === "lesson") return { events, method: req.method };
      const ev: EngineEvent =
        req.type === "visit"
          ? { type: "visit", day: 0 }
          : req.type === "ask"
            ? {
                type: "ask",
                answer: {
                  correct: false,
                  notSure: false,
                  misconception: MIX,
                  form: "compare",
                  category: "conceptual",
                },
              }
            : req.type === "help-again"
              ? { type: "help-again", correct: false }
              : { type: "session" };
      events.push(ev);
      step = gen.next(ev);
    }
    throw new Error("the engine never asked for a lesson");
  }
  const toDay = (d: number) => d + 1;
  /** Drive the engine with wrong answers until the journey ends (it asks for a grown-up). */
  function untilEnd() {
    const gen = engineJourney(MIX, rules, newTrace(), {});
    const events: EngineEvent[] = [];
    let step = gen.next();
    let day = -1;
    for (let guard = 0; guard < 5000 && !step.done; guard++) {
      const req: EngineRequest = step.value;
      const ev: EngineEvent =
        req.type === "visit"
          ? { type: "visit", day: (day = Math.max(day + 1, req.notBefore ?? 0)) }
          : req.type === "ask"
            ? {
                type: "ask",
                answer: {
                  correct: false,
                  notSure: false,
                  misconception: MIX,
                  form: "compare",
                  category: "conceptual",
                },
              }
            : req.type === "help-again"
              ? { type: "help-again", correct: false }
              : { type: "session" };
      events.push(ev);
      step = gen.next(ev);
    }
    if (!step.done) throw new Error("the journey never ended");
    return events;
  }
  it("a lesson asked for but not read is only offered, never delivered (OQ328)", () => {
    const { events } = untilFirstLesson();
    expect(lessonDeliveries(MIX, rules, {}, events, null, toDay)).toEqual({
      delivered: [{ strategy: EXPLANATION_A, day: 1, level: "offered" }],
      unreplayed: 0,
      eventIndex: [-1],
    });
  });
  it("a lesson read (its 'session' reply) is exposure only: a lesson-read tap never establishes delivery (OQ328)", () => {
    const { events, method } = untilFirstLesson();
    expect(method).toBe("A");
    expect(lessonDeliveries(MIX, rules, {}, [...events, { type: "session" }], null, toDay)).toEqual(
      {
        delivered: [{ strategy: EXPLANATION_A, day: 1, level: "exposure" }],
        unreplayed: 0,
        // The read is the last event: the caller finds its sitting by session from here.
        eventIndex: [events.length],
      },
    );
  });
  it("events after the journey ended are counted, never dropped silently", () => {
    const events = untilEnd();
    const all = lessonDeliveries(MIX, rules, {}, events, null, toDay);
    expect(all.unreplayed).toBe(0);
    expect(all.delivered.length).toBeGreaterThan(0);
    const extra = lessonDeliveries(MIX, rules, {}, [...events, { type: "session" }], null, toDay);
    expect(extra.unreplayed).toBe(1);
    expect(extra.delivered).toEqual(all.delivered);
  });
  it("a request for a grown-up with no finish time is never skipped silently", () => {
    const kids = [child({ journeys: [journey({ requestUnfinished: true })] })];
    for (const check of [
      failedInterventionProblems,
      staleResumeProblems,
      oneDayProblems,
      fullyRightProblems,
    ])
      // F2: kept apart, never a confirmed defect.
      expect(check(kids), check.name).toMatchObject({
        problems: [],
        notObservable: [
          "Marike FR6-COMPARE (WHOLE_NUMBER_THINKING): a request for a grown-up with no finish time: NOT OBSERVABLE",
        ],
      });
  });
  it("a journey with events not replayed makes D1 fail as not observable", () => {
    const out = failedInterventionProblems([child({ journeys: [journey({ unreplayed: 1 })] })]);
    expect(out.problems).toEqual([]);
    expect(out.notObservable).toHaveLength(1);
    expect(out.notObservable[0]).toMatch(/not replayed: its deliveries are NOT OBSERVABLE/);
  });
  it("a scene started but not finished is only offered; finished with a choice, participation", () => {
    expect(
      sceneDeliveries(
        [{ journeyId: "j", day: 3, scene: scene("another-way", "FR-009", false) }],
        "j",
      ),
    ).toEqual([{ strategy: ANOTHER_WAY, day: 3, level: "offered" }]);
    expect(
      sceneDeliveries(
        [
          {
            journeyId: "j",
            day: 3,
            scene: {
              ...scene("another-way", "FR-009", true),
              steps: [{ frameId: "f1", choiceId: null }],
            },
          },
        ],
        "j",
      ),
    ).toEqual([{ strategy: ANOTHER_WAY, day: 3, level: "exposure" }]);
    expect(
      sceneDeliveries(
        [{ journeyId: "j", day: 3, scene: scene("another-way", "FR-009", true) }],
        "j",
      ),
    ).toEqual([{ strategy: ANOTHER_WAY, day: 3, level: "participation" }]);
    // The lesson scene is explanation A itself, counted from the lesson, not twice.
    expect(
      sceneDeliveries([{ journeyId: "j", day: 3, scene: scene("lesson", "FR-001", true) }], "j"),
    ).toEqual([]);
  });
});

describe("D5/AC9 and the parent words", () => {
  it("negative: a heads-up and 'Nothing for you to do now' for the same journey", () => {
    const j = journey();
    const page = [{ journeyId: j.id, text: NOTHING_TO_DO, nothingToDo: true, headsUp: true }];
    expect(reassuranceProblems([child({ journeys: [j], parentPage: page })]).problems).toHaveLength(
      1,
    );
  });
  it("positive: a heads-up with no 'nothing to do' line; a quiet journey may say it", () => {
    const j = journey();
    const k = journey({ focus: "skill-gap" });
    const page = [
      { journeyId: j.id, text: "heads-up", nothingToDo: false, headsUp: true },
      { journeyId: k.id, text: NOTHING_TO_DO, nothingToDo: true, headsUp: false },
    ];
    expect(reassuranceProblems([child({ journeys: [j, k], parentPage: page })])).toEqual({
      problems: [],
      examined: ["Marike FR6-COMPARE"],
      notObservable: [],
    });
  });
  it("banned words are caught; plain wording passes", () => {
    for (const bad of ["Neo has mastered this", "She is struggling", "80% right", "diagnosed"])
      expect(
        parentWordProblems([
          child({
            parentPage: [{ journeyId: "x", text: bad, nothingToDo: false, headsUp: false }],
          }),
        ]).problems,
        bad,
      ).toHaveLength(1);
    expect(
      parentWordProblems([
        child({
          parentPage: [
            {
              journeyId: "x",
              text: "Neo can now do this alone. We will check again in a week.",
              nothingToDo: false,
              headsUp: false,
            },
          ],
        }),
      ]).problems,
    ).toEqual([]);
  });
});
