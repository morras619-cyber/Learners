/**
 * Rebuilding a journey from its record. The record is just the list of events (what happened
 * in reply to each request). Running the journey again from the start and feeding it those
 * events always lands in the same place, so nothing else needs storing to resume a child's
 * learning: not the engine's variables, not a snapshot.
 */
import { journey, newTrace, type JourneyOptions, type Trace } from "./policy";
import type { EngineRules } from "./rules";
import type { EngineEvent, EngineReply, EngineOutcome, EngineRequest } from "./types";

export type Position = {
  /** What the engine wants next; null when the journey has finished. */
  next: EngineRequest | null;
  outcome: EngineOutcome | null;
  trace: Trace;
};

/** Why a stored record cannot be replayed (it does not fit the rules it was written with). */
export class ReplayError extends Error {}

export function replay(
  code: string | null,
  rules: EngineRules,
  events: readonly EngineReply[],
  opts: JourneyOptions = {},
): Position {
  const trace = newTrace();
  const gen = journey(code, rules, trace, opts);
  let step = gen.next();
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.type === "elsewhere") {
      // Not a reply to a request: noted for the practice history (never evidence).
      if (!Number.isInteger(ev.day) || ev.day < 0)
        throw new ReplayError(`event ${i}: bad "elsewhere" day`);
      trace.elsewhere.push(ev.day);
      continue;
    }
    if (step.done) throw new ReplayError(`event ${i} comes after the journey finished`);
    const req = step.value;
    if (!fits(req, ev))
      throw new ReplayError(`event ${i} (${ev.type}) does not answer request ${req.type}`);
    try {
      step = gen.next(ev);
    } catch (e) {
      throw new ReplayError(`event ${i}: ${(e as Error).message}`);
    }
  }
  return step.done
    ? { next: null, outcome: step.value, trace }
    : { next: step.value, outcome: null, trace };
}

/**
 * Whether an event is a reply to a request. A visit may come before a later check is due
 * (decision D: it becomes practice); the engine itself refuses a visit that goes back in time.
 */
export function fits(req: EngineRequest, ev: EngineReply): boolean {
  if (ev.type === "no-question") return req.type === "ask";
  if (req.type !== ev.type) return false;
  if (ev.type === "visit") return Number.isInteger(ev.day) && ev.day >= 0;
  return true;
}

/**
 * Run a whole journey with a responder (the simulation, or a test). Returns the trace, the
 * outcome and the full event list, which replay() turns back into the same position.
 */
export function drive<E extends EngineReply = EngineEvent>(
  code: string | null,
  rules: EngineRules,
  /** The reply to a request, optionally preceded by "elsewhere" events (tests). */
  respond: (req: EngineRequest) => E | E[],
  maxEvents = 10_000,
  opts: JourneyOptions = {},
): { outcome: EngineOutcome; trace: Trace; events: E[] } {
  const trace = newTrace();
  const gen = journey(code, rules, trace, opts);
  const events: E[] = [];
  let step = gen.next();
  while (!step.done) {
    if (events.length >= maxEvents) throw new Error("journey did not finish");
    const got = respond(step.value);
    const all = Array.isArray(got) ? got : [got];
    const ev = all.at(-1)!;
    for (const e of all.slice(0, -1)) {
      if (e.type !== "elsewhere") throw new Error("only elsewhere events may come before a reply");
      trace.elsewhere.push(e.day);
      events.push(e);
    }
    events.push(ev);
    step = gen.next(ev);
  }
  return { outcome: step.value, trace, events };
}
