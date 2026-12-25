import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { SeenChart, StatusNow, TestResults } from "./ProgressOverview";

vi.mock("server-only", () => ({}));

const item = (id: string, group: string) => ({ id, group, title: id, answers: [] });
const page = (over: object, language: "en" | "af" = "en") => {
  const p = {
    language,
    child: { id: "c", nickname: "Thabo" },
    subjects: [
      { code: "MATH", name: "Maths", items: [item("a", "alone"), item("b", "learning")] },
      { code: "NST", name: "Science", items: [item("c", "unknown")] },
    ],
    improved: [],
    lessons: [],
    tests: [],
    ...over,
  } as unknown as ParentProgress;
  return (
    renderToStaticMarkup(createElement(SeenChart, { p, none: "Too early to say.", all: "/all" })) +
    renderToStaticMarkup(createElement(TestResults, { p })) +
    renderToStaticMarkup(createElement(StatusNow, { p, nothing: "Nothing yet." }))
  );
};

describe("the pictures of the parent's dashboard (LE8.03, LE8.11, LE8.35)", () => {
  it("a bar for each subject, and every topic counted once in words", () => {
    const html = page({});
    expect(html).toContain("3 topics and skills practised");
    expect(html.match(/data-bar=/g)).toHaveLength(2);
    expect(html.match(/data-group=/g)).toHaveLength(3);
    // The bars are hidden from a screen reader, so each subject says its own numbers.
    expect(html).toContain("Can do alone: 1, Getting there: 1");
  });

  it("names a few topics and counts the rest; never names what is only unknown", () => {
    const needs = ["One", "Two", "Three", "Four", "Five"].map((x) => item(x, "needs"));
    const html = page({ subjects: [{ code: "MATH", name: "Maths", items: needs }] });
    expect(html).toContain("One · Two · Three +2 more");
    expect(
      page({ subjects: [{ code: "M", name: "M", items: [item("Zed", "unknown")] }] }),
    ).not.toContain("Zed");
  });

  it("with too little evidence: says so, and never draws or claims a change", () => {
    const html = page({});
    expect(html).toContain("Nothing to show here yet");
    expect(html).toContain("Too early to say.");
    expect(html).not.toContain('data-testid="gain"');
    expect(html).toContain("a line could show a change that is not real");
  });

  it("shows a skill on the steps that were seen, each with its own day", () => {
    const gain = {
      subject: "MATH",
      title: "Adding fractions",
      day: "2026-12-10",
      aloneOn: "2026-12-10",
    };
    const alone = page({ improved: [{ ...gain, level: "can_do_alone" }] });
    expect(alone).toContain('data-level="now"');
    const filled = (html: string) => html.split("sr-only")[0].match(/✓/g)?.length;
    expect(filled(alone)).toBe(1);
    expect(alone).toContain("Adding fractions: Thabo has now shown this alone");
    const later = page({
      improved: [{ ...gain, level: "remembers_it", aloneOn: "2026-12-01" }],
    });
    expect(later).toContain('data-level="later"');
    expect(filled(later)).toBe(2);
    expect(later).toMatch(/0?1 Dec/);
    expect(later).toContain("still remembered it at a later check");
    // It was never seen that the child could not do it, so nothing says so (LE8 section 6).
    for (const html of [alone, later])
      expect(html.replace(/<[^>]*>/g, " ")).not.toMatch(/improve|better|not yet/i);
  });

  it("says 'better' only of a lesson whose record saw a difficulty first", () => {
    const lesson = (verdict: string) => ({
      subject: "MATH",
      title: "Adding fractions",
      record: {
        verdict,
        taughtAt: new Date("2026-12-01"),
        before: { right: 1, answers: 6 },
        anotherDay: { right: 3, answers: 3 },
      },
    });
    const html = page({ lessons: [lesson("improved_after_teaching")] });
    expect(html).toContain("Better alone after a lesson");
    expect(html).toContain("1/6");
    expect(html).toContain("Alone on another day after it: 3 of 3 right.");
    for (const v of ["no_gap_before", "not_improved_yet", "not_checked_another_day"])
      expect(page({ lessons: [lesson(v)] })).not.toContain("after-lesson");
  });

  it("never hides a later check that was not all right", () => {
    const items = [{ ...item("Halves", "alone"), notYetLater: "2026-12-09" }];
    const html = page({ subjects: [{ code: "MATH", name: "Maths", items }] });
    expect(html).toMatch(/Halves: not all right yet at a later check \(0?9 Dec/);
  });

  it("more skills than fit: a link to all of them", () => {
    const g = (n: number) => ({
      subject: "MATH",
      title: `S${n}`,
      day: "2026-12-10",
      aloneOn: "2026-12-10",
      level: "can_do_alone",
    });
    expect(page({ improved: [1, 2, 3, 4, 5].map(g) })).toMatch(/href="\/all"[^>]*>\+2 more/);
  });

  describe("practice tests side by side (LE8 section 6: results without a claimed trend)", () => {
    const test = (id: string, marks: number, day: string, over = {}) => ({
      id,
      subject: "MATH",
      subjectName: "Maths",
      at: new Date(`${day}T10:00:00Z`),
      marks,
      of: 20,
      waiting: 0,
      metBefore: 0,
      ...over,
    });

    it("shows every result with its own day and marks, a lower one too, and no trend", () => {
      const html = page({ tests: [test("a", 15, "2026-12-01"), test("b", 9, "2026-12-08")] });
      expect(html.indexOf(">15/20<")).toBeLessThan(html.indexOf(">9/20<"));
      expect(html).toContain("height:75%");
      expect(html).toContain("height:45%");
      expect(html).toContain("The tests differ, so these marks cannot be compared.");
      expect(html).toContain("Maths, practice test on");
      // Not inside the card about what the child can now do.
      expect(html.indexOf("tests-chart")).toBeGreaterThan(html.indexOf("</section>"));
      expect(html).toContain("/account/children/c/tests/b");
      // No line, no verdict about the change, and no percentage in words.
      expect(html).not.toMatch(/<svg|<polyline|<path/);
      const words = html.replace(/style="[^"]*"/g, "");
      expect(words).not.toMatch(/%|dropped|went down|went up|worse/i);
    });

    it("says when questions were not new to the child, and never calls them all different", () => {
      const html = page({
        tests: [test("a", 15, "2026-12-01"), test("b", 9, "2026-12-08", { metBefore: 2 })],
      });
      expect(html).toContain("2 questions in these tests were not new to your child.");
      expect(html).not.toMatch(/different questions|done alone/i);
    });

    it("leaves out a test whose marks are not final, and says so", () => {
      const html = page({ tests: [test("a", 4, "2026-12-01", { waiting: 2 })] });
      expect(html).not.toContain('data-testid="test-result"');
      expect(html).toContain("1 test shows here once you have checked the written answers.");
    });

    it("shows the subject tested last, and links to the rest", () => {
      const nst = { subject: "NST", subjectName: "Science" };
      const many = [1, 2, 3, 4, 5, 6].map((n) => test(`m${n}`, n, `2026-12-0${n}`));
      const html = page({ tests: [...many, test("n", 12, "2026-12-09", nst)] });
      expect(html).toContain('data-tests="NST"');
      expect(html).not.toContain('data-tests="MATH"');
      const maths = page({ tests: many });
      expect(maths.match(/data-testid="test-result"/g)).toHaveLength(5);
      expect(maths).not.toContain("/tests/m1");
      expect(html).toContain("See all practice tests");
    });

    it("no tests: no empty picture", () => {
      expect(page({})).not.toContain("tests-chart");
    });
  });

  it("nothing practised: no picture and no chart talk; Afrikaans has its own words", () => {
    const html = page({ subjects: [] });
    expect(html).toContain("Nothing yet.");
    expect(html).not.toContain("data-bar=");
    expect(html).not.toContain("over-time");
    expect(page({}, "af")).toContain("Hoe dit nou staan");
  });
});
