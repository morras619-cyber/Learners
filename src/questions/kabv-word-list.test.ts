/**
 * Stage 27b: the Afrikaans side of the science and technology questions uses the official
 * Afrikaans CAPS (KABV) words. Every word the list says the KABV does not use stays out.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { questionFiles } from "@/db/seed";
import { readQuestionFile } from "./import";

type Term = { en: string; kabv: string; notUsed: string[]; allowed?: string[]; source: string };
const list = JSON.parse(readFileSync("data/questions/kabv-word-list.json", "utf8")) as {
  subjects: string[];
  terms: Term[];
};

/** Every Afrikaans string in a file: question blocks and mix-up texts. */
function afrikaansText(path: string): string[] {
  const file = readQuestionFile(path);
  const out: string[] = [];
  const walk = (x: unknown) => {
    if (typeof x === "string") out.push(x);
    else if (x && typeof x === "object") Object.values(x).forEach(walk);
  };
  file.questions.forEach((q) => walk(q.af));
  Object.values(file.mixUps).forEach((m) => out.push(m.af));
  return out;
}

const files = questionFiles().filter((f) =>
  list.subjects.some((s) => f.includes(`/${s.toLowerCase()}/`)),
);

describe("science and technology questions use the KABV words", () => {
  it("covers the science and technology question files", () => {
    expect(files.length).toBeGreaterThanOrEqual(5);
  });

  for (const term of list.terms) {
    it(`"${term.en}" is "${term.kabv}", never ${term.notUsed.join(" or ")}`, () => {
      const found: string[] = [];
      for (const path of files) {
        for (const text of afrikaansText(path)) {
          let t = text;
          for (const a of term.allowed ?? []) t = t.split(a).join("");
          for (const word of term.notUsed) {
            if (new RegExp(`(^|[^\\p{L}-])${word}(?![\\p{L}])`, "iu").test(t)) {
              found.push(`${path}: ${text}`);
            }
          }
        }
      }
      expect(found).toEqual([]);
    });
  }
});
