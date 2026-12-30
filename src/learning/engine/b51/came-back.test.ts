/**
 * WP05 05B on the test-only joined line: the claimed mix-up coming back (question 341), and a pool
 * with no new question left. Made-up children: this shows what the software does and says, never
 * that children learn or that the words help a parent (both need people).
 */
import { describe, expect, it } from "vitest";
import {
  parentClaimProblems,
  shownAloneSince,
  wholeSkillProblems,
} from "@/learning/engine-regression/corrected-checks";
import { newTrace } from "../policy";
import { drive, replay, ReplayError } from "../replay";
import { ENGINE_RULES, type EngineRules } from "../rules";
import type { EngineReply, EngineRequest, Purpose } from "../types";
import { cameBack } from "./came-back";
import { failedStrategies, type TargetEpisode } from "./delivery";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import { EXPLANATION_A } from "./strategies";
import { parentUpdateOf, type ParentUpdateFacts } from "./parent-update";
import { b51NotYetWords } from "./parent-update-words";
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
} from "./rules";

const JOINED = { ...ENGINE_RULES_V43_B51_JOINED, entryQuestions: 0 };
const OPTS = { transferForms: ["t0", "t1", "t2", "t3"] };

/** A child who comes every day; `answer` says what each question gets (null: no question left). */
function child(
  answer: (
    r: Extract<EngineRequest, { type: "ask" }>,
    day: number,
    form: string,
  ) => "right" | "MIX" | null,
) {
  let day = -1;
  let n = 0;
  return (r: EngineRequest): EngineReply => {
    if (r.type === "visit") {
      day = Math.max(day + 1, r.notBefore ?? 0);
      return { type: "visit", day };
    }
    if (r.type === "session") return { type: "session" };
    if (r.type === "help-again") return { type: "help-again", correct: true };
    n++;
    const form = r.form ?? (r.purpose === "transfer" ? `t${n % 4}` : `f${n % 5}`);
    const s = answer(r, day, form);
    if (s === null) return { type: "no-question" };
    return {
      type: "ask",
      answer: {
        correct: s === "right",
        notSure: false,
        misconception: s === "MIX" ? "MIX" : null,
        form,
        category: r.kind === "application" ? "application" : "procedural",
      },
    };
  };
}

const facts: ParentUpdateFacts = {
  name: "Ana",
  skillName: "Adding fractions",
  finding: "Adding the tops and the bottoms.",
  deliveries: [],
  reviews: [],
  next: null,
  phase: "finished",
  finished: true,
  requested: false,
  confirmedBefore: true,
  closedAtRequest: false,
  before: { answers: 6, right: 0 },
  answers: [],
};
const UNTRUE = /master|struggl|proven|diagnos|%|forgot|vergeet|sukkel/i;

