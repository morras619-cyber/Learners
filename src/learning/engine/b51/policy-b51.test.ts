/**
 * A-B51-3 step 4, the engine part (G6 and F13; "v4.3-b51" only): a journey never gives an
 * explanation its start review excluded (it failed before for this child and target), and with
 * no A round in the journey, B working is "explanation-worked", never "b-helped" (B better than A
 * cannot be claimed with no A to compare). Every other rules version ignores `exclude`, and
 * "v4.3-b51" with nothing excluded walks exactly as v4.3. Made-up children only.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES } from "../rules";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import { ENGINE_RULES_V43_B51 } from "./rules";

const V43 = { ...ENGINE_RULES, entryQuestions: 0 };
const B51 = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };

/** A made-up child: wrong after explanation A when `wrongA`, otherwise right; daily visits. */
function child(wrongA: boolean) {
  let day = 0;
  let started = false;
  const requests: EngineRequest[] = [];
  const respond = (req: EngineRequest): EngineEvent => {
    requests.push(req);
    if (req.type === "visit") {
      if (started) day = Math.max(day + 1, req.notBefore ?? 0);
      started = true;
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const lastLesson = requests.flatMap((r) =>
      r.type === "session" && r.kind === "lesson" ? [r.method] : [],
    );
    const ok = !(wrongA && req.purpose === "after-explain" && lastLesson.at(-1) === "A");
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: ok ? null : "MIX",
        form: `f${req.day % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
  return { respond, requests };
}
const lessons = (rs: EngineRequest[]) =>
  rs.flatMap((r) => (r.type === "session" && r.kind === "lesson" ? [r.method] : []));

describe("A-B51-3: excluded explanations and F13", () => {
  it("A excluded: only B is given, and B working is explanation-worked, never b-helped", () => {
    const c = child(false);
    const { trace, outcome } = drive("MIX", B51, c.respond, 50_000, { exclude: ["A"] });
    expect(lessons(c.requests)).not.toContain("A");
    expect(lessons(c.requests)[0]).toBe("B");
    const kinds = trace.decisions.map((d) => d.kind);
    expect(kinds).not.toContain("b-helped");
    const worked = trace.decisions.find((d) => d.kind === "explanation-worked")!;
    expect(worked.note).toContain("A was not given");
    expect(outcome.worked).toBe("B");
  });

  it("B excluded: A is given and B never comes, even when A does not work", () => {
    const c = child(true);
    drive("MIX", B51, c.respond, 50_000, { exclude: ["B"] });
    expect(lessons(c.requests).length).toBeGreaterThan(0);
    expect(lessons(c.requests)).not.toContain("B");
  });

  it("with A given and wrong, then B right, v4.3-b51 still says b-helped (F13 only without A)", () => {
    const c = child(true);
    const { trace } = drive("MIX", B51, c.respond, 50_000);
    expect(trace.decisions.map((d) => d.kind)).toContain("b-helped");
  });

  it("nothing excluded: v4.3-b51 walks exactly as v4.3", () => {
    for (const wrongA of [false, true]) {
      const a = child(wrongA);
      const b = child(wrongA);
      const x = drive("MIX", V43, a.respond, 50_000);
      const y = drive("MIX", B51, b.respond, 50_000, { exclude: [] });
      expect(y.events).toEqual(x.events);
      expect(y.trace.decisions).toEqual(x.trace.decisions);
      expect(y.outcome).toEqual(x.outcome);
    }
  });

  it("v4.3 ignores exclude (only v4.3-b51 reads it)", () => {
    const a = child(true);
    const b = child(true);
    const x = drive("MIX", V43, a.respond, 50_000);
    const y = drive("MIX", V43, b.respond, 50_000, { exclude: ["A", "B"] });
    expect(y.events).toEqual(x.events);
    expect(y.trace.decisions).toEqual(x.trace.decisions);
  });
});
