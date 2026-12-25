/**
 * A-B51-3 G6 and G8: delivery levels, participation, and failed strategies (spec 0.9.1, 0.9.4,
 * 0.9.7; FD-0076 D1; FD-0078 OQ328, OQ329; the founder's participation decision, 0.9.11). Pure.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES } from "../rules";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import {
  currentChain,
  deliveredIn,
  deliveryLevel,
  failedKey,
  failedStrategies,
  hasFailed,
  journeyWalk,
  participationOf,
  type EpisodeDelivery,
  type TargetEpisode,
} from "./delivery";
import { ANOTHER_WAY, EXPLANATION_A, EXPLANATION_B } from "./strategies";
import { ENGINE_RULES_V43_B51 } from "./rules";

const KID = "kid-1";

describe("participation is never exposure (founder decision, 24 December 2026; OQ329)", () => {
  it("an answer on the objective, or a choice a scene asked for, is participation", () => {
    expect(participationOf({ objectiveAnswers: 1, sceneChoices: 0 })).toBe("participation");
    expect(participationOf({ objectiveAnswers: 0, sceneChoices: 1 })).toBe("participation");
  });

  it("a lesson read, a scene moved through, navigation and time are exposure only", () => {
    const exposure = {
      completed: true,
      objectiveAnswers: 0,
      sceneChoices: 0,
      lessonRead: true,
      sceneFramesMoved: 9,
      sceneDone: true,
      navigations: 40,
      secondsOnScreen: 3600,
    };
    expect(participationOf(exposure)).toBe("exposure");
    expect(deliveryLevel({ reached: true, sitting: exposure })).toBe("exposure");
  });
});

describe("deliveryLevel (OQ328)", () => {
  const done = (objectiveAnswers: number, sceneChoices = 0, completed = true) => ({
    completed,
    objectiveAnswers,
    sceneChoices,
  });
  it("not reached (lesson not read, scene not finished): offered, whatever happened", () => {
    expect(deliveryLevel({ reached: false, sitting: done(5, 3) })).toBe("offered");
    expect(deliveryLevel({ reached: false, sitting: null })).toBe("offered");
  });
  it("reached, sitting unknown: exposure (never an over-claimed delivery)", () => {
    expect(deliveryLevel({ reached: true, sitting: null })).toBe("exposure");
  });
  it("reached with answers on the objective in a finished sitting: participation", () => {
    expect(deliveryLevel({ reached: true, sitting: done(2) })).toBe("participation");
  });
  it("answers in a sitting stopped part-way are not over-claimed", () => {
    expect(deliveryLevel({ reached: true, sitting: done(2, 0, false) })).toBe("exposure");
  });
  it("a choice the scene asked for is participation", () => {
    expect(deliveryLevel({ reached: true, sitting: done(0, 1, false) })).toBe("participation");
  });
});

// ─── journeyWalk: the engine's own record, read-only ───

const ask = (req: Extract<EngineRequest, { type: "ask" }>, correct: boolean): EngineEvent => ({
  type: "ask",
  answer: {
    correct,
    notSure: false,
    misconception: correct ? null : "MIX",
    form: `f${req.day % 3}`,
    category: req.kind === "application" ? "application" : "procedural",
  },
});
/** A child who comes every day and gets everything wrong (a v4.3 referral). */
function wrongChild() {
  let day = -1;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") return { type: "visit", day: ++day };
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: false };
    return ask(req, false);
  };
}

