/**
 * When a teaching sitting may start (I3, F5): never an extra-practice sitting the engine cannot
 * use; come back tomorrow, or on the memory check's day, whose date never moves.
 */
import { describe, expect, it } from "vitest";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { replay, type Position } from "./replay";
import { chooseWithReuse, REUSE_AFTER_DAYS, seedOf, visitToday } from "./sitting-rules";
import type { PackQuestion, SubjectPack } from "./pack";
import type { EngineEvent } from "./types";

const rules = grade6Fractions.rules;
const CODE = "ADDS_TOPS_AND_BOTTOMS";

/**
 * A made-up child who comes once a day (on the due day for memory checks) and answers every
 * question right, in two forms, with the story questions right. Stops when `stop` says so.
 */
function until(stop: (p: Position, day: number) => boolean) {
  const events: EngineEvent[] = [];
  let day = 0;
  let sat = false;
  let forms = 0;
  for (let n = 0; n < 5000; n++) {
    const pos = replay(CODE, rules, events);
    if (stop(pos, day)) return { events, day, pos };
    const req = pos.next;
    if (!req) throw new Error("finished before the stop");
    if (req.type === "visit") {
      if (req.notBefore !== null) day = Math.max(day, req.notBefore);
      else if (sat) day++;
      sat = req.reason !== "start";
      events.push({ type: "visit", day });
    } else if (req.type === "session") events.push({ type: "session" });
    else if (req.type === "help-again") events.push({ type: "help-again", correct: true });
    else
      events.push({
        type: "ask",
        answer: {
          correct: true,
          notSure: false,
          misconception: null,
          form: req.kind === "application" ? "story" : `form-${forms++ % 2}`,
          category: req.kind === "application" ? "application" : "procedural",
        },
      });
  }
  throw new Error("never stopped");
}

describe("a sitting today", () => {
  it("a new journey starts today with the start visit and the first lesson visit", () => {
    expect(visitToday(CODE, rules, [], {}, 0)).toEqual({ ok: true, visits: 2, memoryCheck: false });
    // A journey started some days ago and not yet begun starts on the day the child comes.
    expect(visitToday(CODE, rules, [], {}, 3)).toEqual({ ok: true, visits: 2, memoryCheck: false });
  });

  it("after the lesson and its questions, the next useful sitting is tomorrow (no extra sitting)", () => {
    const { events } = until((p) => p.trace.answers.length === 2 && p.next?.type === "visit");
    expect(visitToday(CODE, rules, events, {}, 0)).toEqual({ ok: false, on: 1, why: "tomorrow" });
    expect(visitToday(CODE, rules, events, {}, 1)).toEqual({
      ok: true,
      visits: 1,
      memoryCheck: false,
    });
    expect(visitToday(CODE, rules, events, {}, 4)).toEqual({
      ok: true,
      visits: 1,
      memoryCheck: false,
    });
  });

  it("while a memory check is not yet due, the child is told its day, which never moves", () => {
    const { events, day, pos } = until(
      (p, d) => p.next?.type === "visit" && p.next.notBefore !== null && p.next.notBefore > d,
    );
    const due = (pos.next as { notBefore: number }).notBefore;
    expect(visitToday(CODE, rules, events, {}, day)).toEqual({
      ok: false,
      on: due,
      why: "memory-check",
    });
    expect(visitToday(CODE, rules, events, {}, due - 1)).toEqual({
      ok: false,
      on: due,
      why: "memory-check",
    });
    expect(visitToday(CODE, rules, events, {}, due)).toEqual({
      ok: true,
      visits: 1,
      memoryCheck: true,
    });
    // A late sitting is a catch-up, never refused.
    expect(visitToday(CODE, rules, events, {}, due + 30)).toEqual({
      ok: true,
      visits: 1,
      memoryCheck: true,
    });
  });

  it("a finished journey has no sitting", () => {
    const { events, day } = until((p) => p.outcome !== null);
    expect(visitToday(CODE, rules, events, {}, day + 1)).toMatchObject({
      ok: false,
      why: "finished",
    });
  });

  it("a day before the last sitting (a clock problem) waits until the next day", () => {
    const { events } = until((p) => p.trace.answers.length === 4 && p.next?.type === "visit");
    const last = Math.max(...events.flatMap((e) => (e.type === "visit" ? [e.day] : [])));
    expect(visitToday(CODE, rules, events, {}, last - 1)).toEqual({
      ok: false,
      on: last,
      why: "tomorrow",
    });
  });
});

