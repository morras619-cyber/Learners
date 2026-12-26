/**
 * The repeated-kind rule ("v4.3-b51-kind"; question 452, PROPOSED and switched off): a kind of
 * question missed on two different days is asked once more, alone, before "can do it alone"; wrong
 * again, it is taught first. Made-up children: this shows what the software does, never that
 * children learn. The wider comparison: docs/review/repeated-kind-correction.md.
 */
import { describe, expect, it } from "vitest";
import { CHILDREN, DRAFT, GAPS, ON, kindsOf, one } from "../../../../scripts/review/repeated-kind";
import { decisionWords, type ParentDecision } from "../parent-words";
import { drive, replay } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import { intendedOf, type ParentUpdateFacts } from "./parent-update";
import { b51NotYetWords, oneKindWords, parentUpdateWords } from "./parent-update-words";
import { repeatedKinds } from "./repeated-kind";
import { B51_NOT_YET_NOTES, kindsInRequest, ONE_KIND_REQUEST, ONE_KIND_SWITCH } from "./review";
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
  PROPOSED_REPEATED_KIND as K,
  repeatedKindOf,
} from "./rules";

type A = Parameters<typeof repeatedKinds>[0][number];
const a = (day: number, form: string, correct: boolean, o: Partial<A> = {}): A => ({
  day,
  form,
  correct,
  purpose: "check",
  helped: false,
  ...o,
});

describe("the rules version", () => {
  it("is the slice's rules plus the proposed numbers, and nothing else; no other version has them", () => {
    const { version, repeatedKind, ...rest } = ENGINE_RULES_V43_B51_KIND;
    const { version: old, ...slice } = ENGINE_RULES_V43_B51;
    expect([version, old]).toEqual(["v4.3-b51-kind", "v4.3-b51"]);
    expect(rest).toStrictEqual(slice);
    expect(repeatedKind).toEqual({ missedDays: 2, askAgain: 1 });
    expect(repeatedKindOf(ENGINE_RULES_V43_B51)).toBeNull();
    expect(repeatedKindOf(ENGINE_RULES_V43_B51_TRANSFER)).toBeNull();
  });
});

describe("which kinds are repeated", () => {
  it("one slip, two slips on one day, and slips on different kinds are forgiven", () => {
    expect(repeatedKinds([a(1, "x", false)], K)).toEqual([]);
    expect(repeatedKinds([a(1, "x", false), a(1, "x", false)], K)).toEqual([]);
    expect(repeatedKinds([a(1, "x", false), a(2, "y", false)], K)).toEqual([]);
  });
  it("missed on two days, a first try in practice included, until it is right alone in a check", () => {
    const missed = [a(1, "x", false, { purpose: "practice" }), a(3, "x", false)];
    expect(repeatedKinds(missed, K)).toEqual(["x"]);
    expect(repeatedKinds([...missed, a(4, "x", true, { purpose: "practice" })], K)).toEqual(["x"]);
    expect(repeatedKinds([...missed, a(4, "x", true, { helped: true })], K)).toEqual(["x"]);
    expect(repeatedKinds([...missed, a(4, "y", true)], K)).toEqual(["x"]);
    expect(repeatedKinds([...missed, a(4, "x", true)], K)).toEqual([]);
    expect(repeatedKinds([...missed, a(4, "x", true), a(5, "x", false)], K)).toEqual(["x"]);
  });
  it("tries with help, extra practice, the transfer check and an earlier skill never count", () => {
    for (const o of [
      { helped: true },
      { purpose: "extra-practice" },
      { purpose: "transfer" },
      { purpose: "earlier-check" },
    ] as const)
      expect(repeatedKinds([a(1, "x", false, o), a(2, "x", false, o)], K)).toEqual([]);
  });
});