describe("journeyWalk", () => {
  const app = { ...ENGINE_RULES, entryQuestions: 0 };
  it("reads every lesson read, with its day and event, and every decision", () => {
    const { events, trace } = drive("MIX", app, wrongChild());
    const w = journeyWalk("MIX", app, {}, events, null);
    expect(w.unreplayed).toBe(0);
    expect(w.lessons.map((l) => l.strategy)).toContain(EXPLANATION_A);
    expect(w.lessons.map((l) => l.strategy)).toContain(EXPLANATION_B);
    for (const l of w.lessons) expect(events[l.order]).toEqual({ type: "session" });
    expect(w.decisions.map((d) => d.kind)).toEqual(trace.decisions.map((d) => d.kind));
    expect(w.decisions.map((d) => d.kind)).toContain("parent-suggested");
    // Orders never go backwards.
    const orders = w.decisions.map((d) => d.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
    expect(w.offered).toBeNull();
  });

  it("a lesson asked for and not read is offered, never read", () => {
    const { events } = drive("MIX", app, wrongChild());
    const first = events.findIndex((e) => e.type === "session");
    const w = journeyWalk("MIX", app, {}, events.slice(0, first), null);
    expect(w.lessons).toEqual([]);
    expect(w.offered?.strategy).toBe(EXPLANATION_A);
  });

  it("events after the journey ended are counted, never dropped silently", () => {
    const { events } = drive("MIX", app, wrongChild());
    const w = journeyWalk("MIX", app, {}, [...events, { type: "visit", day: 99 }], null);
    expect(w.unreplayed).toBe(1);
  });

  it("v4.3-b51 replays exactly as v4.3 (no behaviour yet)", () => {
    const b51 = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };
    const a = drive("MIX", app, wrongChild());
    const b = drive("MIX", b51, wrongChild());
    expect(b.events).toEqual(a.events);
    expect(b.trace.decisions).toEqual(a.trace.decisions);
  });
});

// ─── failedStrategies (D1, G6) ───

const del = (
  strategy: string,
  order: number,
  level: EpisodeDelivery["level"] = "participation",
): EpisodeDelivery => ({ strategy, order, day: order, level, sessionId: null });

function ep(o: Partial<TargetEpisode> & { episode: number }): TargetEpisode {
  return {
    journeyId: `j${o.episode}-${o.focus ?? "MIX"}`,
    skill: "FR6-ADDSUB",
    focus: "MIX",
    deliveries: [],
    failurePoints: [],
    confirmed: [],
    ...o,
  };
}
const request = (order: number) => ({ kind: "request" as const, order, day: order });
const notImproving = (order: number) => ({
  kind: "not-improving-review" as const,
  order,
  day: order,
});
const strategiesOf = (eps: TargetEpisode[]) =>
  failedStrategies(KID, eps)
    .map((f) => f.strategy)
    .sort();

