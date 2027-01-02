/** What a parent reads about one topic (WP10 follow-up): short, balanced, and no promise too many. */
import { describe, expect, it } from "vitest";
import type { ParentItem } from "@/dashboard/parent-progress";
import { TEMPLATE_KEYS } from "@/practice/templates";
import { kindName, objectiveName } from "./part-names";
import { titleWithPart, topicSays, type ItemPlan } from "./topic-says";

const FORBIDDEN =
  /%|master|proven|diagnos|struggl|\bweak|\bfail|behind|\blazy|\bswak|sukkel|bemeester|thanks to|danksy|because of|undefined|null/i;
const right = (n: number, of: number, own = true) =>
  Array.from({ length: of }, (_, i) => ({
    at: new Date("2027-02-01T10:00:00Z"),
    correct: i < n,
    own,
    how: own ? "own" : "supported",
  }));
const part = (name: string | null, state: string, o: object = {}) => ({
  name,
  state,
  answers: right(3, 4),
  ...o,
});
const item = (o: object) =>
  ({
    id: "t",
    title: "Whole numbers: addition and subtraction",
    group: "needs",
    answers: [...right(12, 14), ...right(6, 13, false)],
    ...o,
  }) as unknown as ParentItem;
const LESSON: ItemPlan = { kind: "offer", first: true, purpose: "teach", help: "lesson" };

describe("the parts of a topic in words", () => {
  const lindie = item({
    parts: [part("Adding", "well"), part("Subtracting", "needs")],
    plan: LESSON,
  });

  it("says what goes well, what needs attention and what comes next, before any evidence", () => {
    const s = topicSays(lindie, "Neo", "en");
    expect(s.label).toBe("1 part needs more teaching");
    expect(s.alone).toBe("12 of 14 questions answered correctly alone.");
    expect(s.means).toBeNull();
    expect(s.lines.map((l) => [l.title, l.text])).toEqual([
      ["Doing well", "Adding."],
      ["Needs attention", "Subtracting."],
    ]);
    expect(s.next?.text).toMatch(/^A short lesson/);
    expect(s.counts).toEqual(["With help or seen before: 6 of 13 right."]);
    expect(s.more[0]).toContain("in more than one round");
    expect(titleWithPart(lindie)).toBe("Whole numbers: addition and subtraction (Subtracting)");
  });

  it("the harder questions only: the easier ones are told as going well", () => {
    const s = topicSays(
      item({ parts: [part("Adding", "needs", { only: "harder" })] }),
      "Neo",
      "en",
    );
    expect(s.lines.map((l) => l.text)).toEqual([
      "Adding (easier questions).",
      "Adding (harder questions).",
    ]);
  });

  it("progress is told as progress, and a part without a name is counted, not named", () => {
    const s = topicSays(
      item({
        group: "learning",
        parts: [
          part("Adding", "well", { better: true }),
          part(null, "learning"),
          part(null, "learning"),
        ],
      }),
      "Neo",
      "en",
    );
    expect(s.lines.map((l) => l.text)).toEqual([
      "Adding (better than before).",
      "2 parts of this topic.",
    ]);
    expect(s.next).toBeNull();
  });

  it("the whole topic hard stays the whole topic, and nothing known stays unknown", () => {
    const all = item({ parts: [part("Adding", "needs"), part("Subtracting", "needs")] });
    expect(topicSays(all, "Neo", "en").label).toBe("Needs more teaching");
    expect(titleWithPart(all)).toBe("Whole numbers: addition and subtraction");
    const early = topicSays(
      item({ group: "unknown", parts: [part("Adding", "unknown")] }),
      "Neo",
      "en",
    );
    expect(early.lines).toEqual([]);
    expect(early.means).toBeTruthy();
  });

  it("promises only what is planned: first, a choice, later, the parent, or plainly nothing", () => {
    const next = (plan: ItemPlan) => topicSays({ ...lindie, plan }, "Neo", "en").next!.text;
    expect(next({ ...LESSON, first: false })).toMatch(/^Also ready to choose: /);
    expect(next({ kind: "later" })).toContain("another day");
    expect(next({ kind: "tried" })).toContain("teacher");
    // No activity on the home says nothing about the study plan, nor that practice is allowed now.
    for (const language of ["en", "af"] as const)
      expect(
        topicSays({ ...lindie, plan: { kind: "none" } }, "Neo", language).next!.text,
      ).not.toMatch(/plan|practise|oefen|can choose|kan kies|Neo/i);
    expect(next({ kind: "none" })).toBe("No next activity is being recommended here right now.");
  });

  it("shown alone and waiting for the later check: said beside the parts too, in both languages (#167)", () => {
    for (const language of ["en", "af"] as const) {
      const x = item({ group: "learning", waiting: "later", parts: [part("add", "well")] });
      const s = topicSays(x, "Neo", language);
      expect(s.means).toBe(
        language === "en"
          ? "Neo has shown this without help. A later check will show whether it stays."
          : "Neo het dit sonder hulp gewys. Ons vra dit later weer, om te sien of dit bly.",
      );
      expect(s.means).not.toMatch(FORBIDDEN);
      expect(s.lines.length).toBeGreaterThan(0);
    }
  });

  it("every state and plan reads well in both languages, without a banned word", () => {
    const plans: ItemPlan[] = [
      LESSON,
      { ...LESSON, first: false, help: "alone" },
      ...(["teach", "practice", "resume"] as const).map((purpose) => ({
        kind: "offer" as const,
        first: true,
        purpose,
      })),
      ...(["later", "tried", "asked", "off", "none", "unavailable"] as const).map((kind) => ({
        kind,
      })),
    ];
    for (const language of ["en", "af"] as const)
      for (const group of ["alone", "learning", "needs", "unknown"])
        for (const plan of plans) {
          const names = ["add", "subtract", "divide", "money", "chance"].map((k) =>
            kindName(k, language),
          );
          const x = item({
            group,
            plan,
            untried: 2,
            mixUps: ["x"],
            slippedSince: "2027-02-01",
            parts: ["well", "learning", "needs", "unknown", "needs"].map((s, i) =>
              part(names[i], s, { better: s === "well" }),
            ),
          });
          const s = topicSays(x, "Neo", language);
          const all = [s.label, s.alone, s.means, s.next?.text, ...s.notes, ...s.more, ...s.counts];
          expect(
            [...all, ...s.lines.flatMap((l) => [l.title, l.text])].filter(Boolean).join(" | "),
          ).not.toMatch(FORBIDDEN);
        }
  });
});

describe("the names of parts", () => {
  it("every kind of question has a short name in both languages", () => {
    for (const k of TEMPLATE_KEYS)
      for (const l of ["en", "af"] as const) {
        const n = kindName(k, l);
        expect(n, `${k} ${l}`).toBeTruthy();
        expect(n!.length).toBeLessThan(60);
        expect(n).not.toMatch(FORBIDDEN);
      }
  });

  it("the school plan's words are used as they are, or not at all", () => {
    const o = (text: string, concept = "Week 6", code = "G4-NST-1") =>
      objectiveName({ text, concept, code });
    expect(o("soil types")).toBe("Soil types");
    expect(o("Week 2: People and food")).toBe("People and food");
    expect(o("x".repeat(80))).toBeNull();
    expect(o("Weeks 1-2")).toBeNull();
    expect(o("Rain, woke, ruined, dance", "Week 1", "ENGFAL-G2-1")).toBeNull();
    expect(o("Gedeelde lees 15 minute", "Week 1", "AFRHL-G2-1")).toBeNull();
  });
});
