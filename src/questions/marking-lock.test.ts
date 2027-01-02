/**
 * Marking lock (founder, 12 December 2026): a published question id keeps its marking for ever.
 * See src/questions/marking-lock.ts and docs/deployment-safety.md.
 */
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { QuestionFile } from "./formats";
import {
  currentQuestions,
  lockViolations,
  readLock,
  unlockedIds,
  updateLock,
  type MarkingLock,
} from "./marking-lock";

const FILE = "data/questions/nst/grade6.json";
const dir = mkdtempSync(join(tmpdir(), "marking-lock-"));
function variant(name: string, edit: (f: QuestionFile) => void) {
  const f = JSON.parse(readFileSync(FILE, "utf8")) as QuestionFile;
  edit(f);
  const path = join(dir, `${name}.json`);
  writeFileSync(path, JSON.stringify(f));
  return path;
}
const one = (path: string) => currentQuestions([path], []);
const baseLock = (): MarkingLock => ({
  note: "",
  questions: Object.fromEntries(one(FILE).fingerprints),
});

describe("the committed marking lock", () => {
  const lock = readLock();
  const now = currentQuestions();

  it("matches every question file: no published question's marking changed", () => {
    expect(lockViolations(lock, now)).toEqual([]);
  });

  it("knows every question id (run npm run questions:lock after adding questions)", () => {
    expect(unlockedIds(lock, now)).toEqual([]);
  });
});

describe("what the marking lock refuses and allows", () => {
  it("refuses a changed misconception label under the same id", () => {
    const path = variant("label", (f) => {
      const q = f.questions.find((x) => x.mixUps && Object.keys(x.mixUps).length)!;
      const key = Object.keys(q.mixUps!)[0];
      q.mixUps![key] = Object.keys(f.mixUps!).find((c) => c !== q.mixUps![key])!;
    });
    expect(lockViolations(baseLock(), one(path))).toHaveLength(1);
  });

  it("refuses a changed answer, a changed objective and a removed option", () => {
    const path = variant("marking", (f) => {
      const [a, b, c] = f.questions.filter((x) => x.format === "choose_one" && !x.mixUps);
      a.answer = a.answer === "a" ? "b" : "a";
      b.objective = c.objective === b.objective ? "NST-G6-T1-01-01" : c.objective;
      delete c.en!.options!.c;
      delete c.af!.options!.c;
    });
    expect(lockViolations(baseLock(), one(path))).toHaveLength(3);
  });

  it("refuses a removed question unless it is superseded", () => {
    const removed = variant("removed", (f) => {
      f.questions = f.questions.slice(1);
    });
    expect(lockViolations(baseLock(), one(removed))[0]).toContain("was removed");

    const replaced = variant("replaced", (f) => {
      const old = f.questions[0];
      f.questions[0] = { ...old, id: `${old.id}v2` };
      f.superseded = [...f.superseded, { id: old.id, by: `${old.id}v2`, why: "test" }];
    });
    expect(lockViolations(baseLock(), one(replaced))).toEqual([]);
    // The new id is added; the old id is still to be marked as replaced.
    const id = one(FILE).fingerprints.keys().next().value!;
    expect(unlockedIds(baseLock(), one(replaced))).toEqual(expect.arrayContaining([id, `${id}v2`]));
  });

  it("still allows draft wording corrections, including option text", () => {
    const path = variant("wording", (f) => {
      const q = f.questions[0];
      q.en!.prompt = `${q.en!.prompt} (clearer)`;
      const key = Object.keys(q.en!.options!)[0];
      q.en!.options![key] = `${q.en!.options![key]} (clearer)`;
      q.en!.hint = "A new hint.";
    });
    expect(lockViolations(baseLock(), one(path))).toEqual([]);
  });

  it("the lock update only adds ids and refuses when a locked id changed", () => {
    const lockPath = join(dir, "lock.json");
    writeFileSync(lockPath, JSON.stringify({ note: "", questions: {} }));
    const first = updateLock(lockPath, one(FILE));
    expect(first.violations).toEqual([]);
    expect(first.added.length).toBeGreaterThan(100);
    const before = readFileSync(lockPath, "utf8");

    const changed = variant("changed", (f) => {
      const q = f.questions.find((x) => x.format === "choose_one" && !x.mixUps)!;
      q.answer = q.answer === "a" ? "b" : "a";
    });
    const second = updateLock(lockPath, one(changed));
    expect(second.violations).toHaveLength(1);
    expect(readFileSync(lockPath, "utf8")).toBe(before);
  });

  it("never lets a replaced id come back, and keeps its superseded entry", () => {
    const lockPath = join(dir, "lock-superseded.json");
    writeFileSync(lockPath, JSON.stringify({ note: "", questions: {} }));
    updateLock(lockPath, one(FILE));
    const old = one(FILE).fingerprints.keys().next().value!;
    const replaced = variant("replaced-2", (f) => {
      f.questions[0] = { ...f.questions[0], id: `${old}v2` };
      f.superseded = [...f.superseded, { id: old, by: `${old}v2`, why: "test" }];
    });
    expect(updateLock(lockPath, one(replaced)).violations).toEqual([]);
    const lock = readLock(lockPath);
    expect(lock.questions[old]).toBe(`superseded by ${old}v2`);

    const comeBack = variant("come-back", (f) => {
      f.superseded = [];
    });
    expect(lockViolations(lock, one(comeBack))).toEqual(
      expect.arrayContaining([expect.stringContaining("never reused")]),
    );
    const entryDropped = variant("entry-dropped", (f) => {
      f.questions[0] = { ...f.questions[0], id: `${old}v2` };
    });
    expect(lockViolations(lock, one(entryDropped))[0]).toContain("keep its");
  });

  it("does not care about the order of keys in a file", () => {
    const path = variant("reordered", (f) => {
      f.questions = f.questions.map(
        (q) => Object.fromEntries(Object.entries(q).reverse()) as typeof q,
      );
    });
    expect(lockViolations(baseLock(), one(path))).toEqual([]);
  });

  it("refuses an id used twice, and a replaced id still present in another file", () => {
    const original = JSON.parse(readFileSync(FILE, "utf8")) as QuestionFile;
    const q = original.questions[0];
    const twice = variant("twice", (f) => {
      f.questions = [];
      f.superseded = [];
    });
    const copy = JSON.parse(readFileSync(twice, "utf8")) as QuestionFile;
    copy.questions = [q];
    writeFileSync(twice, JSON.stringify(copy));
    const both = currentQuestions([FILE, twice], []);
    expect(lockViolations(baseLock(), both)).toEqual([
      expect.stringContaining(`${q.id} is used by more than one question`),
    ]);

    // The id is replaced in one file but still a question in another.
    const replaced = variant("replaced-here", (f) => {
      f.questions = [{ ...q, id: `${q.id}v9` }];
      f.superseded = [{ id: q.id, by: `${q.id}v9`, why: "test" }];
    });
    const lock = baseLock();
    const now = currentQuestions([FILE, replaced], []);
    expect(lockViolations(lock, now)).toEqual([
      expect.stringContaining(`${q.id} (${FILE}) is listed as replaced`),
    ]);
  });

  it("refuses to rebuild a damaged lock file instead of silently replacing it", () => {
    const path = join(dir, "damaged-lock.json");
    const damaged = '<<<<<<< HEAD\n{"note": "", "questions": {}}\n';
    writeFileSync(path, damaged);
    expect(() => updateLock(path, one(FILE))).toThrow();
    expect(readFileSync(path, "utf8")).toBe(damaged);
  });
});
