/**
 * Repeatable engine regression runs (review finding F1, 23 December 2026). The engine chooses
 * questions with a seed made from the journey's record id (sitting.ts, `seedOf(row.id …)`), and
 * Prisma makes record ids with `crypto.randomUUID()`. So two runs of the same engine on two
 * databases asked different questions and gave different months (Lerato-B's second referral on
 * day 33 or 36). This test kit makes new ids, and Math.random, come from a fixed seed while a run
 * lasts. It changes no engine code: the engine still seeds from the id, as in production.
 *
 * Ids stay valid version 4 UUIDs and are unique (a counter fills the last 12 digits).
 *
 * Seeded ids were not enough: some engine and tutor queries have no `orderBy` (for example the
 * journey's earlier sittings in sitting.ts `contextFor`, and the open journeys in
 * `startSkillSitting`), so PostgreSQL returns rows in whatever order they sit on disk, which
 * changes as rows are updated; others order by a value that can tie (`startExtraPractice` takes
 * the open journey with the earliest `startedOn`, and Lerato-B's two journeys on FR6-ADDSUB both
 * started on 2 March). `stableOrder` gives those queries one fixed order, with id as the last
 * tie-break, in the test only. That is one of the orders the database may return anyway; the engine's dependence
 * on an unspecified order is recorded for #51 (docs/review/engine-comparison-2026-12-22.md).
 *
 * The wall clock is the last source: records' `updatedAt` comes from the real clock, and the
 * engine picks between two open journeys by `updatedAt` (store.ts `pickJourney`). Two updates in
 * the same millisecond tie, and which one wins then varied (Lerato-B's two journeys on
 * FR6-ADDSUB). While a run lasts, the clock (`new Date()` and `Date.now()` with no arguments)
 * starts at a fixed time and moves on one millisecond at every reading: later readings are
 * always later, so the engine sees the same order of updates, never a tie. Dates made from a
 * value (the simulated days) are unchanged.
 *
 * `restart()` (24 December 2026) starts the ids, Math.random and the clock again from a fixed
 * point once setup is done. Without it, every id the engine made depended on how many rows setup
 * wrote: holding three reading questions (A-SAF-3) meant three fewer approval audit rows, which
 * moved every later id and changed Lerato-B's month although no engine or fractions content
 * changed. Ids made after a restart stay unique: their counter starts far above any setup's.
 */
import { vi } from "vitest";
import type { Db } from "@/db/client";
import { seeded } from "../../../../scripts/test-environment/synthetic-child";

type Uuid = `${string}-${string}-${string}-${string}-${string}`;

export function repeatable(seed: number) {
  const hex = () => Math.floor(rng() * 16).toString(16);
  let rng = seeded(seed);
  let n = 0;
  const uuid = vi.spyOn(globalThis.crypto, "randomUUID").mockImplementation(() => {
    n++;
    const h = Array.from({ length: 20 }, hex);
    h[12] = "4";
    h[16] = "89ab"[Math.floor(rng() * 4)];
    const s = h.join("") + n.toString(16).padStart(12, "0");
    return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}` as Uuid;
  });
  let mathRandom = seeded(seed + 1);
  const random = vi.spyOn(Math, "random").mockImplementation(() => mathRandom());
  const RealDate = Date;
  let t = RealDate.UTC(2026, 11, 23);
  class TickingDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(t++);
      else super(...(args as [string]));
    }
    static now() {
      return t++;
    }
    static [Symbol.hasInstance](x: unknown) {
      return x instanceof RealDate;
    }
  }
  globalThis.Date = TickingDate as unknown as DateConstructor;
  const restore = () => {
    globalThis.Date = RealDate;
    uuid.mockRestore();
    random.mockRestore();
  };
  /** Start again from a fixed point, whatever setup wrote (see above). */
  const restart = () => {
    if (n >= 2 ** 40) throw new Error("repeatable: setup made too many ids to restart safely");
    rng = seeded(seed + 2);
    mathRandom = seeded(seed + 3);
    n = 2 ** 40;
    t = RealDate.UTC(2026, 11, 24);
  };
  return Object.assign(restore, { restart });
}

/** Learner-data and content models the engine reads; every one has an `id`. */
const MODELS = [
  "practiceSession",
  "attempt",
  "helpTry",
  "skillJourney",
  "learningDecision",
  "diagnosticItem",
  "diagnosticSkill",
  "skillLesson",
] as const;

/**
 * The test database client with a fixed order for queries that give none, and id as the last
 * tie-break, ascending or descending: the standard runs both, so no result rests on one order.
 */
export function stableOrder(db: Db, dir: "asc" | "desc" = "asc"): Db {
  // No order: by id. An order that can tie (journeys started the same day, `startedOn`): id
  // breaks the tie.
  const byId = <A extends { orderBy?: unknown }>(args: A) => {
    const given = args.orderBy === undefined ? [] : [args.orderBy].flat();
    if (given.some((o) => o && typeof o === "object" && "id" in o)) return args;
    return { ...args, orderBy: [...given, { id: dir }] };
  };
  const query = Object.fromEntries(
    MODELS.map((m) => [
      m,
      {
        findMany: ({ args, query }: { args: object; query: (a: object) => unknown }) =>
          query(byId(args)),
        findFirst: ({ args, query }: { args: object; query: (a: object) => unknown }) =>
          query(byId(args)),
      },
    ]),
  );
  return db.$extends({ query } as never) as unknown as Db;
}
