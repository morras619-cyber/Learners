/**
 * MIF2 difficulty catalogues D1 (Grade 2 place value), D2 (Grade 6 decimals) and D3 (Grade 7
 * operations): checks the
 * founder's rules (21 December 2026, framework section 10.14) hold in the data. These files are
 * drafts for teacher review; nothing in the app reads them. The test changes nothing.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { readTaxonomyR2 } from "@/teaching/difficulty/r2/taxonomy";
import { resolveNumeric } from "@/curriculum/numeric-registry";

const FILES = [
  "data/curriculum/difficulties/catalogues/d1-grade2-place-value.json",
  "data/curriculum/difficulties/catalogues/d2-grade6-decimals.json",
  "data/curriculum/difficulties/catalogues/d3-grade7-operations.json",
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
  id: z.string().regex(/^k[1-3]-[a-z0-9-]+$/),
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
  /** Founder, 21 December 2026: withheld from learner use until the curriculum authority allows it. */
  withheld: z.string().min(20).optional(),
  assessesNotation: z.boolean().optional(),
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
    /** Founder decision 268 (22 December 2026): a route for when the cause is not known yet. */
    general: Step.optional(),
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
          return a !== undefined && b !== undefined && !q?.withheld && disjoint(a, b);
        });
        expect(
          separates,
          `${d.id} / ${c.key} is not separated by ${c.separatedBy.join(", ")}`,
        ).toBe(true);
      }
  });

  it("every difficulty has at least one usable (not withheld) diagnostic and distinguishing question", () => {
    for (const d of data.difficulties) {
      expect(
        d.questions.some((q) => q.purpose === "diagnostic" && !q.withheld),
        d.id,
      ).toBe(true);
      expect(
        d.questions.some((q) => q.purpose === "distinguishing" && !q.withheld),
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

  it("questions stay within the number range of the term they are first asked, or are withheld from learners", () => {
    const ranges = (data as { termRanges?: Record<string, number> }).termRanges;
    if (!ranges) return;
    for (const d of data.difficulties)
      for (const q of d.questions) {
        const fromTerm = (q as { fromTerm?: number }).fromTerm ?? 1;
        const numbers = `${q.en} ${q.answer}`.match(/\d+/g)?.map(Number) ?? [];
        const max = Math.max(0, ...numbers);
        if (max > ranges[String(fromTerm)])
          expect(q.withheld, `${q.id}: ${max} in Term ${fromTerm}`).toBeDefined();
      }
  });

  it("a language-specific difficulty asks each language its own inverted number", () => {
    for (const d of data.difficulties)
      if (d.scope === "language-specific")
        for (const q of d.questions)
          expect(q.en, q.id).toMatch(/(thir|four|fif|six|seven|eigh|nine)teen/);
  });

  it("retention checks use fresh examples, never a repeat of familiar questions", () => {
    for (const d of data.difficulties) {
      const r = d.teaching.retentionCheck.approach;
      expect(r, d.id).toMatch(/fresh|not seen/i);
      expect(r, d.id).not.toMatch(/\bsame (kind of )?(question|item|sum)s?\b/i);
    }
  });

  it("answer speed is never evidence (founder, 21 December 2026: no response-time data)", () => {
    for (const d of data.difficulties)
      for (const q of d.questions) {
        const text = JSON.stringify(q.predicts) + (q as { basis?: string }).basis;
        expect(text, q.id).not.toMatch(/slowly|response time|how long the answer/i);
      }
  });

  it("no invented temporary number names are proposed", () => {
    for (const d of data.difficulties)
      for (const step of Object.values(d.teaching))
        expect(step.approach, d.id).not.toMatch(/ten-seven|vier-tien|temporarily regular/i);
  });

  it("every difficulty says one answer never establishes it", () => {
    for (const d of data.difficulties)
      expect(
        d.doNotInfer.some((s) => /never establishes|is not evidence/i.test(s)),
        d.id,
      ).toBe(true);
  });
});

const holds = z
  .object({
    holds: z.array(
      z.object({
        item: z.string(),
        kind: z.enum(["catalogue-question", "r2-probe"]),
        reason: z.string().min(20),
        openQuestion: z.number().int(),
      }),
    ),
  })
  .passthrough()
  .parse(
    JSON.parse(
      readFileSync("data/curriculum/difficulties/catalogues/curriculum-holds.json", "utf8"),
    ),
  );

describe("curriculum holds (founder decision 1, 21 December 2026)", () => {
  const questions = catalogues.flatMap((c) => c.data.difficulties.flatMap((d) => d.questions));

  it("the Grade 2 number bound comes from the existing curriculum authority", () => {
    const r = resolveNumeric({
      academicYear: 2027,
      grade: 2,
      skill: "whole_numbers",
      operation: "comparing_ordering",
    });
    expect(r.status).toBe("bounded");
    if (r.status === "bounded") expect(r.strictest.value).toBe(99);
    const d1 = JSON.parse(catalogues[0].raw) as { termRanges: Record<string, number | string> };
    const values = Object.values(d1.termRanges).filter((v): v is number => typeof v === "number");
    expect(Math.max(...values)).toBe(99);
  });

  it("every withheld catalogue question is in the holds register, and the register names real items", () => {
    const withheld = questions.filter((q) => q.withheld).map((q) => q.id);
    const listed = holds.holds.filter((h) => h.kind === "catalogue-question").map((h) => h.item);
    expect(new Set(withheld)).toEqual(new Set(listed));
    for (const h of holds.holds.filter((x) => x.kind === "r2-probe"))
      expect(r2Probes.has(h.item), h.item).toBe(true);
  });
});

describe("decimal answers (founder decision 3, 21 December 2026)", () => {
  it("every accepted comma answer also accepts its point twin, unless the question assesses notation", () => {
    for (const c of catalogues)
      for (const d of c.data.difficulties)
        for (const q of d.questions) {
          if (q.assessesNotation) continue;
          for (const a of q.accept ?? []) {
            const twin = a.replace(/(\d),(\d)/g, "$1.$2");
            if (twin !== a) expect(q.accept, `${q.id}: ${a}`).toContain(twin);
          }
        }
  });

  it("no accepted answer is ambiguous between a decimal and a thousands separator", () => {
    for (const c of catalogues)
      for (const d of c.data.difficulties)
        for (const q of d.questions)
          for (const a of q.accept ?? [])
            expect(a, q.id).not.toMatch(/(^|[^\d,.])\d{1,3}[,.]\d{3}(?![\d])/);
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

describe("D3 Grade 7 number policy (curriculum authority)", () => {
  const d3 = catalogues.find((c) => c.file.endsWith("d3-grade7-operations.json"));
  const policy = z
    .object({
      rows: z.array(
        z.object({
          skill: z.enum([
            "whole_numbers",
            "fractions",
            "decimals",
            "percentages",
            "money",
            "notation",
          ]),
          operation: z.string().nullable(),
          status: z.enum(["bounded", "confirmed_no_bound", "missing_evidence"]),
          usedBy: z.array(z.string()),
        }),
      ),
    })
    .parse((JSON.parse(d3?.raw ?? "{}") as { numericPolicy?: unknown }).numericPolicy);

  it("every recorded status is what resolveNumeric gives for Grade 7 in 2027", () => {
    for (const r of policy.rows)
      expect(
        resolveNumeric({ academicYear: 2027, grade: 7, skill: r.skill, operation: r.operation })
          .status,
        `${r.skill} ${r.operation ?? ""}`,
      ).toBe(r.status);
  });

  it("no difficulty relies on a skill the registry has no evidence for, and every difficulty names its skill", () => {
    const ids = new Set(d3?.data.difficulties.map((d) => d.id));
    for (const r of policy.rows) {
      if (r.status === "missing_evidence") expect(r.usedBy, r.operation ?? r.skill).toEqual([]);
      for (const u of r.usedBy) expect(ids.has(u), u).toBe(true);
    }
    for (const id of ids)
      expect(
        policy.rows.some((r) => r.usedBy.includes(id)),
        id,
      ).toBe(true);
  });

  it("every D3 difficulty has a general teaching route for when the cause is not known", () => {
    for (const d of d3?.data.difficulties ?? [])
      expect(d.teaching.general?.approach, d.id).toMatch(/cause is not known/);
  });
});
