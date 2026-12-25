/**
 * The three Brain faults the A-B51-4 educational review found (25 December 2026; FD-0084, FD-0086),
 * each reproduced against the engine before it was corrected, with controls. "v4.3-b51" only.
 * Made-up children: these show what the software does, never that children learn.
 */
import { describe, expect, it } from "vitest";
import type { Trace } from "../policy";
import { drive } from "../replay";
import { ENGINE_RULES } from "../rules";
import type { EngineEvent, EngineRequest } from "../types";
import { failedStrategies, journeyWalk } from "./delivery";
import { ENGINE_RULES_V43_B51 } from "./rules";
import { EXPLANATION_B } from "./strategies";

const B51 = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };
type Ask = Extract<EngineRequest, { type: "ask" }>;
/** What a made-up child knows when it answers. */
type Now = { req: Ask; lessons: string[]; asked: number; checks: number; daysSinceLesson: number };

/** Comes every day (memory checks on their due day). `right` decides; `mix` shows the mix-up. */
function learner(right: (n: Now) => boolean, mix: (n: Now) => boolean = () => true) {
  let day = 0;
  let started = false;
  let asked = 0;
  let checks = 0;
  let lessonDay = 0;
  const lessons: string[] = [];
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      if (started) day = Math.max(day + 1, req.notBefore ?? 0);
      started = true;
      return { type: "visit", day };
    }
    if (req.type === "session") {
      if (req.kind === "lesson") {
        lessons.push(req.method);
        lessonDay = day;
      }
      return { type: "session" };
    }
    if (req.type === "help-again") return { type: "help-again", correct: false };
    const now = { req, lessons, asked: asked++, checks, daysSinceLesson: day - lessonDay };
    if (req.purpose === "check") checks++;
    const ok = right(now);
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: !ok && mix(now) ? "MIX" : null,
        form: `f${asked % 3}`,
        category: req.kind === "application" || asked % 2 === 0 ? "application" : "procedural",
      },
    };
  };
  return { respond, lessons };
}
const run = (
  right: (n: Now) => boolean,
  opts: Parameters<typeof drive>[4] = {},
  mix?: (n: Now) => boolean,
) => {
  const c = learner(right, mix);
  const r = drive("MIX", B51, c.respond, 50_000, opts);
  return { ...r, lessons: c.lessons };
};
const kinds = (t: Trace) => t.decisions.map((d) => d.kind);
const request = (t: Trace) => t.decisions.find((d) => d.kind === "parent-suggested");
const checksAlone = (t: Trace) => t.answers.filter((a) => a.purpose === "check" && !a.helped);
const lessonDays = (events: EngineEvent[], opts: Parameters<typeof drive>[4] = {}) =>
  journeyWalk("MIX", B51, opts, events, null).lessons;

describe("critical 1: used-up learning days bring the review forward, never remove teaching", () => {
  for (const windowUsed of [15, 20, 21, 25, 100]) {
    it(`${windowUsed} days used, wrong until explanation B, right after: practice, checks alone, no request`, () => {
      const opts = { windowUsed };
      const r = run((n) => n.lessons.includes("B"), opts);
      expect(checksAlone(r.trace).length).toBeGreaterThanOrEqual(B51.verify.firstBlock);
      expect(kinds(r.trace)).toContain("independent-confirmed");
      expect(request(r.trace)).toBeUndefined();
    });

    it(`${windowUsed} days used, everything right: "can do it alone", from checks alone`, () => {
      const r = run(() => true, { windowUsed });
      expect(checksAlone(r.trace).length).toBeGreaterThanOrEqual(B51.verify.firstBlock);
      expect(kinds(r.trace)).toContain("independent-confirmed");
    });

    it(`${windowUsed} days used, always wrong: help is still asked for, after a fair try, once`, () => {
      const r = run(() => false, { windowUsed });
      const req = request(r.trace)!;
      expect(req, JSON.stringify(r.trace.reviews)).toBeDefined();
      expect(kinds(r.trace).filter((k) => k === "parent-suggested")).toHaveLength(1);
      // Never on the day a new explanation was given, and not later than with a full window.
      const last = lessonDays(r.events, { windowUsed }).at(-1)!;
      expect(req.day).toBeGreaterThan(last.day);
      expect(req.day).toBeLessThanOrEqual(request(run(() => false).trace)!.day);
    });
  }

  it("a request never makes the explanation that just worked a failed one", () => {
    // Right just after B and with help, never right alone: the request comes from checks alone.
    const opts = { windowUsed: 25 };
    const r = run((n) => n.lessons.includes("B") && n.req.purpose !== "check", opts);
    const req = request(r.trace)!;
    expect(req).toBeDefined();
    expect(checksAlone(r.trace).filter((a) => a.day <= req.day).length).toBeGreaterThanOrEqual(
      B51.progress.recent,
    );
    // Control: with checks right, nothing failed.
    const ok = run((n) => n.lessons.includes("B"), opts);
    const w = journeyWalk("MIX", B51, opts, ok.events, null);
    expect(
      failedStrategies("x", [
        {
          journeyId: "j",
          skill: "S",
          focus: "MIX",
          episode: 1,
          deliveries: w.lessons.map((l) => ({
            ...l,
            level: "participation" as const,
            sessionId: null,
          })),
          failurePoints: w.decisions
            .filter((d) => d.kind === "parent-suggested")
            .map((d) => ({ ...d, kind: "request" as const })),
          confirmed: w.decisions.filter((d) => d.kind === "independent-confirmed"),
        },
      ]).map((f) => f.strategy),
    ).not.toContain(EXPLANATION_B);
  });

  it("improving slowly past the 21st day: teaching goes on while it helps, to the six-week cap", () => {
    // Checks alone: all wrong at first, then two in three right, then all right from check 40.
    const r = run(
      (n) => n.req.purpose !== "check" || n.checks >= 40 || (n.checks > 12 && n.checks % 3 > 0),
    );
    expect(kinds(r.trace)).toContain("independent-confirmed");
    expect(request(r.trace)).toBeUndefined();
    const first = r.trace.decisions.find((d) => d.kind === "independent-confirmed")!.day;
    expect(first).toBeGreaterThan(B51.window);
    expect(first).toBeLessThanOrEqual(B51.calendarCapDays + B51.window);
  });

  it("never without end: a child who gets half right for ever stops at a limit that existed before", () => {
    for (const windowUsed of [0, 25]) {
      const r = run((n) => n.req.purpose !== "check" || n.checks % 2 === 0, { windowUsed });
      const last = r.trace.decisions.at(-1)!;
      expect(["not-yet-confirmed", "parent-suggested"]).toContain(last.kind);
      expect(last.day).toBeLessThanOrEqual(2 * B51.calendarCapDays);
    }
  });

  it("v4.3 is unchanged: it never reads the used-up window", () => {
    const go = (windowUsed: number) =>
      drive(
        "MIX",
        { ...ENGINE_RULES, entryQuestions: 0 },
        learner((n) => n.lessons.includes("B")).respond,
        50_000,
        { windowUsed },
      ).events;
    expect(go(25)).toEqual(go(0));
  });
});

