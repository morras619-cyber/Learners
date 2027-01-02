/**
 * K4.1 external evidence feasibility (founder, 21 December 2026): keeps the evidence register
 * honest. It is a draft list of where published real-learner evidence can be found for the D1/D2
 * difficulty profiles; nothing in the app reads it. The test changes nothing.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";

const ACCESS = ["full-text-read", "partial-read", "abstract-only", "metadata-only", "blocked"];
const Source = z
  .object({
    id: z.string().regex(/^(D1|D2|OFF)-[A-Z]?\d{2}$/),
    citation: z.string().min(10),
    access: z.enum(ACCESS as [string, ...string[]]),
    licence: z.string().nullable(),
    independence: z.enum(["development", "partly-independent", "holdout-candidate"]),
    evidenceTypes: z.array(z.string()),
    difficulties: z.array(z.string()),
    individualCases: z.object({ count: z.number().nullable().optional() }).passthrough().nullable(),
    r2Compatible: z.enum(["no", "partial", "unknown", "yes"]),
    limitations: z.string(),
  })
  .passthrough();
const raw = readFileSync("data/review/external-evidence/k4-1-evidence-register.json", "utf8");
const register = z
  .object({
    status: z.literal("draft"),
    verification: z.literal("ai-researched-not-expert-checked"),
    sources: z.array(Source).min(1),
    blockedHosts: z.array(z.object({ host: z.string() }).passthrough()),
  })
  .passthrough()
  .parse(JSON.parse(raw));

const PROFILES = new Set([
  ...["001", "002", "003", "004", "005"].map((n) => `PV-${n}`),
  ...["001", "002", "003", "004", "005", "006", "007"].map((n) => `DEC-${n}`),
]);

describe("K4.1 external evidence register", () => {
  it("names only the 12 D1/D2 profiles", () => {
    for (const s of register.sources)
      for (const d of s.difficulties) expect(PROFILES.has(d), `${s.id} ${d}`).toBe(true);
  });

  it("keeps learners' answers and experts' readings out (holdout for K4.2)", () => {
    expect(raw).not.toMatch(/"example"\s*:/);
  });

  it("claims no source meets every r2 requirement (the feasibility finding)", () => {
    expect(register.sources.filter((s) => s.r2Compatible === "yes")).toEqual([]);
  });

  it("a source that could not be read claims no individual cases", () => {
    for (const s of register.sources)
      if (s.access === "metadata-only" || s.access === "blocked")
        expect(s.individualCases?.count ?? null, s.id).toBeNull();
  });

  it("ids are unique and every refused host is named", () => {
    const ids = register.sources.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of register.blockedHosts) expect(b.host.length).toBeGreaterThan(3);
  });
});

/**
 * K4.2 (founder, 21 December 2026): the case manifest says only where each case came from. The
 * learners' answers and the published interpretations stay out of this public repository, so a
 * later evaluator can still be kept blind and no published work is reproduced.
 */
describe("K4.2 case manifest", () => {
  const text = readFileSync("data/review/external-evidence/k4-2-case-manifest.json", "utf8");
  const manifest = z
    .object({
      cases: z.array(
        z
          .object({
            caseId: z.string().regex(/^(DEC|PV2)-C\d{2}$/),
            difficulties: z.array(z.enum(["DEC-001", "DEC-002", "DEC-003", "PV-002"])).min(1),
            sourceId: z.string().min(3),
            citation: z.string().min(10),
            independence: z.enum(["holdout", "partly-independent", "development"]),
            url: z.string().nullable(),
            pages: z.string().nullable(),
            grade: z.string(),
            country: z.string().nullable(),
            notation: z.string().nullable(),
          })
          .strict(),
      ),
    })
    .passthrough()
    .parse(JSON.parse(text));

  it("has unique case ids, each tested against a listed difficulty", () => {
    const ids = manifest.cases.map((c) => c.caseId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("stores no learner answers, learner words or published interpretations", () => {
    for (const key of ["learnerAnswer", "learnerWords", "items", "interpretation", "quote"]) {
      expect(text).not.toContain(`"${key}"`);
    }
  });

  it("labels the independence of every case", () => {
    for (const c of manifest.cases) expect(c.independence.length).toBeGreaterThan(0);
  });
});
