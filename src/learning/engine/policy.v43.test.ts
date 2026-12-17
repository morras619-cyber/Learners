/**
 * Rules v4.3 (founder approval of I3-0a and I3-0b, 10 December 2026). NOT INDEPENDENTLY
 * VALIDATED: these tests show the rules do what was approved, with made-up children; no hidden
 * set has judged them.
 *
 * Decision 1: a memory check failed by a child who practised in the 7 days before is never called
 * "forgotten". The way back to "can do it alone" is version 4's own standard, unchanged: a block
 * of at least 5 fresh questions alone, on 2+ days, from 2+ kinds, with a story question right and
 * the mix-up never shown. There is no shorter confirmation check.
 *
 * Decision 2 (engine part): practice on the same skill in another open journey ("elsewhere")
 * counts in the practice history and stops "B helped" being credited; it is never evidence.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES, FROZEN_V4 } from "./rules";
import { drive, replay, ReplayError } from "./replay";
import type { Trace } from "./policy";
import type { EngineEvent, EngineRequest } from "./types";

const app = { ...ENGINE_RULES, entryQuestions: 0 };
type Ask = Extract<EngineRequest, { type: "ask" }>;

/**
 * A made-up child who comes once a day (every day if `daily`, otherwise only when something is
 * due). The first `failChecks` memory-check questions are answered wrong (showing the mix-up if
 * `mixInCheck`); everything else is right. `elsewhere(day)` adds sittings in another journey.
 */
