/**
 * A-B51-3 step 10: each approved D3 and D5 check catches the fault it is for, and passes the
 * approved behaviour beside it (small made-up records; no database, no simulated month).
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  B51_CHECKS,
  closuresKept,
  answersKept,
  headsUpNeedsConsent,
  lessonsAloneIn,
  needsHelp,
  updateNeedsConsent,
  deliveredNotIntended,
  failedNotRepeated,
  genuinelyFailed,
  headsUpShown,
  memoryChecksValid,
  missedRequests,
  noRepeatedCycle,
  noUnsupportedDiagnosis,
  renderedReassurance,
  type B51Child,
  type JourneyRecord,
  type RenderedBox,
} from "./b51-d3-d5";
import {
  EXPLANATION_A,
  EXPLANATION_B,
  NOTHING_TO_DO,
  type SliceChild,
  type SliceJourney,
  type SliceSitting,
} from "./b51-slice1-checks";
import { parentUpdateWords } from "@/learning/engine/b51/parent-update-words";

const at = (day: number) => day * 1000;
const took = (strategy: string, day: number) => ({
  strategy,
  day,
  level: "participation" as const,
});
const journey = (x: Partial<SliceJourney> = {}) =>
  ({
    id: "j1",
    skill: "S",
    focus: "MIX",
    episode: 1,
    startedDay: 1,
    finishedAt: null,
    referredDay: null,
    referredAt: null,
    confirmedDays: [],
    delivered: [],
    unreplayed: 0,
    ...x,
  }) as unknown as SliceJourney;
const asked = (x: Partial<SliceJourney> = {}) =>
  journey({
    referredDay: 20,
    referredAt: at(20),
    finishedAt: at(20),
    delivered: [took(EXPLANATION_A, 2), took(EXPLANATION_B, 9)],
    ...x,
  });
const sitting = (x: Partial<SliceSitting> = {}) =>
  ({
    id: "s",
    journeyId: "j1",
    skill: "S",
    day: 1,
    startedAt: at(1),
    extra: false,
    lesson: false,
    scene: null,
    memoryOnly: false,
    mainDetail: [],
    ...x,
  }) as unknown as SliceSitting;
const record = (x: Partial<JourneyRecord> = {}): JourneyRecord => ({
  id: "j1",
  open: false,
  types: ["ask"],
  askIds: ["a"],
  sittingAnswerIds: ["a"],
  decisionDays: [],
  basis: "mix-up",
  notImprovingDays: [],
  ...x,
});
const box = (x: Partial<RenderedBox> = {}): RenderedBox => ({
  journeyId: "j1",
  skill: "S",
  b51: true,
  text: "adds the tops and the bottoms",
  did: [],
  ruleSaysNothingToDo: false,
  ...x,
});
const kid = (
  journeys: SliceJourney[],
  sittings: SliceSitting[] = [],
  x: Partial<B51Child> = {},
): B51Child => ({
  child: { name: "Zed", journeys, sittings, wrongDays: {} } as unknown as SliceChild,
  records: new Map(journeys.map((j) => [j.id, record({ id: j.id })])),
  lessonsAlone: [],
  boxes: [],
  headsUps: [],
  boxesWithoutConsent: [],
  mixUpWords: [
    { code: "MIX", text: "adds the tops and the bottoms" },
    { code: "OTHER", text: "thinks bigger numbers mean bigger fractions" },
  ],
  ...x,
});

describe("D3: only genuinely failed teaching counts as failed", () => {
  it("offered or only read never fails; taken part in without progress does", () => {
    const j = asked({
      delivered: [{ strategy: EXPLANATION_A, day: 2, level: "exposure" }, took(EXPLANATION_B, 9)],
    });
    expect([...genuinelyFailed(j)]).toEqual([EXPLANATION_B]);
  });

  it("a strategy that led to 'can do it alone' earlier in the journey is kept", () => {
    const j = asked({ confirmedDays: [6] });
    expect([...genuinelyFailed(j)]).toEqual([EXPLANATION_B]);
    const again = kid([j, journey({ id: "j2", episode: 2, delivered: [took(EXPLANATION_A, 30)] })]);
    expect(failedNotRepeated([again]).problems).toEqual([]);
  });

  it("failed teaching given or offered again on the target is caught", () => {
    for (const level of ["participation", "exposure", "offered"] as const) {
      const later = journey({
        id: "j2",
        episode: 2,
        delivered: [{ strategy: EXPLANATION_A, day: 40, level }],
      });
      expect(failedNotRepeated([kid([asked(), later])]).problems).toHaveLength(1);
    }
  });

  it("another target, or a genuine recurrence after 'can do it alone', may use it", () => {
    const other = journey({
      id: "j2",
      episode: 2,
      focus: "OTHER",
      delivered: [took(EXPLANATION_A, 30)],
    });
    const recovered = journey({ id: "j3", episode: 2, confirmedDays: [30] });
    const back = journey({ id: "j4", episode: 3, delivered: [took(EXPLANATION_A, 40)] });
    expect(failedNotRepeated([kid([asked(), other, recovered, back])]).problems).toEqual([]);
  });

  it("no request in the run examines nothing (so the suite fails it, never passes it)", () => {
    expect(failedNotRepeated([kid([journey()])]).examined).toEqual([]);
  });

  it("a request with nothing after it examines nothing: no check may pass on it", () => {
    for (const check of [failedNotRepeated, noRepeatedCycle, closuresKept, memoryChecksValid])
      expect(check([kid([asked()])]).examined, check.name).toEqual([]);
  });

  it("a 'not improving' review with no request is a failure too", () => {
    const first = journey({ delivered: [took(EXPLANATION_A, 2)] });
    const again = journey({ id: "j2", episode: 2, delivered: [took(EXPLANATION_A, 40)] });
    const k = (notImprovingDays: number[]) =>
      kid([first, again], [], {
        records: new Map([["j1", record({ notImprovingDays })]]),
      });
    expect(failedNotRepeated([k([12])]).problems).toHaveLength(1);
    expect(failedNotRepeated([k([])]).problems).toEqual([]);
    // It then did it alone in the same journey: a real recurrence later may use A again.
    const alone = { ...first, confirmedDays: [20] };
    const records = new Map([["j1", record({ notImprovingDays: [12] })]]);
    expect(failedNotRepeated([kid([alone, again], [], { records })]).problems).toEqual([]);
    // Doing it alone BEFORE the teaching that failed lifts nothing.
    const before = journey({ delivered: [took(EXPLANATION_A, 10)], confirmedDays: [8] });
    expect(failedNotRepeated([kid([before, again], [], { records })]).problems).toHaveLength(1);
  });

  it("failed teaching given again in a lesson outside a journey is caught", () => {
    const alone = (strategy: string, day: number, skill = "S") =>
      failedNotRepeated([kid([asked()], [], { lessonsAlone: [{ skill, strategy, day }] })])
        .problems;
    expect(alone(EXPLANATION_A, 30)).toHaveLength(1);
    expect(alone("another-way@1", 30)).toEqual([]);
    expect(alone(EXPLANATION_A, 10)).toEqual([]);
    expect(alone(EXPLANATION_A, 30, "OTHER")).toEqual([]);
    expect(
      lessonsAloneIn(["day 5: lesson FR6-ADDSUB (explanation 2, x)", "day 6: practice"]),
    ).toEqual([{ day: 5, skill: "FR6-ADDSUB", strategy: EXPLANATION_B }]);
  });
});

describe("D3 companion: no automatic repeat of the unsuccessful cycle", () => {
  const second = (delivered: SliceJourney["delivered"]) =>
    asked({ id: "j2", episode: 2, referredDay: 40, referredAt: at(40), delivered });
  it("a second request with no different teaching is caught; with it, allowed", () => {
    expect(noRepeatedCycle([kid([asked(), second([])])]).problems).toHaveLength(1);
    expect(noRepeatedCycle([kid([asked(), second([took("another-way@1", 30)])])]).problems).toEqual(
      [],
    );
  });
});

describe("D3: missed requests, from the child and the answers alone", () => {
  const month = (right: boolean) =>
    Array.from({ length: 21 }, (_, i) =>
      sitting({
        id: `s${i}`,
        day: i + 1,
        mainDetail: [{ at: at(i), right, helped: false }] as unknown as SliceSitting["mainDetail"],
      }),
    );
  it("a child built to need a grown-up, never referred, is caught", () => {
    const any = [{ name: "Zed", mixUp: null }];
    expect(missedRequests([kid([journey()])], any).problems).toHaveLength(1);
    expect(missedRequests([kid([asked()])], any).problems).toEqual([]);
  });
  it("a request about another mix-up does not count for the one nothing fixes", () => {
    const built = needsHelp([{ name: "Zed", gap: { MIX: null, OTHER: ["x"] } }], []);
    expect(built).toEqual([{ name: "Zed", mixUp: "MIX" }]);
    expect(missedRequests([kid([asked()])], built).problems).toEqual([]);
    expect(missedRequests([kid([asked({ focus: "OTHER" })])], built).problems).toHaveLength(1);
  });
  it("any child still stuck after the whole teaching window is caught", () => {
    expect(missedRequests([kid([journey()], month(false))], []).problems).toHaveLength(1);
    expect(missedRequests([kid([journey()], month(true))], []).problems).toEqual([]);
    expect(missedRequests([kid([asked()], month(false))], []).problems).toEqual([]);
  });
});

describe("D3: closures keep the history", () => {
  const other = journey({ id: "j2" });
  const open = [sitting({ journeyId: "j2" })];
  const withRecord = (r: Partial<JourneyRecord>) =>
    kid([asked(), other], [...open], {
      records: new Map([
        ["j1", record()],
        ["j2", record({ id: "j2", ...r })],
      ]),
    });
  it("closed, or marked to close, passes; left open is caught", () => {
    expect(closuresKept([withRecord({ types: ["ask", "closed"] })]).problems).toEqual([]);
    expect(closuresKept([withRecord({ types: ["ask", "closing"] })]).problems).toHaveLength(1);
    const waiting = kid([asked(), journey({ id: "j2", confirmedDays: [15] })], open, {
      records: new Map([
        ["j1", record()],
        ["j2", record({ id: "j2", types: ["ask", "closing"] })],
      ]),
    });
    expect(closuresKept([waiting]).problems).toEqual([]);
    waiting.records.get("j2")!.decisionDays = [25];
    expect(closuresKept([waiting]).problems).toHaveLength(1);
    expect(closuresKept([withRecord({ types: ["ask"] })]).problems).toHaveLength(1);
  });
  it("a sitting opened on a closed journey is caught, even with nothing added to its record", () => {
    const k = (x: Partial<SliceSitting>) => {
      const c = withRecord({ types: ["ask", "closed"] });
      c.child.sittings.push(sitting({ journeyId: "j2", day: 25, startedAt: at(25), ...x }));
      return closuresKept([c]).problems;
    };
    expect(k({})).toHaveLength(1);
    expect(k({ extra: true })).toEqual([]);
  });
  it("a lost or moved answer, and anything stored after closing, are caught", () => {
    expect(
      closuresKept([withRecord({ types: ["ask", "closed"], sittingAnswerIds: ["a", "b"] })])
        .problems,
    ).toHaveLength(1);
    expect(closuresKept([withRecord({ types: ["closed", "ask"] })]).problems).toHaveLength(1);
    expect(
      closuresKept([withRecord({ types: ["ask", "closed"], decisionDays: [25] })]).problems,
    ).toHaveLength(1);
  });
});

it("D3: a lost or moved answer of the asking journey is caught", () => {
  const k = (x: Partial<JourneyRecord>) =>
    answersKept([kid([asked()], [], { records: new Map([["j1", record(x)]]) })]).problems;
  expect(k({})).toEqual([]);
  expect(k({ sittingAnswerIds: ["b", "a"] })).toHaveLength(1);
});

describe("D3: memory checks after a request", () => {
  const other = journey({ id: "j2", confirmedDays: [15] });
  const check = (x: Partial<SliceSitting>) =>
    memoryChecksValid([
      kid(
        [asked(), other],
        [sitting({ journeyId: "j2", memoryOnly: true, day: 23, startedAt: at(23), ...x })],
      ),
    ]).problems;
  it("due and with no teaching passes; too early, or with a scene, is caught", () => {
    expect(check({})).toEqual([]);
    expect(check({ day: 21, startedAt: at(21) })).toHaveLength(1);
    expect(check({ scene: {} as SliceSitting["scene"] })).toHaveLength(1);
  });
});

describe("D5: read from the rendered page", () => {
  it("the reassurance line is caught even when the shared rule agrees with the page", () => {
    const wrongTogether = box({ text: NOTHING_TO_DO, ruleSaysNothingToDo: true });
    expect(renderedReassurance([kid([], [], { boxes: [wrongTogether] })]).problems).toHaveLength(1);
    const ruleDrifts = box({ ruleSaysNothingToDo: true });
    expect(renderedReassurance([kid([], [], { boxes: [ruleDrifts] })]).problems).toHaveLength(1);
    expect(renderedReassurance([kid([], [], { boxes: [box()] })]).problems).toEqual([]);
  });

  it("teaching listed but not taken part in, or left out, is caught", () => {
    const w = parentUpdateWords("en");
    const j = journey({
      delivered: [took(EXPLANATION_A, 2), { strategy: EXPLANATION_B, day: 9, level: "offered" }],
    });
    const did = (xs: string[] | null) =>
      deliveredNotIntended([kid([j], [], { boxes: [box({ did: xs })] })]).problems;
    expect(did([w.did["explanation-A"]("Zed")])).toEqual([]);
    expect(did([w.did["explanation-A"]("Zed"), w.did["explanation-B"]("Zed")])).toHaveLength(1);
    expect(did([w.didNothingYet("Zed")])).toHaveLength(1);
    expect(did(null)).toHaveLength(1);
  });

  it("a heads-up missing from the page is caught", () => {
    const h = [{ journeyId: "j1", words: ["Zed is finding this hard."] }];
    expect(headsUpShown([kid([], [], { headsUps: h, boxes: [box()] })]).problems).toHaveLength(1);
    const shown = box({ text: "x Zed is finding this hard. y" });
    expect(headsUpShown([kid([], [], { headsUps: h, boxes: [shown] })]).problems).toEqual([]);
  });

  it("an update or a heads-up after consent is withdrawn is caught", () => {
    const x = {
      headsUps: [{ journeyId: "j1", words: ["Heads-up."] }],
      boxes: [box({ did: ["x"] })],
    };
    const after = (b: RenderedBox) => {
      const kids = [kid([], [], { ...x, boxesWithoutConsent: [b] })];
      return [...updateNeedsConsent(kids).problems, ...headsUpNeedsConsent(kids).problems];
    };
    expect(after(box({ did: null }))).toEqual([]);
    expect(after(box({ did: ["x"] }))).toHaveLength(1);
    expect(after(box({ did: null, text: "Heads-up." }))).toHaveLength(1);
  });

  it("a skill gap that names a mix-up, and a journey naming another one, are caught", () => {
    const named = (focus: string, text: string) =>
      noUnsupportedDiagnosis([kid([journey({ focus })], [], { boxes: [box({ text })] })]).problems;
    expect(named("MIX", "adds the tops and the bottoms")).toEqual([]);
    expect(named("skill-gap", "we do not know why yet")).toEqual([]);
    expect(named("skill-gap", "adds the tops and the bottoms")).toHaveLength(1);
    expect(
      named("MIX", "adds the tops and the bottoms; thinks bigger numbers mean bigger fractions"),
    ).toHaveLength(1);
  });

  it("question 300: a request never names a mix-up the child stopped showing as today's", () => {
    const detail = (mixUp: string | null) => Array.from({ length: 6 }, () => ({ mixUp }));
    const page = (x: Partial<SliceJourney>, shows: string | null, text: string) => {
      const s = sitting({ day: 12, mainDetail: detail(shows) as SliceSitting["mainDetail"] });
      return noUnsupportedDiagnosis([kid([asked(x)], [s], { boxes: [box({ text })] })]).problems;
    };
    const old = "Adds the tops and the bottoms";
    const both = `At first it was this: ${old}. Now: thinks bigger numbers mean bigger fractions`;
    const now = { requestMixUp: { first: "MIX", now: "OTHER" } };
    expect(page({}, "MIX", old)).toEqual([]);
    expect(page({}, "OTHER", old)).toHaveLength(1); // the fault of 25 December 2026
    expect(page(now, "OTHER", both)).toEqual([]);
    expect(page(now, "OTHER", old)).toHaveLength(1); // recorded, but the parent is not told
    // Still shown, called no longer shown; and the answers do not show the one it names.
    expect(page(now, "MIX", both)).toHaveLength(2);
    // Six answers that show no mix-up: naming another one is an unsupported diagnosis.
    expect(page(now, null, both)).toHaveLength(1);
    const shown = (code: string | null) => [
      sitting({ day: 12, mainDetail: detail(code) as SliceSitting["mainDetail"] }),
    ];
    // Shown in a transfer check only: never a reason for the request (question 357).
    const inTransfer = detail("OTHER").map((x) => ({ ...x, transfer: true }));
    expect(
      noUnsupportedDiagnosis([
        kid(
          [asked(now)],
          [
            ...[detail(null), inTransfer].map((d) =>
              sitting({ day: 12, mainDetail: d as unknown as SliceSitting["mainDetail"] }),
            ),
          ],
          { boxes: [box({ text: both })] },
        ),
      ]).problems,
    ).toHaveLength(1);
    const built = [{ name: "Zed", mixUp: "OTHER" }];
    expect(missedRequests([kid([asked(now)], shown("OTHER"))], built).problems).toEqual([]);
    expect(missedRequests([kid([asked(now)], shown(null))], built).problems).toHaveLength(1);
    expect(
      missedRequests([kid([asked(now)], shown("OTHER"))], [{ name: "Zed", mixUp: "MIX" }]).problems,
    ).toHaveLength(1);
  });
});

it("the approved list: six D3 checks and six D5 checks, each once", () => {
  expect(new Set(B51_CHECKS.map((c) => c.title)).size).toBe(12);
  expect(B51_CHECKS.filter((c) => c.title.startsWith("D3"))).toHaveLength(6);
  expect(B51_CHECKS.filter((c) => c.title.startsWith("D5"))).toHaveLength(6);
});