/** A child of the simulation, driven by hand: `right` decides from the kind and the request. */
const FORMS = ["f0", "f1", "f2", "f3", "f4"];
function run(
  right: (form: string, req: Extract<EngineRequest, { type: "ask" }>, taught: number) => boolean,
  rules: typeof ENGINE_RULES_V43_B51 = ON,
  /** How many questions of a kind exist (then, as in the packs, another kind is asked). */
  pool: Record<string, number> = {},
) {
  let day = -1;
  let n = 0;
  let taught = 0;
  const used = new Map<string, number>();
  const asks: Extract<EngineRequest, { type: "ask" }>[] = [];
  const r = drive(
    null,
    rules,
    (req): EngineEvent => {
      if (req.type === "visit") {
        day = Math.max(day + 1, req.notBefore ?? 0);
        return { type: "visit", day };
      }
      if (req.type === "session") {
        if (req.kind === "guided" && req.form) taught++;
        return { type: "session" };
      }
      if (req.type === "help-again") return { type: "help-again", correct: true };
      asks.push(req);
      const left = (f: string) => (pool[f] ?? Infinity) > (used.get(f) ?? 0);
      let form = req.form ?? (req.kind === "application" ? "f4" : FORMS[n++ % 5]);
      while (!left(form)) form = FORMS[n++ % 5];
      used.set(form, (used.get(form) ?? 0) + 1);
      return {
        type: "ask",
        answer: {
          correct: right(form, req, taught),
          notSure: false,
          misconception: null,
          form,
          category: form === "f4" ? "application" : "procedural",
        },
      };
    },
    5_000,
  );
  return { ...r, asks, taught, notes: r.trace.decisions.map((d) => `${d.kind}: ${d.note}`) };
}
const aloneTry = (req: { exampleBefore: boolean; hintBefore: boolean }) =>
  !req.exampleBefore && !req.hintBefore;

describe("a journey with the rule", () => {
  it("a child who makes no mistakes, or one slip, is never asked for a kind again", () => {
    let slipped = false;
    const slip = () => slipped || !(slipped = true);
    for (const r of [run(() => true), run(slip)]) {
      expect(r.asks.some((x) => x.form)).toBe(false);
      expect(r.outcome.verifiedDay).not.toBeNull();
    }
  });

  it("always wrong on one kind: never able; taught once; a different explanation; then a grown-up", () => {
    const wrongKind = (f: string, req: Parameters<typeof aloneTry>[0]) =>
      f !== "f2" || !aloneTry(req);
    const off = run(wrongKind, { ...ENGINE_RULES_V43_B51, entryQuestions: 0 });
    expect(off.outcome.verifiedDay).not.toBeNull(); // the problem of question 452
    const on = run(wrongKind);
    const kinds = on.trace.decisions.map((d) => d.kind);
    expect(kinds).not.toContain("independent-confirmed");
    expect(on.notes.filter((x) => x.includes(B51_NOT_YET_NOTES.kindFirst))).toHaveLength(1);
    expect(on.notes.filter((x) => x.includes(ONE_KIND_SWITCH))).toHaveLength(1);
    expect(on.notes.at(-1)).toBe(`parent-suggested: ${ONE_KIND_REQUEST}`);
    expect(on.taught).toBe(2); // with the worked example, and again with the other explanation
    // Reviews: the other explanation; then the request, which may first be set aside once by the
    // slice's own step before any request (six answers alone, at least half of them right).
    const reviews = (on.trace.reviews ?? []).filter((x) => x.point === "repeated-kind");
    expect(reviews.map((x) => x.chosen).filter(Boolean)).toEqual(["B"]);
    expect(reviews.slice(1, -1).every((x) => x.setAside)).toBe(true);
    expect(reviews.length).toBeLessThanOrEqual(3);
    expect(reviews.at(-1)).toMatchObject({ outcome: "c" });
    expect(reviews.at(-1)!.setAside).toBeUndefined();
  });

  it("asked again and right: able on that day, one question more, and the note says so", () => {
    let asked = 0;
    // Missed on two days, before the checks (every pair of days is tried); right in every check.
    const pairs = [1, 2, 3, 4].flatMap((d1) => [2, 3, 4, 5].map((d2) => [d1, d2]));
    for (const [kind, days] of FORMS.flatMap((k) => pairs.map((p) => [k, p] as const))) {
      const on = run(
        (f, req) => !(f === kind && req.purpose !== "check" && days.includes(req.day)),
      );
      const again = on.asks.filter((x) => x.form);
      asked += again.length;
      expect(again.length).toBeLessThanOrEqual(1);
      for (const x of again)
        expect(x).toMatchObject({ purpose: "check", activity: "independent", hintBefore: false });
      const d = on.trace.decisions.find((x) => x.kind === "independent-confirmed")!;
      expect(d.note.includes("asked again")).toBe(again.length === 1);
      if (again.length) expect(d.day).toBe(again[0].day);
    }
    expect(asked).toBeGreaterThan(0);
  });

  it("learns the kind once it is taught: checked alone on a later day, then able", () => {
    const on = run((f, req, taught) => f !== "f2" || !aloneTry(req) || taught > 0);
    const kinds = on.trace.decisions.map((d) => d.kind);
    expect(kinds).toContain("independent-confirmed");
    expect(kinds).not.toContain("parent-suggested");
    const lesson = on.trace.answers.findIndex((x) => x.helped && x.form === "f2");
    const day = on.trace.answers[lesson].day;
    // Nothing is asked alone on the day the kind is taught.
    expect(on.trace.answers.filter((x) => x.day === day && x.purpose === "check")).toEqual([]);
  });

  it("asks nothing more on the day a kind is wrong again, and at most two such questions a day", () => {
    for (const p of [...DRAFT.slice(0, 4), GAPS[0]])
      for (const kind of kindsOf(p)) {
        const r = one(p, CHILDREN["3 always wrong on one kind"], kind, 1, true);
        const alone = r.trace.answers.filter((x) => x.purpose === "check");
        for (const d of new Set(alone.map((x) => x.day)))
          expect(alone.filter((x) => x.day === d).length).toBeLessThanOrEqual(2);
        for (const d of r.decisions.filter((x) => x.note === B51_NOT_YET_NOTES.kindFirst)) {
          const last = r.trace.answers.findLast((x) => x.day === d.day)!;
          if (d.evidence.length && last.form === kind) expect(last.correct).toBe(false);
        }
      }
  }, 120_000);

  it("replays to the same place from any point in its record", () => {
    const r = run((f, req, taught) => f !== "f2" || !aloneTry(req) || taught > 1);
    for (let k = 0; k <= r.events.length; k++) {
      const at = replay(null, ON, r.events.slice(0, k));
      expect(r.trace.decisions.slice(0, at.trace.decisions.length)).toEqual(at.trace.decisions);
    }
    expect(replay(null, ON, r.events).outcome).toEqual(r.outcome);
  });
});

