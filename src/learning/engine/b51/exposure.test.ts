/**
 * WP05 05D on the test-only joined line: practice in between a memory check (issue #106) and kinds
 * of question the child met elsewhere (question 357). Made-up children: what the software does,
 * never that children remember.
 */
import { describe, expect, it } from "vitest";
import type { JourneyOptions } from "../policy";
import { drive, replay } from "../replay";
import { decisionWords } from "../parent-words";
import { ENGINE_RULES, type EngineRules } from "../rules";
import type { EngineReply, EngineRequest } from "../types";
import { newSince, type Exposure } from "./exposure";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
} from "./rules";

const JOINED = { ...ENGINE_RULES_V43_B51_JOINED, entryQuestions: 0 };
const OPTS: JourneyOptions = { transferForms: ["t0", "t1", "t2", "t3"] };
const CHECKS = ["remembered", "alone-while-practising", "forgotten", "not-shown-while-practising"];
type Ask = Extract<EngineRequest, { type: "ask" }>;

/** A child who comes when asked and is right, unless `wrong` says so. */
function run(
  o: {
    onVisit?: (day: number) => Exposure;
    during?: (r: Ask, nth: number) => Exposure | null;
    wrong?: (r: Ask) => boolean;
    /** Wrong without any sign of a mix-up. */
    plainWrong?: true;
  },
  R: EngineRules = JOINED,
) {
  let day = -1;
  let n = 0;
  const nth = new Map<string, number>();
  return drive<EngineReply>(
    "MIX",
    R,
    (r) => {
      if (r.type === "visit") {
        day = Math.max(day + 1, r.notBefore ?? 0);
        return { type: "visit", day, ...o.onVisit?.(day) };
      }
      if (r.type === "session") return { type: "session" };
      if (r.type === "help-again") return { type: "help-again", correct: true };
      n++;
      nth.set(r.purpose, (nth.get(r.purpose) ?? 0) + 1);
      const wrong = !!o.wrong?.(r);
      const meanwhile = o.during?.(r, nth.get(r.purpose)!);
      return {
        type: "ask",
        answer: {
          correct: !wrong,
          notSure: false,
          misconception: wrong ? (o.plainWrong ? null : "MIX") : null,
          form: r.form ?? (r.purpose === "transfer" ? `t${n % 4}` : `f${n % 5}`),
          category: r.kind === "application" ? "application" : "procedural",
        },
        ...(meanwhile && { meanwhile }),
      };
    },
    20_000,
    OPTS,
  );
}
const checks = (x: ReturnType<typeof run>) =>
  x.trace.decisions.filter((d) => CHECKS.includes(d.kind));
const plain = run({});
const milestone = plain.trace.decisions.find((d) => d.kind === "independent-confirmed")!.day;
const [week, threeWeeks] = checks(plain);

describe("practice in between a memory check (issue #106)", () => {
  it("control: with nothing in between, both checks are remembered, a week and three weeks on", () => {
    expect([week.kind, threeWeeks.kind]).toEqual(["remembered", "remembered"]);
    expect([week.day - milestone, threeWeeks.day - milestone]).toEqual([7, 21]);
  });

  it("practice of the skill in the days before: still alone, while practising, never remembered", () => {
    const x = run({ onVisit: (d) => ({ practisedOn: [milestone + 3].filter((p) => p <= d) }) });
    const [first, second] = checks(x);
    expect(first.kind).toBe("alone-while-practising");
    expect(first.check).toMatchObject({ daysSincePractice: 4, practiceSessions: 1 });
    // A real break before the three-week check: that claim may still be made.
    expect(second.kind).toBe("remembered");
    // The check days do not move, and what the child can do stays.
    expect([first.day, second.day]).toEqual([week.day, threeWeeks.day]);
    expect(x.outcome.verifiedDay).toBe(milestone);
  });

  it("the approved seven days, no other number: 6 days before counts, 7 days before does not", () => {
    const at = (p: number) =>
      checks(run({ onVisit: (d) => (p <= d ? { practisedOn: [p] } : {}) }))[1].kind;
    expect(at(threeWeeks.day - 6)).toBe("alone-while-practising");
    expect(at(threeWeeks.day - 7)).toBe("remembered");
  });

  it("not right at the check after practice is not called forgetting", () => {
    const wrong = (r: Ask) => r.purpose === "later-check";
    expect(checks(run({ wrong }))[0].kind).toBe("forgotten");
    const x = run({
      wrong,
      onVisit: (d) => ({ practisedOn: [milestone + 5].filter((p) => p <= d) }),
    });
    expect(checks(x)[0].kind).toBe("not-shown-while-practising");
  });

  // Safety simulation, 31 December 2026: a child who forgot, but had practised elsewhere, got twelve
  // days of practice, all wrong, before any teaching. The facts change the words, never the lesson.
  it("not right after practice elsewhere: taught again just as soon as without it", () => {
    const wrong = (r: Ask) => r.purpose === "later-check";
    const next = (x: ReturnType<typeof run>) =>
      x.trace.decisions
        .filter((d) => ["retaught", "practise-again", "revision-needed"].includes(d.kind))
        .map((d) => [d.kind, d.day]);
    const without = next(run({ wrong, plainWrong: true }));
    expect(without[0][0]).toBe("retaught");
    for (const facts of [{ practisedOn: [milestone + 5] }, { workedOn: [milestone + 5] }]) {
      const x = run({ wrong, plainWrong: true, onVisit: (d) => (milestone + 5 <= d ? facts : {}) });
      expect(checks(x)[0].kind).toBe("not-shown-while-practising");
      expect(next(x)).toEqual(without);
      const again = x.trace.decisions.find((d) => d.kind === "retaught")!;
      expect(again.note).toContain("not called forgetting");
      // The parent is never promised more practice first: a lesson comes next.
      const said = (["en", "af"] as const).map((l) =>
        decisionWords(
          {
            kind: "not_shown_while_practising",
            decidedOn: new Date("2027-03-04T00:00:00Z"),
            evidence: [],
            note: checks(x)[0].note,
            laterCheck: 1,
            mixUpShown: false,
            practiceSessions: 1,
          },
          "Thabo",
          [],
          l,
        ),
      );
      expect(said[0]).toMatch(/has been practising\.$/);
      expect(said[1]).toMatch(/al het Thabo geoefen\.$/);
    }
  });

  it("practice while the check itself is open counts too", () => {
    const x = run({
      during: (r, n) =>
        r.purpose === "later-check" && n === 2 ? { practisedOn: [week.day] } : null,
    });
    expect(checks(x)[0]).toMatchObject({
      kind: "alone-while-practising",
      check: { daysSincePractice: 0 },
    });
  });
});

