/**
 * A-B51-3: the slice's strategy register and failed-strategy rule AGREE with the independent
 * A-B51-2 oracle (src/learning/engine-regression/b51-slice1-checks.ts). The oracle is imported
 * read-only and never edited; the two implementations stay separate, so a shared mistake is not
 * hidden by shared code.
 *
 * Where the two differ by design it is stated, not hidden:
 *   - levels (FD-0078 OQ328): this oracle revision counts every lesson read and every scene
 *     finished as delivered; the slice counts only participation. So the cases compared here
 *     are deliveries with participation. Exposure-only cases are tested in delivery.test.ts.
 *   - the oracle never fails a strategy in an episode that reached "can do it alone"; the slice
 *     preserves the strategies delivered up to it and could fail one first given after it. The
 *     compared fixtures give no new strategy after a milestone.
 *   - the oracle fails only at a request for a grown-up; the slice also at a review recorded
 *     "not improving" (A-B51-3 step 6, none recorded yet).
 */
import { describe, expect, it } from "vitest";
import {
  ANOTHER_WAY as O_ANOTHER_WAY,
  EXPLANATION_A as O_A,
  EXPLANATION_B as O_B,
  earlierLesson as oEarlierLesson,
  failedInterventionProblems,
  lessonDeliveries,
  participationOf as oParticipationOf,
  type SliceChild,
  type SliceJourney,
} from "@/learning/engine-regression/b51-slice1-checks";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "../rules";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import { failedStrategies, journeyWalk, participationOf, type TargetEpisode } from "./delivery";
import { ENGINE_RULES_V43_B51 } from "./rules";
import { ANOTHER_WAY, EXPLANATION_A, EXPLANATION_B, earlierLesson } from "./strategies";

/** A small reproducible random source (mulberry32). */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("strategy identities agree with the oracle", () => {
  it("explanation A, B, another way and the earlier lesson", () => {
    expect(EXPLANATION_A).toBe(O_A);
    expect(EXPLANATION_B).toBe(O_B);
    expect(ANOTHER_WAY).toBe(O_ANOTHER_WAY);
    for (const n of [1, 2])
      expect(earlierLesson("FR5-EQUIV", n)).toBe(oEarlierLesson("FR5-EQUIV", n));
  });
});

describe("participation agrees with the oracle (founder decision, 24 December 2026)", () => {
  it("on every combination of answers on the objective and scene choices", () => {
    for (const objectiveAnswers of [0, 1, 3])
      for (const choices of [0, 1, 2])
        for (const scene of [
          null,
          { why: "another-way", difficultyId: "FR-001", steps: 4, choices, done: true },
        ])
          expect(participationOf({ objectiveAnswers, sceneChoices: scene?.choices ?? 0 })).toBe(
            oParticipationOf({ objectiveAnswers, scene }),
          );
  });
});

describe("lessons read agree with the oracle's replay", () => {
  const child = (seed: number, share: number) => {
    const r = rng(seed);
    let day = -1;
    return (req: EngineRequest): EngineEvent => {
      if (req.type === "visit") return { type: "visit", day: (day += 1 + Math.floor(r() * 3)) };
      if (req.type === "session") return { type: "session" };
      if (req.type === "help-again") return { type: "help-again", correct: r() < share };
      const correct = r() < share;
      return {
        type: "ask",
        answer: {
          correct,
          notSure: false,
          misconception: correct ? null : "MIX",
          form: `f${Math.floor(r() * 3)}`,
          category: r() < 0.3 ? "application" : "procedural",
        },
      };
    };
  };
  const versions = [
    { rules: { ...ENGINE_RULES, entryQuestions: 0 }, opts: {}, back: null },
    { rules: { ...ENGINE_RULES_V43_B51, entryQuestions: 0 }, opts: {}, back: null },
    {
      rules: { ...ENGINE_RULES_V44, entryQuestions: 0 },
      opts: { stepBack: true },
      back: "FR5-EQUIV",
    },
  ];
  it("on whole journeys and on every prefix of them, three versions, many children", () => {
    let compared = 0;
    for (const v of versions)
      for (const seed of [1, 2, 3, 4, 5, 6])
        for (const share of [0.1, 0.5, 0.9]) {
          const { events } = drive("MIX", v.rules, child(seed, share), 10_000, v.opts);
          for (const cut of [events.length, Math.floor(events.length / 2), 7]) {
            const part = events.slice(0, cut);
            const mine = journeyWalk("MIX", v.rules, v.opts, part, v.back);
            const theirs = lessonDeliveries("MIX", v.rules, v.opts, part, v.back, (d) => d);
            expect(mine.lessons.map((l) => ({ strategy: l.strategy, day: l.day }))).toEqual(
              theirs.delivered,
            );
            expect(mine.unreplayed).toBe(theirs.unreplayed);
            compared += mine.lessons.length;
          }
        }
    // Never vacuous: many lessons were compared.
    expect(compared).toBeGreaterThan(50);
  });
});

