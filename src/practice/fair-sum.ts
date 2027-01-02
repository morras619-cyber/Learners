/**
 * The second question after help, for sums made by code: the same thing to do and about as hard,
 * with another answer (third walk: after 2 + 5 came 4 − 1, after "lowest common multiple" the
 * highest common factor, and then "You did that one on your own"). One rule with the worked
 * examples: taskOf and hardOf in why/like.ts.
 *
 * session.ts makes that question itself and is part of the content version, so it is not changed.
 * It draws from the random numbers it is given. So a fair question is looked for beforehand, and
 * the random numbers that made it are handed over: every draw then gives that same question. When
 * there is none, there is no second question and the first one is explained instead.
 *
 * session.ts takes two questions with the same words and no picture for the same one, whatever
 * their choices ("Which number is bigger?"). For those kinds it finds none, and fair-twin.ts puts
 * the second question in the round itself (`afterwards`).
 */
import "@/practice/fair-draw";
import type { Messages } from "@/i18n/en";
import { isFairTwin } from "./help";
import { LEVELS, type Level } from "./levels";
import { questionKey } from "./no-repeats";
import type { Rng } from "./numbers";
import { templateVariant, type Variant } from "./session";
import { hardOf, taskOf } from "./why/like";

/** So many questions are looked at before saying there is no fair one. */
const DRAWS = 300;

export type Kind = { key: string; params: unknown; level: Level };

function kindOf(key: string, q: Variant, m: Messages): string {
  // The times are the numbers of this question, written in words; half hours make it harder.
  const task = key === "time-passed" ? `halves ${/half|halw/i.test(q.prompt)}` : taskOf(key, q, m);
  return JSON.stringify([task, hardOf(key, q)]);
}

/** Questions this round has asked: by key (no-repeats.ts), or by the question itself. */
export type Known = { has(key: string, q: Variant): boolean };

/** Is `second` a fair new question after help with `own`? `known`: questions of this round. */
export function isFairSecond(
  key: string,
  own: Variant,
  second: Variant,
  known: Known,
  m: Messages,
): boolean {
  const key2 = questionKey(second);
  return (
    second.answer !== own.answer &&
    key2 !== questionKey(own) &&
    !known.has(key2, second) &&
    kindOf(key, second, m) === kindOf(key, own, m)
  );
}

export type Tape = readonly number[];
/** The same random numbers again and again. */
export function replay(tape: Tape): Rng {
  let i = 0;
  return () => tape[i++ % tape.length];
}

/**
 * The random numbers of a fair second question, or null when there is none. `afterBoard`: for the
 * check after the Smart Teaching Board, which is made at all three levels at once and must also be
 * a problem of the same board family. `afterwards`: not for session.ts to find.
 */
export function fairTape(
  k: Kind,
  own: Variant,
  known: Known,
  m: Messages,
  opts: { afterBoard?: boolean; afterwards?: boolean; rng?: Rng } = {},
): Tape | null {
  const rng = opts.rng ?? Math.random;
  let second: Tape | null = null;
  for (let n = 0; n < DRAWS; n++) {
    const tape: number[] = [];
    const record = () => {
      tape.push(rng());
      return tape[tape.length - 1];
    };
    const make = (level: Level) => templateVariant(k.key, k.params as never, level, record, m);
    const v = opts.afterBoard ? LEVELS.map(make)[k.level - 1] : make(k.level);
    if (opts.afterBoard && v.board?.family !== own.board?.family) continue;
    if (!isFairSecond(k.key, own, v, known, m)) continue;
    if (!opts.afterwards && !isFairTwin(own, v, 1)) continue;
    // A kind that needs no random numbers has one question only.
    if (tape.length === 0) return null;
    // Best: an answer that the first question did not offer.
    if (isFairTwin(own, v, 2)) return tape;
    second ??= tape;
  }
  return second;
}
