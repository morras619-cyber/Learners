/**
 * MIF1: the authoritative maths skill and prerequisite map for Grades 1-7 (founder approval,
 * 20 December 2026). It is BUILT from data that already exists; it adds no curriculum of its own.
 *
 *   - ATP topics and objectives, word for word, with pages: the topic maps
 *     (data/curriculum/grade{1..7}_maths_*_topic_map.xlsx), the same files the database imports.
 *   - The ATP's own "Prerequisite skill or pre-knowledge" statements (Grades 4-7; the Grade 1-3
 *     plans print none), word for word, with pages.
 *   - How each objective is practised: data/curriculum/grade{1..7}_maths_question_templates.json.
 *   - The fraction diagnostic skills and their "earlier" and "learn after" links:
 *     data/diagnostics/grade6_fractions.json.
 *   - The MTL difficulty IDs: data/curriculum/difficulties/maths-difficulty-registry.json.
 *   The CRA6 learning-skill pilot keys are deliberately NOT joined: the pilot stays inactive
 *   (WUI4, src/curriculum/cra-inactive.test.ts) until a separately approved step.
 *   - Proposed links from ATP prior-knowledge statements to the objectives that teach them:
 *     data/curriculum/skill-map/maths-prior-knowledge-links.json (proposed by an AI curriculum
 *     researcher, checked by a separate AI reviewer; NOT teacher-approved).
 *
 * Nothing here is read by the app, imported into a database or shown to anyone. Every link keeps
 * its source and verification label, so a proposed link can never pass for an approved one.
 */
import { readdirSync, readFileSync } from "node:fs";
import { z } from "zod";
import { readTopicMap, type TopicMap } from "./topic-map";

export const MAP_FILE = "data/curriculum/skill-map/maths-skill-map.json";
export const PRIOR_LINKS_FILE = "data/curriculum/skill-map/maths-prior-knowledge-links.json";
/** Grades 1-3: the ATP "PREVIOUS KNOWLEDGE" rows (explicit curriculum, MIF1.1). */
export const FOUNDATION_PRIOR_FILE = "data/curriculum/skill-map/maths-previous-knowledge-g1-3.json";
/** Prerequisites inferred from CAPS teaching guidelines: NOT curriculum prerequisites (MIF1.1). */
export const INFERRED_FILE = "data/curriculum/skill-map/maths-inferred-prerequisites.json";
export const DIFFICULTY_FILE = "data/curriculum/difficulties/maths-difficulty-registry.json";
export const DIAGNOSTIC_FILE = "data/diagnostics/grade6_fractions.json";
const DIR = "data/curriculum";
export const GRADES = [1, 2, 3, 4, 5, 6, 7] as const;

// ---------- Inputs ----------

const Fit = z.enum(["same", "part", "related"]);
export const PriorLinksSchema = z.object({
  note: z.string().min(1),
  proposedBy: z.string().min(1),
  reviewedBy: z.string().min(1),
  verification: z.literal("ai-proposed-not-teacher-reviewed"),
  statements: z.array(
    z.object({
      topicCode: z.string().min(1),
      index: z.number().int().min(0),
      text: z.string().min(1),
      matches: z.array(
        z.object({ objectiveCode: z.string().min(1), fit: Fit, why: z.string().min(5) }),
      ),
      noMatchReason: z.string().min(3).nullable(),
    }),
  ),
});
export type PriorLinks = z.infer<typeof PriorLinksSchema>;

const Match = z.object({ objectiveCode: z.string().min(1), fit: Fit, why: z.string().min(5) });
/** Grade 1-3 rows attach to a two-week column of a term, not to a topic. */
export const FoundationPriorSchema = z.object({
  note: z.string().min(1),
  basis: z.literal("explicit-curriculum"),
  sources: z.array(z.string()).min(3),
  proposedBy: z.string().min(1),
  reviewedBy: z.string().min(1),
  verification: z.literal("ai-proposed-not-teacher-reviewed"),
  statements: z.array(
    z.object({
      grade: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      term: z.number().int().min(1).max(4),
      atpPage: z.number().int().min(1),
      attachesTo: z.object({
        kind: z.literal("term"),
        topicCodes: z.array(z.string()).length(0),
        weekColumn: z.string().min(4),
        topicsTaughtInTheseWeeks: z.array(z.string()),
        layoutNote: z.string().optional(),
      }),
      index: z.number().int().min(0),
      column: z.number().int().min(0),
      text: z.string().min(1),
      transcriptionNote: z.string().optional(),
      matches: z.array(Match),
      noMatchReason: z.string().min(3).nullable(),
    }),
  ),
});
export type FoundationPrior = z.infer<typeof FoundationPriorSchema>;