describe("the words for the parent (draft)", () => {
  it("exist in English and Afrikaans, and never a label for the child", () => {
    for (const lang of ["en", "af"] as const) {
      const say = (kind: string, note: string) =>
        decisionWords({ kind, note, evidence: [] } as unknown as ParentDecision, "Lee", [], lang);
      const all = [
        say("not_yet_confirmed", B51_NOT_YET_NOTES.oneKind),
        say("switched_method", `${ONE_KIND_SWITCH}: explanation B, a different way`),
        say("parent_suggested", ONE_KIND_REQUEST),
        b51NotYetWords(B51_NOT_YET_NOTES.oneKind, lang)!.status("Lee"),
      ];
      for (const x of all) {
        expect(x).toMatch(lang === "en" ? /kind of question/ : /soort vraag/i);
        expect(x).not.toMatch(/master|struggl|%/i);
      }
      expect(new Set(all.slice(0, 3)).size).toBe(3);
      expect(oneKindWords("no progress", lang)).toBeNull();
    }
  });
});

/** Everything a parent reads about the decisions of a journey, in both languages. */
const READ = ["en", "af"] as const;
const visitsOf = (r: ReturnType<typeof run>) => r.events.filter((e) => e.type === "visit").length;
/** The kinds still open after the answers up to a day, counted here on their own. */
const openOn = (r: ReturnType<typeof run>, day: number) =>
  FORMS.filter((f) => {
    const alone = r.trace.answers.filter((x) => x.form === f && !x.helped && x.day <= day);
    const last = alone.findLastIndex((x) => !x.correct);
    return (
      new Set(alone.filter((x) => !x.correct).map((x) => x.day)).size >= 2 &&
      !alone.slice(last + 1).some((x) => x.correct && x.purpose === "check")
    );
  });
/** A child who is right this often (repeatable). */
const often = (share: number, seed: number) => {
  let x = seed * 7919 + 1;
  return () => {
    x = (Math.imul(x, 48271) >>> 0) % 2147483647;
    return x / 2147483647 < share;
  };
};

