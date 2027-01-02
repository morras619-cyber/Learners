/**
 * OQ333 (FD-0082, `docs/specs/oq333-chronology-proposal.md`, "Bounded follow-up"): the order of a
 * journey's decisions against the answers they rest on, read from existing storage only (no
 * schema change). Pure: it replays the stored record (store.ts `historyOf`), never reads or
 * writes the database.
 *
 * Why this is authoritative within one journey: the answer, the journey's new events and its
 * decisions are written in one transaction (sitting.ts submitJourneyAnswer; store.ts
 * appendEventsIn and saveDecisions), the events are append-only under a version check, and the
 * decisions are produced by replaying the events. So replaying the events prefix by prefix gives
 * the exact event that produced each decision, and the answers available to it (its
 * "answers-seen" mark).
 *
 * Between records (check-ups, extra practice, other journeys) only the app clock's order exists
 * (`Attempt.answeredAt`), and within one sitting the stored `questionIndex`. Equal times are
 * ambiguous: never given a made-up order (FD-0082).
 *
 * A journey whose replayed decisions differ from the stored ones, that has an answer without its
 * answer record, or that cannot be replayed, is legacy-ambiguous: no moment is given for any of its
 * decisions, and the checks report it as a finding, never a pass.
 */
import { historyOf } from "@/learning/engine/store";

/** One stored answer, as far as ordering needs it. */
export type OrderedAnswer = {
  id: string;
  /** `Attempt.answeredAt` (milliseconds): the app clock. */
  at: number;
  /** The sitting (practice session) it was given in; absent or null: unknown. */
  sitting?: string | null;
  /** Its place in that sitting (`Attempt.questionIndex`); absent or null: unknown. */
  questionIndex?: number | null;
};

/** A stored decision (LearningDecision), in stored order (`seq`). */
export type StoredDecision = {
  seq: number;
  kind: string;
  /** The stored journey day. */
  day: number;
  evidence: readonly number[];
};

/** A stored journey with its decisions (the SkillJourney row, decisions included). */
export type ChronologyRow = Parameters<typeof historyOf>[0] & {
  decisions: readonly StoredDecision[];
};

/** When one decision was made, against the journey's own events and answers. */
export type DecisionMoment = {
  seq: number;
  kind: string;
  /** The event after which the decision was made (index into the stored events; -1: none). */
  event: number;
  /**
   * The answers-seen mark: how many of the journey's answers existed when it was made. Evidence
   * index k is prior only if k < answersSeen.
   */
  answersSeen: number;
  /** The answer of the event that produced it, when that event is an answer (else null). */
  trigger: OrderedAnswer | null;
  /** The journey's last answer at or before that event, and its first answer after it. */
  prev: OrderedAnswer | null;
  next: OrderedAnswer | null;
  /** The journey's own answers: answer record id to its event index and answer index. */
  journey: ReadonlyMap<string, { event: number; answer: number }>;
};

export type Chronology =
  | { ok: true; moments: readonly DecisionMoment[] }
  /** Legacy-ambiguous: why no moment can be given. */
  | { ok: false; why: string };

/** The stored kind of an engine decision kind (store.ts KIND). */
const stored = (kind: string) => kind.replaceAll("-", "_");
const same = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * Every decision's moment, from a replay of the stored events checked against the stored
 * decisions. `attempts` holds the child's stored answers by id (their times and sitting places).
 */
