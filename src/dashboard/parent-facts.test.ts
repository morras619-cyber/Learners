import { describe, expect, it, vi } from "vitest";
import { calmWords } from "@/app/account/children/[childId]/progress/calm-words";
import { factsOf } from "./parent-facts";

vi.mock("server-only", () => ({}));

const NOW = new Date("2027-03-04T10:00:00Z"); // a Thursday
const row = (topicId: string, day: string, right: boolean | null, o: object = {}) => ({
  topicId,
  at: new Date(`${day}T08:00:00Z`),
  right,
  helped: false,
  own: true,
  checkup: false,
  ...o,
});
const FORBIDDEN = /%|percent|master|proven|diagnos|struggl|weak|swak|sukkel|bemeester/i;

describe("facts for a parent while nothing is shown alone yet", () => {
  it("today first, then this week, then everything; never a day that was not", () => {
    const early = row("a", "2027-02-10", true);
    const week = row("b", "2027-03-01", true);
    const today = row("c", "2027-03-04", true, { checkup: true });
    const of = (rows: ReturnType<typeof row>[]) => factsOf(rows, [], NOW)!.worked;
    expect(of([early, week, today])).toEqual({
      span: "today",
      topics: [{ topicId: "c", questions: 1, checkup: true }],
      more: 0,
    });
    expect(of([early, week])).toMatchObject({ span: "week", topics: [{ topicId: "b" }] });
    expect(of([early])).toMatchObject({ span: "soFar", topics: [{ topicId: "a" }] });
    expect(factsOf([], [], NOW)).toBeNull();
  });
  it("says where a parent marked some of the answers, and only there (FD-0124)", () => {
    const f = factsOf(
      [
        row("a", "2027-03-04", true, { byParent: true }),
        row("a", "2027-03-04", true),
        row("b", "2027-03-04", true, { byParent: false }),
        row("c", "2027-03-04", false, { byParent: true }),
      ],
      [],
      NOW,
    )!;
    expect(f.right).toEqual([
      { topicId: "a", of: 2, byParent: true },
      { topicId: "b", of: 1 },
    ]);
    expect(f.stuck).toEqual([{ topicId: "c", notRight: 1, of: 1, helped: 0, byParent: true }]);
  });
  it("the topics with most not right at first, with help told apart, unmarked answers left out", () => {
    const f = factsOf(
      [
        row("a", "2027-03-04", false, { helped: true }),
        row("a", "2027-03-04", false),
        row("a", "2027-03-04", true),
        row("b", "2027-03-04", false),
        row("c", "2027-03-04", null),
        row("d", "2027-03-04", true, { helped: false }),
        // Right after a hint: not "right at first", and never "not right" (REV1-F).
        row("e", "2027-03-04", true, { own: false }),
      ],
      ["b", "b", "a"],
      NOW,
    )!;
    expect(f.stuck).toEqual([
      { topicId: "a", notRight: 2, of: 3, helped: 1 },
      { topicId: "b", notRight: 1, of: 1, helped: 0 },
    ]);
    // All right at first is told too; never a topic whose only answer nobody marked yet.
    expect(f.right).toEqual([{ topicId: "d", of: 1 }]);
    // The unmarked answer was done, but it is neither right nor "not right".
    expect(f.worked.more).toBe(3);
    expect(f.lessons).toEqual([
      { topicId: "b", times: 2 },
      { topicId: "a", times: 1 },
    ]);
  });
  it("says what every number counts, calmly, in both languages", () => {
    const at = { topicId: "x", title: "Time" };
    const two = { topicId: "y", title: "Mass" };
    for (const [language, worked, stuck, opened] of [
      [
        "en",
        "Today: 20 questions on Time, 16 on Mass (check-up) and 1 more topic.",
        "Not right at first, so far: Time (18 of 20 questions; 7 then right after help), Mass (1 of 16).",
        "Lessons opened so far: Time (2 times), Mass (once).",
      ],
      [
        "af",
        "Vandag: 20 vrae oor Time, 16 oor Mass (kort toets) en nog 1 onderwerp.",
        "Tot nou toe nie met die eerste probeerslag reg nie: Time (18 van 20 vrae; 7 daarna reg ná hulp), Mass (1 van 16).",
        "Lesse tot nou toe oopgemaak: Time (2 keer), Mass (1 keer).",
      ],
    ] as const) {
      const c = calmWords(language);
      const said = [
        c.worked({
          span: "today",
          topics: [
            { ...at, questions: 20, checkup: false },
            { ...two, questions: 16, checkup: true },
          ],
          more: 1,
        }),
        c.stuck([
          { ...at, notRight: 18, of: 20, helped: 7 },
          { ...two, notRight: 1, of: 16, helped: 0 },
        ]),
        c.opened([
          { ...at, times: 2 },
          { ...two, times: 1 },
        ]),
      ];
      expect(said).toEqual([worked, stuck, opened]);
      expect(c.rightFirst([{ ...at, of: 12 }])).toBe(
        language === "en"
          ? "So far, right at first: Time (12 of 12 questions)."
          : "Tot nou toe met die eerste probeerslag reg: Time (12 van 12 vrae).",
      );
      expect([c.noneAlone("needs", 1, false), c.noneAlone("learning", 2, true)]).toEqual(
        language === "en"
          ? [
              "Not sure of any topic alone yet; 1 topic needs more teaching.",
              "Not sure of any skill alone yet; 2 skills getting there.",
            ]
          : [
              "Ons weet nog nie watter onderwerpe sonder hulp lukt nie; 1 onderwerp het nog onderrig nodig.",
              "Ons weet nog nie watter vaardighede sonder hulp lukt nie; 2 vaardighede is op pad.",
            ],
      );
      expect(said.join(" ")).not.toMatch(FORBIDDEN);
    }
  });
});
