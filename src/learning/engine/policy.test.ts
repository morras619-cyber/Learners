/**
 * The shared engine's own rules beyond version 4 (founder approval, 10 December 2026):
 * practice days, not calendar days, measure progress; being away is never forgetting; a six-week
 * limit with "not enough recent evidence" instead of a made-up outcome; question 107 (revise and
 * check again before suggesting a parent).
 */
import { describe, expect, it } from "vitest";
import { devPopulation, devPopulationWide, DEV_SEEDS } from "@/simulation/teach/population";
import { ENGINE_RULES, FROZEN_V4 } from "./rules";
import { drive, replay, ReplayError } from "./replay";
import { simulate } from "@/simulation/teach/shared-engine-driver";
import type { EngineEvent, EngineRequest } from "./types";

/** A made-up child whose first tries follow `right(n, req)`; comes back every `gap` days. */
function scripted(
  right: (n: number, req: Extract<EngineRequest, { type: "ask" }>) => boolean,
  gap: (visit: number) => number = () => 1,
) {
  let day = -1;
  let visits = 0;
  let n = 0;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      day = Math.max(day < 0 ? 0 : day + gap(visits++), req.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const ok = right(n++, req);
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: ok ? null : "MIX",
        form: `f${n % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
}

const app = { ...ENGINE_RULES, entryQuestions: 0 };

describe("shared engine timing", () => {
  it("counts practice days, not calendar days: a child who comes every other day gets the same teaching", () => {
    const daily = drive(
      "MIX",
      app,
      scripted(() => false),
    );
    const everyOther = drive(
      "MIX",
      app,
      scripted(
        () => false,
        () => 2,
      ),
    );
    expect(everyOther.trace.answers.length).toBe(daily.trace.answers.length);
    expect(everyOther.trace.decisions.map((d) => d.kind)).toEqual(
      daily.trace.decisions.map((d) => d.kind),
    );
  });

  it("never invents an outcome when the child stops coming: six weeks gives 'not enough recent evidence'", () => {
    // Right after explanation A; then the child comes only every 10 days and keeps slipping.
    const o = drive(
      "MIX",
      app,
      scripted(
        (n) => n < 4 || n % 3 !== 0,
        (v) => (v < 3 ? 1 : 10),
      ),
    ).outcome;
    expect(o.insufficientRecentEvidence).toBe(true);
    expect(o.notYetConfirmed).toBe(true);
    expect(o.referred).toBeNull();
    expect(o.verifiedDay).toBeNull();
  });

  it("a later check waits a week of calendar time, and being away longer is not forgetting", () => {
    // Always right; after verification the child is away for 40 days.
    let verified = false;
    const respond = scripted(() => true);
    const out = drive("MIX", app, (req) => {
      if (req.type === "visit" && req.reason === "later-check" && !verified) {
        verified = true;
        const ev = respond({ ...req, notBefore: (req.notBefore ?? 0) + 40 });
        return ev;
      }
      return respond(req);
    });
    const o = out.outcome;
    expect(o.verifiedDay).not.toBeNull();
    expect(o.laterChecks.length).toBe(2);
    expect(o.laterChecks[0].day).toBeGreaterThanOrEqual(o.lastTeachingDay + 47);
    // The one-week window was missed: "insufficient recent evidence", then a catch-up check,
    // never shown as memory at one week.
    expect(o.missedChecks).toBeGreaterThanOrEqual(1);
    expect(o.laterChecks[0].late).toBe(true);
    expect(out.trace.decisions.map((d) => d.kind)).not.toContain("forgotten");
    expect(out.trace.decisions.map((d) => d.kind)).toContain("late-check-passed");
    expect(o.laterChecks.every((c) => c.shown)).toBe(true);
    expect(o.retaught).toBe(false);
    expect(o.referred).toBeNull();
  });

  it("never refuses a sitting, but time never goes backwards", () => {
    expect(() =>
      replay("MIX", app, [
        { type: "visit", day: 5 },
        { type: "visit", day: 4 },
      ]),
    ).toThrow(ReplayError);
    // The same day again is accepted (decision D).
    expect(
      replay("MIX", app, [
        { type: "visit", day: 5 },
        { type: "visit", day: 5 },
      ]).next?.type,
    ).toBe("session");
  });
});

describe("question 107: forgetting twice means revision first, not an automatic referral", () => {
  const forgetful = [...devPopulation(), ...devPopulationWide()]
    .flatMap((p) => DEV_SEEDS.map((s) => ({ p, s })))
    .filter(({ p, s }) => {
      const v4 = simulate(p, s, FROZEN_V4).outcome;
      return v4.referred?.why.startsWith("forgotten twice") ?? false;
    });

  it("development learners exist who version 4 referred for forgetting twice", () => {
    expect(forgetful.length).toBeGreaterThan(0);
  });

  it("revises, informs the parent that revision was needed, and checks alone again", () => {
    // Only question 107 differs here: version 4's own memory-check timing is kept, so the same
    // children forget twice (the v4.2 schedule is tested in policy.retention.test.ts).
    const q107 = { ...ENGINE_RULES, retention: FROZEN_V4.retention };
    for (const { p, s } of forgetful) {
      const { outcome: o, trace } = simulate(p, s, q107);
      expect(o.revised, p.id).toBe(true);
      expect(trace.decisions.some((d) => d.kind === "revision-needed")).toBe(true);
      // No referral simply because forgetting happened twice.
      expect(o.referred?.why.startsWith("forgotten twice") ?? false).toBe(false);
      // After revision there is another assessment alone (a block of checks or a referral
      // from lack of progress), never a jump straight to a parent.
      const rev = trace.decisions.findIndex((d) => d.kind === "revision-needed");
      const after = trace.decisions.slice(rev + 1).map((d) => d.kind);
      if (after.includes("parent-suggested"))
        expect(
          trace.answers.some(
            (a, i) => a.purpose === "check" && i > (trace.decisions[rev].evidence.at(-1) ?? -1),
          ),
        ).toBe(true);
    }
  }, 120_000);

  it("suggests a parent only if the child still forgets after revision and support", () => {
    // Right in every check, wrong in every later check: forgets each time.
    const o = drive(
      "MIX",
      app,
      scripted((_n, req) => req.purpose !== "later-check"),
    );
    expect(o.outcome.revised).toBe(true);
    expect(o.outcome.referred?.why).toMatch(/still forgets after revision/);
    const kinds = o.trace.decisions.map((d) => d.kind);
    expect(kinds.filter((k) => k === "forgotten").length).toBe(3);
    expect(kinds.indexOf("revision-needed")).toBeLessThan(kinds.indexOf("parent-suggested"));
  });
});
