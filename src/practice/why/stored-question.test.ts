/**
 * A child's question comes back from the database with its keys in another order. The help must be
 * the same as for the question just made: above all, never the child's own question as the example.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { messagesFor } from "@/i18n";
import { howToMessagesFor } from "@/i18n/how-to";
import { stableText } from "@/lib/stable-text";
import { isFairTwin } from "../help";
import { howToLesson } from "../how-to";
import { questionAtLevel, type Level } from "../levels";
import { seededRng } from "../numbers";
import type { Visual } from "../visuals";
import { freshExample } from "./example";

/** As PostgreSQL keeps it: short keys first, then by letter. */
const stored = <T>(v: T): T => {
  if (Array.isArray(v)) return v.map(stored) as T;
  if (!v || typeof v !== "object") return v;
  const keys = Object.keys(v).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  return Object.fromEntries(
    keys
      .map((k) => [k, stored((v as Record<string, unknown>)[k])])
      .filter(([, x]) => x !== undefined),
  ) as T;
};
const ROWS = [1, 2, 3, 4, 5, 6, 7].flatMap((grade) =>
  (
    JSON.parse(
      readFileSync(`data/curriculum/grade${grade}_maths_question_templates.json`, "utf8"),
    ) as { questions: { templateKey: string; params: unknown }[] }
  ).questions.map((t) => ({ ...t, grade })),
);

describe("a question from the database", () => {
  it("gives the same text in any order of its keys", () => {
    const made = { kind: "bars", bars: [{ length: 8, label: "A" }], x: undefined };
    expect(JSON.stringify(stored(made))).not.toBe(JSON.stringify(made));
    expect(stableText(stored(made))).toBe(stableText(made));
    expect(stableText({ bars: [1, 2] })).not.toBe(stableText({ bars: [2, 1] }));
    expect(stableText(undefined)).toBe(stableText(null));
  });

  it("gets the same lesson or example as the question just made, and never itself", () => {
    const m = messagesFor("en");
    const h = howToMessagesFor("en");
    let pictures = 0;
    let seed = 20270101;
    for (const row of ROWS)
      for (let i = 0; i < 6; i++) {
        const level = ((i % 3) + 1) as Level;
        const key = row.templateKey;
        const g = questionAtLevel(key, row.params, level, seededRng(++seed), m);
        const q = { ...g, answer: String(g.answer) };
        const help = (own: typeof q) => {
          const setting = {
            own: {
              prompt: own.prompt,
              answer: own.answer,
              choices: "choices" in own ? own.choices : undefined,
              says: own.facts.kind === "steps" ? own.facts.steps.map((s) => s.say) : [],
              visual: own.visual,
            },
            params: row.params,
            grade: row.grade,
            rng: seededRng(seed + 9),
            m,
            h,
          };
          return howToLesson(key, setting) ?? freshExample(key, setting, level, own, "en");
        };
        const at = `${key} grade ${row.grade}: ${q.prompt}`;
        const found = help(stored(q));
        expect(found, at).toEqual(help(q));
        if (!q.visual) continue;
        pictures++;
        const same = { ...q, type: g.type } as unknown as Parameters<typeof isFairTwin>[0];
        expect(isFairTwin(stored(same), same, 0), at).toBe(false);
      }
    expect(pictures).toBeGreaterThan(300);
  }, 120_000);

  it("longest and shortest: never the child's own bars again", () => {
    const m = messagesFor("en");
    const rows = ROWS.filter((r) => r.templateKey === "longest-shortest");
    let met = 0;
    for (const row of rows)
      for (let i = 0; i < 150; i++) {
        const q = questionAtLevel(row.templateKey, row.params, 1, seededRng(i), m);
        const own = stored({ ...q, answer: String(q.answer) });
        const setting = {
          own: { ...own, choices: undefined, says: [] },
          params: row.params,
          grade: row.grade,
          rng: seededRng(i),
          m,
          h: howToMessagesFor("en"),
        };
        const example = freshExample(row.templateKey, setting, 1, own, "en")!;
        const bars = (v?: Visual) =>
          v?.kind === "bars" ? v.bars.map((b) => b.length).join() : expect.fail("no bars");
        // The same draw first: the app must see that it is the child's own, and draw again.
        expect(bars(example.asked[0].visual), q.prompt).not.toBe(bars(q.visual));
        met++;
      }
    expect(met).toBeGreaterThan(200);
  });
});
