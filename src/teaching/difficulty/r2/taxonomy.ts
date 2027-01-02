/**
 * MIF2 revision r2 (founder, 20 December 2026): the difficulty taxonomy as a HIERARCHY, and the
 * rule that decides which diagnostic questions may be used. Data and checks only: no app code
 * reads it. The r1 taxonomy and reader are kept unchanged beside it (freeze r1).
 *
 * Five levels, each defined once:
 *  - underlying difficulty: the reason (an idea or skill not yet in place), independent of topic
 *    and grade, for example U-WHOLE-NUMBER-RULES;
 *  - manifestation: how one underlying difficulty shows in one topic and grade range (DEC-001,
 *    DEC-002 and OP-001 are three manifestations of U-WHOLE-NUMBER-RULES). The reader reads
 *    manifestations; several can be open at once, in the same or in different underlying
 *    difficulties;
 *  - error pattern: an observable wrong answer (a code), owned by exactly one manifestation or
 *    rival explanation;
 *  - diagnostic evidence: a probe (an item family: the same question with other numbers is the
 *    same probe) with what each explanation predicts on it, and a validation record;
 *  - teaching intervention: an approach for an underlying difficulty or a manifestation.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";

export const TAXONOMY_R2_FILE = "data/curriculum/difficulties/r2/maths-difficulty-taxonomy-r2.json";
export const SKILL_MAP_FILE = "data/curriculum/skill-map/maths-skill-map.json";

const Kind = z.enum([
  "conceptual",
  "procedural",
  "missing-prerequisite",
  "fluency",
  "language",
  "isolated-error",
]);

/** The five checks of docs/standards/diagnostic-question-validation.md. */
export const CHECKS = [
  "mathematicalAccuracy",
  "curriculumSuitability",
  "developmentalAppropriateness",
  "bilingualEquivalence",
  "diagnosticDiscrimination",
] as const;
export type Check = (typeof CHECKS)[number];

/**
 * not-checked; ai-checked (an AI agent or a code check passed it: never enough for a child);
 * failed (a defect is known: the question is quarantined); teacher-approved (a person approved it).
 */
const CheckStatus = z.enum(["not-checked", "ai-checked", "failed", "teacher-approved"]);
const CheckRecord = z.object({
  status: CheckStatus,
  by: z.string().optional(),
  on: z.string().optional(),
  note: z.string().optional(),
});
const Validation = z.object(
  Object.fromEntries(CHECKS.map((c) => [c, CheckRecord])) as Record<Check, typeof CheckRecord>,
);
export type ValidationRecord = z.infer<typeof Validation>;

/** A prediction: "correct", "any", "other-wrong", one error code, or several codes. */
const Prediction = z.union([z.string().min(3), z.array(z.string().min(3)).min(2)]);

const ProbeSchema = z.object({
  id: z.string().regex(/^[a-z]+(-[a-z0-9]+)+$/),
  for: z.string(),
  grade: z.number().int().min(1).max(7),
  form: z.enum(["tap", "constructed"]),
  languageLoad: z.enum(["low", "high"]),
  question: z.string().min(3),
  answer: z.string().min(1),
  predicts: z.record(z.string(), Prediction),
  /** For a tap probe: every choice shown, and the answer code it records. */
  options: z
    .array(z.object({ value: z.string().min(1), code: z.string().min(3) }))
    .min(2)
    .optional(),
  quarantined: z.string().min(10).optional(),
  validation: Validation,
});

const SourceSchema = z.object({
  citation: z.string().min(20),
  doi: z.string().nullable().optional(),
  access: z.enum(["full-text", "abstract", "publisher-record", "not-reached"]),
  participants: z.unknown(),
  findingsRead: z.unknown(),
  limitations: z.unknown(),
  supports: z.string().min(10),
  checkedBy: z.literal("ai-agent"),
  humanVerified: z.literal(false),
});

const ManifestationSchema = z.object({
  id: z.string().regex(/^[A-Z]{2,4}-\d{3}$/),
  underlying: z.string().regex(/^U-[A-Z-]+$/),
  title: z.string().min(10),
  kind: Kind.exclude(["isolated-error"]),
  reason: z.string().min(40),
  grades: z.array(z.number().int().min(1).max(7)).min(1),
  objectives: z.array(z.string()),
  rivals: z.array(z.object({ id: z.string(), kind: Kind, why: z.string().min(10) })),
  /** Earlier manifestations this one may rest on, with the MIF1 skill-map path that links them
   * (objective codes, from this manifestation's objective back to the prerequisite's). */
  prerequisites: z.array(
    z.object({ id: z.string(), skillMapPath: z.array(z.string()).min(2).nullable() }),
  ),
  prerequisiteObjectives: z.array(z.string()),
  evidenceFor: z.array(z.string().min(10)).min(1),
  evidenceAgainst: z.array(z.string().min(10)).min(1),
  development: z.object({
    stillDevelopingUntilGrade: z.number().int().min(1).max(7).nullable(),
    note: z.string().min(20),
    basis: z.string().min(5),
  }),
  sources: z.array(SourceSchema).min(1),
  doNotInfer: z.string().optional(),
  relatedRegistryIds: z.array(z.string().regex(/^FR-\d{3}$/)).optional(),
  /** Read only through controlled contrast sets, never through single probes. */
  contrastOnly: z.literal(true).optional(),
  derivedFrom: z.string().optional(),
});

