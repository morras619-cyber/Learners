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
import { ENGINE_RULES, ENGINE_RULES_V44, type EngineRules } from "../rules";
import { ENGINE_RULES_V45 } from "../same-day-rules";
import type { EngineReply, EngineRequest, Purpose } from "../types";
import { cameBack } from "./came-back";
import { failedStrategies, type TargetEpisode } from "./delivery";
import { ENGINE_RULES_V43_B51_JOINED } from "./joined";
import { EXPLANATION_A } from "./strategies";
import { parentUpdateOf, type ParentUpdateFacts } from "./parent-update";
import { b51NotYetWords, transferCutShortWords } from "./parent-update-words";
import { repeatedKinds } from "./repeated-kind";
import { B51_NOT_YET_NOTES, TRANSFER_CUT_SHORT } from "./review";
import {
  ENGINE_RULES_V43_B51,
  ENGINE_RULES_V43_B51_KIND,
  ENGINE_RULES_V43_B51_TRANSFER,
  repeatedKindOf,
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
    kind: "independent-confirmed" | "remembered" | "alone-while-practising" | "late-check-passed",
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
    // Guided practice, a question straight after teaching, and the transfer check: never.
    for (const p of ["practice", "extra-practice", "after-explain", "transfer"] as Purpose[]) {
      const t = trace([ans(null), ans(null), ans(null), ans("MIX", false, p)]);
      expect(cameBack(JOINED, "MIX", t), p).toBe(0);
    }
    // Never shown alone: there is nothing to come back from.
    expect(cameBack(JOINED, "MIX", trace([ans("MIX")], []))).toBe(0);
    // A skill gap has no named mix-up.
    expect(cameBack(JOINED, null, back)).toBe(0);
  });

  it("a newer check passed alone settles an older sign; a sign after it is told", () => {
    const xs = [ans(null), ans(null), ans(null), ans("MIX"), ans(null), ans(null), ans("MIX")];
    for (const kind of ["remembered", "alone-while-practising", "late-check-passed"] as const) {
      const ds = [claim([1, 2], "independent-confirmed", 5), claim([4, 5], kind, 12)];
      expect(cameBack(JOINED, "MIX", trace(xs.slice(0, 6), ds)), kind).toBe(0);
      expect(cameBack(JOINED, "MIX", trace(xs, ds)), kind).toBe(1);
    }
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
    // Shown alone once more since: the older sign is settled, as for the parent's update.
    const twice = [...claims, { mixUp: "MIX", day: 30 }];
    expect(wholeSkillProblems(twice, target, ["can_do_alone"], { claimedToo: true })).toEqual([]);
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
        // It names only checks alone that led to no conclusion yet, never more than that.
        for (const i of last.evidence)
          expect(["check", "later-check"]).toContain(r.trace.answers[i].purpose);
        // A review that would have asked for help was not finished: never a failed explanation.
        const review = r.trace.reviews?.at(-1);
        if (review?.outcome === "c") expect(review.setAside, `${say} ${k}`).toBe(true);
        expect(r.outcome.referred, `${say} ${k}`).toBeNull();
        expect(r.outcome.notYetConfirmed).toBe(r.outcome.verifiedDay === null);
        // Once, or twice when a story question was asked for first; then nothing more is asked.
        const told = r.events.filter((e) => (e as EngineReply).type === "no-question").length;
        expect([1, 2]).toContain(told);
        expect((r.events.at(-1) as EngineReply).type).toBe("no-question");
        const words = b51NotYetWords(last.note, "en")!;
        const af = b51NotYetWords(last.note, "af")!;
        expect(words.status("Ana")).toMatch(/don't know yet/);
        expect(af.status("Ana")).toMatch(/weet nog nie/);
        for (const t of [words.status("Ana"), words.next, af.status("Ana"), af.next])
          expect(t).not.toMatch(UNTRUE);
        // What was shown before is never left out, also while it is being taught again.
        const ever = r.trace.decisions.some((d) => d.kind === "independent-confirmed");
        expect(/did this without help/.test(words.status("Ana")), `${say} ${k}`).toBe(ever);
        expect(/sonder hulp gedoen/.test(af.status("Ana"))).toBe(ever);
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

  const noteAt = (r: ReturnType<typeof endOf>) => r.trace.decisions.at(-1)!;
  it("remembered at one week, nothing left for three weeks: the first result is still told", () => {
    let n = 0;
    const r = endOf((q) => q.purpose === "later-check" && ++n > 4);
    expect(r.trace.decisions.map((d) => d.kind)).toContain("remembered");
    expect(noteAt(r).note).toBe(B51_NOT_YET_NOTES.poolEmptyKept);
    expect(b51NotYetWords(noteAt(r).note)!.status("Ana")).toMatch(/again at a later check/);
    expect(r.outcome.verifiedDay).not.toBeNull();
  });

  it("taught again after a later check: the parent reads both what was shown and what was not", () => {
    let later = 0;
    const run = drive(
      "MIX",
      JOINED,
      child((q) => {
        if (q.purpose === "later-check") return ++later <= 4 ? "MIX" : "right";
        return later && q.purpose === "check" ? null : "right";
      }),
      20_000,
      OPTS,
    );
    expect(run.outcome.verifiedDay).toBeNull();
    expect(noteAt(run).note).toBe(B51_NOT_YET_NOTES.poolEmptyLost);
    expect(b51NotYetWords(noteAt(run).note)!.status("Ana")).toMatch(
      /before, but not at the latest later check/,
    );
  });

  it("well at one later check and not at the next: 'latest' is true, 'not at a later check' is not", () => {
    let later = 0;
    const run = drive(
      "MIX",
      JOINED,
      child((q) => {
        if (q.purpose === "later-check") return ++later <= 4 ? "right" : "MIX";
        return later > 4 ? null : "right";
      }),
      20_000,
      OPTS,
    );
    const kinds = run.trace.decisions.map((d) => d.kind);
    expect(kinds).toContain("remembered");
    expect(kinds).toContain("forgotten");
    expect(noteAt(run).note).toBe(B51_NOT_YET_NOTES.poolEmptyLost);
    for (const l of ["en", "af"] as const)
      expect(b51NotYetWords(noteAt(run).note, l)!.status("Ana")).not.toMatch(
        /not yet at|nog nie by|worked on it again|weer daaraan/,
      );
  });

  it("only one kind is used up: that is said, with its misses", () => {
    const missed = new Set<number>();
    const r = drive(
      "MIX",
      JOINED,
      child((q, day, form) => {
        if (q.form === "f1") return null;
        if (q.purpose !== "check" || form !== "f1" || missed.size === 2 || missed.has(day))
          return "right";
        missed.add(day);
        return "MIX";
      }),
      20_000,
      OPTS,
    );
    expect(noteAt(r).note).toBe(B51_NOT_YET_NOTES.noneLeft);
    expect(noteAt(r).evidence.map((i) => r.trace.answers[i].form)).toEqual(["f1", "f1"]);
    expect(r.trace.answers.length).toBeGreaterThan(Math.max(...noteAt(r).evidence) + 1);
  });

  it("no story question left: once all else is shown it ends, and the parent reads why", () => {
    let stories = 0;
    const r = endOf((q) => q.kind === "application" && ++stories > 0);
    expect(stories).toBeGreaterThan(0);
    expect(r.outcome.referred).toBeNull();
    expect(noteAt(r).kind).toBe("not-yet-confirmed");
    expect(noteAt(r).note).toBe(B51_NOT_YET_NOTES.noStory);
    expect(b51NotYetWords(noteAt(r).note, "en")!.status("Ana")).toMatch(/no new one left/);
    expect(b51NotYetWords(noteAt(r).note, "af")!.status("Ana")).toMatch(/nie 'n nuwe een oor/);
    // It rests on right answers alone, and does not go on asking for weeks.
    expect(noteAt(r).evidence.every((i) => r.trace.answers[i].correct)).toBe(true);
    const normal = endOf(() => false).trace.decisions.find(
      (d) => d.kind === "independent-confirmed",
    )!;
    expect(noteAt(r).day).toBeLessThanOrEqual(normal.day + 7);
    // Control: a child who gets them wrong never reads that the checks went well.
    const wrong = endOf((q) => q.kind === "application", "MIX");
    expect(wrong.trace.decisions.map((d) => d.note)).not.toContain(B51_NOT_YET_NOTES.noStory);
    // Without a story question "can do it alone" is never said (RULES.verify stands).
    expect(r.trace.decisions.map((d) => d.kind)).not.toContain("independent-confirmed");
  });

  it.each(["once", "again after a later check"] as const)(
    "question 578: right alone in one kind only, the parent reads that (%s)",
    (when) => {
      const end = (kinds: number) => {
        let later = 0;
        const after = () => when === "once" || later >= 4;
        const base = child((r) => {
          if (after() && r.purpose === "check" && r.kind === "application") return null;
          return when !== "once" && r.purpose === "later-check" && ++later <= 4 ? "MIX" : "right";
        });
        return drive<EngineReply>(
          "MIX",
          JOINED,
          (q) => {
            const got = base(q);
            const only = kinds === 1 && after() && q.type === "ask" && q.purpose === "check";
            return only && got.type === "ask"
              ? { ...got, answer: { ...got.answer, form: "only" } }
              : got;
          },
          20_000,
          OPTS,
        );
      };
      const N = B51_NOT_YET_NOTES;
      const [one, more] =
        when === "once" ? [N.noStoryOneKind, N.noStory] : [N.noStoryAgainOneKind, N.noStoryAgain];
      const r = end(1);
      expect(noteAt(r).note).toBe(one);
      expect(new Set(noteAt(r).evidence.map((i) => r.trace.answers[i].form)).size).toBe(1);
      expect(noteAt(r).kind).toBe("not-yet-confirmed");
      expect(r.outcome.referred).toBeNull();
      expect(b51NotYetWords(one, "en")!.status("Ana")).toMatch(
        /Ana got one kind of question about this right without help.*don't know yet whether Ana/,
      );
      expect(b51NotYetWords(one, "af")!.status("Ana")).toMatch(/een soort vraag.*weet nog nie/);
      // Control: with more kinds shown, "one kind" is not said, and nothing else differs.
      const m = end(2);
      expect(noteAt(m).note).toBe(more);
      expect(b51NotYetWords(more, "en")!.status("Ana")).not.toMatch(/one kind/);
    },
  );

  it("no story question left after a failed later check: the earlier success is told too", () => {
    let later = 0;
    const r = drive(
      "MIX",
      JOINED,
      child((q) => {
        if (q.purpose === "later-check") return ++later <= 4 ? "MIX" : "right";
        return later && q.purpose === "check" && q.kind === "application" ? null : "right";
      }),
      20_000,
      OPTS,
    );
    expect(noteAt(r).note).toBe(B51_NOT_YET_NOTES.noStoryAgain);
    const en = b51NotYetWords(noteAt(r).note, "en")!.status("Ana");
    expect(en).toMatch(/did this without help before, but not at the latest later check/);
    expect(b51NotYetWords(noteAt(r).note, "af")!.status("Ana")).toMatch(/voorheen sonder hulp/);
    expect(r.outcome.referred).toBeNull();
  });

  /** The child, with one thing about an answer changed. */
  const changed = (
    base: ReturnType<typeof child>,
    how: (
      q: Extract<EngineRequest, { type: "ask" }>,
      a: Extract<EngineReply, { type: "ask" }>["answer"],
    ) => Partial<Extract<EngineReply, { type: "ask" }>["answer"]>,
  ) =>
    drive<EngineReply>(
      "MIX",
      JOINED,
      (q) => {
        const got = base(q);
        if (q.type !== "ask" || got.type !== "ask") return got;
        return { ...got, answer: { ...got.answer, ...how(q, got.answer) } };
      },
      20_000,
      OPTS,
    );

  it("no story question left and a kind missed on two days: that kind is asked again first", () => {
    const missed = new Set<number>();
    let again = 0;
    const r = changed(
      child((q, day, form) => {
        if (q.kind === "application" && q.purpose === "check") return null;
        if (missed.size === 2 && q.form === "f1") again++;
        if (q.purpose !== "check" || form !== "f1" || missed.size === 2 || missed.has(day))
          return "right";
        missed.add(day);
        return "MIX";
      }),
      // After the two misses the kind comes only when the Brain asks for it.
      (q, a) =>
        missed.size === 2 && !q.form && a.form === "f1" && a.correct ? { form: "f2" } : {},
    );
    expect(missed.size).toBe(2);
    expect(again).toBeGreaterThan(0);
    expect(noteAt(r).note).toBe(B51_NOT_YET_NOTES.noStory);
    expect(repeatedKinds(r.trace.answers, repeatedKindOf(JOINED)!)).toEqual([]);
  });

  it("story questions that come back are used: it ends in 'can do it alone'", () => {
    let asked = 0;
    let checks = 0;
    const r = changed(
      child((q) =>
        q.kind === "application" && q.purpose === "check" && ++asked === 1 ? null : "right",
      ),
      // One careless slip, so the checks go on long enough for a second story question.
      (q) => (q.purpose === "check" && ++checks === 1 ? { correct: false } : {}),
    );
    expect(asked).toBeGreaterThan(1);
    expect(r.trace.decisions.map((d) => d.kind)).toContain("independent-confirmed");
  });

  it.each([
    ["nothing asked: no practice is told", 0, "remembered"],
    ["control: one question was asked", 1, "alone-while-practising"],
  ] as const)(
    "only extra practice is used up: both later checks still come (%s)",
    (_, asked, kind) => {
      let early = 0;
      let extra = 0;
      const base = child((q) =>
        q.purpose === "extra-practice" && ++extra > asked ? null : "right",
      );
      let day = 0;
      const r = drive<EngineReply>(
        "MIX",
        JOINED,
        (q) => {
          // Comes once, two days before the first check is due: that sitting is extra practice.
          if (q.type === "visit" && q.reason === "later-check" && q.notBefore && !early++)
            return { type: "visit", day: Math.max(day, q.notBefore - 2) };
          const got = base(q);
          if (got.type === "visit") day = got.day;
          return got;
        },
        20_000,
        OPTS,
      );
      expect(r.events.some((e) => e.type === "no-question")).toBe(true);
      expect(r.outcome.laterChecks.length).toBe(2);
      expect(r.trace.decisions.map((d) => d.kind)).toContain(kind);
      if (!asked)
        expect(r.trace.decisions.map((d) => d.kind)).not.toContain("alone-while-practising");
    },
  );

  it("a transfer check cut short: 'not shown' only when the missing questions could not change it", () => {
    const cut = (answers: ("right" | "wrong")[]) => {
      let n = 0;
      const base = child(() => "right");
      return drive<EngineReply>(
        "MIX",
        JOINED,
        (q) => {
          const got = base(q);
          if (q.type !== "ask" || q.purpose !== "transfer" || got.type !== "ask") return got;
          const a = answers[n++];
          if (!a) return { type: "no-question" };
          return { ...got, answer: { ...got.answer, correct: a === "right" } };
        },
        20_000,
        OPTS,
      ).trace.decisions.find((d) => d.kind.startsWith("transfer"))!;
    };
    expect(cut(["right", "wrong"]).kind).toBe("transfer-not-enough-evidence");
    expect(cut(["right", "right"]).kind).toBe("transfer-not-enough-evidence");
    expect(cut(["wrong", "wrong"]).kind).toBe("transfer-not-shown");
    expect(cut(["right", "right", "wrong"]).kind).toBe("transfer-shown");
    expect(cut(["right", "wrong"]).note.startsWith(TRANSFER_CUT_SHORT)).toBe(true);
    expect(transferCutShortWords("Ana")).toMatch(/not enough of them/);
  });

  it("an unfinished later check: the decision names the answers it did get", () => {
    let n = 0;
    const r = endOf((q) => q.purpose === "later-check" && ++n > 2);
    expect(noteAt(r).evidence.map((i) => r.trace.answers[i].purpose)).toEqual([
      "later-check",
      "later-check",
    ]);
  });

  it("the parent's words for a mix-up seen again, once and twice", () => {
    const say = (cameBack: number, l: "en" | "af") =>
      parentUpdateOf({ ...facts, cameBack }, l).back!.text;
    expect(say(1, "en")).toContain("has shown once more in work without help");
    expect(say(2, "en")).toContain("has shown 2 times more in work without help");
    expect(say(1, "af")).toContain("weer een keer gewys in werk sonder hulp");
    expect(say(2, "af")).toContain("weer 2 keer gewys in werk sonder hulp");
  });

  it.each(["one", "two"] as const)(
    "no story question and %s other kind(s) left: it ends within days, not after weeks",
    (kinds) => {
      let n = 0;
      const base = child((q) => (q.kind === "application" ? null : "right"));
      const r = drive<EngineReply>(
        "MIX",
        JOINED,
        (q) => {
          const got = base(q);
          if (got.type !== "ask") return got;
          const form = kinds === "one" ? "only" : `f${++n % 2}`;
          return { ...got, answer: { ...got.answer, form } };
        },
        20_000,
        OPTS,
      );
      expect(r.trace.decisions.at(-1)!.note).toBe(
        kinds === "one" ? B51_NOT_YET_NOTES.noStoryOneKind : B51_NOT_YET_NOTES.noStory,
      );
      expect(r.trace.answers.length).toBeLessThan(30);
      expect(r.trace.decisions.map((d) => d.kind)).not.toContain("independent-confirmed");
      expect(r.trace.decisions.map((d) => d.kind)).not.toContain("parent-suggested");
    },
  );

  it("every other version refuses it: a stored journey can never hold it", () => {
    for (const R of [
      ENGINE_RULES,
      ENGINE_RULES_V44,
      ENGINE_RULES_V45,
      ENGINE_RULES_V43_B51_TRANSFER,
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
