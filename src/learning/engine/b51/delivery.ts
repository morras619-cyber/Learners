/**
 * A-B51-3, gaps G6 and G8: how far a strategy reached the child, and which strategies FAILED for
 * a child and target (spec 0.9.1, 0.9.4 point 1; FD-0076 D1; FD-0078 OQ328, OQ329; the founder's
 * participation decision of 24 December 2026, spec 0.9.11). Pure: no database, no config.
 *
 * Levels (OQ328), kept apart:
 *   - "offered": asked for, opened or started, not finished (a lesson not read, a scene left);
 *   - "exposure": reached, with no action on the objective: a lesson read or a "lesson read"
 *     tap, a scene shown or moved through without a choice, navigation, time on a screen;
 *   - "participation": reached, AND the child took a relevant action on the objective in that
 *     sitting: an answer to a question on the sitting's objective (in a completed sitting), or a
 *     choice the scene asked for (OQ329: exposure-only is permitted, measured apart, and never
 *     credited).
 * None of the three is supported or independent understanding: those stay with the existing
 * evidence rules (src/learning/independence.ts, RULES.verify), unchanged and not used here.
 *
 * Failed (D1): a strategy delivered WITH PARTICIPATION in a teaching cycle that ended without
 * progress: a request for qualified help (outcome c, today the engine's parent_suggested), or a
 * review recorded "not improving" on sufficient evidence. Never "offered" or "exposure" (not
 * delivered), never an "insufficient evidence" ending, never one answer. The key is child +
 * skill + focus + strategy, NEVER a journey id: a new journey id, a new episode or a closed
 * journey does not lift it. Verified progress (an independent_confirmed on the target after the
 * failure) lifts it, so the strategy may be used again for a genuinely new recurrence; and a
 * strategy that had already led to "can do it alone" in the episode is preserved (D1: "preserve
 * the effective previously successful method").
 */
import { journey, newTrace, type JourneyOptions } from "../policy";
import type { EngineRules } from "../rules";
import type { DecisionKind, EngineEvent } from "../types";
import { strategyOfMethod, strategyOfStepBack, type Strategy } from "./strategies";

export type DeliveryLevel = "offered" | "exposure" | "participation";

/**
 * What one sitting shows of the child's taking part. Only `objectiveAnswers` and `sceneChoices`
 * can make participation; every other field is exposure and is listed so that nothing can
 * quietly count it (G8 "exposure falsely credited").
 */
export type SittingFacts = {
  completed: boolean;
  /** Answers to questions on the sitting's objective: its own skill, or the earlier skill its
   * step-back lesson teaches. Answers on another skill are not participation in this teaching. */
  objectiveAnswers: number;
  /** Choices the child made where a teaching scene asked for one (an interactive action). */
  sceneChoices: number;
  /** Exposure only, never participation: */
  lessonRead?: boolean;
  sceneFramesMoved?: number;
  sceneDone?: boolean;
  navigations?: number;
  secondsOnScreen?: number;
};

/** The child's taking part in a sitting (spec 0.9.11, as A-B51-2 applies it). */
export const participationOf = (
  s: Pick<SittingFacts, "objectiveAnswers" | "sceneChoices">,
): "participation" | "exposure" =>
  s.objectiveAnswers > 0 || s.sceneChoices > 0 ? "participation" : "exposure";

/**
 * How far one strategy reached the child. `reached`: the lesson was read, or the scene finished.
 * `sitting`: the sitting it was reached in, or null when that sitting cannot be found (then it
 * stays exposure: never an over-claimed delivery, so never an over-claimed failure).
 */
export function deliveryLevel(d: {
  reached: boolean;
  sitting: SittingFacts | null;
}): DeliveryLevel {
  if (!d.reached) return "offered";
  const s = d.sitting;
  if (!s) return "exposure";
  // A choice the scene asked for is an action in itself; answers count from a sitting that was
  // finished (a sitting stopped part-way is never over-claimed).
  if (s.sceneChoices > 0 || (s.completed && s.objectiveAnswers > 0)) return "participation";
  return "exposure";
}

/** A position in one journey's record: its journey day and event index (order within it). */
export type At = { day: number; order: number };

/**
 * One journey's record, read as the engine wrote it: every lesson it asked for, read or not, and
 * every decision, each with the index of the event it came at. Replayed with the engine's own
 * generator, read-only. Events after the journey ended are counted, never dropped silently.
 */
export function journeyWalk(
  mixUp: string | null,
  rules: EngineRules,
  opts: JourneyOptions,
  events: readonly EngineEvent[],
  stepBackSkill: string | null,
): {
  /** Lessons read: the "session" event that answered the engine's lesson request. */
  lessons: { strategy: Strategy; day: number; order: number }[];
  /** The lesson the engine is asking for now, not yet read (offered). */
  offered: { strategy: Strategy; day: number } | null;
  decisions: { kind: DecisionKind; day: number; order: number }[];
  unreplayed: number;
} {
  const trace = newTrace();
  const gen = journey(mixUp, rules, trace, opts);
  let step = gen.next();
  let day = 0;
  let unreplayed = 0;
  const lessons: { strategy: Strategy; day: number; order: number }[] = [];
  const decisions: { kind: DecisionKind; day: number; order: number }[] = [];
  const lessonOf = (req: { kind: string; method?: "A" | "B"; n?: number }) =>
    req.kind === "lesson"
      ? strategyOfMethod(req.method ?? "A")
      : req.kind === "step-back"
        ? strategyOfStepBack(stepBackSkill, req.n ?? 1)
        : null;
  const noteDecisions = (order: number) => {
    for (const d of trace.decisions.slice(decisions.length))
      decisions.push({ kind: d.kind, day: d.day, order });
  };
  noteDecisions(-1);
  for (const [i, ev] of events.entries()) {
    if (ev.type === "elsewhere") {
      trace.elsewhere.push(ev.day);
      continue;
    }
    if (step.done) {
      unreplayed++;
      continue;
    }
    const req = step.value;
    if (ev.type === "visit") day = ev.day;
    if (req.type === "session" && ev.type === "session") {
      const strategy = lessonOf(req);
      if (strategy) lessons.push({ strategy, day, order: i });
    }
    step = gen.next(ev);
    noteDecisions(i);
  }
  const pending = !step.done && step.value.type === "session" ? lessonOf(step.value) : null;
  return {
    lessons,
    offered: pending ? { strategy: pending, day } : null,
    decisions,
    unreplayed,
  };
}

