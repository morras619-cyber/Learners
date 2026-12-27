/** The list of corrected questions (#117, WP01, E05): complete, only added to, and never undone. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { holdList } from "@/curriculum/approval";
import { ALSO_HELD, HELD_QUESTIONS } from "@/curriculum/held-content";
import { questionFiles } from "@/db/seed";
import type { QuestionDef } from "@/questions/formats";
import { readQuestionFile } from "@/questions/import";
import { CORRECTIONS, covers, markCounts, mixUpCounts } from "./corrections";

const NOW = new Date("2026-12-27T10:00:00Z");
const kindOf = (key: string) => CORRECTIONS.find((c) => c.key === key)?.kind;

describe("the list", () => {
  it("has every replaced question and every held question, each once", () => {
    const replaced = questionFiles().flatMap((p) =>
      readQuestionFile(p).superseded.map((s) => s.id),
    );
    const held = [...holdList().holds, ...ALSO_HELD]
      .filter((h) => h.kind === "question" || h.kind === "diagnostic_item")
      .map((h) => h.key);
    expect(replaced.length).toBeGreaterThan(0);
    const keys = CORRECTIONS.map((c) => c.key);
    expect([...replaced, ...held].filter((id) => !keys.includes(id))).toEqual([]);
    expect(held.filter((key) => kindOf(key) !== "marking")).toEqual([]);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("is only ever added to: the first entries stay as they are", () => {
    const first = CORRECTIONS.slice(0, 23).map((c) => `${c.key} ${c.kind}`);
    // Not to be updated: put a new correction at the end of the list.
    expect(createHash("sha256").update(first.join("\n")).digest("hex").slice(0, 16)).toBe(
      "1745dde0c879b565",
    );
  });

  it("says “label” only where the question, its options and its answer stayed the same", () => {
    const marked = (q: QuestionDef) => [
      q.format,
      q.objective,
      q.answer,
      q.en.prompt,
      q.af.prompt,
      q.en.options,
      q.af.options,
    ];
    for (const grade of [5, 6]) {
      const fixture = `src/questions/fixtures/nst-g${grade}-superseded-originals.json`;
      const old: QuestionDef[] = JSON.parse(readFileSync(fixture, "utf8")).questions;
      const file = readQuestionFile(`data/questions/nst/grade${grade}.json`);
      for (const { id, by } of file.superseded) {
        const before = old.find((q) => q.id === id)!;
        const after = file.questions.find((q) => q.id === by)!;
        const same = JSON.stringify(marked(before)) === JSON.stringify(marked(after));
        expect([id, kindOf(id)]).toEqual([id, same ? "label" : "marking"]);
      }
    }
  });
});

describe("what an old answer may still be used for", () => {
  const [marking, label] = ["NST-G5-T4-03-04-Q1", "NST-G6-T2-03-02-Q2"];
  it("marking: nothing; label: the mark, not the mix-up; every other question: both", () => {
    const both = (key: string | null) => [markCounts(key, NOW), mixUpCounts(key, NOW)];
    expect(both(marking)).toEqual([false, false]);
    expect(both(label)).toEqual([true, false]);
    // The corrected question itself, one never corrected, and one made by a template.
    for (const key of [`${marking}v2`, "NST-G6-T1-01-01-Q1", null])
      expect(both(key)).toEqual([true, true]);
  });

  it("a question asked again after its review: older answers stay out, later ones count", () => {
    const c = { key: "X", kind: "marking" as const, validFrom: "2027-02-01T00:00:00Z" };
    expect(covers(c, new Date("2027-01-31T23:59:59Z"))).toBe(true);
    expect(covers(c, new Date("2027-02-01T00:00:00Z"))).toBe(false);
    expect(covers({ key: "X", kind: "marking" }, new Date("2099-01-01"))).toBe(true);
  });

  describe("when a question comes off the hold list", () => {
    afterEach(() => {
      vi.doUnmock("@/curriculum/held-content");
      vi.resetModules();
    });
    it("its old answers do not count again by themselves", async () => {
      vi.resetModules();
      vi.doMock("@/curriculum/held-content", () => ({ HELD_QUESTIONS: new Set() }));
      const later = await import("./corrections");
      expect(HELD_QUESTIONS.size).toBeGreaterThan(0);
      for (const key of HELD_QUESTIONS) expect(later.markCounts(key, NOW)).toBe(false);
    });
  });
});
