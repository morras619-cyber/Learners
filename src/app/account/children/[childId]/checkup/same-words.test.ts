import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Group, ParentProgress } from "@/dashboard/parent-progress";

vi.mock("server-only", () => ({}));

import { NextLine } from "../progress/ProgressParts";
import { skillGroup } from "./CalmCheckup";

const p = (over: object, language = "en") =>
  ({
    language,
    child: { id: "c", nickname: "Lindi", grade: 6 },
    subjects: [],
    checkups: [],
    activity: null,
    ...over,
  }) as unknown as ParentProgress;
const known = (id: string, group: Group) => p({ subjects: [{ items: [{ id, group }] }] });

describe("the word for a skill on the check-up page (M4)", () => {
  it("is the progress page's word for that skill, also when the check-up says more", () => {
    expect(skillGroup({ id: "s", word: "strong" }, "t", known("s", "learning"))).toBe("learning");
    expect(skillGroup({ id: "s", word: "needs_help" }, "t", known("s", "unknown"))).toBe("unknown");
  });
  it("beside a word for the whole topic, the more careful of the two", () => {
    expect(skillGroup({ id: "s", word: "strong" }, "t", known("t", "learning"))).toBe("learning");
    expect(skillGroup({ id: "s", word: "needs_help" }, "t", known("t", "alone"))).toBe("needs");
    expect(skillGroup({ id: "s", word: "not_checked" }, "t", known("t", "alone"))).toBe("unknown");
  });
  it("stays 'we don't know yet' where the check-up does not know the skill, whatever the topic says", () => {
    for (const word of ["not_checked", "not_enough_evidence"] as const)
      for (const topic of ["needs", "unknown", "learning", "alone"] as const)
        expect(skillGroup({ id: "s", word }, "t", known("t", topic))).toBe("unknown");
    // A word for the skill itself still comes first.
    expect(skillGroup({ id: "s", word: "not_checked" }, "t", known("s", "needs"))).toBe("needs");
  });
  it("without either, the check-up's own word", () => {
    expect(skillGroup({ id: "s", word: "learnt" }, "t", p({}))).toBe("alone");
  });
});

describe("why something else comes next (M5)", () => {
  const next = (chosenBy: string, language = "en") =>
    renderToStaticMarkup(
      createElement(NextLine, {
        p: p(
          {
            next: {
              kind: "offer",
              purpose: "independent_check",
              title: "addition",
              before: { title: "division", chosenBy },
            },
          },
          language,
        ),
      }),
    );
  it("gives the planner's own reason, and none where there is no plain one", () => {
    expect(next("class_topic")).toContain(
      "It is the class topic now, so it comes first. Division still needs more teaching too.",
    );
    expect(next("open_work")).toContain("It was already started, so it comes first.");
    expect(next("brain_order")).toContain("Division still needs more teaching too.");
    expect(next("brain_order")).not.toMatch(/comes first|null/);
    expect(next("class_topic", "af")).toContain("Dit het ook nog onderrig nodig: Division.");
  });
  it("never sounds like a task for the parent, beside 'you do not need to do anything'", () => {
    expect(next("open_work")).toContain("Lindi can try addition alone.");
    expect(next("open_work")).not.toContain("Let Lindi");
    expect(next("open_work", "af")).not.toContain("Laat Lindi");
  });
});