describe("the claimed mix-up comes back (question 341)", () => {
  const ans = (misconception: string | null, helped = false, purpose: Purpose = "check") => ({
    correct: misconception === null,
    notSure: false,
    misconception,
    form: "f",
    category: "procedural",
    day: 0,
    purpose,
    helped,
  });
  const claim = (
    evidence: number[],
    kind: "independent-confirmed" | "remembered",
    day: number,
  ) => ({
    kind,
    day,
    evidence,
    note: "",
  });
  const trace = (
    answers: ReturnType<typeof ans>[],
    decisions: ReturnType<typeof claim>[] = [claim([1, 2], "independent-confirmed", 5)],
  ) => ({ ...newTrace(), answers, decisions });

  it("counts own answers after the claim, here and elsewhere, and nothing else", () => {
    const back = trace([ans("MIX"), ans(null), ans(null), ans("MIX"), ans(null)]);
    expect(cameBack(JOINED, "MIX", back)).toBe(1);
    expect(
      cameBack(JOINED, "MIX", back, [
        { day: 5, misconception: "MIX" }, // the claim's own day: the order is not known
        { day: 6, misconception: "MIX" },
        { day: 7, misconception: "OTHER" },
        { day: 7, misconception: null },
      ]),
    ).toBe(2);
    // Before the claim, with help, or another mix-up: not this.
    expect(cameBack(JOINED, "MIX", trace([ans("MIX"), ans(null), ans(null)]))).toBe(0);
    const other = trace([ans(null), ans(null), ans(null), ans("MIX", true), ans("OTHER")]);
    expect(cameBack(JOINED, "MIX", other)).toBe(0);
    // Never shown alone: there is nothing to come back from.
    expect(cameBack(JOINED, "MIX", trace([ans("MIX")], []))).toBe(0);
    // A skill gap has no named mix-up.
    expect(cameBack(JOINED, null, back)).toBe(0);
  });

  it("a newer check passed alone settles an older sign; a sign after it is told", () => {
    const xs = [ans(null), ans(null), ans(null), ans("MIX"), ans(null), ans(null), ans("MIX")];
    const ds = [claim([1, 2], "independent-confirmed", 5), claim([4, 5], "remembered", 12)];
    expect(cameBack(JOINED, "MIX", trace(xs.slice(0, 6), ds))).toBe(0);
    expect(cameBack(JOINED, "MIX", trace(xs, ds))).toBe(1);
  });

  it("no version that a stored journey can have does this", () => {
    const back = trace([ans(null), ans(null), ans(null), ans("MIX")]);
    for (const R of [
      ENGINE_RULES,
      ENGINE_RULES_V43_B51,
      ENGINE_RULES_V43_B51_TRANSFER,
      ENGINE_RULES_V43_B51_KIND,
    ] as EngineRules[])
      expect(cameBack(R, "MIX", back, [{ day: 9, misconception: "MIX" }]), R.version).toBe(0);
  });

  it("a whole made-up journey: it shows again at the first later check, and the parent is told", () => {
    const run = drive(
      "MIX",
      JOINED,
      child((r, d) => (r.purpose === "later-check" && d < 20 ? "MIX" : "right")),
      20_000,
      OPTS,
    );
    const at = run.trace.decisions.findIndex((d) => d.kind === "independent-confirmed");
    const failed =
      run.trace.decisions[
        at +
          1 +
          run.trace.decisions
            .slice(at + 1)
            .findIndex(
              (d) => d.kind !== "transfer-shown" && d.kind !== "transfer-not-enough-evidence",
            )
      ];
    const until = Math.max(...failed.evidence) + 1;
    const then = {
      ...run.trace,
      answers: run.trace.answers.slice(0, until),
      decisions: run.trace.decisions.slice(0, run.trace.decisions.indexOf(failed) + 1),
    };
    const times = cameBack(JOINED, "MIX", then);
    expect(times).toBeGreaterThan(0);
    for (const language of ["en", "af"] as const) {
      const u = parentUpdateOf({ ...facts, cameBack: times }, language);
      expect(u.back!.text).toContain("Ana");
      expect(u.back!.text).not.toMatch(UNTRUE);
      expect(u.request).toBeNull();
      expect(parentUpdateOf(facts, language)).not.toHaveProperty("back");
    }
    // Taught again and right alone afterwards: the older sign is settled.
    expect(run.outcome.retaught).toBe(true);
    expect(cameBack(JOINED, "MIX", run.trace)).toBe(0);
  });

  it("the whole-skill and parent checks see it on this line, and only a later day counts", () => {
    const a = (day: number, helped = false) => ({ day, helped, mixUp: "MIX" });
    expect(shownAloneSince("MIX", 5, [a(5), a(6)], { claimedToo: true })).toEqual(["MIX"]);
    expect(shownAloneSince("MIX", 5, [a(5), a(6, true)], { claimedToo: true })).toEqual([]);
    expect(shownAloneSince("MIX", 5, [a(6)])).toEqual([]);
    const claims = [{ mixUp: "MIX", day: 5 }];
    const target = [a(6)] as unknown as Parameters<typeof wholeSkillProblems>[1];
    expect(wholeSkillProblems(claims, target, ["can_do_alone"])).toEqual([]);
    expect(wholeSkillProblems(claims, target, ["getting_it"], { claimedToo: true })).toEqual([]);
    expect(wholeSkillProblems(claims, target, ["can_do_alone"], { claimedToo: true })).toEqual([
      "the skill's level is can_do_alone while the claimed mix-up showed alone again",
    ]);
    const words = "Adds the tops and the bottoms.";
    const view = (level: string) => ({
      journeys: [
        {
          basis: "misconception",
          mixUp: "MIX",
          mixUpText: words,
          view: { status: "", next: "", timeline: [{ text: "Ana did this without help." }] },
        },
      ],
      level,
      words: new Map([["MIX", { parentText: words, status: "approved" }]]),
    });
    const o = { claimedToo: true };
    expect(parentClaimProblems(view("getting_it"), "MIX", ["MIX"], { ...o, back: null })).toEqual([
      "MIX showed alone again and the parent is not told",
    ]);
    const back = parentUpdateOf({ ...facts, cameBack: 1 }).back!.text;
    expect(parentClaimProblems(view("getting_it"), "MIX", ["MIX"], { ...o, back })).toEqual([]);
    expect(parentClaimProblems(view("remembers_it"), "MIX", ["MIX"], { ...o, back })).toHaveLength(
      1,
    );
    expect(parentClaimProblems(view("can_do_alone"), "MIX", ["MIX"])).toEqual([]);
  });
});