export const TaxonomyR2Schema = z.object({
  taxonomyVersion: z.literal("MIF2-r2"),
  status: z.literal("draft"),
  verification: z.literal("ai-drafted-not-teacher-reviewed"),
  note: z.string().min(50),
  levels: z.record(z.string(), z.string()),
  kinds: z.record(Kind, z.string()),
  underlying: z
    .array(
      z.object({
        id: z.string().regex(/^U-[A-Z-]+$/),
        title: z.string().min(10),
        kind: Kind.exclude(["isolated-error"]),
        reason: z.string().min(40),
        manifestations: z.array(z.string()).min(1),
      }),
    )
    .min(1),
  manifestations: z.array(ManifestationSchema).min(1),
  errorPatterns: z.array(
    z.object({
      code: z.string().regex(/^[A-Z]+(_[A-Z]+)+$/),
      of: z.string(),
      example: z.string().min(5),
      basis: z.string().min(10),
    }),
  ),
  probes: z.array(ProbeSchema),
  interventions: z.array(
    z.object({
      id: z.string(),
      targets: z.array(z.string()).min(1),
      band: z.enum(["foundation", "intermediate", "senior", "all"]),
      approach: z.string().min(20),
      basis: z.string().min(5),
    }),
  ),
  gaps: z.array(z.string().min(10)),
});
export type TaxonomyR2 = z.infer<typeof TaxonomyR2Schema>;
export type Manifestation = TaxonomyR2["manifestations"][number];
export type ProbeR2 = TaxonomyR2["probes"][number];

export function readTaxonomyR2(path = TAXONOMY_R2_FILE): TaxonomyR2 {
  return TaxonomyR2Schema.parse(JSON.parse(readFileSync(path, "utf8")));
}

/** Where a question may be used. "simulation": the inactive development simulation only. */
export type Mode = "simulation" | "live";

/**
 * May this question be used? Live use needs all five checks teacher-approved and no quarantine:
 * no question meets that today, so live mode reads nothing (tested). Simulation needs no
 * quarantine and no failed check: it is for development, never for a child.
 */
export function eligible(
  item: { quarantined?: string; validation: ValidationRecord },
  mode: Mode,
): boolean {
  if (item.quarantined) return false;
  const v = CHECKS.map((c) => item.validation[c].status);
  return mode === "live" ? v.every((s) => s === "teacher-approved") : !v.includes("failed");
}

