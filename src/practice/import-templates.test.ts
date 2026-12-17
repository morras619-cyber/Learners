import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readTemplateFile, sameJson, TemplateImportError } from "./import-templates";

describe("sameJson", () => {
  it("ignores the order of keys", () => {
    expect(sameJson({ a: 1, b: { c: [1, 2], d: "x" } }, { b: { d: "x", c: [1, 2] }, a: 1 })).toBe(
      true,
    );
  });
  it("notices real differences", () => {
    expect(sameJson({ a: 1 }, { a: 2 })).toBe(false);
    expect(sameJson({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(sameJson([1, 2], [2, 1])).toBe(false);
    expect(sameJson({ a: null }, { a: 0 })).toBe(false);
  });
});

describe("readTemplateFile", () => {
  const write = (body: object) => {
    const dir = mkdtempSync(join(tmpdir(), "tpl-"));
    const path = join(dir, "f.json");
    writeFileSync(path, JSON.stringify(body));
    return path;
  };
  const question = {
    objectiveCode: "X.1",
    templateKey: "add",
    type: "numeric",
    params: { min: 1, max: 9 },
    basis: "A made-up test basis.",
  };

  it("accepts activities and later lists", () => {
    const f = readTemplateFile(
      write({
        curriculumVersion: "Test",
        questions: [question],
        activities: [{ objectiveCode: "X.2", why: "Done with real objects." }],
        later: [{ objectiveCode: "X.3", why: "Needs hand-written questions." }],
      }),
    );
    expect(f.activities).toHaveLength(1);
    expect(f.later).toHaveLength(1);
  });

  it("refuses an objective listed twice", () => {
    expect(() =>
      readTemplateFile(
        write({
          curriculumVersion: "Test",
          questions: [question],
          activities: [{ objectiveCode: "X.1", why: "Done with real objects." }],
        }),
      ),
    ).toThrow(TemplateImportError);
  });
});

describe("readTemplateFile: the same link twice", () => {
  it("refuses one template listed twice for one objective", () => {
    const dir = mkdtempSync(join(tmpdir(), "tpl-"));
    const path = join(dir, "f.json");
    const q = {
      objectiveCode: "X.1",
      templateKey: "add",
      type: "numeric",
      params: { min: 1, max: 9 },
      basis: "A made-up test basis.",
    };
    writeFileSync(
      path,
      JSON.stringify({
        curriculumVersion: "Test",
        questions: [q, { ...q, params: { min: 1, max: 5 } }],
      }),
    );
    expect(() => readTemplateFile(path)).toThrow(/listed more than once/);
  });
});
