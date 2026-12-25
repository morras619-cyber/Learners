/** LE8 (#67 gap 15): the small rules behind the parent's progress pages, without a database. */
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  nextText,
  progressWords,
  youText,
} from "@/app/account/children/[childId]/progress/progress-words";
import type { Level } from "@/learning/brain";
import type { Purpose, Situation } from "@/learning/planner/types";
import { improvedOn, youCan, type ParentSubject } from "./parent-progress";
import { monthAsked, monthsOn, weekAsked } from "./parent-week";

const u = (level: Level, history: [string, Level][], pattern = "none") =>
  ({ level, pattern, history: history.map(([day, l]) => ({ day, level: l })) }) as never;

describe("what improved", () => {
  it("only when the Brain's level went up and is still there", () => {
    const up: [string, Level][] = [
      ["2027-02-01", "getting_it"],
      ["2027-02-20", "can_do_alone"],
    ];
    expect(improvedOn(u("can_do_alone", up))).toBe("2027-02-20");
    expect(improvedOn(u("can_do_alone", up, "pattern"))).toBeNull();
    expect(improvedOn(u("getting_it", [...up, ["2027-03-01", "getting_it"]]))).toBeNull();
    // We never saw them unable to do it: we cannot call it an improvement.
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

describe("what the parent can do", () => {
  const box = (o: object) =>
    ({ title: "Equal fractions", box: { view: { parentAsked: null }, ...o } }) as never;
  const needs = [{ items: [{ title: "Division", group: "needs" }] }] as ParentSubject[];

  it("a real request first, then answers to check, then an optional idea, else nothing", () => {
    const asked = box({ view: { parentAsked: "Please help" } });
    expect(youCan([asked], 2, needs)).toEqual({ kind: "asked", title: "Equal fractions" });
    expect(youCan([], 2, needs)).toEqual({ kind: "check_answers", count: 2 });
    expect(youCan([], 0, needs)).toEqual({ kind: "try_together", title: "Division" });
    expect(youCan([box({})], 0, [])).toEqual({ kind: "nothing" });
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
      ...[{ kind: "asked", title: "X" }, { kind: "chat" }, { kind: "nothing" }].map((y) =>
        youText(y as never, "Neo", w),
      ),
      ...Object.values(w.verdict).map((f) => f("Neo")),
      ...Object.values(w.groupMeans).map((f) => f("Neo")),
      w.answersNote,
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
