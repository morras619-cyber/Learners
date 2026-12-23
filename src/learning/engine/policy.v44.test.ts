/**
 * Rules v4.4: the one reteaching policy (founder decisions 268-270, 22 December 2026;
 * docs/specs/reteach-policy.md). NOT APPROVED FOR REAL LEARNERS and NOT INDEPENDENTLY VALIDATED:
 * these tests show, with made-up children, that the rules do what the policy says. They say
 * nothing about whether real children learn better.
 */
import { describe, expect, it } from "vitest";
import { ENGINE_RULES, ENGINE_RULES_V44 } from "./rules";
import { drive, replay } from "./replay";
import type { JourneyOptions } from "./policy";
import type { EngineEvent, EngineRequest, Purpose } from "./types";
import { decisionWords } from "./parent-words";

const v44 = { ...ENGINE_RULES_V44, entryQuestions: 0 };
const v43 = { ...ENGINE_RULES, entryQuestions: 0 };
type Ask = Extract<EngineRequest, { type: "ask" }>;

/**
 * A made-up child who comes every day. `right(req, n)` says whether the n-th answer (counted per
 * purpose, from 0) is right; a wrong answer shows the mix-up "MIX" when `mix` is set.
 */
function child(
  right: (req: Ask, n: number, lesson: string | null) => boolean,
  mix = false,
  /** The form transfer questions come in (default: one never used elsewhere). */
  transferForm = "transfer-form",
) {
  let day = -1;
  const requests: EngineRequest[] = [];
  const counts = new Map<Purpose, number>();
  let lesson: string | null = null;
  const respond = (req: EngineRequest): EngineEvent => {
    requests.push(req);
    if (req.type === "visit") {
      day = Math.max(day + 1, req.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (req.type === "session") {
      if (req.kind === "lesson") lesson = req.method;
      if (req.kind === "step-back") lesson = "step-back";
      return { type: "session" };
    }
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const n = counts.get(req.purpose) ?? 0;
    counts.set(req.purpose, n + 1);
    const ok = right(req, n, lesson);
    return {
      type: "ask",
      answer: {
        correct: ok,
        notSure: false,
        misconception: ok || !mix ? null : "MIX",
        // Forms rotate by day; transfer questions come in their own form, as the pack's are.
        form: req.purpose === "transfer" ? transferForm : `f${req.day % 3}`,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
  return { respond, requests };
}

const lessons = (rs: EngineRequest[]) =>
  rs.flatMap((r) =>
    r.type === "session" && r.kind === "lesson"
      ? [r.method]
      : r.type === "session" && r.kind === "step-back"
        ? ["S"]
        : [],
  );
const kinds = (o: ReturnType<typeof drive>) => o.trace.decisions.map((d) => d.kind);
const run = (
  right: Parameters<typeof child>[0],
  opts: JourneyOptions = {},
  rules = v44,
  code: string | null = "MIX",
  transferForm?: string,
) => {
  const c = child(right, true, transferForm);
  const out = drive(code, rules, c.respond, 10_000, opts);
  // The record always replays to the same place.
  const again = replay(code, rules, out.events, opts);
  expect(again.outcome).toEqual(out.outcome);
  expect(again.trace.decisions).toEqual(out.trace.decisions);
  return { ...out, requests: c.requests };
};

describe("engine v4.4: one reteaching policy", () => {
  it("keeps every v4.3 value and only adds the reteach rules", () => {
    const { version, reteach, ...rest } = ENGINE_RULES_V44;
    const { version: v, ...old } = ENGINE_RULES;
    expect(rest).toEqual(old);
    expect([version, v]).toEqual(["v4.4", "v4.3"]);
    expect(reteach).toBeDefined();
    expect("reteach" in ENGINE_RULES).toBe(false);
    // The step-back numbers are the Stage 24 skill loop's "gap may start earlier" rule.
    expect(reteach!.stepBack).toMatchObject({ questions: 3, gapBelow: 0.5, max: 2 });
  });

  it("switches to B after ONE round of A that did not work (v4.3 gives A twice)", () => {
    // Wrong after A (only 2 of 4 right: not clearly confused), right after B.
    const ok = (req: Ask, n: number, lesson: string | null) =>
      req.purpose === "after-explain" ? lesson === "B" || n % 2 === 0 : true;
    const a = run(ok);
    expect(lessons(a.requests).slice(0, 2)).toEqual(["A", "B"]);
    const switched = a.trace.decisions.find((d) => d.kind === "switched-method")!;
    expect(switched.note).toMatch(/explanation A did not work \(2 of 4/);
    expect(a.outcome.switchedEarly).toBe(false);
    const old = run(ok, {}, v43);
    expect(lessons(old.requests).slice(0, 3)).toEqual(["A", "A", "B"]);
    expect(kinds(old)).not.toContain("switched-method");
  });

  it("switches at once when the child is clearly confused during A (under half of 3+)", () => {
    const a = run((req, n, lesson) => (req.purpose === "after-explain" ? lesson === "B" : true));
    const afterA = a.trace.answers.filter((x) => x.purpose === "after-explain");
    // Three answers after A (all wrong), then B: the fourth A question is never asked.
    const switched = a.trace.decisions.find((d) => d.kind === "switched-method")!;
    expect(switched.evidence).toHaveLength(3);
    expect(switched.note).toMatch(/clearly confused during explanation A \(0 of 3/);
    expect(afterA).toHaveLength(3 + 4);
    expect(a.outcome.switchedEarly).toBe(true);
    expect(a.outcome.worked).toBe("B");
    expect(kinds(a)).toContain("b-helped");
    expect(a.trace.decisions.find((d) => d.kind === "b-helped")!.note).toBe(
      "A showed no learning; B did",
    );
  });

  it("B is never A again, and no explanation is given a third time", () => {
    // Learns after B; then the memory checks keep failing: teach again, revise, refer.
    const ok = (req: Ask, _n: number, lesson: string | null) =>
      req.purpose === "after-explain" ? lesson === "B" : req.purpose !== "later-check";
    const a = run(ok);
    const ls = lessons(a.requests).filter((m) => m !== "S");
    expect(ls[0]).toBe("A");
    expect(ls[1]).toBe("B");
    for (const m of ["A", "B"]) expect(ls.filter((x) => x === m).length).toBeLessThanOrEqual(2);
    expect(a.outcome.referred).not.toBeNull();
  });

  it("steps back only with evidence that the earlier skill is the gap", () => {
    // Nothing works after A or B. Earlier skill fine (3 of 3): no step back.
    const fine = run((req) => req.purpose !== "after-explain", { stepBack: true });
    expect(kinds(fine)).toContain("step-back-not-needed");
    expect(lessons(fine.requests)).not.toContain("S");
    expect(fine.outcome.stepBacks).toBe(0);
    // F7: A and B did not work and the earlier skill is not the gap: pause and tell the parent
    // at once (no running on through the window), naming only what was given.
    expect(fine.outcome.referred?.why).toMatch(/A and B have not worked; the earlier step is not/);
    expect(fine.trace.answers.some((x) => x.purpose === "practice")).toBe(false);
    // Earlier skill weak (0 of 3), then fine after one step back: back to this skill.
    const weak = run(
      (req, n) => (req.purpose === "earlier-check" ? n >= 3 : req.purpose !== "after-explain"),
      { stepBack: true },
    );
    expect(lessons(weak.requests).slice(0, 3)).toEqual(["A", "B", "S"]);
    const sb = weak.trace.decisions.find((d) => d.kind === "stepped-back")!;
    expect(sb.evidence).toHaveLength(3);
    expect(sb.evidence.every((i) => weak.trace.answers[i].purpose === "earlier-check")).toBe(true);
    expect(weak.outcome.stepBacks).toBe(1);
    expect(weak.outcome.verifiedDay).not.toBeNull();
    // No earlier skill in the pack: no step back at all.
    const none = run((req) => req.purpose !== "after-explain", { stepBack: false });
    expect(none.trace.answers.some((x) => x.purpose === "earlier-check")).toBe(false);
    expect(none.outcome.referred?.why).toMatch(/no earlier step to go back to/);
    expect(lessons(none.requests)).toEqual(["A", "B"]);
    expect(none.trace.answers.some((x) => x.purpose === "practice")).toBe(false);
  });

  it("steps back at most twice, then pauses and tells the parent", () => {
    const a = run((req) => req.purpose !== "after-explain" && req.purpose !== "earlier-check", {
      stepBack: true,
    });
    expect(lessons(a.requests)).toEqual(["A", "B", "S", "S"]);
    expect(a.outcome.stepBacks).toBe(2);
    expect(a.outcome.referred?.why).toMatch(/A and B and the step back have not worked/);
    expect(kinds(a).at(-1)).toBe("parent-suggested");
    // Paused: no endless practice afterwards.
    expect(a.trace.answers.some((x) => x.purpose === "practice")).toBe(false);
  });

  it("steps back first when the check-up showed the gap starts earlier", () => {
    const a = run(() => true, {
      stepBack: true,
      prerequisiteFirst: true,
    });
    expect(lessons(a.requests).slice(0, 2)).toEqual(["S", "A"]);
    expect(a.trace.decisions[0].kind).toBe("stepped-back");
    expect(a.trace.decisions[0].note).toMatch(/check-up showed/);
  });

  it("after a step back first that did not repair the gap, A and B still come before any pause", () => {
    // F1: the earlier check fails both times (0 of 3), and nothing works after A or B.
    const a = run((req) => req.purpose !== "earlier-check" && req.purpose !== "after-explain", {
      stepBack: true,
      prerequisiteFirst: true,
    });
    // Two step backs first, then explanations A and B; no third step back.
    expect(lessons(a.requests)).toEqual(["S", "S", "A", "B"]);
    expect(a.outcome.stepBacks).toBe(2);
    expect(a.outcome.referred?.why).toMatch(/explanations A and B and the step back have not/);
    expect(kinds(a).at(-1)).toBe("parent-suggested");
    // The same child, with A working: no pause; the journey carries on as usual.
    const ok = run(
      (req, _n, lesson) =>
        req.purpose === "earlier-check" ? false : req.purpose !== "after-explain" || lesson === "A",
      { stepBack: true, prerequisiteFirst: true },
    );
    expect(lessons(ok.requests).slice(0, 3)).toEqual(["S", "S", "A"]);
    expect(ok.outcome.worked).toBe("A");
    expect(ok.outcome.referred).toBeNull();
  });

  it("transfer answers in a form already met are not transfer evidence: we don't know yet", () => {
    // F2: every transfer question comes in a form the checks already used ("f0").
    const a = run(() => true, {}, v44, "MIX", "f0");
    expect(kinds(a)).toContain("transfer-not-enough-evidence");
    expect(kinds(a)).not.toContain("transfer-shown");
    expect(kinds(a)).not.toContain("transfer-not-shown");
    expect(a.outcome.transfer).toMatchObject({ shown: null, unfamiliar: 0 });
    // Not a failure: "can do it alone" and memory stand.
    expect(kinds(a)).toContain("remembered");
  });

  it("asks a transfer check after 'can do it alone', recorded apart from success and memory", () => {
    const a = run(() => true);
    const ks = kinds(a);
    const i = ks.indexOf("independent-confirmed");
    const tr = ks.indexOf("transfer-shown");
    expect(i).toBeGreaterThanOrEqual(0);
    expect(tr).toBeGreaterThan(i);
    expect(ks.indexOf("remembered")).toBeGreaterThan(tr);
    const d = a.trace.decisions[tr];
    expect(d.evidence.every((k) => a.trace.answers[k].purpose === "transfer")).toBe(true);
    // Its answers are never part of "can do it alone" or a memory check.
    for (const other of a.trace.decisions.filter((x) => x !== d))
      expect(other.evidence.some((k) => a.trace.answers[k].purpose === "transfer")).toBe(false);
    expect(a.outcome.transfer).toMatchObject({ shown: true, unfamiliar: 3 });
    // On a later day than "can do it alone", before the one-week check.
    expect(d.day).toBeGreaterThan(a.outcome.decisions[0]);
    expect(d.day).toBeLessThan(a.outcome.decisions[0] + 7);
    // v4.3 has no transfer check, and its outcome has no v4.4 fields.
    const old = run(() => true, {}, v43);
    expect(old.trace.answers.some((x) => x.purpose === "transfer")).toBe(false);
    expect("transfer" in old.outcome).toBe(false);
  });

  it("a transfer check not passed is not forgetting and does not undo 'can do it alone'", () => {
    const a = run((req) => req.purpose !== "transfer");
    expect(kinds(a)).toContain("transfer-not-shown");
    expect(kinds(a)).toContain("remembered");
    expect(a.outcome.transfer?.shown).toBe(false);
    expect(a.outcome.verifiedDay).not.toBeNull();
  });

  it("assisted answers never count: help-again right and hinted practice are not evidence", () => {
    // Every first try in practice is wrong (help then makes it right); checks alone are right.
    const a = run((req) => req.purpose !== "practice" && req.purpose !== "after-explain");
    for (const d of a.trace.decisions)
      for (const k of d.evidence) {
        expect(a.trace.answers[k].helped).toBe(false);
        expect(["practice", "extra-practice"]).not.toContain(a.trace.answers[k].purpose);
      }
  });

  it("a skill-gap journey (no mix-up) runs the same policy with no mix-up code", () => {
    const a = run(
      (req, _n, lesson) => (req.purpose === "after-explain" ? lesson === "B" : true),
      {},
      v44,
      null,
    );
    expect(a.outcome.worked).toBe("B");
    expect(
      a.trace.answers.every((x) => x.misconception === null || x.misconception === "MIX"),
    ).toBe(true);
    expect(a.trace.steps[0].what).toBe("mix-up none seen identified");
  });

  it("decision 273: a 2-of-3 earlier check means only 'ready to resume', never can-do-alone or repaired", () => {
    // The earlier check after the step back: 2 of 3 right. Nothing on this skill works alone.
    const a = run(
      (req, n) =>
        req.purpose === "earlier-check"
          ? n >= 3 && n % 3 !== 0
          : req.purpose !== "after-explain" &&
            req.purpose !== "check" &&
            req.purpose !== "practice",
      { stepBack: true },
    );
    const ks = kinds(a);
    expect(ks).toContain("ready-to-resume");
    const ready = a.trace.decisions.find((d) => d.kind === "ready-to-resume")!;
    expect(ready.note).toMatch(/2 of 3/);
    expect(ready.note).toMatch(/not mastery, not a confirmed repair/);
    // No "can do it alone", no verified day, no claim the difficulty is resolved.
    expect(ks).not.toContain("independent-confirmed");
    expect(a.outcome.verifiedDay).toBeNull();
    const words = decisionWords(
      {
        kind: "ready_to_resume",
        decidedOn: new Date("2027-03-01"),
        evidence: ready.evidence,
        note: ready.note,
        laterCheck: null,
        mixUpShown: null,
        practiceSessions: null,
      },
      "Ana",
      [],
    );
    expect(words).toMatch(/ready to carry on/);
    expect(words).not.toMatch(/without help|can do|fixed|resolved|mastered|learnt it/i);
  });

  it("transfer is 'not available yet' (never shown) when the pack tags no transfer questions", () => {
    const a = run(() => true, { transferForms: [] });
    expect(kinds(a)).toContain("transfer-not-available");
    expect(kinds(a)).not.toContain("transfer-shown");
    expect(a.trace.answers.some((x) => x.purpose === "transfer")).toBe(false);
    expect(a.outcome.transfer).toMatchObject({ shown: null, available: false });
    expect(kinds(a)).toContain("remembered");
    // Only answers in a TAGGED transfer form count, however new their form.
    const b = run(() => true, { transferForms: ["order-fractions"] }, v44, "MIX", "brand-new-id");
    expect(kinds(b)).toContain("transfer-not-enough-evidence");
    expect(b.outcome.transfer).toMatchObject({ shown: null, unfamiliar: 0 });
    const c = run(
      () => true,
      { transferForms: ["order-fractions"] },
      v44,
      "MIX",
      "order-fractions",
    );
    expect(c.outcome.transfer).toMatchObject({ shown: true, unfamiliar: 3 });
  });

  it("every pause tells the parent only about teaching that actually happened", () => {
    const never = (req: Ask) => req.purpose !== "after-explain" && req.purpose !== "earlier-check";
    const routes: [string, Parameters<typeof child>[0], JourneyOptions][] = [
      ["no earlier skill", never, {}],
      ["earlier skill fine", (req) => req.purpose !== "after-explain", { stepBack: true }],
      ["two step backs after B", never, { stepBack: true }],
      ["two step backs first", never, { stepBack: true, prerequisiteFirst: true }],
      [
        "one step back first, then the earlier skill fine",
        (req, n) => (req.purpose === "earlier-check" ? n >= 3 : req.purpose !== "after-explain"),
        { stepBack: true, prerequisiteFirst: true },
      ],
    ];
    for (const [route, right, opts] of routes) {
      const a = run(right, opts);
      expect(a.outcome.referred, route).not.toBeNull();
      const ls = lessons(a.requests);
      const refer = a.trace.decisions.at(-1)!;
      expect(refer.kind, route).toBe("parent-suggested");
      const words = decisionWords(
        {
          kind: "parent_suggested",
          decidedOn: new Date("2027-03-01"),
          evidence: refer.evidence,
          note: refer.note,
          laterCheck: null,
          mixUpShown: null,
          practiceSessions: null,
        },
        "Ana",
        [],
      );
      // "Two different ways" only if A and B were both given; "earlier step" only if a step back was.
      expect(ls.includes("A") && ls.includes("B"), route).toBe(true);
      expect(words, route).toMatch(/two different ways/);
      expect(/earlier step/.test(words), route).toBe(ls.includes("S"));
      // Paused before the six-week limit: no practice runs on after it.
      expect(
        a.trace.answers.some((x) => x.purpose === "practice"),
        route,
      ).toBe(false);
    }
  });
});