describe("high 2: a chosen explanation is given in the same journey, then practised and checked", () => {
  const third = (n: Now) => n.req.purpose !== "check" || n.checks % 3 === 0;
  it("right everywhere except 1 check in 3: B is given, and answered alone after it", () => {
    const r = run(third);
    expect(r.lessons).toContain("B");
    const chosen = r.trace.reviews!.find((x) => x.chosen === "B")!;
    const b = lessonDays(r.events).find((l) => l.strategy === EXPLANATION_B)!;
    expect(b.day).toBeGreaterThanOrEqual(chosen.day);
    expect(checksAlone(r.trace).some((a) => a.day > b.day)).toBe(true);
  });
  it("and when B is what this child needed, it ends in 'can do it alone', with no request", () => {
    const r = run((n) => n.lessons.includes("B") || third(n));
    expect(kinds(r.trace)).toContain("independent-confirmed");
    expect(request(r.trace)).toBeUndefined();
  });
  it("every review that chooses an explanation is followed by it (no promise only)", () => {
    for (const k of [2, 3, 4, 5])
      for (const windowUsed of [0, 12, 25]) {
        const r = run((n) => n.req.purpose !== "check" || n.checks % k === 0, { windowUsed });
        const given = lessonDays(r.events, { windowUsed });
        for (const x of r.trace.reviews ?? [])
          if (x.chosen)
            expect(
              given.some((l) => l.strategy === `explanation-${x.chosen}@1` && l.day >= x.day),
              `1 in ${k}, used ${windowUsed}: ${JSON.stringify(x)}`,
            ).toBe(true);
      }
  });
  it("control: an explanation that failed before is never the one chosen", () => {
    const r = run(third, { exclude: ["B"] });
    expect(r.lessons).not.toContain("B");
    expect(r.trace.reviews?.some((x) => x.chosen === "B")).toBe(false);
  });
});

describe("high 3: failed memory checks (question 107): the evidence decides what comes next", () => {
  const later = (n: Now) => n.req.purpose !== "later-check";
  it("the mix-up is back at the checks: the explanation not yet tried comes before any request", () => {
    const r = run(later);
    const b = lessonDays(r.events).find((l) => l.strategy === EXPLANATION_B);
    expect(b, "B was never given").toBeDefined();
    const req = request(r.trace);
    if (req) expect(req.day).toBeGreaterThan(b!.day);
    const q = r.trace.reviews!.find((x) => x.point === "q107")!;
    expect(q).toMatchObject({ outcome: "a", chosen: "B", remaining: ["B"] });
  });
  it("and if B makes it last, there is no request at all", () => {
    const r = run((n) => later(n) || n.lessons.includes("B"));
    expect(request(r.trace)).toBeUndefined();
    expect(kinds(r.trace).filter((k) => k === "remembered").length).toBeGreaterThan(0);
  });
  it("forgetting with no sign of the mix-up: B is not assumed to suit it, and that is said (question 348)", () => {
    const r = run(later, {}, () => false);
    expect(r.lessons).not.toContain("B");
    const q = r.trace.reviews!.find((x) => x.point === "q107")!;
    expect(q.remaining).toEqual([]);
    expect(q.reasons.join(" ")).toMatch(/question 348/);
    // The recorded reason never claims that nothing was left to try.
    expect(request(r.trace)?.note).not.toMatch(/no approved teaching is left/);
  });
  it("with B already failed: a request, once, and never a third explanation", () => {
    const r = run(later, { exclude: ["B"] });
    expect(r.lessons).not.toContain("B");
    expect(request(r.trace)).toBeDefined();
  });
});
