/** LE8 (#67 gap 15): the small rules behind the parent's progress pages, without a database. */
import {
  calmWords,
  shortNext,
  shortYou,
} from "@/app/account/children/[childId]/progress/calm-words";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  nextText,
  progressWords,
  youText,
} from "@/app/account/children/[childId]/progress/progress-words";
import { type HistoryAnswer, type Level, understandSkill } from "@/learning/brain";
import type { Purpose, Situation } from "@/learning/planner/types";
import {
  aloneBefore,
  aloneSince,
  type Answer,
  bornOut,
  improvedOn,
  type ParentSubject,
  requests,
  teacherAskedAbout,
  slippedSince,
  stillKept,
  youCan,
} from "./parent-progress";
import { monthAsked, monthsOn, weekAsked } from "./parent-week";

const u = (level: Level, history: [string, Level][], pattern = "none") =>
  ({ level, pattern, history: history.map(([day, l]) => ({ day, level: l })) }) as never;

describe("what was shown alone", () => {
  it("only when the Brain's level went up and is still there", () => {
    const up: [string, Level][] = [
      ["2027-02-01", "getting_it"],
      ["2027-02-20", "can_do_alone"],
    ];
    expect(improvedOn(u("can_do_alone", up))).toBe("2027-02-20");
    expect(improvedOn(u("can_do_alone", up, "pattern"))).toBeNull();
    expect(improvedOn(u("getting_it", [...up, ["2027-03-01", "getting_it"]]))).toBeNull();
    // Straight from "not enough": only the evidence grew.
    expect(improvedOn(u("can_do_alone", [["2027-02-20", "can_do_alone"]]))).toBeNull();
    expect(
      improvedOn(
        u("can_do_alone", [
          ["2027-02-01", "not_enough_evidence"],
          ["2027-02-20", "can_do_alone"],
        ]),
      ),
    ).toBeNull();
    expect(improvedOn(u("not_enough_evidence", []))).toBeNull();
  });
});

describe("the days on the steps", () => {
  it("a good later check does not outlive a poorer one", () => {
    const brain = (day: string, passed: boolean) => ({ day, passed, right: 1, of: 3 });
    expect(stillKept("2026-12-12", null)).toBe(true);
    expect(stillKept("2026-12-12", brain("2026-12-20", false))).toBe(false);
    expect(stillKept("2026-12-12", brain("2026-12-05", false))).toBe(true);
    expect(stillKept("2026-12-12", brain("2026-12-20", true))).toBe(true);
  });

  it("'shown alone' never carries a day after 'still knows it'", () => {
    expect(aloneBefore("2026-12-04", "2026-12-18")).toBe("2026-12-04");
    expect(aloneBefore("2026-12-18", "2026-12-12")).toBeNull();
    expect(aloneBefore("2026-12-18", undefined)).toBe("2026-12-18");
  });
});

describe("a skill that went back", () => {
  it("is known by the day it was last shown alone", () => {
    const back: [string, Level][] = [
      ["2027-02-20", "can_do_alone"],
      ["2027-03-01", "getting_it"],
    ];
    expect(slippedSince(u("getting_it", back))).toBe("2027-02-20");
    expect(slippedSince(u("getting_it", back.slice(1)))).toBeNull();
    expect(slippedSince(u("can_do_alone", back.slice(0, 1)))).toBeNull();
  });
});

describe("'better alone after the lesson' (the claim is held back, no new rule)", () => {
  const taughtAt = new Date("2027-02-10T08:00:00Z");
  const since = (right: number, wrong: number): Answer[] =>
    Array.from({ length: right + wrong }, (_, i) => ({
      at: new Date(Date.UTC(2027, 1, 12, 8, i)),
      correct: i < right,
      own: true,
    }));
  const r = (before: [number, number], after: [number, number]) => ({
    taughtAt,
    before: { right: before[0], answers: before[1], days: 1, gapShown: true },
    anotherDay: { right: after[0], answers: after[1], days: 1, first: null },
  });

  it("never when the numbers went down, or later answers did, or it needs teaching now", () => {
    expect(bornOut(r([1, 6], [3, 3]), since(3, 0), "learning")).toBe(true);
    expect(bornOut(r([8, 10], [2, 3]), since(2, 1), "alone")).toBe(false);
    expect(bornOut(r([3, 6], [2, 3]), since(2, 5), "learning")).toBe(false);
    expect(bornOut(r([1, 6], [3, 3]), since(3, 0), "needs")).toBe(false);
  });
});

