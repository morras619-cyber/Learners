/**
 * Stage 27b: the Afrikaans side of the science and technology questions uses the official
 * Afrikaans CAPS (KABV) words. Every word the list says the KABV does not use stays out.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { questionFiles } from "@/db/seed";
import { readQuestionFile } from "./import";
import { readWrittenFile, writtenFiles } from "./import-written";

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

/**
 * Every Afrikaans string a child or parent reads in a written-question file: prompts, model
 * answers, memo points. Accepted answers are left out: accepting an older word a child may have
 * learnt is fine, as long as the KABV word is accepted too (checked below).
 */
function writtenAfrikaansText(path: string): string[] {
  const out: string[] = [];
  const walk = (x: unknown) => {
    if (typeof x === "string") out.push(x);
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === "object") {
      for (const [k, v] of Object.entries(x)) if (k !== "accept") walk(v);
    }
  };
  readWrittenFile(path).file.questions.forEach((q) => walk(q.af));
  return out;
}

const inScience = (f: string) => list.subjects.some((s) => f.includes(`/${s.toLowerCase()}/`));
const files = questionFiles().filter(inScience);
const written = writtenFiles().filter(inScience);

describe("science and technology questions use the KABV words", () => {
  it("covers the science and technology question files", () => {
    expect(files.length).toBeGreaterThanOrEqual(5);
  });

  for (const term of list.terms) {
    it(`"${term.en}" is "${term.kabv}", never ${term.notUsed.join(" or ")}`, () => {
      const found: string[] = [];
      const texts = [
        ...files.flatMap((path) => afrikaansText(path).map((text) => [path, text] as const)),
        ...written.flatMap((path) =>
          writtenAfrikaansText(path).map((text) => [path, text] as const),
        ),
      ];
      {
        for (const [path, text] of texts) {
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

  it("covers the science and technology written files", () => {
    expect(written.length).toBeGreaterThanOrEqual(3);
  });

  // Accuracy guard (curriculum audit P0 #6): a typed answer in the KABV word is never marked
  // wrong. Where English accepts the term, Afrikaans accepts the KABV word.
  it("written answers accept the KABV word wherever English accepts the term", () => {
    const missing: string[] = [];
    for (const path of written) {
      for (const q of readWrittenFile(path).file.questions) {
        const enAccept = (q.en?.accept ?? []).map((a) => a.toLocaleLowerCase("en"));
        const afAccept = (q.af?.accept ?? []).map((a) => a.toLocaleLowerCase("af"));
        for (const term of list.terms) {
          if (enAccept.includes(term.en) && !afAccept.includes(term.kabv)) {
            missing.push(`${q.id}: accepts "${term.en}" but not "${term.kabv}"`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });
});
