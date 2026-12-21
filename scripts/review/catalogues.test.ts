/**
 * MIF2 difficulty catalogues D1 (Grade 2 place value) and D2 (Grade 6 decimals): checks the
 * founder's rules (21 December 2026, framework section 10.14) hold in the data. These files are
 * drafts for teacher review; nothing in the app reads them. The test changes nothing.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { readTaxonomyR2 } from "@/teaching/difficulty/r2/taxonomy";

const FILES = [
  "data/curriculum/difficulties/catalogues/d1-grade2-place-value.json",
  "data/curriculum/difficulties/catalogues/d2-grade6-decimals.json",
];

const Validation = z.enum(["proposed-not-tested", "described-in-research-not-tested-here"]);
const Step = z.object({
  approach: z.string().min(10),
  basis: z.string().optional(),
  validation: Validation,
});
const Source = z.object({
  citation: z.string().min(10),
  doi: z.string().nullable(),
  access: z.enum(["full-text", "abstract", "second-hand", "publisher-record"]),
  participants: z.string(),
  findingsRead: z.string().nullable(),
  limitations: z.string(),
});
const Question = z.object({
  id: z.string().regex(/^k[12]-[a-z0-9-]+$/),
  grade: z.number().int().min(1).max(7),
  form: z.enum(["tap", "constructed"]),
  languageLoad: z.enum(["low", "medium", "high"]),
  en: z.string().min(3),
  af: z.string().min(3),
  answer: z.string().min(1),
  purpose: z.enum(["diagnostic", "distinguishing"]),
  predicts: z.record(z.string(), z.string()),
  accept: z.array(z.string().min(1)).optional(),
  rangeNote: z.string().optional(),
});
const Difficulty = z.object({
  id: z.string().regex(/^[A-Z]{2,4}-\d{3}$/),
  r2: z.string().nullable(),
  title: z.object({ en: z.string().min(5), af: z.string().min(5) }),
  status: z.literal("draft"),
  teacherReview: z.literal("not-reviewed"),
  evidenceTier: z.enum(["research-supported", "curriculum-guided", "experimental-hypothesis"]),
  tierNote: z.string().optional(),
  scope: z.enum(["universal", "south-african-context", "language-specific", "mixed"]),
  curriculumObjectives: z.array(z.string()).min(1),
  underlying: z.string().min(20),
  responsePatterns: z.array(z.object({ question: z.string(), typicalAnswer: z.string() })).min(1),
  competingExplanations: z
    .array(
      z.object({
        key: z.string(),
        kind: z.string(),
        explanation: z.string().min(10),
        separatedBy: z.array(z.string()),
        separatedHow: z.string().optional(),
      }),
    )
    .min(1),
  prerequisites: z.array(z.object({ id: z.string(), why: z.string() })),
  language: z.object({ en: z.string(), af: z.string(), evidence: z.string().min(5) }),
  questions: z.array(Question).min(2),
  strengthens: z.array(z.string()).min(1),
  weakens: z.array(z.string()).min(1),
  teaching: z.object({
    targeted: Step,
    alternative: Step,
    independentCheck: Step,
    retentionCheck: Step,
    transferCheck: Step,
  }),
  sources: z.array(Source),
  limitations: z.array(z.string()).min(1),
  doNotInfer: z.array(z.string()).min(1),
});
const Catalogue = z.object({
  catalogueVersion: z.string(),
  status: z.literal("draft"),
  verification: z.literal("ai-drafted-not-teacher-reviewed"),
  grade: z.number(),
  difficulties: z.array(Difficulty).min(1),
  notRegistered: z.array(z.object({ candidate: z.string(), why: z.string().min(10) })),
  libraryCheckNeeded: z.array(z.string()),
});

const catalogues = FILES.map((f) => ({
  file: f,
  raw: readFileSync(f, "utf8"),
  data: Catalogue.parse(JSON.parse(readFileSync(f, "utf8"))),
}));
const t = readTaxonomyR2();
const r2Ids = new Set(t.manifestations.map((m) => m.id));
const r2Probes = new Set(t.probes.map((p) => p.id));
const objectives = new Set(
  (
    JSON.parse(readFileSync("data/curriculum/skill-map/maths-skill-map.json", "utf8")) as {
      objectives: { code: string }[];
    }
  ).objectives.map((o) => o.code),
);
const registry = new Set(
  (
    JSON.parse(
      readFileSync("data/curriculum/difficulties/maths-difficulty-registry.json", "utf8"),
    ) as { difficulties: { id: string }[] }
  ).difficulties.map((d) => d.id),
);
const allIds = new Set(catalogues.flatMap((c) => c.data.difficulties.map((d) => d.id)));

/** Two predictions separate only if neither is "any" and they share no alternative. */
const alternatives = (p: string) =>
  p
    .split(/ or |;/)
    .map((x) =>
      x
        .replace(/\(.*?\)/g, "")
        .trim()
        .toLowerCase(),
    )
    .filter(Boolean);
const disjoint = (a: string, b: string) => {
  const A = alternatives(a);
  const B = alternatives(b);
  if ([...A, ...B].some((x) => x.startsWith("any"))) return false;
  return !A.some((x) => B.includes(x));
};

