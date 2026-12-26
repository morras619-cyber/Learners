/**
 * The small teaching set (#109) is complete and safe: every fixed instruction the Grades 1 to 3
 * hands-on lessons really use is in it, no line holds a number of a question or an answer, and the
 * list for the founder is up to date.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { doItWords } from "@/i18n/do-it";
import { HOW_TO_KINDS } from "@/practice/how-to";
import { actsFor } from "@/practice/how-to/act";
import { both, lessons, ROWS } from "@/practice/how-to/test-lessons";
import { essentialLines } from "./essential-lines";
import { clipUrl } from "./read-aloud";
import { clipIdFor } from "./read-aloud-ids";
import { TEACHING_CLIPS, teachingClips } from "../../scripts/review/read-aloud-teaching";

/** A line with nothing filled in: a plain text, or a function that takes nothing. */
const fixed = (words: object, key: string) => {
  const say = (words as Record<string, unknown>)[key];
  return typeof say === "string" || (typeof say === "function" && say.length === 0);
};

describe("the small teaching set", () => {
  const lines = essentialLines();
  const keys = lines.map((l) => l.key);

  it("has exactly the fixed instructions and look-again lines the lessons use", () => {
    const used = new Set<string>();
    const young = new Set(ROWS.filter((r) => r.grade <= 3).map((r) => r.templateKey));
    // What to tap does not depend on the language.
    for (const kind of HOW_TO_KINDS.filter((k) => young.has(k)))
      for (const made of lessons(kind, 2, ["en"])) {
        if (made.row.grade > 3) continue;
        for (const steps of both(made.lesson))
          for (const a of actsFor(steps, made.row.grade, { ask: true, yours: true })) {
            if (!a || a.kind === "look") continue;
            if (a.kind === "tap" && fixed(doItWords.en.tap, a.ask)) used.add(`lesson/tap/${a.ask}`);
            if (a.kind !== "pick") continue;
            if (!a.question && fixed(doItWords.en.pick, a.ask)) used.add(`lesson/pick/${a.ask}`);
            for (const o of a.options)
              if (!o.tip && o.why && fixed(doItWords.en.why, o.why))
                used.add(`lesson/look-again/${o.why}`);
          }
      }
    expect(used.size).toBeGreaterThan(15);
    expect(keys.filter((k) => k.startsWith("lesson/")).sort()).toEqual([...used].sort());
  });

  it("is short, in both languages, and each line has its own recording", () => {
    for (const lang of ["en", "af"] as const) {
      const ids = lines.map((l) => clipIdFor(lang, l[lang]));
      expect(new Set(ids).size).toBe(lines.length);
      expect(ids).not.toContain(null);
      for (const l of lines) {
        expect(l[lang], l.key).not.toMatch(/undefined|NaN|\s{2}/);
        // No recording exists yet, so no button either.
        expect(clipUrl(lang, l[lang], l.part)).toBeNull();
      }
    }
    expect(keys.length).toBeLessThanOrEqual(40);
  });

  it("the list for the founder is up to date", () => {
    const flat = (t: string) => t.replace(/ +/g, " ").replace(/-{3,}/g, "---");
    expect(flat(readFileSync(TEACHING_CLIPS, "utf8"))).toBe(flat(teachingClips()));
  });
});
