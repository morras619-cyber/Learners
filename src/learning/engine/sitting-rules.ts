/**
 * When a child may have a teaching sitting today (I3, pure: no database, no clock).
 *
 * The engine never turns a child away (decision D): a sitting it cannot use for its next step
 * becomes "extra practice". In the app (I3 choice F5) we do not offer those extra sittings: the
 * child is told to come back tomorrow, or on the day of the memory check, and the journey's
 * record stays exactly as the engine needs it. A memory check's date never moves.
 */
import { replay, ReplayError } from "./replay";
import type { EngineRules } from "./rules";
import type { JourneyOptions } from "./policy";
import type { EarlierState, EngineEvent, Purpose } from "./types";
import type { PackQuestion, SubjectPack } from "./pack";

export type VisitToday =
  /** The sitting can start: `visits` visit events (today) are added first. `memoryCheck`: it
   * begins with a memory check (a later check's first question). */
  | { ok: true; visits: number; memoryCheck: boolean }
  /** Not today. `on` is the first journey day a sitting is useful (tomorrow or a check date). */
  | { ok: false; on: number; why: "tomorrow" | "memory-check" | "finished" | "earlier-first" };

/** At most this many visit events in a row (the start visit, then the first teaching visit). */
const MAX_VISITS = 3;

/** Whether a sitting today (journey day `today`) is one the engine can use for its next step. */
export function visitToday(
  code: string | null,
  rules: EngineRules,
  events: EngineEvent[],
  opts: JourneyOptions,
  today: number,
  /** "v4.3-b51": what the store writes with today's visit (b51/earlier-first.ts). */
  with_: { earlier?: EarlierState } = {},
): VisitToday {
  const evs = [...events];
  let pos = replay(code, rules, evs, opts);
  if (pos.outcome) return { ok: false, on: today, why: "finished" };
  let visits = 0;
  while (pos.next?.type === "visit" && visits < MAX_VISITS) {
    const req = pos.next;
    // FD-0067 3a: an earlier idea is taught and checked before this skill goes on.
    if (req.reason === "earlier-first" && with_.earlier === "open")
      return { ok: false, on: today + 1, why: "earlier-first" };
    let trial;
    try {
      trial = replay(code, rules, [...evs, { type: "visit", day: today, ...with_ }], opts);
    } catch (e) {
      // A day before the journey's last sitting (a clock problem): wait until tomorrow.
      if (e instanceof ReplayError) return { ok: false, on: today + 1, why: "tomorrow" };
      throw e;
    }
    if (trial.next?.type === "session" && trial.next.kind === "extra") {
      const check = req.reason === "later-check" && req.notBefore !== null && req.notBefore > today;
      return check
        ? { ok: false, on: req.notBefore!, why: "memory-check" }
        : { ok: false, on: today + 1, why: "tomorrow" };
    }
    evs.push({ type: "visit", day: today, ...with_ });
    visits++;
    pos = trial;
  }
  const memoryCheck = pos.next?.type === "ask" && pos.next.purpose === "later-check";
  return { ok: true, visits, memoryCheck };
}

/** A stable whole number from a text (FNV-1a), for reproducible question choices. */
export function seedOf(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % 2_000_000_000;
}

/**
 * Founder decision after the I3 report: a question may be asked again only this many days after
 * the child last saw it, and only when no fresh question is left.
 */
export const REUSE_AFTER_DAYS = 28;
/** Purposes whose answers teach and are never evidence: the only ones that may reuse a question.
 * After a lesson, checks and memory checks never do: evidence is never built on a repeat. */
export const REUSABLE: readonly Purpose[] = ["practice", "extra-practice"];
const DAY_MS = 24 * 60 * 60 * 1000;

type Key = { form: string; key: string; purpose?: Purpose };

/**
 * A fresh question if there is one. Otherwise, for teaching purposes only, a question the child
 * last saw at least REUSE_AFTER_DAYS ago, marked `repeat`. Never one from this sitting (`now`).
 */
export function chooseWithReuse(
  pack: Pick<SubjectPack, "choose">,
  o: {
    input: Omit<Parameters<SubjectPack["choose"]>[0], "asked" | "avoid">;
    /** Questions from the journey's earlier sittings, with their journey day. */
    earlier: readonly (Key & { day: number })[];
    /** Questions shown in this sitting. */
    now: readonly Key[];
    /** Questions the child met anywhere in the topic (the pack's seen key), with the last time. */
    seen: ReadonlyMap<string, Date>;
    /** Today's journey day, and the time now. */
    today: number;
    at: Date;
  },
): PackQuestion & { repeat: boolean } {
  try {
    const q = pack.choose({
      ...o.input,
      asked: [...o.earlier, ...o.now],
      avoid: new Set(o.seen.keys()),
    });
    return { ...q, repeat: false };
  } catch (e) {
    if (!REUSABLE.includes(o.input.request.purpose)) throw e;
    const cutoff = o.at.getTime() - REUSE_AFTER_DAYS * DAY_MS;
    const q = pack.choose({
      ...o.input,
      asked: [...o.earlier.filter((a) => o.today - a.day < REUSE_AFTER_DAYS), ...o.now],
      avoid: new Set([...o.seen].filter(([, at]) => at.getTime() > cutoff).map(([k]) => k)),
    });
    return { ...q, repeat: true };
  }
}
