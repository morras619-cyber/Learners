import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Highlights, WorkBars } from "@/dashboard/parent-story";
import { storyWords } from "@/i18n/parent/story";
import { BeforeAfter, Named2, NamedLines, WorkCard } from "./ParentCharts";

const none: Highlights = { well: { judged: false, items: [] }, help: { judged: false, items: [] } };
const work = (...days: [number, number][]): WorkBars => ({
  kind: "week",
  bars: [0, 1, 2, 3, 4, 5, 6].map((n) => {
    const [alone, helped] = days[n] ?? [0, 0];
    const day = `2027-03-0${n + 1}`;
    return {
      from: day,
      to: day,
      alone,
      helped,
      right: 0,
      unmarked: 0,
      helpedRight: 0,
      helpedUnmarked: 0,
      after: 0,
      taught: 0,
      taughtRight: 0,
      later: 0,
      laterRight: 0,
      unsure: 0,
      ahead: n > 3,
      now: n === 3,
    };
  }),
});
const card = (w: WorkBars, language: "en" | "af" = "en", h = none) =>
  renderToStaticMarkup(
    createElement(WorkCard, { title: "T", work: w, h, none: "NONE", last: "2027-02-20", language }),
  );

describe("the bars", () => {
  it("every bar is said in words, and its picture is hidden from a screen reader", () => {
    const page = card(work([5, 0], [3, 2]));
    expect(page).toContain("10 questions");
    expect(page).toContain("5 questions, 5 alone, 0 with help or seen before");
    expect(page).toContain("5 questions, 3 alone, 2 with help or seen before");
    expect(page.match(/<li/g)).toHaveLength(2 + 2); // two days, two parts of the key
    expect(page.match(/aria-hidden="true" class="flex items-end"/g)).toHaveLength(1);
  });
  it("help has its own look, not only its own colour", () => {
    expect(card(work([5, 3]))).toContain("repeating-linear-gradient");
    expect(card(work([5, 0]))).not.toContain("repeating-linear-gradient");
  });
  it("without any work: a kind line and the last day, never an empty picture", () => {
    for (const language of ["en", "af"] as const) {
      const page = card(work(), language);
      expect(page).toContain("NONE");
      expect(page).toContain(storyWords(language).last("20 Feb"));
      expect(page).not.toContain("work-chart");
    }
  });
});

describe("what went well and what needed help", () => {
  const h: Highlights = {
    well: { judged: false, items: [{ title: "Money", say: { kind: "right", right: 3, of: 4 } }] },
    help: { judged: true, items: [{ title: "Division", say: { kind: "needs" } }] },
  };
  it("numbers without a status have a neutral heading; the sign differs too", () => {
    const page = renderToStaticMarkup(createElement(Named2, { h, language: "en" }));
    expect(page).toContain("Done alone");
    expect(page).not.toContain("Went well");
    expect(page).toContain("Needed help");
    expect(page).toContain("✎");
  });
  it("says when the numbers are of all the work, not of this week", () => {
    const of = (soFar: boolean) =>
      renderToStaticMarkup(createElement(NamedLines, { h, language: "en", soFar }));
    expect(of(true)).toContain("3 of 4 right, so far");
    expect(of(false)).not.toContain("so far");
  });
  it("nothing to name shows nothing", () => {
    expect(renderToStaticMarkup(createElement(Named2, { h: none, language: "en" }))).toBe("");
  });
});

it("before and after practice says what changed, never why", () => {
  for (const language of ["en", "af"] as const)
    for (const word of ["improved", "no_clear_change", "went_back"] as const) {
      const page = renderToStaticMarkup(
        createElement(BeforeAfter, {
          title: "Equivalent fractions",
          change: { word, before: { right: 5, answers: 7 }, after: { right: 10, answers: 10 } },
          right: (r, of) => `${r}/${of}`,
          language,
        }),
      );
      expect(page).toContain("5/7");
      expect(page).toContain("10/10");
      expect(page.replace(/style="[^"]*"/g, "")).not.toMatch(
        /%|because|danksy|omdat|thanks|master|proven|struggl|sukkel/i,
      );
    }
});

it("the words keep the parent wording rules in both languages", () => {
  const all = (x: unknown): string[] =>
    typeof x === "string"
      ? [x]
      : typeof x === "function"
        ? [String(x(2, 3, 1)), String(x(1, 1, 1))]
        : Object.values(x as object).flatMap(all);
  for (const language of ["en", "af"] as const)
    for (const text of all(storyWords(language)))
      expect(text).not.toMatch(
        /%|per ?cent|persent|master|proven|bewys|diagnos|struggl|sukkel|weak|swak|fail|behind|lazy|because of/i,
      );
});
