/**
 * Summaries (GAP-18/19/20): the model answer must keep to the word limit its own prompt sets,
 * and the source text must be long enough to need summarising. The limits come from CAPS/KABV
 * (see docs/open-questions.md 125-128); the point numbers ("1.") do not count as words.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readWrittenFile, writtenFiles } from "./import-written";

const words = (s: string) =>
  s
    .replace(/(^|\s)\d+\.(?=\s)/g, " ")
    .split(/\s+/)
    .filter((w) => /[\p{L}\d]/u.test(w)).length;

/** "40 to 50 words" / "40 tot 50 woorde" in a prompt. */
function limit(prompt: string): [number, number] | null {
  const m = prompt.match(/(\d+)\s+(?:to|tot)\s+(\d+)\s+(?:words|woorde)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

describe("summary items keep to their word limits", () => {
  for (const path of writtenFiles()) {
    const parsed = readWrittenFile(path);
    const lang = parsed.file.language ?? "en";
    const summaries = parsed.file.questions.filter((q) => q.summary);
    if (summaries.length === 0) continue;
    it(path, () => {
      expect(JSON.parse(readFileSync(path, "utf8"))).toBeTruthy();
      for (const q of summaries) {
        const text = q[lang];
        const range = limit(text.prompt);
        expect(range, `${q.id}: the prompt states a word range`).not.toBeNull();
        const [lo, hi] = range!;
        const n = words(text.model);
        expect(n, `${q.id}: model has ${n} words, limit ${lo}-${hi}`).toBeGreaterThanOrEqual(lo);
        expect(n, `${q.id}: model has ${n} words, limit ${lo}-${hi}`).toBeLessThanOrEqual(hi);
        const passage = q.passage ? parsed.passages[q.passage]?.[lang] : undefined;
        expect(passage, `${q.id}: has a source text`).toBeDefined();
        const source = words(passage!.text);
        // A summary must be much shorter than its source: at least 2.5 times shorter.
        expect(source, `${q.id}: source ${source} words`).toBeGreaterThanOrEqual(hi * 2.5);
      }
    });
  }
});