/** One strategy that reached (or was offered to) the child in an episode. */
export type EpisodeDelivery = At & {
  strategy: Strategy;
  level: DeliveryLevel;
  /** The sitting it was delivered in, when known (evidence only). */
  sessionId: string | null;
};

/** Where a teaching cycle ended without progress (a failure point). */
export type FailurePoint = At & { kind: "request" | "not-improving-review" };

/** One episode (journey) on one target, as the history reader builds it. */
export type TargetEpisode = {
  /** Evidence only: NEVER part of the failed key. */
  journeyId: string;
  skill: string;
  /** The mix-up code, or "skill-gap". */
  focus: string;
  episode: number;
  deliveries: EpisodeDelivery[];
  /** A request for qualified help (outcome c; today parent_suggested), or a review recorded
   * "not improving" on sufficient evidence. An "insufficient evidence" ending is never one. */
  failurePoints: FailurePoint[];
  /** Each "can do it alone" (independent_confirmed, RULES.verify) in it. */
  confirmed: At[];
};

/** The failed key: child + skill + focus + strategy. Never a journey id. */
export type FailedKey = { learnerId: string; skill: string; focus: string; strategy: Strategy };
export const failedKey = (k: FailedKey) => [k.learnerId, k.skill, k.focus, k.strategy].join("|");

export type FailedStrategy = FailedKey & {
  key: string;
  /** Journey day and episode of the latest failure (for the record). */
  episode: number;
  day: number;
  /** Evidence: the journeys it failed in (never the key). */
  journeyIds: string[];
};

const sameTarget = (a: TargetEpisode, b: { skill: string; focus: string }) =>
  a.skill === b.skill && a.focus === b.focus;

/**
 * The strategies that failed for this child, on every target in `episodes`, still in force (the
 * difficulty is open). See the file comment for the rule.
 */
export function failedStrategies(
  learnerId: string,
  episodes: readonly TargetEpisode[],
): FailedStrategy[] {
  const out = new Map<string, FailedStrategy>();
  for (const e of episodes)
    for (const f of e.failurePoints) {
      // Verified progress after the failure lifts it: later in this episode, or in a later
      // episode on the same target (a new journey id on the same target does not count by
      // itself: only its "can do it alone" does).
      const lifted =
        e.confirmed.some((c) => c.order > f.order) ||
        episodes.some((x) => sameTarget(x, e) && x.episode > e.episode && x.confirmed.length > 0);
      if (lifted) continue;
      const before = e.confirmed.filter((c) => c.order < f.order);
      const lastConfirmed = before.length ? Math.max(...before.map((c) => c.order)) : -Infinity;
      // Preserved: strategies that had led to "can do it alone" in this episode.
      const preserved = new Set(
        e.deliveries.filter((d) => d.order <= lastConfirmed).map((d) => d.strategy),
      );
      for (const d of e.deliveries) {
        if (d.level !== "participation") continue; // not delivered: never failed
        if (d.order > f.order || d.order <= lastConfirmed || preserved.has(d.strategy)) continue;
        const k = { learnerId, skill: e.skill, focus: e.focus, strategy: d.strategy };
        const key = failedKey(k);
        const had = out.get(key);
        out.set(key, {
          ...k,
          key,
          episode: Math.max(had?.episode ?? 0, e.episode),
          day: had && had.episode > e.episode ? had.day : f.day,
          journeyIds: [...new Set([...(had?.journeyIds ?? []), e.journeyId])],
        });
      }
    }
  return [...out.values()];
}

/** Whether a strategy failed for this child and target (G6: every route asks this). */
export const hasFailed = (failed: readonly FailedStrategy[], k: FailedKey): boolean =>
  failed.some((f) => f.key === failedKey(k));

/**
 * The current unresolved chain of a target (D6): the episodes since the latest one that reached
 * "can do it alone"; a genuinely new episode after verified progress starts a new chain.
 */
export function currentChain(
  episodes: readonly TargetEpisode[],
  target: { skill: string; focus: string },
): TargetEpisode[] {
  const mine = episodes.filter((e) => sameTarget(e, target)).sort((a, b) => a.episode - b.episode);
  const lastResolved = mine.findLastIndex((e) => e.confirmed.length > 0);
  return mine.slice(lastResolved + 1);
}

/** Strategies delivered with participation in the target's current chain (register order kept
 * by the caller). Offered and exposure are not delivered. */
export const deliveredIn = (chain: readonly TargetEpisode[]): Strategy[] => [
  ...new Set(
    chain.flatMap((e) =>
      e.deliveries.filter((d) => d.level === "participation").map((d) => d.strategy),
    ),
  ),
];
