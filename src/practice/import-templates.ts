/**
 * Loads the question-template links (data/curriculum/*_question_templates.json) into the
 * questions table. Same safety rules as the curriculum import:
 *  - new questions start as "draft";
 *  - existing ones keep their status;
 *  - if the settings of an existing question differ, the whole import is refused.
 *
 * Exception (founder, 10 December 2026): on a development or preview database the seed passes
 * `updateDrafts`, and a changed question that is still a draft is updated in place (and listed in
 * the result) instead of refused. Production never passes it, and reviewed content is never
 * changed this way.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { checkTemplateParams, TEMPLATES, isTemplateKey } from "./templates";

/** A whole file is imported in one transaction. Over a network database (the hosted preview)
 * a large file takes far longer than Prisma's 5-second default, so allow up to 5 minutes. */
const BIG_IMPORT_TX = { timeout: 300_000, maxWait: 10_000 };

const FileSchema = z.object({
  curriculumVersion: z.string().min(1),
  note: z.string().optional(),
  questions: z.array(
    z.object({
      objectiveCode: z.string().min(1),
      templateKey: z.string().min(1),
      type: z.enum(["numeric", "multiple_choice"]),
      params: z.record(z.string(), z.unknown()),
      basis: z.string().min(10),
    }),
  ),
  /**
   * Objectives the child does away from the screen (writing, measuring with real things...):
   * these become "try this at home" cards later, never marked questions.
   */
  activities: z
    .array(z.object({ objectiveCode: z.string().min(1), why: z.string().min(10) }))
    .default([]),
  /** Objectives that need hand-written (authored) questions, still to come. */
  later: z
    .array(z.object({ objectiveCode: z.string().min(1), why: z.string().min(10) }))
    .default([]),
});

export class TemplateImportError extends Error {}

/** Outside production only: update changed draft rows instead of refusing the import. */
export type ImportOptions = { updateDrafts?: boolean };

export function readTemplateFile(path: string) {
  const parsed = FileSchema.parse(JSON.parse(readFileSync(path, "utf8")));
  // An objective is either quizzed, an activity, or waiting: never two of these at once.
  const quizzed = new Set(parsed.questions.map((q) => q.objectiveCode));
  const seen = new Set<string>();
  for (const e of [...parsed.activities, ...parsed.later]) {
    if (quizzed.has(e.objectiveCode) || seen.has(e.objectiveCode)) {
      throw new TemplateImportError(`${e.objectiveCode} is listed more than once.`);
    }
    seen.add(e.objectiveCode);
  }
  const links = new Set<string>();
  for (const q of parsed.questions) {
    // The same template twice for one objective could never be re-imported safely.
    const link = `${q.objectiveCode} ${q.templateKey}`;
    if (links.has(link)) throw new TemplateImportError(`${link} is listed more than once.`);
    links.add(link);
    if (!isTemplateKey(q.templateKey)) {
      throw new TemplateImportError(`${q.objectiveCode}: unknown template "${q.templateKey}".`);
    }
    if (TEMPLATES[q.templateKey].type !== q.type) {
      throw new TemplateImportError(
        `${q.objectiveCode}: ${q.templateKey} is ${TEMPLATES[q.templateKey].type}.`,
      );
    }
    const check = checkTemplateParams(q.templateKey, q.params);
    if (!check.ok)
      throw new TemplateImportError(`${q.objectiveCode}: bad settings: ${check.error}`);
  }
  return parsed;
}

/** Same JSON value, ignoring the order of keys (the database stores keys in its own order). */
export function sameJson(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) || Array.isArray(b)) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((x, i) => sameJson(x, b[i]))
    );
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    return (
      sameJson(ka, kb) &&
      ka.every((k) =>
        sameJson((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
      )
    );
  }
  return a === b;
}

export async function importQuestionTemplates(
  db: Db,
  file: ReturnType<typeof readTemplateFile>,
  opts: ImportOptions = {},
) {
  return db.$transaction(async (tx) => {
    const version = await tx.curriculumVersion.findUnique({
      where: { name: file.curriculumVersion },
    });
    if (!version)
      throw new TemplateImportError(`Curriculum version ${file.curriculumVersion} not loaded.`);
    let created = 0;
    const updated: string[] = [];
    const conflicts: string[] = [];
    for (const q of file.questions) {
      const objective = await tx.objective.findUnique({
        where: {
          curriculumVersionId_code: { curriculumVersionId: version.id, code: q.objectiveCode },
        },
      });
      if (!objective) throw new TemplateImportError(`Unknown objective ${q.objectiveCode}.`);
      const existing = await tx.question.findFirst({
        where: { objectiveId: objective.id, source: "template", templateKey: q.templateKey },
      });
      const params = { ...q.params, basis: q.basis } as Prisma.InputJsonValue;
      if (existing) {
        if (sameJson(existing.params, params) && existing.type === q.type) continue;
        if (opts.updateDrafts && existing.status === "draft") {
          await tx.question.update({ where: { id: existing.id }, data: { params, type: q.type } });
          updated.push(`${q.objectiveCode} ${q.templateKey}`);
        } else if (!sameJson(existing.params, params)) {
          conflicts.push(`${q.objectiveCode} ${q.templateKey}`);
        }
        continue;
      }
      await tx.question.create({
        data: {
          objectiveId: objective.id,
          type: q.type,
          source: "template",
          templateKey: q.templateKey,
          params,
        },
      });
      created++;
    }
    // Activities and "later" are only recorded in the file for now; check they are real.
    for (const e of [...file.activities, ...file.later]) {
      const found = await tx.objective.findUnique({
        where: {
          curriculumVersionId_code: { curriculumVersionId: version.id, code: e.objectiveCode },
        },
        select: { id: true },
      });
      if (!found) throw new TemplateImportError(`Unknown objective ${e.objectiveCode}.`);
    }
    if (conflicts.length) {
      throw new TemplateImportError(
        `Import refused: settings differ for ${conflicts.join(", ")}. Change them through review.`,
      );
    }
    return { created, updated };
  }, BIG_IMPORT_TX);
}
