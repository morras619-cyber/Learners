/**
 * "Can do it alone" on the joined line of the Brain (questions 334 and 339; issue #91, approved for
 * the new Brain only; test only): every answer alone up to the decision is read, and only a right
 * answer shows a second day or a second kind of question. Made-up children: this shows what the
 * software does, never that children learn.
 */
import { describe, expect, it } from "vitest";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import { ENGINE_RULES_V43_B51, wholeDayOf } from "./rules";

const OLD = { ...ENGINE_RULES_V43_B51, entryQuestions: 0 };
const NEW = { ...OLD, wholeDay: true as const };

type Say = "right" | "slip" | "mix-up" | "not sure";
/** `say(n)`: the n-th question alone (1, 2, ...). Everything else is right. `form(n)`: its kind. */
function run(
  rules: typeof OLD,
  say: (n: number, kind: string) => Say,
  form: (n: number) => string = (n) => `f${n % 3}`,
) {
  let day = -1;
  let n = 0;
  const respond = (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") {
      day = Math.max(day + 1, req.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: true };
    const alone = req.purpose === "check";
    if (alone) n++;
    const kind = req.form ?? (alone ? form(n) : "f0");
    const s = alone ? say(n, kind) : "right";
    return {
      type: "ask",
      answer: {
        correct: s === "right",
        notSure: s === "not sure",
        misconception: s === "mix-up" ? "MIX" : null,
        form: kind,
        category: req.kind === "application" ? "application" : "procedural",
      },
    };
  };
  const r = drive("MIX", rules, respond, 50_000);
  const at = r.trace.decisions.findIndex((d) => d.kind === "independent-confirmed");
  const d = at < 0 ? null : r.trace.decisions[at];
  /** Every answer alone since teaching began, given by the day of the decision. */
  const checks = r.trace.answers.flatMap((a, i) =>
    a.purpose === "check" && (!d || a.day <= d.day) ? [{ ...a, i }] : [],
  );
  return { ...r, claim: d, checks };
}
const on =
  (say: Record<number, Say>) =>
  (n: number): Say =>
    say[n] ?? "right";

describe("the last day's second answer (question 334)", () => {
  it("control: with every answer right, the claim is made on the same day as before", () => {
    const [old, now] = [run(OLD, on({})), run(NEW, on({}))];
    expect(old.checks).toHaveLength(6);
    expect(old.claim!.evidence).toHaveLength(5);
    // The same day; its evidence now holds the sixth answer too.
    expect(now.claim!.day).toBe(old.claim!.day);
    expect(now.claim!.evidence).toEqual(now.checks.map((c) => c.i));
    expect(now.claim!.note).toMatch(/^6 of 6 /);
  });

  it("the mix-up shown there: the older rule still claims, the corrected one does not", () => {
    const say = on({ 6: "mix-up" });
    const old = run(OLD, say);
    expect(old.claim).not.toBeNull();
    expect(old.claim!.evidence).not.toContain(old.checks[5].i);
    const now = run(NEW, say);
    // A new block of right answers is needed first, and it holds no answer of the old one.
    expect(now.claim!.day).toBeGreaterThan(old.claim!.day);
    expect(now.claim!.evidence).not.toContain(now.checks[5].i);
    expect(now.claim!.evidence.every((i) => now.trace.answers[i].correct)).toBe(true);
  });

  it("a slip there is one slip like any other: four more right answers, not a new start", () => {
    const now = run(NEW, on({ 6: "slip" }));
    expect(now.claim!.evidence).toEqual(now.checks.map((c) => c.i));
    expect(now.claim!.note).toMatch(/^9 of 10 /);
    // The same as a slip inside the block, which both rules forgive in the same way.
    expect(run(OLD, on({ 3: "slip" })).claim!.note).toMatch(/^8 of 9 /);
    expect(run(NEW, on({ 3: "slip" })).claim!.note).toMatch(/^9 of 10 /);
  });

  it("two slips, or 'I'm not sure', are not forgiven", () => {
    for (const say of [{ 2: "slip", 6: "slip" }, { 6: "not sure" }] as Record<number, Say>[]) {
      const now = run(NEW, on(say));
      expect(now.claim!.evidence.every((i) => now.trace.answers[i].correct)).toBe(true);
      expect(now.claim!.evidence).not.toContain(now.checks[5].i);
    }
  });

  it("after a forgiven slip that did not end well, the next block keeps its full length", () => {
    // Slips 1 (forgiven), 7 (new block), 11 and 12: the block after them needs 7, not 6.
    const now = run(NEW, on({ 1: "slip", 7: "slip", 11: "slip", 12: "slip" }), (n) => `f${n % 5}`);
    expect(now.claim!.evidence.length).toBeGreaterThanOrEqual(7);
    expect(now.claim!.note).toMatch(/^8 of 8 /);
  });

  it("a slip in the four more answers starts a new block", () => {
    const now = run(NEW, on({ 6: "slip", 10: "slip" }));
    expect(now.claim!.evidence).not.toContain(now.checks[9].i);
  });
});