function child(o: {
  daily: boolean;
  failChecks: number;
  mixInCheck: boolean;
  elsewhere?: (day: number) => boolean;
  wrongA?: boolean;
  /** Days late for every visit that has a due date (a missed window gives a catch-up check). */
  lateBy?: number;
}) {
  let day = 0;
  let started = false;
  let failed = 0;
  const requests: EngineRequest[] = [];
  const respond = (req: EngineRequest): EngineEvent | EngineEvent[] => {
    requests.push(req);
    if (req.type === "visit") {
      if (!started) {
        started = true;
        return { type: "visit", day: 0 };
      }
      day = o.daily
        ? day + 1
        : Math.max(day + 1, req.notBefore === null ? 0 : req.notBefore + (o.lateBy ?? 0));
      const visit: EngineEvent = { type: "visit", day };
      return o.elsewhere?.(day) ? [{ type: "elsewhere", day }, visit] : visit;
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    let ok = true;
    if (req.purpose === "later-check" && failed < o.failChecks) {
      failed++;
      ok = false;
    }
    if (o.wrongA && req.purpose === "after-explain" && lessons(requests).at(-1) === "A") ok = false;
    return answer(
      req,
      ok,
      ok ? null : req.purpose === "later-check" && !o.mixInCheck ? null : "MIX",
    );
  };
  return { respond, requests };
}
const answer = (req: Ask, correct: boolean, misconception: string | null): EngineEvent => ({
  type: "ask",
  answer: {
    correct,
    notSure: false,
    misconception,
    form: `f${req.day % 3}`,
    category: req.kind === "application" ? "application" : "procedural",
  },
});
const lessons = (rs: EngineRequest[]) =>
  rs.flatMap((r) => (r.type === "session" && r.kind === "lesson" ? [r.method] : []));
const lessonDays = (rs: EngineRequest[]) =>
  rs.flatMap((r) => (r.type === "session" && r.kind === "lesson" ? [r.day] : []));
/** A note that says the child forgot (not one that says "not forgetting"). */
const SAYS_FORGOT = /(?<!not called |not )forg/i;
const kinds = (t: Trace) => t.decisions.map((d) => d.kind);

/** Version 4's full "can do it alone" standard, checked directly on a decision's evidence. */
function meetsV4Standard(t: Trace, evidence: number[]) {
  const a = evidence.map((k) => t.answers[k]);
  return (
    a.length >= ENGINE_RULES.verify.firstBlock &&
    a.every((x) => x.purpose === "check" && !x.helped && x.misconception === null) &&
    new Set(a.map((x) => x.day)).size >= ENGINE_RULES.verify.minDays &&
    new Set(a.map((x) => x.form)).size >= ENGINE_RULES.verify.minForms &&
    a.some((x) => x.category === "application" && x.correct)
  );
}

describe("v4.3 decision 1: a check not passed while practising is never called forgetting", () => {
  it("mix-up not shown: no new lesson, and 'can do it alone' again only under version 4's full standard", () => {
    const c = child({ daily: true, failChecks: 4, mixInCheck: false });
    const { trace, outcome } = drive("MIX", app, c.respond, 50_000);
    const ks = kinds(trace);
    expect(ks).not.toContain("forgotten");
    const k = ks.indexOf("not-shown-while-practising");
    expect(k).toBeGreaterThan(-1);
    const failed = trace.decisions[k];
    expect(failed.check).toMatchObject({ number: 1, late: false, mixUpShown: false });
    expect(failed.check!.daysSincePractice).toBeLessThan(7);
    expect(failed.note).toContain("not called forgetting");
    expect(ks[k + 1]).toBe("practise-again");
    expect(outcome.practisedAgain).toBe(true);
    expect(outcome.retaught).toBe(false);
    // No lesson between the check and "can do it alone" again.
    const again = trace.decisions.slice(k).find((d) => d.kind === "independent-confirmed")!;
    expect(again).toBeTruthy();
    expect(lessonDays(c.requests).filter((d) => d >= failed.day && d <= again.day)).toEqual([]);
    // The same standard as the first time: nothing shorter replaces it.
    expect(meetsV4Standard(trace, again.evidence)).toBe(true);
    for (const d of trace.decisions.filter((x) => x.kind === "independent-confirmed"))
      expect(meetsV4Standard(trace, d.evidence)).toBe(true);
    // Memory checks restart from the new milestone (7 days after it), as after re-teaching.
    const next = trace.decisions.slice(k + 1).find((d) => d.check)!;
    const asked = trace.answers[next.evidence[0]].day;
    expect(asked - again.day).toBe(7);
  });

  it("mix-up shown in the check: taught again with the explanation that worked (version 4's route)", () => {
    const c = child({ daily: true, failChecks: 4, mixInCheck: true });
    const { trace, outcome } = drive("MIX", app, c.respond, 50_000);
    const ks = kinds(trace);
    expect(ks).not.toContain("forgotten");
    const k = ks.indexOf("not-shown-while-practising");
    expect(trace.decisions[k].check!.mixUpShown).toBe(true);
    expect(ks[k + 1]).toBe("retaught");
    expect(trace.decisions[k + 1].note).toContain("the mix-up showed again");
    expect(outcome.retaught).toBe(true);
    expect(outcome.practisedAgain).toBe(false);
    // A lesson with the explanation that worked (A here) after the check.
    const failedDay = trace.decisions[k].day;
    expect(lessonDays(c.requests).some((d) => d >= failedDay)).toBe(true);
    expect(lessons(c.requests).at(-1)).toBe(outcome.worked);
  });

  it("a child who did not practise keeps version 4's word and route ('forgotten', taught again)", () => {
    const c = child({ daily: false, failChecks: 4, mixInCheck: false });
    const { trace, outcome } = drive("MIX", app, c.respond, 50_000);
    const f = trace.decisions.find((d) => d.kind === "forgotten")!;
    expect(f.check!.daysSincePractice).toBeGreaterThanOrEqual(7);
    expect(kinds(trace)).not.toContain("not-shown-while-practising");
    expect(kinds(trace)).not.toContain("practise-again");
    expect(outcome.retaught).toBe(true);
  });

  it("frozen version 4's setting calls every failed check 'forgotten'", () => {
    const rules = { ...app, retention: { ...app.retention, failedWhilePractising: "v4" as const } };
    const c = child({ daily: true, failChecks: 4, mixInCheck: false });
    const { trace } = drive("MIX", rules, c.respond, 50_000);
    expect(kinds(trace)).toContain("forgotten");
    expect(kinds(trace)).not.toContain("not-shown-while-practising");
    expect(FROZEN_V4.retention.failedWhilePractising).toBe("v4");
  });

  it("question 107 still counts it: a second check not passed leads to revision, never to 'forgotten'", () => {
    const c = child({ daily: true, failChecks: 8, mixInCheck: false });
    const { trace, outcome } = drive("MIX", app, c.respond, 50_000);
    const ks = kinds(trace);
    expect(ks.filter((x) => x === "not-shown-while-practising")).toHaveLength(2);
    expect(ks).toContain("revision-needed");
    expect(ks).not.toContain("forgotten");
    expect(outcome.revised).toBe(true);
  });

  it("never says 'forgets' after checks that were not called forgetting, even at a referral", () => {
    const c = child({ daily: true, failChecks: 12, mixInCheck: false });
    const { trace, outcome } = drive("MIX", app, c.respond, 50_000);
    expect(kinds(trace)).not.toContain("forgotten");
    expect(kinds(trace)).toContain("parent-suggested");
    for (const d of trace.decisions) expect(d.note, d.kind).not.toMatch(SAYS_FORGOT);
    expect(outcome.revised).toBe(true);
    // Founder decision (10 December 2026): the revision after a second failure includes a lesson
    // only when the mix-up is still demonstrated; here it never showed, so no lesson after it.
    const firstFail = trace.decisions.find((d) => d.kind === "not-shown-while-practising")!.day;
    expect(lessonDays(c.requests).filter((d) => d >= firstFail)).toEqual([]);
  });

  it("a revision lesson after a second failure when the mix-up is still demonstrated", () => {
    const c = child({ daily: true, failChecks: 8, mixInCheck: true });
    const { trace, outcome } = drive("MIX", app, c.respond, 50_000);
    const revisionDay = trace.decisions.find((d) => d.kind === "revision-needed")!.day;
    expect(lessonDays(c.requests).some((d) => d >= revisionDay)).toBe(true);
    expect(kinds(trace)).not.toContain("forgotten");
    expect(outcome.revised).toBe(true);
  });

  it("practice before a follow-up check counts as recent practice (founder decision 3)", () => {
    // 2 of 4 right at the one-week check (follow-up needed), practice elsewhere that day, then the
    // follow-up questions on a later day, failed: "while practising", never "forgotten".
    let laterAsked = 0;
    const base = child({ daily: false, failChecks: 0, mixInCheck: false });
    let day = 0;
    const respond = (req: EngineRequest): EngineEvent | EngineEvent[] => {
      if (req.type === "visit") {
        const ev = base.respond(req) as EngineEvent;
        day = (ev as { day: number }).day;
        // Practice on this skill in another journey on the day of the first check questions.
        return laterAsked === 4 ? [{ type: "elsewhere", day: day - 1 }, ev] : ev;
      }
      if (req.type === "ask" && req.purpose === "later-check") {
        laterAsked++;
        const ok = laterAsked <= 4 ? laterAsked <= 2 : false;
        return answer(req, ok, null);
      }
      return base.respond(req);
    };
    const { trace } = drive("MIX", app, respond, 50_000);
    const first = trace.decisions.find((d) => d.check?.number === 1)!;
    expect(first.kind).toBe("not-shown-while-practising");
    expect(first.check!.daysSincePractice).toBeLessThan(app.retention.withoutPracticeDays);
  });

  it("a failed catch-up check is not called forgetting when the child is taught again", () => {
    const c = child({ daily: false, failChecks: 4, mixInCheck: false, lateBy: 12 });
    const { trace } = drive("MIX", app, c.respond, 50_000);
    expect(kinds(trace)).toContain("late-check-failed");
    expect(kinds(trace)).toContain("retaught");
    for (const d of trace.decisions) expect(d.note, d.kind).not.toMatch(SAYS_FORGOT);
    // Frozen version 4 keeps its own wording.
    const v4 = child({ daily: false, failChecks: 4, mixInCheck: false, lateBy: 12 });
    const old = drive("MIX", FROZEN_V4, v4.respond, 50_000).trace;
    expect(old.decisions.some((d) => SAYS_FORGOT.test(d.note))).toBe(true);
  });

  it("the record replays exactly", () => {
    const c = child({ daily: true, failChecks: 4, mixInCheck: false });
    const run = drive("MIX", app, c.respond, 50_000);
    const again = replay("MIX", app, run.events);
    expect(again.outcome).toEqual(run.outcome);
    expect(again.trace).toEqual(run.trace);
  });
});

describe("v4.3 decision 2: practice in another open journey on the same skill", () => {
  it("counts in the practice history: a passed check becomes 'alone while practising', never evidence", () => {
    // No practice of its own between checks, but sittings in the other journey every day.
    const c = child({ daily: false, failChecks: 0, mixInCheck: false, elsewhere: () => true });
    const run = drive("MIX", app, c.respond, 50_000);
    const checks = run.trace.decisions.filter((d) => d.check);
    expect(checks.length).toBeGreaterThan(0);
    for (const d of checks) {
      expect(d.kind).toBe("alone-while-practising");
      expect(d.check!.daysSincePractice).toBe(0);
    }
    expect(checks[0].check!.practiceSessions).toBeGreaterThan(0);
    // Evidence still comes only from this journey's own answers.
    expect(run.trace.elsewhere.length).toBeGreaterThan(0);
    const asks = run.events.filter((e) => e.type === "ask").length;
    for (const d of run.trace.decisions) for (const k of d.evidence) expect(k).toBeLessThan(asks);
    // Without those sittings, the same child is "remembered".
    const alone = drive(
      "MIX",
      app,
      child({ daily: false, failChecks: 0, mixInCheck: false }).respond,
    );
    expect(alone.trace.decisions.filter((d) => d.check).map((d) => d.kind)).toContain("remembered");
  });

  it("stops 'B helped' being credited when the other journey practised during the B round", () => {
    const base = { daily: true, failChecks: 0, mixInCheck: false, wrongA: true };
    const plain = drive("MIX", app, child(base).respond, 50_000);
    expect(kinds(plain.trace)).toContain("b-helped");
    // The B round starts after two A rounds (from day 4 at the earliest).
    const mixed = drive("MIX", app, child({ ...base, elsewhere: (d) => d >= 4 }).respond, 50_000);
    expect(kinds(mixed.trace)).not.toContain("b-helped");
    expect(kinds(mixed.trace)).toContain("b-not-shown");
    expect(mixed.outcome.bEffect).toBe("improved, B not shown to be the cause");
  });

  it("'elsewhere' events replay exactly, and a bad one is refused", () => {
    const c = child({
      daily: false,
      failChecks: 0,
      mixInCheck: false,
      elsewhere: (d) => d % 3 === 0,
    });
    const run = drive("MIX", app, c.respond, 50_000);
    expect(replay("MIX", app, run.events).trace).toEqual(run.trace);
    expect(() => replay("MIX", app, [{ type: "elsewhere", day: -1 }])).toThrow(ReplayError);
  });
});
