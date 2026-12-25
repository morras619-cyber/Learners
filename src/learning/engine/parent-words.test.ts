/**
 * I4 honesty tests for the parent journey wording (parent-words.ts): every conclusion the engine
 * can store, in every phase, in plain words, with no percentages and none of the words the
 * founder ruled out; the parent is asked to help only when the engine suggested it.
 */
import { describe, expect, it } from "vitest";
import { LearningDecisionKind } from "@/generated/prisma/enums";
import {
  decisionWords,
  headsUpWords,
  journeyForParent,
  type ParentJourneyInput,
} from "./parent-words";
import { journeyEn } from "@/i18n/journey-en";
import { formatStoredDay } from "@/lib/calendar";

const BANNED =
  /\b(forgot|forgotten|forgets|forgetting|struggl\w*|master\w*|fail\w*|proven|proof|diagnos\w*|weak\w*|lazy|behind)\b|%|\d+\s*per\s*cent/i;

const KINDS = Object.values(LearningDecisionKind);
const PHASES: ParentJourneyInput["phase"][] = [
  "starting",
  "explaining",
  "practising",
  "checking",
  "waiting_for_later_check",
  "revising",
  "finished",
];
/** The reasons policy.ts gives when it suggests a parent or teacher (refer). */
const REFERRAL_NOTES = [
  "can follow a worked example but not yet do a new question alone",
  "cannot yet manage even with hints, after many sessions",
  "no progress in the checks alone after many sessions",
  "no clear progress in the teaching window",
  "forgotten twice: needs regular revision with a parent or teacher",
  "not shown alone at two later checks: needs regular revision with a parent or teacher",
  "still forgets after revision and support: regular revision with a parent helps",
  "still not shown alone after revision and support: regular revision with a parent helps",
];

const answers = [
  { day: 0, correct: true, helped: false },
  { day: 1, correct: true, helped: false },
  { day: 2, correct: false, helped: false },
  { day: 3, correct: true, helped: false },
];
const decision = (kind: LearningDecisionKind, note = "x", laterCheck: number | null = null) => ({
  kind,
  decidedOn: new Date("2027-03-04T00:00:00Z"),
  evidence: [0, 1, 2, 3],
  note,
  laterCheck,
  mixUpShown: true,
  practiceSessions: 2,
});
const journey = (over: Partial<ParentJourneyInput> = {}): ParentJourneyInput => ({
  mixUp: "ADDS_TOPS_AND_BOTTOMS",
  episode: 1,
  phase: "practising",
  startedOn: new Date("2027-03-01T00:00:00Z"),
  nextDueOn: null,
  finished: false,
  decisions: [],
  answers,
  observations: [],
  ...over,
});
const allText = (v: ReturnType<typeof journeyForParent>) =>
  [v.status, v.next, v.practice, v.parentAsked ?? "", ...v.timeline.map((t) => t.text)].join(" ");