describe("a child who was never wrong", () => {
  it("is never said to have improved: the real Brain's level rises by evidence alone", () => {
    const CATS = ["conceptual", "procedural", "application"] as const;
    const at = (d: number, i: number) => new Date(Date.UTC(2027, 2, 1 + d, 8, i));
    const answers = [0, 1, 2, 9].flatMap((d) =>
      Array.from({ length: 4 }, (_, i): HistoryAnswer => {
        const n = d * 4 + i;
        return {
          at: at(d, i),
          activity: "independent",
          questionKey: `q${n}`,
          form: `form${n % 3}`,
          category: CATS[n % 3],
          correct: true,
          notSure: false,
          misconception: null,
          couldShow: [],
          multipleChoice: false,
          hintBefore: false,
          exampleBefore: false,
        };
      }),
    );
    const { understanding } = understandSkill(
      { answers, helpTries: [], sessions: [] },
      answers.map(() => false),
      at(9, 30),
    );
    expect(understanding.level).toBe("remembers_it");
    expect(improvedOn(understanding)).not.toBeNull();
    expect(aloneSince(understanding)).toBe("2027-03-03");
    for (const language of ["en", "af"] as const) {
      const w = progressWords(language);
      const said = [
        w.improvedTitle,
        w.improvedNone,
        w.improvedNoneWeek,
        w.improved("Neo", "X", "1 Mar", "can_do_alone"),
        w.improved("Neo", "X", "1 Mar", "remembers_it"),
      ].join(" ");
      expect(said).not.toMatch(/improve|better|before that|verbeter|beter|voor dit/i);
    }
  });
});

describe("what comes next", () => {
  it("a check-up on what is already shown alone is not 'to see where they are'", () => {
    const next = { kind: "offer", purpose: "diagnose", title: "Fractions" } as const;
    const say = (n: Parameters<typeof nextText>[0]) =>
      nextText(n, "Neo", progressWords("en"), (d) => d);
    expect(say(next)).toContain("to see where Neo is");
    expect(say({ ...next, allAlone: true })).toContain("a short check-up on Fractions");
  });
});

describe("what the parent can do", () => {
  const box = (o: object) =>
    ({ title: "Equal fractions", box: { view: { parentAsked: null }, ...o } }) as never;
  const did = (right: number, of: number) =>
    Array.from({ length: of }, (_, i) => ({ at: new Date(0), own: true, correct: i < right }));
  const needing = (right: number, of: number) =>
    [
      { items: [{ title: "Division", group: "needs", answers: did(right, of) }] },
    ] as unknown as ParentSubject[];
  const needs = needing(3, 5);

  it("a real request first, then answers to check, then an optional idea, else nothing", () => {
    const asked = box({ view: { parentAsked: "Please help" } });
    expect(youCan([asked], 2, needs)).toEqual({ kind: "asked", title: "Equal fractions" });
    expect(youCan([], 2, needs)).toEqual({ kind: "check_answers", count: 2 });
    expect(youCan([], 0, needs)).toEqual({ kind: "try_together", title: "Division", needs: true });
    // Never "show your parent an example" of what was mostly not right.
    expect(youCan([], 0, needing(2, 20))).toEqual({ kind: "chat" });
    expect(youCan([box({})], 0, [])).toEqual({ kind: "nothing" });
  });

  it("a skill the teacher is asked about is not announced as the next lesson", () => {
    const teacher = { kind: "asked", title: "Halves", teacher: true } as const;
    expect(teacherAskedAbout([{ kind: "chat" }, teacher], "Halves")).toBe(true);
    expect(teacherAskedAbout([teacher], "Mass")).toBe(false);
    expect(teacherAskedAbout([{ kind: "asked", title: "Halves" }], "Halves")).toBe(false);
  });

  it("no real request hides behind another, and each says where the teaching stands", () => {
    const asked = (title: string) =>
      ({ title, box: { view: { parentAsked: "Please", status: "Done what we can." } } }) as never;
    expect(requests([asked("A"), asked("B"), asked("A")], 2)).toEqual([
      { kind: "asked", title: "A", status: "Done what we can." },
      { kind: "asked", title: "B", status: "Done what we can." },
      { kind: "check_answers", count: 2 },
    ]);
  });

  it("a request to talk to the teacher is never shortened to 'help with it' (review of d4dfd93)", () => {
    const together = box({ view: { parentAsked: "Please help", status: "s" } });
    const teacher = box({
      view: { parentAsked: null, status: "s" },
      update: { request: { title: "t", tried: "t", ask: "Could you chat with the teacher?" } },
    });
    const [a, b] = [requests([together], 0)[0], requests([teacher], 0)[0]];
    expect(a).not.toHaveProperty("teacher");
    expect(b).toMatchObject({ kind: "asked", teacher: true });
    // Both kinds about one skill: neither hides the other.
    expect(requests([together, teacher], 0)).toHaveLength(2);
    for (const [language, talk, help] of [
      ["en", /teacher/, /help/i],
      ["af", /onderwyser/, /help/i],
    ] as const)
      for (const say of [
        (y: typeof a) => shortYou(y, "Neo", calmWords(language))!,
        (y: typeof a) => youText(y, "Neo", progressWords(language)),
      ]) {
        expect(say(b)).toMatch(talk);
        expect(say(b)).not.toMatch(help);
        expect(say(a)).toMatch(help);
        expect(say(a)).not.toMatch(talk);
      }
  });

  it("never 'nothing to do' beside a journey that may not say it (OQ327)", () => {
    expect(youCan([box({ b51: true })], 0, [])).toEqual({ kind: "chat" });
    expect(youCan([box({ closedAtRequest: true })], 0, [])).toEqual({ kind: "chat" });
  });
});

