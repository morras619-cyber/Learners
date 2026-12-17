/**
 * Memory checks fixed by the "can do it alone" milestone, and later episodes (founder approval,
 * 10 December 2026):
 *   1. The first check is due 7 days after the milestone, the second 21 days after it. Ordinary
 *      practice never moves these dates.
 *   2. "Remembered" only with no practice in the 7 days before; otherwise "could still do it alone
 *      while practising", with the practice history.
 *   3. A missed window is "insufficient recent evidence", never forgetting; the catch-up check
 *      that follows is marked late and never shown as memory at one or three weeks.
 *   4. A later episode may start with the explanation that worked before, checked afresh.
 * Version 4's own timing is kept only in FROZEN_V4; where the v4.2 schedule differs, no
 * equivalence with version 4 is claimed (the last test states exactly what differs).
 */
import { describe, expect, it } from "vitest";
import { devPopulation, devPopulationWide, DEV_SEEDS } from "@/simulation/teach/population";
import { simulate } from "@/simulation/teach/shared-engine-driver";
import { ENGINE_RULES, FROZEN_V4 } from "./rules";
import { drive, replay } from "./replay";
import type { Trace } from "./policy";
import type { EngineDecision, EngineEvent, EngineRequest, Method } from "./types";

const app = { ...ENGINE_RULES, entryQuestions: 0 };
type Ask = Extract<EngineRequest, { type: "ask" }>;

/**
 * A made-up child: sits down `sittings(d)` times on calendar day d; comes before a check is due
 * only if `early(d)`. First tries follow `right(req, day)`.
 */
