import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { ImprovementChart, StatusNow } from "./ProgressOverview";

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
    tests: [],
    ...over,
  } as unknown as ParentProgress;
  return (
    renderToStaticMarkup(createElement(ImprovementChart, { p, none: "Too early to say." })) +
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
    expect(html).toContain("Not enough to show a change yet");
    expect(html).toContain("Too early to say.");
    expect(html).not.toContain('data-testid="gain"');
    expect(html).toContain("a line could show a change that is not real");
  });

  it("names what got better, from not yet to alone, and a later check apart", () => {
    const gain = { subject: "MATH", title: "Adding fractions", day: "2026-12-10" };
    const alone = page({ improved: [{ ...gain, level: "independent" }] });
    expect(alone).toContain('data-level="now"');
    // Only the steps that were seen are filled.
    const filled = (html: string) => html.split("sr-only")[0].match(/✓/g)?.length;
    expect(filled(alone)).toBe(1);
    expect(alone).toContain("Adding fractions: Thabo can now do this alone");
    const later = page({ improved: [{ ...gain, level: "remembers_it" }] });
    expect(later).toContain('data-level="later"');
    expect(filled(later)).toBe(2);
    expect(later).toContain("still remembered it at a later check");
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
      ...over,
    });

    it("shows every result with its own day and marks, a lower one too, and no trend", () => {
      const html = page({ tests: [test("a", 15, "2026-12-01"), test("b", 9, "2026-12-08")] });
      expect(html.indexOf("15 of 20")).toBeLessThan(html.indexOf("9 of 20"));
      expect(html).toContain("height:75%");
      expect(html).toContain("height:45%");
      expect(html).toContain("Each test has different questions.");
      expect(html).toContain("/account/children/c/tests/b");
      // No line, no verdict about the change, and no percentage in words.
      expect(html).not.toMatch(/<svg|<polyline|<path/);
      const words = html.replace(/style="[^"]*"/g, "");
      expect(words).not.toMatch(/%|dropped|went down|went up|worse/i);
      expect(html).toContain("Not enough to show a change yet");
    });

    it("leaves out a test whose marks are not final, and says so", () => {
      const html = page({ tests: [test("a", 4, "2026-12-01", { waiting: 2 })] });
      expect(html).not.toContain('data-testid="test-result"');
      expect(html).toContain("1 more test shows here once you have checked the written answers.");
    });

    it("keeps subjects apart, the newest first, and links to the rest", () => {
      const nst = { subject: "NST", subjectName: "Science" };
      const many = [1, 2, 3, 4, 5, 6].map((n) => test(`m${n}`, n, `2026-12-0${n}`));
      const html = page({ tests: [...many, test("n", 12, "2026-12-09", nst)] });
      expect(html.indexOf('data-tests="NST"')).toBeLessThan(html.indexOf('data-tests="MATH"'));
      expect(html.match(/data-testid="test-result"/g)).toHaveLength(6);
      expect(html).not.toContain("/tests/m1");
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