describe("question seeds", () => {
  it("are the same for the same text and differ between texts", () => {
    expect(seedOf("journey:ask:3")).toBe(seedOf("journey:ask:3"));
    expect(seedOf("journey:ask:3")).not.toBe(seedOf("journey:ask:4"));
    for (const t of ["", "a", "x".repeat(500)]) {
      expect(Number.isInteger(seedOf(t))).toBe(true);
      expect(seedOf(t)).toBeGreaterThanOrEqual(0);
      expect(seedOf(t)).toBeLessThan(2_000_000_000);
    }
  });
});

describe("asking a question again (founder decision after the I3 report)", () => {
  /** A tiny question bank: questions q1..qN; seen keys are the same as question keys. */
  const bank = (n: number): Pick<SubjectPack, "choose"> => ({
    choose: ({ asked, avoid }) => {
      for (let i = 1; i <= n; i++) {
        const key = `q${i}`;
        if (asked.some((a) => a.key === key) || avoid?.has(key)) continue;
        return {
          form: "f",
          skill: "s",
          category: "c",
          key,
          showsMixUp: false,
          question: {},
        } as PackQuestion;
      }
      throw new Error("no fresh question");
    },
  });
  const at = new Date("2027-03-01T10:00:00Z");
  const daysAgo = (d: number) => new Date(at.getTime() - d * 24 * 60 * 60 * 1000);
  const input = (
    purpose: "practice" | "extra-practice" | "after-explain" | "check" | "later-check",
  ) => ({
    code: "X",
    request: { kind: "new" as const, purpose },
    seed: 1,
    language: "en",
  });

  it("takes a fresh question whenever there is one, never marked as a repeat", () => {
    const q = chooseWithReuse(bank(3), {
      input: input("practice"),
      earlier: [{ form: "f", key: "q1", day: 0 }],
      now: [],
      seen: new Map(),
      today: 1,
      at,
    });
    expect(q).toMatchObject({ key: "q2", repeat: false });
  });

  it("for practice, reuses only a question last seen at least four weeks ago, marked as a repeat", () => {
    const q = chooseWithReuse(bank(3), {
      input: input("practice"),
      earlier: [
        { form: "f", key: "q1", day: 40 - REUSE_AFTER_DAYS + 1 }, // 27 days ago: too recent
        { form: "f", key: "q2", day: 40 - REUSE_AFTER_DAYS }, // 28 days ago: may come back
      ],
      now: [],
      seen: new Map([["q3", daysAgo(5)]]),
      today: 40,
      at,
    });
    expect(q).toMatchObject({ key: "q2", repeat: true });
  });

  it("counts a question seen anywhere in the topic by its last time, and never reuses one from this sitting", () => {
    const pick = (seenQ1: number) =>
      chooseWithReuse(bank(2), {
        input: input("extra-practice"),
        earlier: [],
        now: [{ form: "f", key: "q2" }],
        seen: new Map([
          ["q1", daysAgo(seenQ1)],
          ["q2", daysAgo(60)],
        ]),
        today: 60,
        at,
      });
    expect(() => pick(10)).toThrow();
    expect(pick(30)).toMatchObject({ key: "q1", repeat: true });
  });

  it.each(["after-explain", "check", "later-check"] as const)(
    "never reuses a question whose answer is evidence (%s)",
    (purpose) => {
      expect(() =>
        chooseWithReuse(bank(1), {
          input: input(purpose),
          earlier: [{ form: "f", key: "q1", day: 0 }],
          now: [],
          seen: new Map(),
          today: 200,
          at,
        }),
      ).toThrow();
    },
  );
});