function child(o: {
  right: (req: Ask, day: number) => boolean;
  sittings: (day: number) => number;
  early?: (day: number) => boolean;
  /** Whether a wrong answer shows the mix-up (default: always). */
  mix?: (req: Ask) => boolean;
}) {
  let day = 0;
  let used = 0;
  let started = false;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      if (!started) {
        started = true;
        used = 1;
        return { type: "visit", day: 0 };
      }
      for (;;) {
        if (used < o.sittings(day) && (o.early?.(day) || day >= (req.notBefore ?? 0))) {
          used++;
          return { type: "visit", day };
        }
        day++;
        used = 0;
        if (day > 3000) throw new Error("no sitting");
      }
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const ok = o.right(req, day);
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: ok || (o.mix && !o.mix(req)) ? null : "MIX",
        form: `f${day % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
}
const run = (c: ReturnType<typeof child>, start: Method | null = null) =>
  drive("MIX", app, c, 50_000, { start });

const always = () => true;
const milestoneOf = (t: Trace) => t.decisions.find((d) => d.kind === "independent-confirmed")!.day;
const memory = (t: Trace) => t.decisions.filter((d) => d.check);

describe("memory checks fixed by the milestone", () => {
  it("a child who practises every day still gets both checks, on milestone + 7 and + 21", () => {
    const { outcome, trace } = run(child({ right: always, sittings: () => 1, early: () => true }));
    const M = milestoneOf(trace);
    expect(outcome.laterChecks.map((c) => c.day)).toEqual([M + 7, M + 21]);
    expect(trace.answers.some((a) => a.purpose === "extra-practice" && a.day > M)).toBe(true);
    for (const d of memory(trace)) {
      expect(d.kind).toBe("alone-while-practising");
      expect(d.check!.late).toBe(false);
      expect(d.check!.practiceSessions).toBeGreaterThan(0);
      expect(d.check!.daysSincePractice).toBeLessThan(7);
    }
    expect(outcome.missedChecks).toBe(0);
  });

  it("practice never moves the dates: the same days with and without practice in between", () => {
    const practising = run(child({ right: always, sittings: () => 1, early: () => true }));
    const resting = run(child({ right: always, sittings: () => 1 }));
    const rel = (o: typeof practising) =>
      o.outcome.laterChecks.map((c) => c.day - milestoneOf(o.trace));
    expect(rel(practising)).toEqual([7, 21]);
    expect(rel(resting)).toEqual([7, 21]);
  });

  it("'remembered' only with no practice in the 7 days before, with the practice history", () => {
    const { trace } = run(child({ right: always, sittings: () => 1 }));
    const checks = memory(trace);
    expect(checks.map((d) => d.kind)).toEqual(["remembered", "remembered"]);
    for (const d of checks) {
      expect(d.check!.practiceSessions).toBe(0);
      expect(d.check!.daysSincePractice).toBeGreaterThanOrEqual(7);
    }
  });

  it("each check is the first thing in its sitting: no practice that day before it, no help", () => {
    const { trace } = run(child({ right: always, sittings: () => 3, early: () => true }));
    trace.answers.forEach((a, i) => {
      if (a.purpose !== "later-check") return;
      expect(a.helped).toBe(false);
      const before = trace.answers.slice(0, i).filter((b) => b.day === a.day);
      expect(before.every((b) => b.purpose === "later-check")).toBe(true);
    });
  });

  it("a missed window is insufficient recent evidence, then a late catch-up check, never forgetting", () => {
    // Comes daily until the milestone, then is away until well after the one-week window.
    const M = milestoneOf(run(child({ right: always, sittings: () => 1 })).trace);
    const { outcome, trace } = run(
      child({ right: always, sittings: (d) => (d <= M || d >= M + 30 ? 1 : 0) }),
    );
    const kinds = trace.decisions.map((d) => d.kind);
    const missed = trace.decisions.find((d) => d.kind === "insufficient-recent-evidence")!;
    expect(missed.note).toMatch(/one-week check was not taken by day .*not forgetting/);
    expect(kinds).not.toContain("forgotten");
    expect(kinds).not.toContain("parent-suggested");
    const first = memory(trace)[0];
    expect(first.kind).toBe("late-check-passed");
    expect(first.check).toMatchObject({ number: 1, late: true });
    expect(first.note).toMatch(/not memory at one week/);
    expect(outcome.laterChecks[0]).toMatchObject({ late: true, shown: true });
    // After a late first check, the second waits at least 14 days, and falls after its own
    // three-week window: a catch-up too, never memory at three weeks.
    const second = memory(trace)[1];
    expect(second.day - first.day).toBeGreaterThanOrEqual(14);
    expect(second.kind).toBe("late-check-passed");
    expect(outcome.missedChecks).toBe(2);
  });

  it("a failed catch-up check means teaching again (no memory claim), with the long gap noted", () => {
    const M = milestoneOf(run(child({ right: always, sittings: () => 1 })).trace);
    const { outcome, trace } = run(
      child({
        right: (req, day) => !(req.purpose === "later-check" && day < M + 60),
        sittings: (d) => (d <= M || d >= M + 30 ? 1 : 0),
      }),
    );
    const failed = trace.decisions.find((d) => d.kind === "late-check-failed")!;
    expect(failed.check!.late).toBe(true);
    expect(failed.note).toMatch(/catch-up .* days after/);
    expect(outcome.retaught).toBe(true);
    expect(trace.decisions.map((d) => d.kind)).not.toContain("remembered");
  });

  it("follow-up questions not taken within 3 days: insufficient evidence, then a catch-up check", () => {
    // 2 of 4 right at the first check, one wrong without the mix-up (so follow-up questions are
    // due), then away for a week.
    const M = milestoneOf(run(child({ right: always, sittings: () => 1 })).trace);
    let asked = 0;
    let n = 0;
    const { trace } = run(
      child({
        right: (req) => req.purpose !== "later-check" || ++asked > 2,
        mix: (req) => req.purpose !== "later-check" || ++n !== 2,
        sittings: (d) => (d <= M + 7 || d >= M + 14 ? 1 : 0),
      }),
    );
    const missed = trace.decisions.find((d) => d.kind === "insufficient-recent-evidence")!;
    expect(missed.note).toMatch(/follow-up questions were not taken/);
    expect(memory(trace)[0].check!.late).toBe(true);
  });

  it("rebuilds exactly from the saved record", () => {
    const out = run(child({ right: always, sittings: () => 2, early: () => true }));
    const back = replay("MIX", app, out.events);
    expect(back.trace).toEqual(out.trace);
    expect(back.outcome).toEqual(out.outcome);
  });
});

describe("later episodes start with the explanation that worked before, checked afresh", () => {
  it("starts with B when B worked last time, and judges it on this episode's answers only", () => {
    const { trace } = run(child({ right: always, sittings: () => 1 }), "B");
    const worked = trace.decisions[0];
    expect(worked.kind).toBe("explanation-worked");
    expect(worked.note).toMatch(/B worked again, checked afresh/);
    expect(worked.evidence.every((i) => trace.answers[i].purpose === "after-explain")).toBe(true);
    expect(trace.steps.some((s) => s.what.includes("starting with explanation B"))).toBe(true);
  });

  it("if B does not work this time, A is taught next (nothing is assumed from last time)", () => {
    let lessons = 0;
    const c = child({
      right: (req) => req.purpose !== "after-explain" || lessons >= 2,
      sittings: () => 1,
    });
    const { trace, outcome } = drive(
      "MIX",
      app,
      (req) => {
        if (req.type === "session" && req.kind === "lesson") lessons++;
        return c(req);
      },
      50_000,
      { start: "B" },
    );
    expect(outcome.explanationsTried).toEqual(["B", "A"]);
    expect(outcome.worked).toBe("A");
    expect(trace.decisions.map((d) => d.kind)).not.toContain("b-helped");
  });
});

describe("what differs from frozen version 4 (no equivalence claimed there)", () => {
  const all = [...devPopulation(), ...devPopulationWide()].flatMap((p) =>
    DEV_SEEDS.map((s) => ({ p, s })),
  );
  const upToFirstCheck = (ds: EngineDecision[]) => {
    const k = ds.findIndex((d) => d.kind === "remembered" || d.kind === "forgotten");
    return (k < 0 ? ds : ds.slice(0, k + 1)).map(({ kind, day, evidence, note }) => ({
      kind,
      day,
      evidence,
      note,
    }));
  };

  it("only the memory-check schedule differs: everything up to the first check is version 4's", () => {
    // Version 4's rules with only the schedule changed, on version 4's daily learners.
    const scheduleOnly = { ...FROZEN_V4, retention: ENGINE_RULES.retention };
    let differ = 0;
    for (const { p, s } of all) {
      const v4 = simulate(p, s, FROZEN_V4);
      const v42 = simulate(p, s, scheduleOnly);
      expect(upToFirstCheck(v42.trace.decisions), p.id).toEqual(upToFirstCheck(v4.trace.decisions));
      // With the new schedule the second check (when on time) is exactly 21 days after the
      // milestone it follows.
      const ds = v42.trace.decisions;
      ds.forEach((d, i) => {
        if (d.check?.number !== 2 || d.check.late) return;
        const m = ds.slice(0, i).findLast((x) => x.kind === "independent-confirmed")!;
        const asked = v42.trace.answers[d.evidence[0]].day;
        expect(asked - m.day, p.id).toBe(21);
      });
      if (JSON.stringify(v4.outcome.laterChecks) !== JSON.stringify(v42.outcome.laterChecks))
        differ++;
    }
    // Some children's memory-check days differ from version 4 (stated in the report).
    expect(differ).toBeGreaterThan(0);
  }, 120_000);
});