export const InferredSchema = z.object({
  note: z.string().min(1),
  basis: z.literal("inferred-pedagogical"),
  source: z.string().min(1),
  proposedBy: z.string().min(1),
  verification: z.literal("ai-proposed-not-teacher-reviewed"),
  links: z.array(
    z.object({
      objectiveCode: z.string().min(1),
      requires: z.string().min(1),
      capsQuote: z.string().min(10),
      capsPage: z.string().regex(/^FP p\.\d+$/),
      why: z.string().min(10),
      /** How far the link goes beyond its quote (MIF1.1 curriculum review). */
      interpretation: z.string().min(10),
      confidence: z.enum(["low", "medium", "high"]),
    }),
  ),
});
export type Inferred = z.infer<typeof InferredSchema>;

const DiagnosticSkill = z.object({
  code: z.string(),
  kind: z.string(),
  gradeLabel: z.string(),
  name: z.string(),
  objectiveCodes: z.array(z.string()),
  earlier: z.array(z.string()),
  learnAfter: z.array(z.string()),
});
const Diagnostics = z.object({
  curriculumVersion: z.string(),
  skills: z.array(DiagnosticSkill),
  misconceptions: z.array(z.object({ code: z.string(), name: z.string() })),
});

const TemplateFile = z.object({
  curriculumVersion: z.string(),
  questions: z.array(z.object({ objectiveCode: z.string(), templateKey: z.string() })),
  activities: z.array(z.object({ objectiveCode: z.string(), why: z.string() })),
  later: z.array(z.object({ objectiveCode: z.string(), why: z.string() })),
});

export const DifficultyRegistrySchema = z.object({
  registryVersion: z.string().min(1),
  status: z.literal("draft"),
  note: z.string().min(1),
  idRules: z.array(z.string().min(1)).min(1),
  prefixes: z.array(
    z.object({
      prefix: z.string().regex(/^[A-Z]{2,4}$/),
      family: z.string().min(1),
      inUse: z.boolean(),
    }),
  ),
  difficulties: z.array(
    z.object({
      id: z.string().regex(/^[A-Z]{2,4}-\d{3}$/),
      title: z.object({ en: z.string().min(1), af: z.string().min(1) }),
      status: z.enum(["draft", "in_review", "approved", "retired"]),
      replacedBy: z.string().nullable(),
      diagnosticSkills: z.array(z.string()),
      mixUpCodes: z.array(z.string()),
      mtlLessons: z.array(z.string()),
      source: z.string().min(1),
    }),
  ),
  mixUpCodesWithoutDifficulty: z.array(z.object({ code: z.string(), why: z.string().min(5) })),
});
export type DifficultyRegistry = z.infer<typeof DifficultyRegistrySchema>;