describe("only right answers show a second kind of question (question 339)", () => {
  it("the only answer of the second kind was wrong: not enough; right: enough", () => {
    const form = (n: number) => (n === 3 ? "other" : n > 10 ? `f${n % 3}` : "same");
    const old = run(OLD, on({ 3: "slip" }), form);
    const kindsRight = (r: typeof old) =>
      new Set(
        r
          .claim!.evidence.map((i) => r.trace.answers[i])
          .filter((a) => a.correct)
          .map((a) => a.form),
      ).size;
    expect(kindsRight(old)).toBe(1);
    const now = run(NEW, on({ 3: "slip" }), form);
    expect(now.claim!.day).toBeGreaterThan(old.claim!.day);
    expect(kindsRight(now)).toBeGreaterThanOrEqual(2);
    // Control: the slip on the common kind, the second kind right: the claim is made as usual.
    const fine = run(NEW, on({ 4: "slip" }), form);
    expect(fine.claim!.note).toMatch(/^9 of 10 /);
  });
});

describe("3,000 made-up children", () => {
  /** A fixed scramble, 0 to 1. */
  const pick = (a: number, b: number) => {
    let h = Math.imul(a + 1, 16777619) ^ Math.imul(b + 7, 1540483477);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };

  it("no claim leaves out an answer of its own days, or rests on a wrong one; the older rule did", () => {
    const bad = (rules: typeof OLD) => {
      let claims = 0;
      let missed = 0;
      let earlier = 0;
      for (let c = 0; c < 3_000; c++) {
        const p = 0.5 + 0.5 * pick(c, 0);
        const say = (n: number): Say =>
          pick(c, n) < p ? "right" : pick(c, n + 500) < 0.4 ? "mix-up" : "slip";
        const r = run(rules, say);
        if (!r.claim) continue;
        claims++;
        const first = r.claim.evidence[0];
        const left = r.checks.filter((a) => a.i > first && !r.claim!.evidence.includes(a.i));
        if (left.some((a) => !a.correct)) missed++;
        const right = r.claim.evidence.map((i) => r.trace.answers[i]).filter((a) => a.correct);
        if (new Set(right.map((a) => a.day)).size < 2 || new Set(right.map((a) => a.form)).size < 2)
          earlier++;
      }
      return { claims, missed, earlier };
    };
    const [old, now] = [bad(OLD), bad(NEW)];
    expect(old.missed).toBeGreaterThan(50);
    expect(now).toMatchObject({ missed: 0, earlier: 0 });
    expect(now.claims).toBeGreaterThan(1_000);
  }, 60_000);

  it("with the repeated-kind rule too: no mix-up, one slip at most, and the kinds asked again are in the evidence", () => {
    const JOINED = { ...ENGINE_RULES_V43_B51_JOINED, entryQuestions: 0 };
    let claims = 0;
    let again = 0;
    for (let c = 0; c < 3_000; c++) {
      const p = 0.6 + 0.4 * pick(c, 0);
      // Weak at two of eight kinds of question at first, then better at them.
      const say = (n: number, kind: string): Say =>
        pick(c, n) < ((kind === "f0" || kind === "f1") && n < 16 ? 0.2 : p)
          ? "right"
          : pick(c, n + 500) < 0.4
            ? "mix-up"
            : "slip";
      const r = run(JOINED, say, (n) => `f${Math.floor(pick(c + 9_000, n) * 8)}`);
      if (!r.claim) continue;
      claims++;
      const proof = r.claim.evidence.map((i) => r.trace.answers[i]);
      expect(
        proof.some((a) => a.misconception === "MIX"),
        `child ${c}`,
      ).toBe(false);
      expect(proof.filter((a) => !a.correct).length, `child ${c}`).toBeLessThanOrEqual(1);
      const first = r.claim.evidence[0];
      expect(r.checks.filter((a) => a.i >= first).map((a) => a.i)).toEqual(r.claim.evidence);
      if (r.claim.note.includes("asked again")) again++;
    }
    expect(claims).toBeGreaterThan(1_000);
    expect(again).toBeGreaterThan(50);
  }, 60_000);
});

it("only the joined line has it", () => {
  expect(wholeDayOf(ENGINE_RULES_V43_B51_JOINED)).toBe(true);
  expect(wholeDayOf(ENGINE_RULES_V43_B51)).toBe(false);
});