describe("the week asked for", () => {
  const today = "2027-03-03";
  it.each([
    [undefined, "2027-03-01"],
    ["2027-02-24", "2027-02-22"],
    ["2027-03-20", "2027-03-01"], // not in the future
    ["2020-01-01", "2027-03-01"], // too long ago
    ["2027-02-31", "2027-03-01"], // not a day
    ["'; drop", "2027-03-01"],
  ])("%s -> %s", (week, monday) => expect(weekAsked(week, today)).toBe(monday));
});

describe("the words", () => {
  const purposes: Purpose[] = [
    "resume",
    "diagnose",
    "teach",
    "independent_check",
    "retention_check",
    "transfer_check",
    "practice",
    "test_preparation",
    "explore",
  ];
  const situations: Situation[] = [
    "first_login",
    "completed",
    "nothing_due",
    "safeguard_rest",
    "holiday",
    "unavailable",
  ];
  it.each(["en", "af"] as const)("%s: calm, no percentages, no claim of a cause", (language) => {
    const w = progressWords(language);
    const all = [
      ...purposes.map((purpose) =>
        nextText(
          { kind: "offer", purpose, title: "Division", testDay: "2027-03-19" },
          "Neo",
          w,
          (d) => d,
        ),
      ),
      ...situations.map((situation) => nextText({ kind: "none", situation }, "Neo", w, (d) => d)),
      ...[
        { kind: "asked", title: "X" },
        { kind: "asked", title: "X", teacher: true },
        { kind: "chat" },
        { kind: "nothing" },
      ].map((y) => youText(y as never, "Neo", w)),
      // The short lines of the web pages keep the same rules (calm-words.ts).
      ...purposes.map((purpose) =>
        shortNext(
          { kind: "offer", purpose, title: "Division" },
          "Neo",
          calmWords(language),
          String,
        ),
      ),
      ...[
        { kind: "asked", title: "X", teacher: true },
        { kind: "try_together", title: "X" },
        { kind: "chat" },
      ].map((y) => shortYou(y as never, "Neo", calmWords(language))),
      calmWords(language).alone("Neo", 1),
      calmWords(language).alone("Neo", 3),
      calmWords(language).remembered(1),
      calmWords(language).remembered(3),
      ...Object.values(w.verdict).map((f) => f("Neo")),
      ...Object.values(w.groupMeans).map((f) => f("Neo")),
      w.answersNote,
      w.mixed,
      w.slipped("3 Mar"),
      w.practisedOnly,
      w.improved("Neo", "X", "3 Mar", "remembers_it"),
    ].join(" ");
    expect(all).not.toMatch(
      /%|per ?cent|persent|master|proven|bewys het|diagnos|struggl|sukkel|weak|swak|fail|druip|because|omdat|thanks to|danksy|undefined/i,
    );
  });
});

describe("the month asked for (LE8.15)", () => {
  const today = "2027-03-03";
  it.each([
    [undefined, "2027-03-01"],
    ["2027-02", "2027-02-01"],
    ["2026-09", "2026-09-01"],
    ["2026-08", "2027-03-01"], // too long ago
    ["2027-04", "2027-03-01"], // not yet
    ["2027-13", "2027-03-01"],
    ["2027-2", "2027-03-01"],
  ])("%s -> %s", (month, first) => expect(monthAsked(month, today)).toBe(first));

  it("moves over the end of a year", () => {
    expect(monthsOn("2027-01-01", -1)).toBe("2026-12-01");
    expect(monthsOn("2026-12-01", 1)).toBe("2027-01-01");
  });
});