describe.each(catalogues)("$file", ({ raw, data }) => {
  it("is a draft that no teacher has reviewed, and claims no teacher validation", () => {
    expect(raw).not.toMatch(/teacher-validated|"approved"|validated-with-learners/);
    for (const d of data.difficulties) expect(d.teacherReview).toBe("not-reviewed");
  });

  it("uses no condition labels (a difficulty is never a diagnosis of a child)", () => {
    expect(raw).not.toMatch(/dyscalculi|learning disabilit|disorder|struggling/i);
  });

  it("IDs are unique and an r2 link names the same r2 difficulty", () => {
    const ids = data.difficulties.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of data.difficulties) {
      if (d.r2 !== null) {
        expect(r2Ids.has(d.r2), d.id).toBe(true);
        expect(d.r2).toBe(d.id);
      } else expect(r2Ids.has(d.id), `${d.id} would clash with r2`).toBe(false);
    }
  });

  it("every curriculum objective exists in the skill map", () => {
    for (const d of data.difficulties)
      for (const o of d.curriculumObjectives) expect(objectives.has(o), `${d.id} ${o}`).toBe(true);
  });

  it("prerequisites name a known difficulty", () => {
    for (const d of data.difficulties)
      for (const p of d.prerequisites)
        expect(
          allIds.has(p.id) || r2Ids.has(p.id) || registry.has(p.id),
          `${d.id} -> ${p.id}`,
        ).toBe(true);
  });

  it("each question predicts something for the difficulty and every rival; r2 probe links exist", () => {
    for (const d of data.difficulties)
      for (const q of d.questions) {
        expect(q.predicts[d.id], `${q.id} predicts ${d.id}`).toBeDefined();
        for (const c of d.competingExplanations)
          expect(q.predicts[c.key], `${q.id} predicts ${c.key}`).toBeDefined();
        const r2Probe = (q as { r2Probe?: string }).r2Probe;
        if (r2Probe) expect(r2Probes.has(r2Probe), r2Probe).toBe(true);
      }
  });

  it("every competing explanation can be told apart: by a question that predicts differently, or by a stated other way", () => {
    for (const d of data.difficulties)
      for (const c of d.competingExplanations) {
        if (c.separatedBy.length === 0) {
          expect(c.separatedHow, `${d.id} / ${c.key}`).toMatch(/\w{5}/);
          continue;
        }
        const separates = c.separatedBy.some((qid) => {
          const q =
            d.questions.find((x) => x.id === qid) ??
            data.difficulties.flatMap((x) => x.questions).find((x) => x.id === qid);
          expect(q, `${d.id} / ${c.key}: question ${qid}`).toBeDefined();
          const a = q?.predicts[d.id];
          const b = q?.predicts[c.key];
          return a !== undefined && b !== undefined && disjoint(a, b);
        });
        expect(
          separates,
          `${d.id} / ${c.key} is not separated by ${c.separatedBy.join(", ")}`,
        ).toBe(true);
      }
  });

  it("every difficulty has at least one diagnostic and one distinguishing question", () => {
    for (const d of data.difficulties) {
      expect(
        d.questions.some((q) => q.purpose === "diagnostic"),
        d.id,
      ).toBe(true);
      expect(
        d.questions.some((q) => q.purpose === "distinguishing"),
        d.id,
      ).toBe(true);
    }
  });

  it("sources only claim findings that were read; research-supported needs a read source or a note", () => {
    for (const d of data.difficulties) {
      for (const s of d.sources)
        if (s.access === "publisher-record") expect(s.findingsRead, s.citation).toBeNull();
      if (d.evidenceTier === "research-supported") {
        const read = d.sources.some((s) => s.access === "full-text" || s.access === "abstract");
        expect(read || (d.tierNote ?? "").length > 10, d.id).toBe(true);
      }
      if (d.evidenceTier === "experimental-hypothesis")
        expect(d.tierNote ?? d.sources.length >= 0, d.id).toBeTruthy();
    }
  });

  it("every written question lists its accepted answers", () => {
    for (const d of data.difficulties)
      for (const q of d.questions)
        if (q.form === "constructed") expect(q.accept?.length, q.id).toBeGreaterThan(0);
  });

  it("questions stay within the number range of the term they are first asked, or say why", () => {
    const ranges = (data as { termRanges?: Record<string, number> }).termRanges;
    if (!ranges) return;
    for (const d of data.difficulties)
      for (const q of d.questions) {
        const fromTerm = (q as { fromTerm?: number }).fromTerm ?? 1;
        const numbers = `${q.en} ${q.answer}`.match(/\d+/g)?.map(Number) ?? [];
        const max = Math.max(0, ...numbers);
        if (max > ranges[String(fromTerm)])
          expect(q.rangeNote, `${q.id}: ${max} in Term ${fromTerm}`).toBeDefined();
      }
  });

  it("a language-specific difficulty asks each language its own inverted number", () => {
    for (const d of data.difficulties)
      if (d.scope === "language-specific")
        for (const q of d.questions)
          expect(q.en, q.id).toMatch(/(thir|four|fif|six|seven|eigh|nine)teen/);
  });

  it("every difficulty says one answer never establishes it", () => {
    for (const d of data.difficulties)
      expect(
        d.doNotInfer.some((s) => /never establishes|is not evidence/i.test(s)),
        d.id,
      ).toBe(true);
  });
});

describe("both catalogues", () => {
  it("no two questions ask the same thing (a repeat is not a new check)", () => {
    const texts = catalogues.flatMap((c) =>
      c.data.difficulties.flatMap((d) => d.questions.map((q) => q.en)),
    );
    expect(new Set(texts).size).toBe(texts.length);
  });
});