export function readPriorLinks(path = PRIOR_LINKS_FILE): PriorLinks {
  return PriorLinksSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

export function readFoundationPrior(path = FOUNDATION_PRIOR_FILE): FoundationPrior {
  return FoundationPriorSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

export function readInferred(path = INFERRED_FILE): Inferred {
  return InferredSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}
export function readDifficultyRegistry(path = DIFFICULTY_FILE): DifficultyRegistry {
  return DifficultyRegistrySchema.parse(JSON.parse(readFileSync(path, "utf8")));
}
export function readDiagnostics(path = DIAGNOSTIC_FILE) {
  return Diagnostics.parse(JSON.parse(readFileSync(path, "utf8")));
}

function fileFor(grade: number, suffix: string): string {
  const name = readdirSync(DIR).find(
    (f) => f.startsWith(`grade${grade}_maths_`) && f.endsWith(suffix),
  );
  if (!name) throw new Error(`No Grade ${grade} maths file ending ${suffix}`);
  return `${DIR}/${name}`;
}
export const topicMapFile = (grade: number) => fileFor(grade, "_topic_map.xlsx");
export const templateFile = (grade: number) => `${DIR}/grade${grade}_maths_question_templates.json`;

// ---------- Output ----------

export type MapObjective = {
  code: string;
  topicCode: string;
  grade: number;
  term: number;
  concept: string;
  text: string;
  page: number;
  /** How the app practises it today (from the question-template links). */
  practice:
    | { kind: "questions"; templateKeys: string[] }
    | { kind: "activity"; why: string }
    | { kind: "later"; why: string };
  diagnosticSkills: string[];
  difficultyIds: string[];
};

export type MapTopic = {
  code: string;
  grade: number;
  term: number;
  kind: string;
  title: string;
  atpPages: string;
  priorKnowledge: { index: number; text: string; page: number }[];
};

/**
 * Every link says where it came from and how far it has been checked. `basis` keeps explicit
 * curriculum prerequisites (printed in an ATP) apart from inferred pedagogical ones (our reading
 * of CAPS teaching guidance) and from the existing diagnostic file's links.
 */
export type MapLink =
  | {
      kind: "atp-prior-knowledge";
      basis: "explicit-curriculum";
      topicCode: string;
      priorIndex: number;
      requires: string;
      fit: z.infer<typeof Fit>;
      why: string;
      verification: "ai-proposed-not-teacher-reviewed";
    }
  | {
      /** Grades 1-3: a PREVIOUS KNOWLEDGE statement of a term's two-week column. */
      kind: "atp-previous-knowledge";
      basis: "explicit-curriculum";
      grade: number;
      term: number;
      weekColumn: string;
      priorIndex: number;
      requires: string;
      fit: z.infer<typeof Fit>;
      why: string;
      verification: "ai-proposed-not-teacher-reviewed";
    }
  | {
      kind: "inferred-from-caps-guidance";
      basis: "inferred-pedagogical";
      objectiveCode: string;
      requires: string;
      capsQuote: string;
      capsPage: string;
      why: string;
      verification: "ai-proposed-not-teacher-reviewed";
    }
  | {
      kind: "diagnostic-earlier" | "diagnostic-learn-after";
      basis: "existing-diagnostic";
      skill: string;
      requiresSkill: string;
      verification: "existing-draft-not-teacher-reviewed";
    };

export type MathsSkillMap = {
  mapVersion: string;
  status: "draft";
  note: string;
  curriculumVersion: string;
  builtFrom: string[];
  grades: {
    grade: number;
    document: string;
    documentVersion: string;
    file: string;
    topics: number;
    objectives: number;
    priorKnowledgeStatements: number;
  }[];
  topics: MapTopic[];
  objectives: MapObjective[];
  skills: {
    code: string;
    kind: string;
    name: string;
    objectiveCodes: string[];
    difficultyIds: string[];
  }[];
  links: MapLink[];
  unmatchedPriorKnowledge: { topicCode: string; index: number; text: string; reason: string }[];
  /** Grades 1-3 statements with no earlier objective (mostly Grade R knowledge). */
  unmatchedFoundationPrior: {
    grade: number;
    term: number;
    weekColumn: string;
    index: number;
    text: string;
    reason: string;
  }[];
  summary: {
    objectives: number;
    objectivesWithPrerequisite: number;
    priorKnowledgeStatements: number;
    priorKnowledgeMatched: number;
    priorKnowledgeUnmatched: number;
    foundationStatements: number;
    foundationMatched: number;
    foundationUnmatched: number;
    inferredLinks: number;
    foundationPhaseNote: string;
  };
};

export const MAP_VERSION = "MIF1.1-maths-skill-map-2";

export async function buildMathsSkillMap(): Promise<MathsSkillMap> {
  const maps: TopicMap[] = [];
  for (const g of GRADES) maps.push(await readTopicMap(topicMapFile(g)));
  const diagnostics = readDiagnostics();
  const registry = readDifficultyRegistry();
  const prior = readPriorLinks();
  const foundation = readFoundationPrior();
  const inferred = readInferred();

  const versions = new Set(maps.map((m) => m.source.curriculum_version));
  if (versions.size !== 1) throw new Error(`Mixed curriculum versions: ${[...versions]}`);
  const curriculumVersion = [...versions][0];

  const topics: MapTopic[] = [];
  const objectives: MapObjective[] = [];
  for (const m of maps) {
    const grade = m.source.grade;
    const tf = TemplateFile.parse(JSON.parse(readFileSync(templateFile(grade), "utf8")));
    for (const t of m.topics) {
      topics.push({
        code: t.code,
        grade,
        term: t.term,
        kind: t.kind,
        title: t.title,
        atpPages: t.atpPages,
        priorKnowledge: m.priorKnowledge
          .filter((p) => p.topicCode === t.code)
          .map((p, index) => ({ index, text: p.text, page: p.page })),
      });
    }
    const termOf = new Map(m.topics.map((t) => [t.code, t.term]));
    for (const o of m.objectives) {
      const keys = [
        ...new Set(
          tf.questions.filter((q) => q.objectiveCode === o.code).map((q) => q.templateKey),
        ),
      ];
      const activity = tf.activities.find((a) => a.objectiveCode === o.code);
      const later = tf.later.find((l) => l.objectiveCode === o.code);
      const practice: MapObjective["practice"] = keys.length
        ? { kind: "questions", templateKeys: keys }
        : activity
          ? { kind: "activity", why: activity.why }
          : later
            ? { kind: "later", why: later.why }
            : (() => {
                throw new Error(`${o.code} has no practice link`);
              })();
      const dSkills = diagnostics.skills.filter((s) => s.objectiveCodes.includes(o.code));
      const dCodes = dSkills.map((s) => s.code);
      objectives.push({
        code: o.code,
        topicCode: o.topicCode,
        grade,
        term: termOf.get(o.topicCode)!,
        concept: o.concept,
        text: o.text,
        page: o.page,
        practice,
        diagnosticSkills: dCodes,
        difficultyIds: registry.difficulties
          .filter((d) => d.diagnosticSkills.some((c) => dCodes.includes(c)))
          .map((d) => d.id),
      });
    }
  }

  const skills = diagnostics.skills.map((s) => ({
    code: s.code,
    kind: s.kind,
    name: s.name,
    objectiveCodes: s.objectiveCodes,
    difficultyIds: registry.difficulties
      .filter((d) => d.diagnosticSkills.includes(s.code))
      .map((d) => d.id),
  }));

  const links: MapLink[] = [];
  const unmatchedPriorKnowledge: MathsSkillMap["unmatchedPriorKnowledge"] = [];
  for (const st of prior.statements) {
    for (const mt of st.matches) {
      links.push({
        kind: "atp-prior-knowledge",
        basis: "explicit-curriculum",
        topicCode: st.topicCode,
        priorIndex: st.index,
        requires: mt.objectiveCode,
        fit: mt.fit,
        why: mt.why,
        verification: prior.verification,
      });
    }
    if (st.matches.length === 0) {
      unmatchedPriorKnowledge.push({
        topicCode: st.topicCode,
        index: st.index,
        text: st.text,
        reason: st.noMatchReason ?? "",
      });
    }
  }
  const unmatchedFoundationPrior: MathsSkillMap["unmatchedFoundationPrior"] = [];
  for (const st of foundation.statements) {
    for (const mt of st.matches)
      links.push({
        kind: "atp-previous-knowledge",
        basis: "explicit-curriculum",
        grade: st.grade,
        term: st.term,
        weekColumn: st.attachesTo.weekColumn,
        priorIndex: st.index,
        requires: mt.objectiveCode,
        fit: mt.fit,
        why: mt.why,
        verification: foundation.verification,
      });
    if (st.matches.length === 0)
      unmatchedFoundationPrior.push({
        grade: st.grade,
        term: st.term,
        weekColumn: st.attachesTo.weekColumn,
        index: st.index,
        text: st.text,
        reason: st.noMatchReason ?? "",
      });
  }
  for (const l of inferred.links)
    links.push({
      kind: "inferred-from-caps-guidance",
      basis: "inferred-pedagogical",
      ...l,
      verification: inferred.verification,
    });
  for (const s of diagnostics.skills) {
    for (const e of s.earlier)
      links.push({
        kind: "diagnostic-earlier",
        basis: "existing-diagnostic",
        skill: s.code,
        requiresSkill: e,
        verification: "existing-draft-not-teacher-reviewed",
      });
    for (const e of s.learnAfter)
      links.push({
        kind: "diagnostic-learn-after",
        basis: "existing-diagnostic",
        skill: s.code,
        requiresSkill: e,
        verification: "existing-draft-not-teacher-reviewed",
      });
  }

  const withPrereq = new Set<string>();
  const topicOf = new Map(objectives.map((o) => [o.code, o.topicCode]));
  const prTopics = new Set(
    links.filter((l) => l.kind === "atp-prior-knowledge").map((l) => l.topicCode),
  );
  for (const o of objectives) if (prTopics.has(topicOf.get(o.code)!)) withPrereq.add(o.code);
  for (const l of links)
    if (l.kind === "inferred-from-caps-guidance") withPrereq.add(l.objectiveCode);
  for (const s of diagnostics.skills)
    if (s.earlier.length || s.learnAfter.length) s.objectiveCodes.forEach((c) => withPrereq.add(c));
  const statements = topics.reduce((n, t) => n + t.priorKnowledge.length, 0);

  return {
    mapVersion: MAP_VERSION,
    status: "draft",
    note: "Built by scripts/curriculum/build-maths-skill-map.ts from existing data; do not edit by hand. Draft: no link here is teacher-approved. Each link carries its source and verification label. Not read by the app. curriculumVersion is the name of the app's curriculum version, not the documents: each grade's ATP is in grades[].documentVersion (2023/24 for Grades 1-3, 6 and 7; 2026 for Grades 4 and 5; see caps-atp-discrepancies.json D-22).",
    curriculumVersion,
    builtFrom: [
      ...GRADES.map(topicMapFile),
      ...GRADES.map(templateFile),
      DIAGNOSTIC_FILE,
      DIFFICULTY_FILE,
      PRIOR_LINKS_FILE,
      FOUNDATION_PRIOR_FILE,
      INFERRED_FILE,
    ],
    grades: maps.map((m) => ({
      grade: m.source.grade,
      document: m.source.main_document_title,
      documentVersion: m.source.main_document_version,
      file: m.source.main_document_file ?? "",
      topics: m.topics.length,
      objectives: m.objectives.length,
      // Grades 4-7: the topic map's prerequisite rows; Grades 1-3: the imported PREVIOUS KNOWLEDGE rows.
      priorKnowledgeStatements:
        m.priorKnowledge.length +
        foundation.statements.filter((s) => s.grade === m.source.grade).length,
    })),
    topics,
    objectives,
    skills,
    links,
    unmatchedPriorKnowledge,
    unmatchedFoundationPrior,
    summary: {
      objectives: objectives.length,
      objectivesWithPrerequisite: withPrereq.size,
      priorKnowledgeStatements: statements,
      priorKnowledgeMatched: prior.statements.filter((s) => s.matches.length > 0).length,
      priorKnowledgeUnmatched: unmatchedPriorKnowledge.length,
      foundationStatements: foundation.statements.length,
      foundationMatched: foundation.statements.filter((s) => s.matches.length > 0).length,
      foundationUnmatched: unmatchedFoundationPrior.length,
      inferredLinks: inferred.links.length,
      foundationPhaseNote:
        "Grades 1-3: the ATP PREVIOUS KNOWLEDGE rows (one cell per two-week column of a term, ATP pp.2, 5, 8, 11) are imported word for word as explicit curriculum links (MIF1.1). They attach to a term's week column, not to a topic, so objectivesWithPrerequisite does not count them. Prerequisites inferred from CAPS teaching guidance are separate links with basis inferred-pedagogical. None is teacher-reviewed.",
    },
  };
}

// ---------- Checks ----------

/** Everything wrong with a map. An empty list means it passes. */
export function mapProblems(map: MathsSkillMap): string[] {
  const problems: string[] = [];
  const obj = new Map(map.objectives.map((o) => [o.code, o]));
  const topic = new Map(map.topics.map((t) => [t.code, t]));
  const skill = new Map(map.skills.map((s) => [s.code, s]));
  if (obj.size !== map.objectives.length) problems.push("duplicate objective codes");

  for (const o of map.objectives) {
    if (!topic.has(o.topicCode)) problems.push(`${o.code}: unknown topic ${o.topicCode}`);
    if (!o.code.startsWith(`G${o.grade}-`)) problems.push(`${o.code}: grade mismatch`);
    if (!(o.page > 0)) problems.push(`${o.code}: no ATP page`);
    if (!o.text.trim()) problems.push(`${o.code}: no text`);
  }
  for (const s of map.skills)
    for (const c of s.objectiveCodes)
      if (!obj.has(c)) problems.push(`skill ${s.code}: unknown objective ${c}`);

  // Order of topics inside a grade, for "earlier" checks.
  const order = new Map(map.topics.map((t, i) => [t.code, i]));
  const statements = new Set(
    map.topics.flatMap((t) => t.priorKnowledge.map((p) => `${t.code}#${p.index}`)),
  );
  const seenStatements = new Set<string>();
  for (const l of map.links) {
    if (l.kind === "atp-prior-knowledge") {
      const t = topic.get(l.topicCode);
      const r = obj.get(l.requires);
      seenStatements.add(`${l.topicCode}#${l.priorIndex}`);
      if (!t) {
        problems.push(`link: unknown topic ${l.topicCode}`);
        continue;
      }
      if (!statements.has(`${l.topicCode}#${l.priorIndex}`))
        problems.push(`link: ${l.topicCode} has no prior-knowledge statement ${l.priorIndex}`);
      if (!r) {
        problems.push(`link ${l.topicCode}: unknown objective ${l.requires}`);
        continue;
      }
      const earlier =
        r.grade < t.grade ||
        (r.grade === t.grade && order.get(r.topicCode)! < order.get(t.code)! && r.term <= t.term);
      if (!earlier)
        problems.push(`link ${l.topicCode} -> ${l.requires}: required objective is not earlier`);
    } else if (l.kind === "atp-previous-knowledge") {
      const r = obj.get(l.requires);
      if (!r) {
        problems.push(`link G${l.grade} T${l.term}: unknown objective ${l.requires}`);
        continue;
      }
      if (!(l.grade <= 3))
        problems.push(`link ${l.requires}: previous-knowledge row outside Grades 1-3`);
      if (!(r.grade < l.grade || (r.grade === l.grade && r.term < l.term)))
        problems.push(
          `link G${l.grade} T${l.term} -> ${l.requires}: required objective is not from an earlier grade or term`,
        );
    } else if (l.kind === "inferred-from-caps-guidance") {
      const o = obj.get(l.objectiveCode);
      const r = obj.get(l.requires);
      if (!o || !r) {
        problems.push(`inferred link ${l.objectiveCode} -> ${l.requires}: unknown objective`);
        continue;
      }
      const earlier =
        r.grade < o.grade ||
        (r.grade === o.grade &&
          (r.term < o.term ||
            (r.term === o.term && order.get(r.topicCode)! < order.get(o.topicCode)!)));
      if (!earlier)
        problems.push(
          `inferred link ${l.objectiveCode} -> ${l.requires}: required objective is not earlier`,
        );
    } else {
      if (!skill.has(l.skill)) problems.push(`link: unknown skill ${l.skill}`);
      if (!skill.has(l.requiresSkill)) problems.push(`link: unknown skill ${l.requiresSkill}`);
    }
  }
  for (const u of map.unmatchedPriorKnowledge) seenStatements.add(`${u.topicCode}#${u.index}`);
  for (const s of statements)
    if (!seenStatements.has(s)) problems.push(`prior-knowledge statement ${s} not reviewed`);

  for (const c of findCycles(map)) problems.push(`cycle: ${c.join(" -> ")}`);
  return problems;
}

/** Cycles in the requires-graph (objectives, via topics, and skills). */
export function findCycles(map: MathsSkillMap): string[][] {
  const edges = new Map<string, Set<string>>();
  const add = (a: string, b: string) => {
    if (!edges.has(a)) edges.set(a, new Set());
    edges.get(a)!.add(b);
  };
  const byTopic = new Map<string, string[]>();
  for (const o of map.objectives) {
    if (!byTopic.has(o.topicCode)) byTopic.set(o.topicCode, []);
    byTopic.get(o.topicCode)!.push(o.code);
  }
  for (const l of map.links) {
    if (l.kind === "atp-prior-knowledge")
      for (const o of byTopic.get(l.topicCode) ?? []) add(`obj:${o}`, `obj:${l.requires}`);
    else if (l.kind === "inferred-from-caps-guidance")
      add(`obj:${l.objectiveCode}`, `obj:${l.requires}`);
    else if (l.kind === "atp-previous-knowledge")
      continue; // a term column; earlier-only is checked above
    else add(`skill:${l.skill}`, `skill:${l.requiresSkill}`);
  }
  const cycles: string[][] = [];
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const visit = (n: string) => {
    state.set(n, 1);
    stack.push(n);
    for (const m of edges.get(n) ?? []) {
      if (state.get(m) === 1) cycles.push([...stack.slice(stack.indexOf(m)), m]);
      else if (!state.has(m)) visit(m);
    }
    stack.pop();
    state.set(n, 2);
  };
  for (const n of edges.keys()) if (!state.has(n)) visit(n);
  return cycles;
}

/** Checks of the difficulty registry against the diagnostic file and the MTL reference. */
export function registryProblems(
  reg: DifficultyRegistry,
  diagnostics: ReturnType<typeof readDiagnostics>,
  mtl: { id: string; diagnosticCodes: string[] }[],
): string[] {
  const problems: string[] = [];
  const ids = reg.difficulties.map((d) => d.id);
  if (new Set(ids).size !== ids.length) problems.push("duplicate difficulty IDs");
  const prefixes = new Map(reg.prefixes.map((p) => [p.prefix, p]));
  const skillCodes = new Set(diagnostics.skills.map((s) => s.code));
  const mixUps = new Set(diagnostics.misconceptions.map((m) => m.code));
  for (const d of reg.difficulties) {
    const p = prefixes.get(d.id.split("-")[0]);
    if (!p) problems.push(`${d.id}: prefix not registered`);
    else if (!p.inUse) problems.push(`${d.id}: prefix marked not in use`);
    if (d.status === "retired" && !d.replacedBy)
      problems.push(`${d.id}: retired with no successor`);
    if (d.replacedBy && !ids.includes(d.replacedBy))
      problems.push(`${d.id}: unknown successor ${d.replacedBy}`);
    if (d.status === "approved")
      problems.push(`${d.id}: approved in MIF1 (only a teacher approves)`);
    for (const s of d.diagnosticSkills)
      if (!skillCodes.has(s)) problems.push(`${d.id}: unknown diagnostic skill ${s}`);
    for (const c of d.mixUpCodes)
      if (!mixUps.has(c)) problems.push(`${d.id}: unknown mix-up code ${c}`);
    const m = mtl.find((x) => x.id === d.id);
    if (!m) problems.push(`${d.id}: not an MTL difficulty`);
    else if ([...m.diagnosticCodes].sort().join() !== [...d.diagnosticSkills].sort().join())
      problems.push(`${d.id}: diagnostic skills differ from the MTL reference`);
  }
  for (const m of mtl) if (!ids.includes(m.id)) problems.push(`MTL ${m.id} missing from registry`);
  const covered = new Set([
    ...reg.difficulties.flatMap((d) => d.mixUpCodes),
    ...reg.mixUpCodesWithoutDifficulty.map((m) => m.code),
  ]);
  for (const c of mixUps) if (!covered.has(c)) problems.push(`mix-up ${c} not accounted for`);
  for (const p of reg.prefixes)
    if (p.inUse && !ids.some((i) => i.startsWith(`${p.prefix}-`)))
      problems.push(`prefix ${p.prefix} marked in use but has no IDs`);
  return problems;
}
