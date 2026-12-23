/**
 * MIF2 teacher review packs: the founder's rules (21 December 2026) for how teachers are asked.
 * Part 1 must not lead teachers to our conclusions; every r2 question is covered; scenarios use
 * real answer codes; the frozen r2 reader is only read. Builds in memory, writes nothing.
 */
import { describe, expect, it } from "vitest";
import { readTaxonomyR2 } from "@/teaching/difficulty/r2/taxonomy";
import { buildPacks, packProbes, part1, part2, part3, readPacks } from "./teacher-packs-lib";

const t = readTaxonomyR2();
const f = readPacks();
const codes = new Set(["correct", "other-wrong", ...t.errorPatterns.map((e) => e.code)]);
const probeIds = new Set(t.probes.map((p) => p.id));

describe("MIF2 teacher review packs", () => {
  it("is a draft prepared with AI help, not teacher-validated", () => {
    expect(f.status).toBe("draft");
    expect(f.verification).toBe("ai-drafted-not-teacher-reviewed");
    for (const pack of f.packs) expect(part1(f, pack)).toMatch(/not yet checked by a teacher/);
  });

  it("covers every r2 question and every r2 difficulty, and nothing else", () => {
    expect(new Set(Object.keys(f.probes))).toEqual(probeIds);
    expect(new Set(Object.keys(f.difficulties))).toEqual(
      new Set(t.manifestations.map((m) => m.id)),
    );
    const inPacks = new Set(f.packs.flatMap((p) => p.difficulties));
    for (const m of t.manifestations) expect(inPacks.has(m.id), m.id).toBe(true);
  });

  it("marks exactly the quarantined questions as out of use", () => {
    for (const p of t.probes)
      expect(Boolean(f.probes[p.id].outOfUse), p.id).toBe(Boolean(p.quarantined));
  });

  it("scenarios use real questions and answer codes, and every question they use is in Part 2", () => {
    for (const pack of f.packs)
      for (const s of pack.scenarios)
        for (const a of s.answers) {
          const probe = t.probes.find((p) => p.id === a.probe);
          expect(probe, `${s.id} ${a.probe}`).toBeDefined();
          expect(
            packProbes(t, pack).map((p) => p.id),
            `${s.id}: ${a.probe} is in Part 2`,
          ).toContain(a.probe);
          expect(codes.has(a.code), `${s.id} ${a.probe} ${a.code}`).toBe(true);
          if (a.code !== "correct" && a.code !== "other-wrong")
            expect(
              Object.values(probe?.predicts ?? {}).flat(),
              `${s.id} ${a.probe} ${a.code}`,
            ).toContain(a.code);
        }
  });

  it("Part 1 shows answers only: no difficulty names, codes or conclusions", () => {
    const words = Object.values(f.difficulties).map((d) => d.plain.slice(0, 25));
    for (const pack of f.packs) {
      const s = part1(f, pack);
      expect(s).not.toMatch(/\b[A-Z]{2,4}-\d{3}\b/);
      expect(s).not.toMatch(/\b[A-Z]{2,4}_[A-Z_]+\b/);
      expect(s).not.toMatch(
        /\(provisional\)|not enough to act on|persistent|set aside|not ruled out|no conclusion yet|our (draft )?(rules|conclusion)/i,
      );
      for (const w of words) expect(s).not.toContain(w);
    }
  });

  it("Parts 2 and 3 use no internal names, and Part 3 invites disagreement", () => {
    for (const pack of f.packs) {
      for (const s of [part2(f, pack, t), part3(f, pack, t)]) {
        expect(s).not.toMatch(/\b[A-Z]{2,4}_[A-Z_]+\b/);
        expect(s).not.toMatch(/guessing-on-choices|isolated-error|notRuledOut|\br2\b/);
      }
      expect(part3(f, pack, t)).toMatch(/disagree/i);
      expect(part3(f, pack, t)).toMatch(/not enough evidence to say/);
      expect(part3(f, pack, t)).toMatch(/What would you conclude instead/);
    }
  });

  it("builds a README and three parts per pack", () => {
    const out = buildPacks(f, t);
    expect(Object.keys(out).length).toBe(1 + 3 * f.packs.length);
  });
});

describe("MIF2 teacher packs: the two cases where our own rules fall short", () => {
  it("ask the teacher directly about Learner D (measuring) and Learner R (subtraction)", () => {
    const asked = f.packs.flatMap((p) => p.scenarios.filter((s) => s.askTeacher).map((s) => s.id));
    expect(asked).toEqual(expect.arrayContaining(["FP-D", "G6-R"]));
  });

  it("include learners whose answers are mixed, not only clean patterns", () => {
    for (const pack of f.packs)
      expect(
        pack.scenarios.some((s) => {
          const wrong = s.answers.filter((a) => a.code !== "correct").length;
          return wrong > 0 && wrong < s.answers.length - 1;
        }),
        pack.id,
      ).toBe(true);
  });
});
