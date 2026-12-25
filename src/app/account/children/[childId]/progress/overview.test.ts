import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ParentProgress } from "@/dashboard/parent-progress";
import { ProgressOverview } from "./ProgressOverview";

vi.mock("server-only", () => ({}));

const item = (id: string, group: string) => ({ id, group, title: id, answers: [] });
const page = (over: object, language: "en" | "af" = "en") =>
  renderToStaticMarkup(
    createElement(ProgressOverview, {
      none: "Too early to say.",
      p: {
        language,
        child: { id: "c", nickname: "Thabo" },
        subjects: [
          { items: [item("a", "alone"), item("b", "learning")] },
          { items: [item("c", "unknown")] },
        ],
        improved: [],
        ...over,
      } as unknown as ParentProgress,
    }),
  );

describe("the picture first on the parent's progress page (LE8.03, LE8.11)", () => {
  it("counts every topic once, in words, across the subjects shown", () => {
    const html = page({});
    expect(html).toContain("3 topics and skills practised so far");
    expect(html.match(/data-group=/g)).toHaveLength(3);
    expect(html).not.toContain("%<");
  });

  it("with too little evidence: says so, and never draws or claims a change", () => {
    const html = page({});
    expect(html).toContain("Too early to say.");
    expect(html).toContain("We do not draw a line over the weeks yet");
    expect(html).not.toContain("→");
  });

  it("names what got better, from not yet to alone, and a later check apart", () => {
    const gain = { subject: "MATH", title: "Adding fractions", day: "2026-12-10" };
    const alone = page({ improved: [{ ...gain, level: "independent" }] });
    expect(alone).toMatch(/Not yet.*→.*Alone/);
    expect(alone).toContain("Adding fractions: Thabo can now do this alone");
    const later = page({ improved: [{ ...gain, level: "remembers_it" }] });
    expect(later).toMatch(/Alone.*→.*Still knows it/);
  });

  it("nothing practised: no picture and no chart talk; Afrikaans has its own words", () => {
    const html = page({ subjects: [] });
    expect(html).not.toContain("status-bar");
    expect(html).not.toContain("over-time");
    expect(page({}, "af")).toContain("In een oogopslag");
  });
});