describe("failedStrategies", () => {
  it("delivered with participation, ended by a request: failed, keyed child + skill + focus + strategy", () => {
    const e1 = ep({
      episode: 1,
      deliveries: [del(EXPLANATION_A, 1), del(EXPLANATION_B, 5)],
      failurePoints: [request(9)],
    });
    const failed = failedStrategies(KID, [e1]);
    expect(failed.map((f) => f.strategy).sort()).toEqual([EXPLANATION_A, EXPLANATION_B]);
    for (const f of failed) {
      expect(f.key).toBe(
        failedKey({ learnerId: KID, skill: "FR6-ADDSUB", focus: "MIX", strategy: f.strategy }),
      );
      expect(f.key).not.toContain(e1.journeyId);
      expect(f.journeyIds).toEqual([e1.journeyId]);
    }
  });

  it("a new journey id or a new episode never lifts it; only verified progress does", () => {
    const e1 = ep({ episode: 1, deliveries: [del(EXPLANATION_A, 1)], failurePoints: [request(9)] });
    const e2 = ep({ episode: 2, journeyId: "a-brand-new-id", deliveries: [del(EXPLANATION_B, 1)] });
    expect(strategiesOf([e1, e2])).toEqual([EXPLANATION_A]);
    // A finished, closed later episode without "can do it alone": still failed.
    const e3 = ep({ episode: 3, deliveries: [], failurePoints: [] });
    expect(strategiesOf([e1, e2, e3])).toEqual([EXPLANATION_A]);
    // Verified progress on the target in a later episode lifts it (genuinely new recurrence).
    const e2ok = { ...e2, confirmed: [{ day: 4, order: 4 }] };
    expect(strategiesOf([e1, e2ok])).toEqual([]);
  });

  it("not delivered (offered) and exposure only are never failed (OQ328)", () => {
    const e1 = ep({
      episode: 1,
      deliveries: [
        del(EXPLANATION_A, 1, "exposure"),
        del(EXPLANATION_B, 2, "offered"),
        del(ANOTHER_WAY, 3, "exposure"),
      ],
      failurePoints: [request(9)],
    });
    expect(strategiesOf([e1])).toEqual([]);
  });

  it("an insufficient-evidence ending (no failure point) is never failed", () => {
    const e1 = ep({ episode: 1, deliveries: [del(EXPLANATION_A, 1), del(EXPLANATION_B, 2)] });
    expect(strategiesOf([e1])).toEqual([]);
  });

  it("a review recorded not improving fails what came before it, not what came after", () => {
    const e1 = ep({
      episode: 1,
      deliveries: [del(EXPLANATION_A, 1), del(EXPLANATION_B, 7)],
      failurePoints: [notImproving(5)],
    });
    expect(strategiesOf([e1])).toEqual([EXPLANATION_A]);
    // Then "can do it alone" later in the same episode: lifted.
    expect(strategiesOf([{ ...e1, confirmed: [{ day: 8, order: 8 }] }])).toEqual([]);
  });

  it("question 107: the method that had led to can-do-it-alone is preserved (D1)", () => {
    // A taught, can do it alone, then revised with A again, and a request after revision.
    const e1 = ep({
      episode: 1,
      deliveries: [del(EXPLANATION_A, 1), del(EXPLANATION_A, 20), del(ANOTHER_WAY, 22)],
      confirmed: [{ day: 10, order: 10 }],
      failurePoints: [request(30)],
    });
    // A had worked before: not failed. "Another way", first given after the milestone: failed.
    expect(strategiesOf([e1])).toEqual([ANOTHER_WAY]);
  });

  it("one key per target: another focus or skill is its own target", () => {
    const e1 = ep({ episode: 1, deliveries: [del(EXPLANATION_A, 1)], failurePoints: [request(9)] });
    const other = ep({ episode: 1, focus: "OTHER", deliveries: [del(EXPLANATION_B, 1)] });
    const failed = failedStrategies(KID, [e1, other]);
    const k = { learnerId: KID, skill: "FR6-ADDSUB", strategy: EXPLANATION_A };
    expect(hasFailed(failed, { ...k, focus: "MIX" })).toBe(true);
    expect(hasFailed(failed, { ...k, focus: "OTHER" })).toBe(false);
    expect(hasFailed(failed, { ...k, focus: "MIX", skill: "FR6-COMPARE" })).toBe(false);
    expect(hasFailed(failed, { ...k, focus: "MIX", learnerId: "kid-2" })).toBe(false);
  });

  it("the same strategy failing twice is one key, with both journeys as evidence", () => {
    const e1 = ep({ episode: 1, deliveries: [del(EXPLANATION_A, 1)], failurePoints: [request(9)] });
    const e2 = ep({ episode: 2, deliveries: [del(EXPLANATION_A, 1)], failurePoints: [request(9)] });
    const failed = failedStrategies(KID, [e1, e2]);
    expect(failed).toHaveLength(1);
    expect(failed[0].journeyIds).toEqual([e1.journeyId, e2.journeyId]);
    expect(failed[0].episode).toBe(2);
  });
});

describe("currentChain and deliveredIn (D6 anchor)", () => {
  it("the chain starts after the latest episode that reached can-do-it-alone", () => {
    const e1 = ep({
      episode: 1,
      deliveries: [del(EXPLANATION_A, 1)],
      confirmed: [{ day: 3, order: 3 }],
    });
    const e2 = ep({
      episode: 2,
      deliveries: [del(EXPLANATION_B, 1), del(ANOTHER_WAY, 2, "exposure")],
    });
    const e3 = ep({ episode: 3, deliveries: [del(ANOTHER_WAY, 1, "offered")] });
    const other = ep({ episode: 1, focus: "OTHER", deliveries: [del(ANOTHER_WAY, 1)] });
    const chain = currentChain([e3, other, e1, e2], { skill: "FR6-ADDSUB", focus: "MIX" });
    expect(chain.map((e) => e.episode)).toEqual([2, 3]);
    // Only participation is delivered.
    expect(deliveredIn(chain)).toEqual([EXPLANATION_B]);
  });
});
