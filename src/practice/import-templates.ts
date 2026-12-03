/**
 * Loads the question-template links (data/curriculum/*_question_templates.json) into the
 * questions table. Same safety rules as the curriculum import:
 *  - new questions start as "draft";
 *  - existing ones keep their status;
 *  - if the settings of an existing question differ, the whole import is refused.
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { checkTemplateParams, TEMPLATES, isTemplateKey } from "./templates";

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
});

export class TemplateImportError extends Error {}

export function readTemplateFile(path: string) {
  const parsed = FileSchema.parse(JSON.parse(readFileSync(path, "utf8")));
  for (const q of parsed.questions) {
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

export async function importQuestionTemplates(db: Db, file: ReturnType<typeof readTemplateFile>) {
  return db.$transaction(async (tx) => {
    const version = await tx.curriculumVersion.findUnique({
      where: { name: file.curriculumVersion },
    });
    if (!version)
      throw new TemplateImportError(`Curriculum version ${file.curriculumVersion} not loaded.`);
    let created = 0;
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
        if (!sameJson(existing.params, params)) {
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
    if (conflicts.length) {
      throw new TemplateImportError(
        `Import refused: settings differ for ${conflicts.join(", ")}. Change them through review.`,
      );
    }
    return { created };
  });
}
