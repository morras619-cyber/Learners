/**
 * Stage 27b: the Afrikaans side of the science and technology questions uses the official
 * Afrikaans CAPS (KABV) words. Every word the list says the KABV does not use stays out.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { questionFiles } from "@/db/seed";
import { readQuestionFile } from "./import";
import { readWrittenFile, writtenFiles } from "./import-written";
import { tidy } from "./written";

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

/** A whole word or phrase inside a tidied answer. */
const hasWord = (text: string, word: string) =>
  new RegExp(`(^|[^\\p{L}-])${word}(?![\\p{L}])`, "u").test(text);

/**
 * Accuracy guard (curriculum audit P0 #6): a typed answer in the KABV word is never marked
 * wrong. Answers are compared the way the app marks them (tidy: one Unicode form, straight
 * quotes, single spaces, lower case, no final full stop).
 *  - Where English accepts the term ("crank", "the crank"), Afrikaans accepts the KABV word.
 *  - Where Afrikaans accepts an older word the KABV does not use ("slinger"), it accepts the
 *    KABV word ("kruk") too.
 */
function kabvAcceptProblems(
  q: { id: string; en?: { accept?: string[] }; af?: { accept?: string[] } },
  terms: Term[],
): string[] {
  const en = (q.en?.accept ?? []).map((a) => tidy(a, { en: true }));
  const af = (q.af?.accept ?? []).map((a) => tidy(a));
  const p: string[] = [];
  for (const term of terms) {
    const kabv = tidy(term.kabv);
    const afHasKabv = af.some((a) => hasWord(a, kabv));
    if (en.some((a) => hasWord(a, tidy(term.en, { en: true }))) && !afHasKabv) {
      p.push(`${q.id}: accepts "${term.en}" but not "${term.kabv}"`);
    }
    const old = term.notUsed.find((w) => af.some((a) => hasWord(a, tidy(w))));
    if (old && !afHasKabv) p.push(`${q.id}: accepts "${old}" but not "${term.kabv}"`);
  }
  return p;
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
          // Allowed phrases are removed in any case ("Kos baie minder" starts a sentence).
          for (const a of term.allowed ?? []) {
            t = t.replace(new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu"), "");
          }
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

  it("written answers accept the KABV word wherever English accepts the term", () => {
    const missing = written.flatMap((path) =>
      readWrittenFile(path).file.questions.flatMap((q) => kabvAcceptProblems(q, list.terms)),
    );
    expect(missing).toEqual([]);
  });

  it("the accept rule really fails when the KABV word is missing", () => {
    const q = (en: string[], af: string[]) => ({
      id: "X-W1",
      en: { accept: en },
      af: { accept: af },
    });
    const crank = list.terms.filter((t) => t.en === "crank");
    expect(kabvAcceptProblems(q(["Crank."], ["slinger"]), crank)).toHaveLength(2);
    expect(kabvAcceptProblems(q(["the crank"], ["handvatsel"]), crank)).toHaveLength(1);
    expect(kabvAcceptProblems(q(["crank"], ["Kruk."]), crank)).toEqual([]);
    expect(kabvAcceptProblems(q(["pulley"], ["katrol"]), crank)).toEqual([]);
  });
});
