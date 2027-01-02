import { describe, expect, it } from "vitest";
import { workOf } from "./day-work";
import type { ParentProgress } from "./parent-progress";
import { highlights, monthBars, monthEnd, totalOf, weekBars } from "./parent-story";

const at = (day: string) => new Date(`${day}T10:00:00Z`);
const a = (day: string, own: boolean, correct: boolean | null = true, again?: true) => ({
  at: at(day),
  subject: "MATH",
  own,
  correct,
  ...(again ? { again } : {}),
});

describe("the questions of a day", () => {
  it("help is never counted as alone, and another try is not one more question", () => {
    const work = workOf([
      a("2027-03-01", true),
      a("2027-03-01", true, false),
      a("2027-03-01", false),
      a("2027-03-01", false, true, true),
      a("2027-03-02", true, null),
    ]);
    expect(work).toEqual([
      {
        day: "2027-03-01",
        subject: "MATH",
        alone: 2,
        right: 1,
        unmarked: 0,
        helped: 1,
        helpedRight: 1,
        helpedUnmarked: 0,
        after: 1,
        taught: 0,
        taughtRight: 0,
        later: 0,
        laterRight: 0,
        unsure: 0,
      },
      {
        day: "2027-03-02",
        subject: "MATH",
        alone: 1,
        right: 0,
        unmarked: 1,
        helped: 0,
        helpedRight: 0,
        helpedUnmarked: 0,
        after: 0,
        taught: 0,
        taughtRight: 0,
        later: 0,
        laterRight: 0,
        unsure: 0,
      },
    ]);
  });
  it("counts by the South African day", () => {
    const late = { ...a("2027-03-01", true), at: new Date("2027-03-01T22:30:00Z") };
    expect(workOf([late])[0].day).toBe("2027-03-02");
  });
});

describe("the bars", () => {
  const work = workOf([
    a("2027-02-28", true), // the Sunday before
    a("2027-03-01", true),
    a("2027-03-03", false),
    a("2027-03-07", true),
    a("2027-03-31", true),
  ]);
  it("a week has seven days, only its own work, and marks today and what is still to come", () => {
    const w = weekBars(work, "2027-03-01", "2027-03-03");
    expect(w.bars).toHaveLength(7);
    expect(totalOf(w)).toMatchObject({ questions: 3, alone: 2, helped: 1 });
    expect(w.bars.map((b) => b.ahead)).toEqual([false, false, false, true, true, true, true]);
    expect(w.bars.findIndex((b) => b.now)).toBe(2);
  });
  it("a month is cut into its weeks, every day once", () => {
    expect(monthEnd("2027-02-01")).toBe("2027-02-28");
    const m = monthBars(work, "2027-03-01", monthEnd("2027-03-01"), "2027-03-31");
    expect(m.bars.map((b) => `${b.from.slice(8)}-${b.to.slice(8)}`)).toEqual([
      "01-07",
      "08-14",
      "15-21",
      "22-28",
      "29-31",
    ]);
    expect(totalOf(m).questions).toBe(4);
  });
});

type Item = ParentProgress["subjects"][number]["items"][number];
const item = (title: string, group: Item["group"], answers: Item["answers"], more = {}) =>
  ({ id: title, title, group, answers, ...more }) as Item;
const p = (items: Item[], improved: ParentProgress["improved"] = []) =>
  ({ subjects: [{ items }], improved }) as unknown as ParentProgress;
const own = (day: string, correct = true) => ({ at: at(day), correct, own: true });
const helped = (day: string) => ({ at: at(day), correct: true, own: false });

describe("what went well and what needed help", () => {
  it("uses the statuses the app already gave, two of each at most", () => {
    const h = highlights(
      p([
        item("A", "alone", [own("2027-03-01")]),
        item("B", "alone", [own("2027-03-01")]),
        item("C", "alone", [own("2027-03-01")]),
        item("D", "needs", [own("2027-03-01", false)]),
      ]),
    );
    expect(h.well).toEqual({
      judged: true,
      items: [
        { title: "A", say: { kind: "alone" } },
        { title: "B", say: { kind: "alone" } },
      ],
    });
    expect(h.help).toEqual({ judged: true, items: [{ title: "D", say: { kind: "needs" } }] });
  });
  it("without a status only the numbers, and answers with help are not in 'alone'", () => {
    const h = highlights(
      p([
        item("A", "learning", [own("2027-03-01"), own("2027-03-01", false), helped("2027-03-01")]),
      ]),
    );
    expect(h.well).toEqual({
      judged: false,
      items: [{ title: "A", say: { kind: "right", right: 1, of: 2 } }],
    });
    expect(h.help).toEqual({
      judged: false,
      items: [{ title: "A", say: { kind: "helped", count: 1 } }],
    });
  });
  it("never says that something went well which went back, was not right later or needs teaching", () => {
    const gain = (title: string) =>
      ({ title, subject: "MATH", day: "2027-03-01", level: "can_do_alone" }) as never;
    const h = highlights(
      p(
        [
          item("A", "learning", [own("2027-03-02", false)], { slippedSince: "2027-03-01" }),
          item("B", "alone", [own("2027-03-02")], { notYetLater: "2027-03-02" }),
          item("C", "needs", [own("2027-03-02", false)]),
        ],
        [gain("A"), gain("B"), gain("C")],
      ),
    );
    expect(h.well.items).toEqual([]);
    expect(h.help.items.map((x) => x.title)).toEqual(["C", "A"]);
  });
  it("mostly not right is never named among what went well", () => {
    const poor = item("A", "unknown", [
      own("2027-03-01"),
      ...[1, 2, 3].map(() => own("2027-03-01", false)),
    ]);
    expect(highlights(p([poor])).well.items).toEqual([]);
  });
  it("an earlier week tells no status of today, only what was seen then", () => {
    const h = highlights(
      p([
        item("A", "alone", [own("2027-03-01"), own("2027-03-09")]),
        item("D", "needs", [own("2027-03-01", false)]),
      ]),
      { from: "2027-03-01", to: "2027-03-07", now: false },
    );
    expect(h).toEqual({
      well: { judged: false, items: [{ title: "A", say: { kind: "right", right: 1, of: 1 } }] },
      help: { judged: false, items: [] },
    });
  });
});
