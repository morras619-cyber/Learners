/**
 * Homework Helper (LE6.18): the same kind of sum wrong again within one visit. Lives only in the
 * open screen (or is counted by the phone's own screen): nothing is written to the database, a
 * cookie or the browser's storage, a reload forgets it, and it says nothing about the child.
 */

/** Sums with a wrong try, by kind. Two tries on one sum are still one sum. */
export type Visit = Readonly<Record<string, readonly string[]>>;

/** From the second sum of one kind the topic to practise is offered. */
export const REPEAT_FROM = 2;

export function wrongTry(visit: Visit, kind: string, sum: string): Visit {
  const sums = visit[kind] ?? [];
  return sums.includes(sum) ? visit : { ...visit, [kind]: [...sums, sum] };
}
export const isRepeat = (visit: Visit, kind: string) => (visit[kind]?.length ?? 0) >= REPEAT_FROM;