export function decisionMoments(
  row: ChronologyRow,
  attempts: ReadonlyMap<string, OrderedAnswer>,
): Chronology {
  const fail = (why: string): Chronology => ({ ok: false, why });
  const replayAt = (events: unknown) => historyOf({ ...row, events });
  let full: ReturnType<typeof historyOf>;
  try {
    full = replayAt(row.events);
  } catch (e) {
    return fail(`the replay failed (${(e as Error).message})`);
  }
  if (!full) return fail("the journey's rules are no longer known");
  const events = full.events;

  const journey = new Map<string, { event: number; answer: number }>();
  const asks: { event: number; attempt: OrderedAnswer }[] = [];
  for (const [k, e] of events.entries()) {
    if (e.type !== "ask") continue;
    if (!e.attemptId) return fail(`event ${k}: an answer without its answer record`);
    if (journey.has(e.attemptId))
      return fail(`event ${k}: the answer record ${e.attemptId} is named twice`);
    const a = attempts.get(e.attemptId);
    if (!a) return fail(`event ${k}: the answer record ${e.attemptId} is not found`);
    journey.set(e.attemptId, { event: k, answer: asks.length });
    asks.push({ event: k, attempt: a });
  }

  const replayed = full.trace.decisions;
  const kept = row.decisions;
  if (replayed.length !== kept.length)
    return fail(`${kept.length} stored decision(s), ${replayed.length} replayed`);
  for (const [s, r] of replayed.entries()) {
    const k = kept[s];
    if (
      k.seq !== s ||
      k.kind !== stored(r.kind) ||
      k.day !== r.day ||
      !same(k.evidence, r.evidence)
    )
      return fail(
        `decision ${s}: stored ${k.kind} (seq ${k.seq}, day ${k.day}, evidence [${k.evidence.join(",")}]), replayed ${stored(r.kind)} (day ${r.day}, evidence [${r.evidence.join(",")}])`,
      );
  }

  // Replay prefix by prefix: the shortest prefix holding decision s is the event that made it.
  // Decisions are only ever appended, so the count is monotone in the prefix length.
  const traces = new Map<number, NonNullable<typeof full>["trace"]>();
  const traceAt = (p: number) => {
    let t = traces.get(p);
    if (!t) {
      t = replayAt(events.slice(0, p))!.trace;
      traces.set(p, t);
    }
    return t;
  };
  const moments: DecisionMoment[] = [];
  let lo = 0;
  try {
    for (const [s, r] of replayed.entries()) {
      let hi = events.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (traceAt(mid).decisions.length > s) hi = mid;
        else lo = mid + 1;
      }
      const t = traceAt(lo);
      const d = t.decisions[s];
      if (!d || d.kind !== r.kind || !same(d.evidence, r.evidence))
        return fail(`decision ${s}: the prefix replay does not rebuild it`);
      const event = lo - 1;
      const at = events[event];
      const trigger = at?.type === "ask" && at.attemptId ? attempts.get(at.attemptId)! : null;
      moments.push({
        seq: s,
        kind: stored(r.kind),
        event,
        answersSeen: t.answers.length,
        trigger,
        prev: asks.findLast((x) => x.event <= event)?.attempt ?? null,
        next: asks.find((x) => x.event > event)?.attempt ?? null,
        journey,
      });
    }
  } catch (e) {
    return fail(`the prefix replay failed (${(e as Error).message})`);
  }
  return { ok: true, moments };
}

/**
 * The order of two stored answers outside one journey's events: by `questionIndex` within one
 * sitting, otherwise by `answeredAt`. Negative: x first; positive: y first; 0: no order (equal
 * times, or the same place in one sitting: a duplicate).
 */
export function compareAnswers(x: OrderedAnswer, y: OrderedAnswer): number {
  if (x.id === y.id) return 0;
  if (
    x.sitting &&
    x.sitting === y.sitting &&
    typeof x.questionIndex === "number" &&
    typeof y.questionIndex === "number"
  )
    return Math.sign(x.questionIndex - y.questionIndex);
  return Math.sign(x.at - y.at);
}

/**
 * The order of two answers, the journey's own event order first (both in the journey of
 * `moment`), then `compareAnswers`. 0: no order.
 */
export function compareIn(x: OrderedAnswer, y: OrderedAnswer, moment: DecisionMoment): number {
  const a = moment.journey.get(x.id);
  const b = moment.journey.get(y.id);
  if (a && b) return Math.sign(a.event - b.event);
  return compareAnswers(x, y);
}

/**
 * Whether an answer was given before or after a decision, or that the record cannot say:
 *
 * - one of the decision's own journey answers: by event index (at or before the event that made
 *   the decision: before);
 * - any other answer, when an answer made the decision: against that answer (`compareAnswers`);
 * - any other answer, when a visit, sitting or help event made it: before the journey's last
 *   answer before it, or after its first answer after it; anything inside that gap, or tied
 *   with either, is ambiguous.
 */
export function orderOf(
  answer: OrderedAnswer,
  moment: DecisionMoment,
): "before" | "after" | "ambiguous" {
  const own = moment.journey.get(answer.id);
  if (own) return own.event <= moment.event ? "before" : "after";
  if (moment.trigger) {
    const c = compareAnswers(answer, moment.trigger);
    return c < 0 ? "before" : c > 0 ? "after" : "ambiguous";
  }
  if (moment.prev && compareAnswers(answer, moment.prev) < 0) return "before";
  if (moment.next && compareAnswers(answer, moment.next) > 0) return "after";
  return "ambiguous";
}