describe("the independent test's findings", () => {
  it("H1: no new question of the kind left: ends promptly, not able, no request, we don't know", () => {
    let ended = 0;
    for (const kind of FORMS)
      for (const limit of [2, 3, 4]) {
        let misses = 0;
        const child = (f: string) => !(f === kind && misses < limit && ++misses);
        const on = run(child, ON, { [kind]: limit });
        misses = 0;
        const off = run(child, { ...ENGINE_RULES_V43_B51, entryQuestions: 0 }, { [kind]: limit });
        const last = on.trace.decisions.at(-1)!;
        if (!on.notes.some((x) => x.includes(B51_NOT_YET_NOTES.noneLeft))) continue;
        ended++;
        expect(on.trace.decisions.map((d) => d.kind)).not.toContain("independent-confirmed");
        expect(on.trace.decisions.map((d) => d.kind)).not.toContain("parent-suggested");
        expect(last.note).toBe(B51_NOT_YET_NOTES.noneLeft);
        expect(on.outcome.notYetConfirmed).toBe(true);
        // A few days more than without the rule (the last look), never weeks.
        const alone = off.trace.decisions.find((d) => d.kind === "independent-confirmed")!;
        expect(last.day - alone.day).toBeLessThanOrEqual(6);
        expect(visitsOf(on)).toBeLessThanOrEqual(visitsOf(off) + 6);
      }
    expect(ended).toBeGreaterThan(0);
    // Never promises more questions of that kind.
    for (const lang of READ) {
      const w = b51NotYetWords(B51_NOT_YET_NOTES.noneLeft, lang)!;
      expect(w.status("Lee")).toMatch(lang === "en" ? /don't know yet/ : /weet nog nie/);
      expect(w.next).not.toMatch(/question|vra/i);
    }
  });

  it("M3: never more than the existing two questions alone on one day", () => {
    let again = 0;
    for (const share of [0.7, 0.8, 0.87, 0.95])
      for (let seed = 1; seed <= 60; seed++) {
        const r = run(often(share, seed));
        again += Number(r.asks.some((x) => x.form && x.purpose === "check"));
        const perDay = new Map<number, number>();
        for (const x of r.trace.answers)
          if (x.purpose === "check") perDay.set(x.day, (perDay.get(x.day) ?? 0) + 1);
        expect(Math.max(...perDay.values())).toBeLessThanOrEqual(ON.checks.perDay);
      }
    expect(again).toBeGreaterThan(10);
  });

  it("H2 and M4: the last words are true: how many kinds, no 'most', nothing about 'not yet seen'", () => {
    const seen = { one: 0, more: 0 };
    const kids: Parameters<typeof run>[0][] = [
      ...Array.from({ length: 150 }, (_, i) => often(0.8, i + 1)),
      ...FORMS.flatMap((x) =>
        FORMS.filter((y) => y !== x).map(
          (y) => (f: string, req: Parameters<typeof aloneTry>[0]) =>
            (f !== x && f !== y) || !aloneTry(req),
        ),
      ),
    ];
    for (const kid of kids) {
      const r = run(kid);
      const d = r.trace.decisions.at(-1)!;
      const request = d.kind === "parent-suggested";
      const count = kindsInRequest(d.note);
      const said = request
        ? count
        : d.note === B51_NOT_YET_NOTES.oneKind
          ? "one"
          : d.note === B51_NOT_YET_NOTES.moreKinds
            ? "more"
            : null;
      if (!said) continue;
      const open = openOn(r, d.day);
      expect(said).toBe(open.length === 1 ? "one" : "more");
      expect(open.length).toBeGreaterThan(0);
      seen[said]++;
      for (const lang of READ) {
        const text = request
          ? [
              oneKindWords(d.note, lang)!,
              parentUpdateWords(lang).requestTried("Lee", [], false, said),
            ]
          : [
              b51NotYetWords(d.note, lang)!.status("Lee"),
              b51NotYetWords(d.note, lang)!.decision("Lee"),
            ];
        for (const x of text) {
          expect(x).not.toMatch(/\bmost\b|die meeste|haven't yet seen|nie gesien/);
          expect(x).toMatch(lang === "en" ? /not steady yet/ : /nog nie vas nie/);
          expect(/more than one|meer as een/i.test(x)).toBe(said === "more");
          // The journey has ended: no practice is promised.
          expect(x).not.toMatch(/practise|oefen/);
        }
      }
    }
    expect(Math.min(seen.one, seen.more)).toBeGreaterThan(0);
  });

  it("L7: while the kind is to be taught next, the plan the parent reads is practice with help", () => {
    const r = run((f, req) => f !== "f2" || !aloneTry(req));
    let looked = 0;
    for (let k = 1; k <= r.events.length; k++) {
      const at = replay(null, ON, r.events.slice(0, k));
      const last = at.trace.decisions.at(-1);
      if (last?.note !== B51_NOT_YET_NOTES.kindFirst || at.next?.type !== "visit") continue;
      // Until the kind is taught (a later review may plan another explanation).
      if (at.trace.answers.some((x) => x.helped && x.form === "f2" && x.day > last.day)) break;
      looked++;
      expect(
        intendedOf({
          closedAtRequest: false,
          requested: false,
          finished: false,
          next: at.next,
          reviews: at.trace.reviews ?? [],
          deliveries: [],
          phase: at.trace.phase,
        } as unknown as ParentUpdateFacts),
      ).toBe("practice-with-help");
    }
    expect(looked).toBeGreaterThan(0);
  });
});
