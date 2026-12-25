/**
 * A-B51-3: the slice's strategy register and failed-strategy rule AGREE with the independent
 * A-B51-2 oracle (src/learning/engine-regression/b51-slice1-checks.ts). The oracle is imported
 * read-only and never edited; the two implementations stay separate, so a shared mistake is not
 * hidden by shared code.
 *
 * Where the two differ by design it is stated, not hidden:
 *   - levels (FD-0078 OQ328): both keep offered, exposure and participation apart, and both
 *     fail a strategy only from a participation delivery; a later re-offer at ANY level is a
 *     defect in both. The lesson rule ("participation only when its sitting was completed and
 *     held participation") lives inside the oracle's database reader (deliveredOf), so it is
 *     compared in the db tests (history.db.test.ts); the scene rule is compared here.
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
  sceneDeliveries,
  type DeliveryLevel as ODeliveryLevel,
  type SliceChild,
  type SliceJourney,
} from "@/learning/engine-regression/b51-slice1-checks";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "../rules";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import {
  failedStrategies,
  journeyWalk,
  participationOf,
  sceneLevel,
  type TargetEpisode,
} from "./delivery";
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

  it("scene levels: offered, exposure and participation, on every combination", () => {
    for (const done of [false, true])
      for (const choices of [0, 1, 2]) {
        const steps = Array.from({ length: 4 }, (_, k) => ({
          frameId: `f${k}`,
          choiceId: k < choices ? `c${k}` : null,
        }));
        const [theirs] = sceneDeliveries(
          [
            {
              journeyId: "j",
              day: 3,
              scene: { why: "another-way", difficultyId: "D", steps, done },
            },
          ],
          "j",
        );
        expect(sceneLevel({ done, choices })).toBe(theirs.level);
      }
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
            // A lesson read is exposure on both sides until its sitting is read; the lesson the
            // engine is asking for now is offered.
            expect([
              ...mine.lessons.map((l) => ({
                strategy: l.strategy,
                day: l.day,
                level: "exposure" as const,
              })),
              ...(mine.offered ? [{ ...mine.offered, level: "offered" as const }] : []),
            ]).toEqual(theirs.delivered);
            expect([...mine.lessons.map((l) => l.order), ...(mine.offered ? [-1] : [])]).toEqual(
              theirs.eventIndex,
            );
            expect(mine.unreplayed).toBe(theirs.unreplayed);
            compared += mine.lessons.length;
          }
        }
    // Never vacuous: many lessons were compared.
    expect(compared).toBeGreaterThan(50);
  });
});

describe("failed strategies agree with the oracle's D1 check (levels kept apart)", () => {
  const STRATS = [O_A, O_B, O_ANOTHER_WAY];
  const LEVELS: readonly ODeliveryLevel[] = ["offered", "exposure", "participation"];
  /** A random child: up to 3 episodes on one target; each may end in a request; deliveries have
   * random levels (only participation can fail; a re-offer at any level is flagged); an episode
   * that reached can-do-it-alone gets no new strategy after. */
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
        level: LEVELS[Math.floor(r() * LEVELS.length)],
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
        requestUnfinished: false,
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
    let lowFlagged = 0;
    let spared = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const { kid, episodes } = makeKid(seed);
      const oracle = failedInterventionProblems([kid])
        .problems.map((p) => {
          const m =
            /: (\S+) (?:offered|delivered \(\w+\)) again on day (\d+) \(journey episode (\d+)\)/.exec(
              p,
            )!;
          return `${kid.name} episode ${m[3]} ${m[1]} day ${m[2]}`;
        })
        .sort();
      // The oracle counts a re-delivery once per earlier failed episode: compare as sets.
      expect([...new Set(sliceProblems(kid, episodes))], `seed ${seed}`).toEqual([
        ...new Set(oracle),
      ]);
      flagged += oracle.length;
      // Levels kept apart, observed: a re-offer below participation is flagged ...
      lowFlagged += failedInterventionProblems([kid]).problems.filter((p) =>
        / offered again| delivered \((offered|exposure)\) again/.test(p),
      ).length;
      // ... and a strategy an earlier asked-for episode gave only below participation is not
      // failed: its later delivery is passed by both.
      for (const later of kid.journeys)
        for (const d of later.delivered) {
          const earlier = kid.journeys.filter(
            (e) => e.episode < later.episode && e.referredDay !== null && !e.confirmedDays.length,
          );
          const given = earlier.flatMap((e) =>
            e.delivered.filter((x) => x.strategy === d.strategy),
          );
          if (given.length && given.every((x) => x.level !== "participation")) spared++;
        }
    }
    // Never vacuous: both flagged re-deliveries, and both passed others.
    expect(flagged).toBeGreaterThan(20);
    expect(lowFlagged).toBeGreaterThan(0);
    expect(spared).toBeGreaterThan(0);
  });
});