describe("parent journey words (I4)", () => {
  it("every stored conclusion has plain words with no banned word or percentage", () => {
    for (const kind of KINDS)
      for (const check of [null, 1, 2]) {
        const text = decisionWords(decision(kind, "x", check), "Thabo", answers);
        expect(text.length, kind).toBeGreaterThan(20);
        expect(text, kind).not.toMatch(BANNED);
      }
  });

  it("every referral reason has its own plain words", () => {
    const seen = new Set<string>();
    for (const note of REFERRAL_NOTES) {
      const text = decisionWords(decision("parent_suggested", note), "Thabo", answers);
      expect(text).not.toMatch(BANNED);
      expect(text).not.toMatch(/can't help Thabo enough with this on its own yet/);
      seen.add(text);
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });

  it("every phase, finished or not, reads plainly", () => {
    for (const phase of PHASES)
      for (const last of [...KINDS, null]) {
        const v = journeyForParent(
          journey({
            phase,
            finished: phase === "finished",
            nextDueOn: new Date("2027-03-12T00:00:00Z"),
            decisions: last ? [decision(last, REFERRAL_NOTES[0], 1)] : [],
          }),
          "Thabo",
          "2027-03-05",
        );
        expect(allText(v), `${phase} ${last}`).not.toMatch(BANNED);
      }
  });

  it("asks the parent to help only when the engine suggested it", () => {
    for (const kind of KINDS) {
      const v = journeyForParent(
        journey({ decisions: [decision(kind, REFERRAL_NOTES[1])] }),
        "Thabo",
        "2027-03-05",
      );
      expect(v.parentAsked !== null, kind).toBe(kind === "parent_suggested");
    }
  });

  it("counts the evidence from the answers the conclusion rests on", () => {
    const text = decisionWords(decision("independent_confirmed"), "Thabo", answers);
    expect(text).toBe(
      "Thabo did this without help: 3 of 4 new questions right, on 4 days, including a story question.",
    );
  });

  it("says 'we don't know yet' when the evidence is thin", () => {
    for (const kind of ["insufficient_recent_evidence", "not_yet_confirmed"] as const)
      expect(decisionWords(decision(kind), "Thabo", answers)).toMatch(/don't know yet/);
  });

  it("a check under way while practising never calls it forgetting, and says what happens next", () => {
    const text = decisionWords(decision("not_shown_while_practising", "x", 1), "Thabo", answers);
    expect(text).toMatch(/one-week check/);
    expect(text).toMatch(/practise it a bit more, then check again without help/);
  });

  it("shows the next check date, and the practice history in South African dates", () => {
    const v = journeyForParent(
      journey({
        phase: "waiting_for_later_check",
        nextDueOn: new Date("2027-03-12T00:00:00Z"),
      }),
      "Thabo",
      "2027-03-05",
    );
    expect(v.next).toBe("A short check from Friday, 12 March, done without hints.");
    expect(v.practice).toBe("Worked on this on 4 days since 1 Mar; last on 4 Mar.");
    const due = journeyForParent(
      journey({ phase: "waiting_for_later_check", nextDueOn: new Date("2027-03-05T00:00:00Z") }),
      "Thabo",
      "2027-03-05",
    );
    expect(due.next).toMatch(/due now/);
  });

  it("the parent's next-check day is the child's, in South African days (review B2)", () => {
    // The child's screens show formatStoredDay(nextDueOn) (journey page and card).
    for (const due of ["2026-12-29", "2027-01-01", "2027-03-31"]) {
      const nextDueOn = new Date(`${due}T00:00:00Z`);
      const v = journeyForParent(
        journey({ phase: "waiting_for_later_check", nextDueOn }),
        "Thabo",
        "2026-12-22",
      );
      expect(v.next).toContain(formatStoredDay(nextDueOn, "en"));
      expect(journeyEn.memoryOn(formatStoredDay(nextDueOn, "en"))).toContain(
        v.next.match(/from (.+), done/)![1],
      );
    }
  });

  it("explanation B: the switch is said factually, and its outcome reads as a different entry (review B3)", () => {
    const sw = decisionWords(
      decision("switched_method", "clearly confused during explanation A"),
      "Thabo",
      answers,
    );
    expect(sw).toBe(
      "The first explanation wasn't working for Thabo, so we moved on to a different way of explaining it without waiting for more practice.",
    );
    expect(sw).not.toMatch(/straight away|at once|immediately/);
    const helped = decisionWords(decision("b_helped"), "Thabo", answers);
    expect(helped).toBe(
      "After the second explanation, Thabo got more of the next questions right.",
    );
    expect(helped).not.toMatch(/different way/);
  });

  it("a sighting in another journey is history, never this journey's evidence", () => {
    const v = journeyForParent(
      // 00:30 in South Africa on 3 March (22:30 UTC on 2 March).
      journey({ observations: [{ seenOn: new Date("2027-03-02T22:30:00Z") }] }),
      "Thabo",
      "2027-03-05",
    );
    expect(v.seenElsewhere).toEqual([
      "3 Mar: this mix-up also showed while Thabo was working on another mix-up. Noted, but it doesn't change anything here.",
    ]);
    expect(v.timeline).toEqual([]);
  });

  it("still there while practising is never called remembered (finished status)", () => {
    const finished = (kind: "remembered" | "alone_while_practising") =>
      journeyForParent(
        journey({ phase: "finished", finished: true, decisions: [decision(kind, "x", 2)] }),
        "Thabo",
        "2027-03-30",
      ).status;
    expect(finished("remembered")).toMatch(/still there at the later checks/);
    expect(finished("alone_while_practising")).not.toMatch(/still there at the later checks/);
    expect(finished("alone_while_practising")).toMatch(/don't know yet whether it stays/);
  });

  it("another way because the mix-up came back never says the first explanation didn't help", () => {
    for (const note of [
      "the mix-up showed again at a later check: explanation B, a different way",
      "the mix-up showed again after teaching it again: explanation B, a different way",
    ]) {
      const d = decision("switched_method", note);
      expect(decisionWords(d, "Thabo", [])).toBe(
        "The same mix-up came back, so we're now explaining it a different way.",
      );
      expect(decisionWords(d, "Thabo", [], "af")).toMatch(/^Dieselfde verwarring het teruggekom/);
    }
    // Control: an explanation that did not work keeps its own words.
    expect(
      decisionWords(decision("switched_method", "explanation A did not work"), "Thabo", []),
    ).toMatch(/didn't help enough/);
  });

  it("'the same mix-up came back' only when the engine's note says it showed again", () => {
    const words = (note: string) => decisionWords(decision("retaught", note), "Thabo", answers);
    expect(
      words("the mix-up showed again at the check: taught again with the explanation that worked"),
    ).toMatch(/^The same mix-up came back/);
    expect(words("taught again after a catch-up check was not passed")).not.toMatch(/came back/);
  });

  it("going over it again says a lesson is included only when the engine gives one", () => {
    const words = (note: string) =>
      decisionWords(decision("revision_needed", note), "Thabo", answers);
    expect(
      words(
        "revision needed: practising with less help, then checking alone again; no new lesson (the mix-up did not show)",
      ),
    ).not.toMatch(/lesson/);
    expect(words("revision needed")).toMatch(/short lesson/);
  });

  it("right answers straight after a lesson are a good start, not 'without help' ability", () => {
    expect(decisionWords(decision("explanation_worked"), "Thabo", answers)).not.toMatch(
      /without help/,
    );
  });

  // Founder, 11 December 2026 (option 2): an unfinished journey closed because the questions
  // changed reached no conclusion. The parent is told plainly, nothing is claimed, nothing asked.
  it("a journey stopped because the questions changed claims no conclusion and asks nothing", () => {
    for (const phase of PHASES)
      for (const last of [...KINDS, null]) {
        const v = journeyForParent(
          journey({
            phase: "finished",
            finished: true,
            closedReason: "questions_changed",
            decisions: last ? [decision(last, REFERRAL_NOTES[0], 1)] : [],
          }),
          "Thabo",
          "2027-03-05",
        );
        expect(v.label, `${phase} ${last}`).toBe("Stopped early");
        expect(v.status).toMatch(/updated the questions/);
        expect(v.status).toMatch(/Nothing Thabo did is lost/);
        expect(v.next).toMatch(/starts again/);
        expect(v.parentAsked).toBeNull();
        expect(`${v.status} ${v.next}`).not.toMatch(/without help|can do|remember/i);
        expect(allText(v)).not.toMatch(BANNED);
      }
  });

  it("the gentle heads-up says what Wraggies does differently and never labels the child (founder, 20 December 2026)", () => {
    for (const anotherWay of [true, false]) {
      const h = headsUpWords("Thando", "Comparing fractions", anotherWay);
      const text = [h.title, h.text, h.doing, h.optional ?? "", h.after].join(" ");
      expect(text).not.toMatch(BANNED);
      expect(text).not.toMatch(/struggl|weak|behind|problem|difficult|slow|tricky|can't|cannot/i);
      expect(text).toContain("comparing fractions");
      expect(h.doing).toMatch(/^Wraggies is /);
      // Nothing is asked of the parent; a suggestion only after the new pictures exist.
      expect(text).not.toMatch(/please|must|should/i);
      expect(h.optional === null).toBe(!anotherWay);
      // It does not promise to vanish: better sittings with help change it, they do not end it.
      expect(h.after).not.toMatch(/goes away/);
    }
    expect(headsUpWords("Thando", "x", true).doing).toMatch(/different way/);
    expect(headsUpWords("Thando", "x", false).doing).toMatch(/small steps/);
  });

  it("better with help is progress, but never said to be doing it alone (founder, 20 December 2026)", () => {
    for (const anotherWay of [true, false]) {
      const h = headsUpWords("Thando", "Comparing fractions", anotherWay, "progress-with-help");
      const text = [h.title, h.text, h.doing, h.optional ?? "", h.after].join(" ");
      expect(text).not.toMatch(BANNED);
      expect(text).not.toMatch(/struggl|weak|behind|problem|difficult|slow|tricky|can't|cannot/i);
      expect(text).not.toMatch(/please|must|should/i);
      expect(text).toContain("comparing fractions");
      expect(h.title).toMatch(/with help/);
      // Independent understanding is still to be shown: never claimed.
      expect(`${h.title} ${h.text} ${h.doing}`).not.toMatch(
        /\b(can do it alone|has learnt|understands|knows it now)\b/i,
      );
      expect(h.doing).toMatch(/no help, to see whether/);
      expect(h.after).toMatch(/without help in two sittings/);
      expect(h.after).not.toMatch(/right/);
    }
  });
});