describe("no new question is left", () => {
  const endOf = (
    stop: (r: Extract<EngineRequest, { type: "ask" }>, n: number) => boolean,
    say: "right" | "MIX" = "right",
  ) => {
    let n = 0;
    return drive(
      "MIX",
      JOINED,
      child((r) => (stop(r, ++n) ? null : say)),
      20_000,
      OPTS,
    );
  };

  it("at any question: it ends once with 'we don't know yet', no request and no claim after it", () => {
    for (const say of ["right", "MIX"] as const)
      for (let k = 1; k <= 60; k++) {
        const r = endOf((q, n) => n >= k && q.purpose !== "transfer", say);
        const last = r.trace.decisions.at(-1)!;
        // A journey that ended before question k never met the end of the pool.
        if (!r.events.some((e) => (e as EngineReply).type === "no-question")) continue;
        expect(last.kind, `${say} ${k}`).toBe("not-yet-confirmed");
        expect(last.evidence).toEqual([]);
        expect(r.outcome.referred, `${say} ${k}`).toBeNull();
        expect(r.outcome.notYetConfirmed).toBe(r.outcome.verifiedDay === null);
        expect(r.events.filter((e) => (e as EngineReply).type === "no-question")).toHaveLength(1);
        const words = b51NotYetWords(last.note, "en")!;
        const af = b51NotYetWords(last.note, "af")!;
        expect(words.status("Ana")).toMatch(/don't know yet/);
        expect(af.status("Ana")).toMatch(/weet nog nie/);
        for (const t of [words.status("Ana"), words.next, af.status("Ana"), af.next])
          expect(t).not.toMatch(UNTRUE);
        expect(/did this without help before/.test(words.status("Ana"))).toBe(
          r.outcome.verifiedDay !== null,
        );
        // Rebuilt from its record, it is the same.
        expect(replay("MIX", JOINED, r.events, OPTS).outcome).toEqual(r.outcome);
      }
  });

  it("both ends happen: before 'can do it alone', and after it at a later check", () => {
    expect(endOf(() => true).trace.decisions.at(-1)!.note).toMatch(/not yet confirmed/);
    const after = endOf((q) => q.purpose === "later-check");
    expect(after.outcome.verifiedDay).not.toBeNull();
    expect(after.trace.decisions.at(-1)!.note).toMatch(/not known whether it lasts/);
    expect(after.trace.decisions.map((d) => d.kind)).not.toContain("remembered");
  });

  it("only the transfer questions are used up: no transfer claim, and the later checks still come", () => {
    const r = endOf((q) => q.purpose === "transfer");
    const kinds = r.trace.decisions.map((d) => d.kind);
    expect(kinds).toContain("transfer-not-available");
    expect(kinds).not.toContain("transfer-shown");
    expect(r.outcome.laterChecks.length).toBe(2);
    let asked = 0;
    const part = endOf((q) => q.purpose === "transfer" && ++asked > 1);
    expect(part.trace.decisions.map((d) => d.kind)).toContain("transfer-not-enough-evidence");
    expect(part.outcome.laterChecks.length).toBe(2);
  });

  it("every other version refuses it: a stored journey can never hold it", () => {
    for (const R of [
      ENGINE_RULES,
      ENGINE_RULES_V43_B51,
      ENGINE_RULES_V43_B51_KIND,
    ] as EngineRules[])
      expect(
        () =>
          drive(
            "MIX",
            R,
            child(() => null),
          ),
        R.version,
      ).toThrow(/expected an answer/);
    expect(() =>
      replay("MIX", ENGINE_RULES, [{ type: "visit", day: 0 }, { type: "no-question" }]),
    ).toThrow(ReplayError);
  });
});

describe("not decided yet: today's behaviour, held for a teacher and the founder, NOT an approval", () => {
  it("question 463: a request about ONE kind of question marks the explanation failed for the whole skill", () => {
    const episode = (failurePoints: TargetEpisode["failurePoints"]): TargetEpisode => ({
      journeyId: "j1",
      skill: "S",
      focus: "MIX",
      episode: 1,
      deliveries: [
        { strategy: EXPLANATION_A, level: "participation", sessionId: null, day: 1, order: 1 },
      ],
      failurePoints,
      confirmed: [],
    });
    expect(failedStrategies("c", [episode([])])).toEqual([]);
    // The failure point holds no kind of question: nothing here can tell the two requests apart.
    const failed = failedStrategies("c", [episode([{ kind: "request", day: 20, order: 40 }])]);
    expect(failed.map((f) => f.strategy)).toEqual([EXPLANATION_A]);
  });

  it("question 464: the later checks never ask for the kind that was missed before", () => {
    const asked: { purpose: string; form?: string }[] = [];
    const missed = new Set<number>();
    const r = drive(
      "MIX",
      JOINED,
      child((q, day, form) => {
        asked.push(q);
        // Wrong on one kind on two different days, and right from then on.
        if (q.purpose !== "check" || form !== "f1" || missed.size === 2 || missed.has(day))
          return "right";
        missed.add(day);
        return "MIX";
      }),
      20_000,
      OPTS,
    );
    // The kind was asked again by name before "can do it alone" ...
    expect(missed.size).toBe(2);
    expect(asked.some((q) => q.purpose === "check" && q.form === "f1")).toBe(true);
    expect(r.outcome.laterChecks.length).toBe(2);
    // ... and never by name at a later check.
    expect(asked.filter((q) => q.purpose === "later-check").every((q) => !q.form)).toBe(true);
  });
});