describe("failed strategies agree with the oracle's D1 check (participation deliveries)", () => {
  const STRATS = [O_A, O_B, O_ANOTHER_WAY];
  /** A random child: up to 3 episodes on one target; each may end in a request; deliveries are
   * all with participation; an episode that reached can-do-it-alone gets no new strategy after. */
  function makeKid(seed: number): { kid: SliceChild; episodes: TargetEpisode[] } {
    const r = rng(seed);
    const n = 1 + Math.floor(r() * 3);
    const journeys: SliceJourney[] = [];
    const episodes: TargetEpisode[] = [];
    let start = 1;
    for (let e = 1; e <= n; e++) {
      const len = 5 + Math.floor(r() * 20);
      const referred = r() < 0.6;
      const confirmedDay = r() < 0.35 ? start + Math.floor(r() * len) : null;
      const dels = Array.from({ length: Math.floor(r() * 4) }, () => ({
        strategy: STRATS[Math.floor(r() * STRATS.length)],
        day: start + Math.floor(r() * len),
      }))
        // After a milestone, only a strategy already given before it (revision).
        .filter(
          (d, _k, all) =>
            confirmedDay === null ||
            d.day < confirmedDay ||
            all.some((x) => x.strategy === d.strategy && x.day < confirmedDay),
        )
        .sort((a, b) => a.day - b.day);
      const end = start + len;
      const id = `j${e}`;
      journeys.push({
        id,
        skill: "FR6-ADDSUB",
        focus: "MIX",
        episode: e,
        startedDay: start,
        finishedAt: end,
        closedReason: null,
        referredAt: referred ? end : null,
        referredDay: referred ? end : null,
        confirmedDays: confirmedDay === null ? [] : [confirmedDay],
        delivered: dels,
        unreplayed: 0,
      });
      episodes.push({
        journeyId: id,
        skill: "FR6-ADDSUB",
        focus: "MIX",
        episode: e,
        // Order within a day: deliveries, then the milestone, then the request.
        deliveries: dels.map((d, k) => ({
          ...d,
          order: d.day * 100 + k,
          level: "participation",
          sessionId: null,
        })),
        confirmed:
          confirmedDay === null ? [] : [{ day: confirmedDay, order: confirmedDay * 100 + 98 }],
        failurePoints: referred ? [{ kind: "request", day: end, order: end * 100 + 99 }] : [],
      });
      start = end + 1 + Math.floor(r() * 5);
    }
    return {
      kid: { name: `kid${seed}`, log: [], journeys, sittings: [], wrongDays: {}, parentPage: [] },
      episodes,
    };
  }

  /** The slice's verdict on each later-episode delivery: was it a failed strategy then? */
  function sliceProblems(kid: SliceChild, episodes: TargetEpisode[]): string[] {
    const out: string[] = [];
    for (const later of episodes)
      for (const d of later.deliveries) {
        // What the history held when this delivery came: earlier episodes in full; in this and
        // later episodes only the milestones on or before its day (the oracle's closedDay spans
        // every later episode, at day granularity).
        const asOf = episodes.map((e) =>
          e.episode < later.episode
            ? e
            : {
                ...e,
                deliveries: [],
                failurePoints: [],
                confirmed: e.confirmed.filter((c) => c.day <= d.day),
              },
        );
        const failed = failedStrategies("k", asOf).filter((f) =>
          // Only failures from an earlier episode (the oracle compares later episodes only).
          episodes.some((e) => e.episode < later.episode && f.journeyIds.includes(e.journeyId)),
        );
        if (failed.some((f) => f.strategy === d.strategy))
          out.push(`${kid.name} episode ${later.episode} ${d.strategy} day ${d.day}`);
      }
    return out.sort();
  }

  it("on 400 random children, both name exactly the same re-deliveries", () => {
    let flagged = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const { kid, episodes } = makeKid(seed);
      const oracle = failedInterventionProblems([kid])
        .problems.map((p) => {
          const m = /: (\S+) delivered again on day (\d+) \(journey episode (\d+)\)/.exec(p)!;
          return `${kid.name} episode ${m[3]} ${m[1]} day ${m[2]}`;
        })
        .sort();
      // The oracle counts a re-delivery once per earlier failed episode: compare as sets.
      expect([...new Set(sliceProblems(kid, episodes))], `seed ${seed}`).toEqual([
        ...new Set(oracle),
      ]);
      flagged += oracle.length;
    }
    // Never vacuous: both flagged re-deliveries, and both passed others.
    expect(flagged).toBeGreaterThan(20);
  });
});
