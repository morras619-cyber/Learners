import { describe, expect, it } from "vitest";
import { readyBrief } from "./ready-brief";
import type { ReadyTopic, Readiness } from "./readiness";

const topic = (id: string, title: string, readiness: Readiness): ReadyTopic => ({
  id,
  title,
  readiness,
  practise: true,
});
const part = (name: string | null, state: "well" | "needs" | "learning" | "unknown") => ({
  name,
  state,
  answers: [],
});
const text = (b: ReturnType<typeof readyBrief>, id: string) =>
  b?.lines.find((x) => x.id === id)?.text;

describe("how ready, in a few short lines", () => {
  it("names the part that is hard, never the whole topic, and keeps what goes well", () => {
    const b = readyBrief(
      [
        topic("a", "Adding and subtracting", "needs_work"),
        topic("b", "Fractions", "ready"),
        topic("c", "Decimals", "not_started"),
      ],
      [
        {
          id: "a",
          title: "Adding and subtracting",
          group: "needs",
          parts: [part("Subtracting", "needs"), part("Adding", "well")],
          untried: 0,
        },
        { id: "b", title: "Fractions", group: "learning", parts: [], untried: 2 },
      ],
      "en",
    );
    expect(text(b, "needs")).toBe("Adding and subtracting: Subtracting.");
    expect(text(b, "well")).toBe("Adding and subtracting: Adding; Fractions.");
    // "Ready" never hides what was not practised.
    expect(text(b, "unknown")).toBe("2 parts of Fractions; Decimals.");
    expect(b!.scope).toContain("only about the topics ticked");
  });

  it("a hard part of a topic that is 'ready' by its test is still said", () => {
    const b = readyBrief(
      [topic("a", "Fractions", "ready")],
      [
        { id: "s1", topicId: "a", title: "Adding fractions", group: "needs" },
        { id: "s2", topicId: "a", title: "Equal fractions", group: "alone" },
      ],
      "en",
    );
    expect(text(b, "needs")).toBe("Fractions: Adding fractions.");
    expect(text(b, "well")).toBe("Fractions: Equal fractions.");
  });

  it("a hard part without a name is counted, and the topic is never 'going well' because of it", () => {
    const b = readyBrief(
      [topic("a", "Fractions", "ready"), topic("b", "Decimals", "ready")],
      [
        { id: "a", title: "Fractions", group: "learning", parts: [part(null, "needs")] },
        {
          id: "b",
          title: "Decimals",
          group: "learning",
          parts: [part("Rounding", "well"), part(null, "needs"), part(null, "unknown")],
        },
      ],
      "en",
    );
    expect(text(b, "needs")).toBe(
      "Fractions: 1 part of this topic; Decimals: 1 part of this topic.",
    );
    expect(text(b, "well")).toBe("Decimals: Rounding.");
    expect(text(b, "unknown")).toBe("Decimals: 1 part of this topic.");
  });

  it("right on easier questions only is said as that, in both languages", () => {
    const items = [
      {
        id: "a",
        title: "Fractions",
        group: "learning" as const,
        parts: [
          { ...part("Halves", "well"), only: "easier" as const },
          { ...part("Adding", "needs"), only: "harder" as const },
        ],
      },
    ];
    const en = readyBrief([topic("a", "Fractions", "nearly")], items, "en");
    expect(text(en, "well")).toBe(
      "Fractions: Halves (easier questions so far), Adding (easier questions).",
    );
    expect(text(en, "needs")).toBe("Fractions: Adding (harder questions).");
    const af = readyBrief([topic("a", "Breuke", "nearly")], items, "af");
    expect(text(af, "well")).toContain("tot dusver makliker vrae");
  });

  it("nothing known: only that, and no praise or worry is made up", () => {
    const b = readyBrief([topic("a", "Fractions", "too_early")], [], "af");
    expect(b!.lines).toEqual([
      { id: "unknown", title: "Nog nie genoeg nagegaan nie", text: "Fractions." },
    ]);
    expect(readyBrief([], [], "en")).toBeNull();
  });

  it("stays short, and uses no judging word or percentage", () => {
    const many = Array.from({ length: 8 }, (_, i) => topic(`t${i}`, `Topic ${i}`, "not_started"));
    for (const language of ["en", "af"] as const) {
      const b = readyBrief(many, [], language)!;
      expect(b.lines[0].text.split(";")).toHaveLength(4);
      expect(JSON.stringify(b)).not.toMatch(
        /%|master|bemeester|struggl|sukkel|weak|swak|fail|behind/i,
      );
    }
  });
});