describe("a kind the child met elsewhere is not new (question 357)", () => {
  const result = (x: ReturnType<typeof run>) =>
    x.trace.decisions.find((d) => d.kind.startsWith("transfer"))!.kind;

  it("control: new kinds, right alone: shown", () => {
    expect(result(plain)).toBe("transfer-shown");
  });

  it("met during a break in the check: what comes after it is no evidence, what came before is", () => {
    const met = { metForms: ["t0", "t1", "t2", "t3"] };
    const from = (k: number) =>
      run({ during: (r, n) => (r.purpose === "transfer" && n === k ? met : null) });
    expect(result(from(1))).toBe("transfer-not-enough-evidence");
    expect(result(from(2))).toBe("transfer-not-enough-evidence");
    // Two of three were answered while still new: that is the check's own pass number.
    expect(result(from(3))).toBe("transfer-shown");
  });

  it("nothing else changes: same claim, same later checks, no request", () => {
    const x = run({
      during: (r, n) =>
        r.purpose === "transfer" && n === 1 ? { metForms: ["t0", "t1", "t2", "t3"] } : null,
    });
    expect(x.outcome.verifiedDay).toBe(milestone);
    expect(checks(x).map((d) => d.kind)).toEqual(["remembered", "remembered"]);
    expect(x.outcome.referred).toBe(plain.outcome.referred);
  });
});

it("no version a stored journey can have reads any of this", () => {
  const all = [
    ENGINE_RULES,
    ENGINE_RULES_V43_B51,
    ENGINE_RULES_V43_B51_TRANSFER,
    ENGINE_RULES_V43_B51_KIND,
  ] as EngineRules[];
  for (const R0 of all) {
    const R = { ...R0, entryQuestions: 0 };
    const told = run({ onVisit: (d) => ({ practisedOn: [d] }) }, R);
    const not = run({}, R);
    expect(told.trace, R.version).toEqual(not.trace);
    const ask = not.events.findIndex((e) => e.type === "ask");
    const evs = not.events.slice(0, ask + 1);
    evs[ask] = { ...evs[ask], meanwhile: { practisedOn: [1] } } as EngineReply;
    expect(() => replay("MIX", R, evs, OPTS), R.version).toThrow("only the joined line");
  }
});

describe("explanation B is credited only when nothing else happened alongside it", () => {
  // Every answer wrong after explanation A, right after explanation B.
  const bRound = (practised: number[]) => {
    let taughtB = false;
    let day = -1;
    return drive<EngineReply>(
      "MIX",
      JOINED,
      (r) => {
        if (r.type === "visit") {
          day = Math.max(day + 1, r.notBefore ?? 0);
          return { type: "visit", day, practisedOn: practised.filter((d) => d <= day) };
        }
        if (r.type === "session") {
          if (r.kind === "lesson" && r.method === "B") taughtB = true;
          return { type: "session" };
        }
        if (r.type === "help-again") return { type: "help-again", correct: true };
        return {
          type: "ask",
          answer: {
            correct: taughtB,
            notSure: false,
            misconception: taughtB ? null : "MIX",
            form: r.form ?? "f1",
            category: "procedural",
          },
        };
      },
      20_000,
      OPTS,
    ).trace.decisions;
  };
  it("practice elsewhere in the B round: not shown to be the cause; control: none, or before it", () => {
    const helped = bRound([]).find((d) => d.kind === "b-helped")!;
    expect(helped).toBeDefined();
    expect(bRound([0]).map((d) => d.kind)).toContain("b-helped");
    const during = bRound([helped.day]).map((d) => d.kind);
    expect(during).toContain("b-not-shown");
    expect(during).not.toContain("b-helped");
  });
});

describe("what the journey's record does not say yet", () => {
  const events = [
    { type: "visit", metForms: ["t0"], practisedOn: [1] },
    { type: "ask", meanwhile: { practisedOn: [3] } },
  ];
  it("keeps only the new facts, whether told at a visit or in between", () => {
    expect(newSince(events, { metForms: ["t0", "t1"], practisedOn: [1, 3, 5] })).toEqual({
      metForms: ["t1"],
      practisedOn: [5],
    });
    expect(newSince([], { practisedOn: [2] })).toEqual({ practisedOn: [2] });
  });
  it("is nothing when all of it is known, or there is none", () => {
    expect(newSince(events, { metForms: ["t0"], practisedOn: [3, 1] })).toBeNull();
    expect(newSince(events, {})).toBeNull();
  });
});
