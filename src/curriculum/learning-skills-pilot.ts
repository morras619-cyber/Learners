/**
 * CRA6 compatibility pilot (founder approval to PREPARE, 17 December 2026): permanent learning-skill
 * keys for the existing fraction diagnostic skills, and their proposed links. Proposed only: this
 * file is never imported into a database by any code. Approval happens later, row by row, through
 * the database's own rules (CRA5E release candidate).
 *
 * The checks here mirror the database CHECK constraints, so a proposal that passes them can later
 * be entered without a refusal.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";

export const PILOT_FILE = "data/curriculum/learning-skills/fractions-pilot.json";

/** Same rule as the database CHECK "learning_skills_key_check". */
export const SKILL_KEY = /^[a-z]+(\.[a-z][a-z_]*)+$/;
/** Same rule as "learning_skills_subject_check". */
const SUBJECT = /^[A-Z]{2,8}$/;

const Skill = z.object({
  skillKey: z.string().regex(SKILL_KEY),
  subjectCode: z.string().regex(SUBJECT),
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  status: z.literal("proposed"),
  fromDiagnosticSkill: z.string().min(1),
});

const Relation = z.enum(["same_skill", "narrower", "broader", "overlaps"]);
const Link = z.discriminatedUnion("sourceKind", [
  z.object({
    skillKey: z.string(),
    sourceKind: z.literal("diagnostic_skill"),
    diagnosticCode: z.string().min(1),
    relation: Relation,
    verification: z.literal("proposed"),
    why: z.string().min(10),
  }),
  z.object({
    skillKey: z.string(),
    sourceKind: z.literal("objective"),
    objectiveCode: z.string().min(1),
    relation: Relation,
    verification: z.literal("proposed"),
    why: z.string().min(10),
  }),
]);

export const PilotSchema = z.object({
  note: z.string(),
  pilotVersion: z.string(),
  curriculumVersion: z.string(),
  diagnosticFile: z.string(),
  skills: z.array(Skill).min(1),
  links: z.array(Link).min(1),
  mtlReference: z.object({
    note: z.string(),
    sourceCommit: z.string(),
    sourceVersion: z.string(),
    difficulties: z.array(
      z.object({
        id: z.string().regex(/^FR-\d{3}$/),
        diagnosticCodes: z.array(z.string()),
      }),
    ),
  }),
});
export type Pilot = z.infer<typeof PilotSchema>;

export function readPilot(path = PILOT_FILE): Pilot {
  return PilotSchema.parse(JSON.parse(readFileSync(path, "utf8")));
}

/** Problems that would make the proposal unusable; empty when it is consistent. */
export function pilotProblems(p: Pilot): string[] {
  const problems: string[] = [];
  const keys = new Set<string>();
  const fromCode = new Map<string, string>();
  for (const s of p.skills) {
    if (keys.has(s.skillKey)) problems.push(`duplicate skill key ${s.skillKey}`);
    keys.add(s.skillKey);
    if (fromCode.has(s.fromDiagnosticSkill))
      problems.push(`${s.fromDiagnosticSkill} gives two learning skills`);
    fromCode.set(s.fromDiagnosticSkill, s.skillKey);
  }
  const seen = new Set<string>();
  for (const l of p.links) {
    if (!keys.has(l.skillKey)) problems.push(`link to unknown skill ${l.skillKey}`);
    const source = l.sourceKind === "objective" ? l.objectiveCode : l.diagnosticCode;
    const id = `${l.skillKey}|${l.sourceKind}|${source}`;
    if (seen.has(id)) problems.push(`duplicate link ${id}`);
    seen.add(id);
    if (l.sourceKind === "diagnostic_skill" && fromCode.get(l.diagnosticCode) !== l.skillKey)
      problems.push(`${l.diagnosticCode} is linked to ${l.skillKey}, not its own skill`);
  }
  for (const d of p.mtlReference.difficulties)
    for (const code of d.diagnosticCodes)
      if (!fromCode.has(code)) problems.push(`MTL ${d.id}: ${code} has no learning skill`);
  return problems;
}

/** Resolve a diagnostic code (an alias, e.g. "FR6-ADDSUB") to its permanent learning-skill key. */
export function learningSkillFor(p: Pilot, diagnosticCode: string): string | null {
  return p.skills.find((s) => s.fromDiagnosticSkill === diagnosticCode)?.skillKey ?? null;
}