/** Problems in the hierarchy (each level defined once, every reference resolves). Empty = sound. */
export function hierarchyProblems(t: TaxonomyR2): string[] {
  const out: string[] = [];
  const dup = (xs: string[], what: string) => {
    const seen = new Set<string>();
    for (const x of xs) {
      if (seen.has(x)) out.push(`duplicate ${what} ${x}`);
      seen.add(x);
    }
  };
  dup(
    t.underlying.map((u) => u.id),
    "underlying id",
  );
  dup(
    t.manifestations.map((m) => m.id),
    "manifestation id",
  );
  dup(
    t.errorPatterns.map((e) => e.code),
    "error code",
  );
  dup(
    t.probes.map((p) => p.id),
    "probe id",
  );
  dup(
    t.interventions.map((i) => i.id),
    "intervention id",
  );
  const man = new Map(t.manifestations.map((m) => [m.id, m]));
  const und = new Map(t.underlying.map((u) => [u.id, u]));
  const rivalIds = new Set(t.manifestations.flatMap((m) => m.rivals.map((r) => r.id)));
  // Each manifestation has exactly one parent, and the parent lists it.
  for (const m of t.manifestations) {
    const u = und.get(m.underlying);
    if (!u) out.push(`${m.id}: unknown underlying ${m.underlying}`);
    else if (!u.manifestations.includes(m.id)) out.push(`${m.id}: not listed by ${u.id}`);
    for (const r of m.rivals)
      if (r.id === m.id) out.push(`${m.id}: its own rival`);
      else if (m.prerequisites.some((p) => p.id === r.id))
        out.push(`${m.id}: ${r.id} is both a prerequisite and a rival`);
    for (const p of m.prerequisites)
      if (!man.has(p.id)) out.push(`${m.id}: unknown prerequisite ${p.id}`);
  }
  for (const u of t.underlying)
    for (const id of u.manifestations)
      if (man.get(id)?.underlying !== u.id) out.push(`${u.id}: lists ${id}, whose parent differs`);
  // Error patterns belong to a manifestation or a named rival explanation.
  for (const e of t.errorPatterns)
    if (!man.has(e.of) && !rivalIds.has(e.of)) out.push(`${e.code}: owner ${e.of} unknown`);
  const codes = new Set(t.errorPatterns.map((e) => e.code));
  const owner = new Map(t.errorPatterns.map((e) => [e.code, e.of]));
  for (const p of t.probes) {
    if (!man.has(p.for)) out.push(`${p.id}: for unknown ${p.for}`);
    for (const [who, pred] of Object.entries(p.predicts)) {
      if (!man.has(who) && !rivalIds.has(who)) out.push(`${p.id}: predicts for unknown ${who}`);
      for (const c of fittingCodes(pred)) {
        if (!codes.has(c)) out.push(`${p.id}: code ${c} is not a defined error pattern`);
        // A code is evidence for its owner; another explanation may predict it only as a
        // consequence it shares (a prerequisite that produces the same wrong answer).
        else if (owner.get(c) !== who && !sharesThrough(t, who, owner.get(c)!))
          out.push(`${p.id}: ${who} predicts ${c}, owned by ${owner.get(c)}`);
      }
    }
  }
  // Every manifestation's error patterns are predicted by a usable probe, unless it is read
  // through contrast sets only; gaps are listed in the taxonomy, not hidden.
  for (const m of t.manifestations) {
    if (m.contrastOnly) continue;
    const mine = t.errorPatterns.filter((e) => e.of === m.id).map((e) => e.code);
    for (const c of mine)
      if (
        !t.probes.some(
          (p) => eligible(p, "simulation") && fittingCodes(p.predicts[m.id]).includes(c),
        )
      )
        out.push(`${m.id}: error pattern ${c} is predicted by no usable probe`);
  }
  // No duplicated manifestation: two in one underlying difficulty with overlapping grades and the
  // same error patterns would be one manifestation under two IDs.
  for (const u of t.underlying) {
    const ms = u.manifestations.map((id) => man.get(id)).filter((m) => m !== undefined);
    for (let i = 0; i < ms.length; i++)
      for (let j = i + 1; j < ms.length; j++) {
        const a = ms[i];
        const b = ms[j];
        const pa = t.errorPatterns
          .filter((e) => e.of === a.id)
          .map((e) => e.code)
          .sort()
          .join();
        const pb = t.errorPatterns
          .filter((e) => e.of === b.id)
          .map((e) => e.code)
          .sort()
          .join();
        if (pa === pb && a.grades.some((g) => b.grades.includes(g)))
          out.push(`${a.id} and ${b.id} duplicate each other`);
      }
  }
  for (const i of t.interventions)
    for (const x of i.targets)
      if (!man.has(x) && !und.has(x)) out.push(`${i.id}: unknown target ${x}`);
  // A usable tap probe is complete only with its choices: exactly one right, each wrong choice
  // recording a defined code or "other-wrong" (content audit of r2).
  for (const p of t.probes) {
    if (p.form !== "tap" || p.quarantined) continue;
    if (!p.options) {
      out.push(`${p.id}: tap probe without its choices`);
      continue;
    }
    if (p.options.filter((o) => o.code === "correct").length !== 1)
      out.push(`${p.id}: needs exactly one right choice`);
    for (const o of p.options)
      if (o.code !== "correct" && o.code !== "other-wrong" && !codes.has(o.code))
        out.push(`${p.id}: choice ${o.value} records an undefined code ${o.code}`);
  }
  return out;
}

/** The error codes a prediction counts as FITTING: named codes only, never "other-wrong". */
export function fittingCodes(pred: string | string[] | undefined): string[] {
  if (pred === undefined) return [];
  const xs = Array.isArray(pred) ? pred : [pred];
  return xs.filter((x) => x !== "correct" && x !== "any" && x !== "other-wrong");
}

/** `who` produces `owner`'s wrong answer as a consequence: `owner` rests on `who`. */
function sharesThrough(t: TaxonomyR2, who: string, owner: string): boolean {
  return t.manifestations.some((m) => m.id === owner && m.prerequisites.some((p) => p.id === who));
}

// ---------- The MIF1 skill and prerequisite map ----------

type SkillMapFile = {
  objectives: { code: string; topicCode: string; grade: number; term: number }[];
  links: {
    kind: string;
    requires?: string;
    topicCode?: string;
    grade?: number;
    term?: number;
    objectiveCode?: string;
  }[];
};

/** objective -> the objectives it requires, from every kind of link in the MIF1 map. Topic links
 * apply to each objective in the topic; Grade 1-3 term links to each objective in the term. */
export function skillMapRequires(path = SKILL_MAP_FILE): Map<string, Set<string>> {
  const map = JSON.parse(readFileSync(path, "utf8")) as SkillMapFile;
  const out = new Map<string, Set<string>>();
  for (const l of map.links) {
    if (!l.requires) continue;
    const from =
      l.kind === "atp-prior-knowledge"
        ? map.objectives.filter((o) => o.topicCode === l.topicCode).map((o) => o.code)
        : l.kind === "atp-previous-knowledge"
          ? map.objectives
              .filter((o) => o.grade === l.grade && o.term === l.term)
              .map((o) => o.code)
          : l.objectiveCode
            ? [l.objectiveCode]
            : [];
    for (const f of from) {
      const s = out.get(f) ?? new Set<string>();
      s.add(l.requires);
      out.set(f, s);
    }
  }
  return out;
}
