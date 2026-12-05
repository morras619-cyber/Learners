/**
 * Loads hand-written tap questions (data/questions/<subject>/gradeN.json) into the questions
 * table. Same safety rules as the other content imports:
 *  - the file must pass every check in formats.ts (both languages, same shape, real keys...);
 *  - every question is linked to a real objective of the file's subject and grade;
 *  - new questions start as "draft"; existing ones keep their status;
 *  - a stored question is never changed: if the file differs, the whole import is refused
 *    (a correction becomes a new question through review, so nobody's history changes).
 */
import { readFileSync } from "node:fs";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { sameJson } from "@/practice/import-templates";
import {
  DB_TYPE,
  fileProblems,
  markKey,
  rightAnswer,
  QuestionFileSchema,
  type QuestionDef,
  type QuestionFile,
} from "./formats";

export class QuestionImportError extends Error {}

export function parseQuestionFile(json: unknown): QuestionFile {
  const r = QuestionFileSchema.safeParse(json);
  if (!r.success) {
    const first = r.error.issues
      .slice(0, 5)
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new QuestionImportError(`Not a question file: ${first}`);
  }
  const problems = fileProblems(r.data);
  if (problems.length) {
    throw new QuestionImportError(`Question file refused:\n- ${problems.join("\n- ")}`);
  }
  return r.data;
}

export function readQuestionFile(path: string) {
  return parseQuestionFile(JSON.parse(readFileSync(path, "utf8")));
}

/** What is stored per question: the whole marking plan, with the parent text of its mix-ups. */
export type StoredContent = Omit<QuestionDef, "id" | "objective"> & {
  mixUpText?: Record<string, { en: string; af: string }>;
};

export function storedContent(q: QuestionDef, file: QuestionFile): StoredContent {
  const rest: Partial<QuestionDef> & Omit<QuestionDef, "id" | "objective"> = { ...q };
  delete rest.id;
  delete rest.objective;
  const codes = [...new Set(Object.values(q.mixUps ?? {}))].sort();
  return {
    ...rest,
    ...(codes.length > 0 && {
      mixUpText: Object.fromEntries(codes.map((c) => [c, file.mixUps[c]])),
    }),
  };
}

/** The question as written in the file, from what is stored (for marking and showing). */
export function fromStored(id: string, objective: string, content: unknown): QuestionDef {
  const rest = { ...(content as StoredContent) };
  delete rest.mixUpText;
  return { id, objective, ...rest };
}

export async function importQuestionFile(db: Db, file: QuestionFile) {
  return db.$transaction(async (tx) => {
    const version = await tx.curriculumVersion.findUnique({
      where: { name: file.curriculumVersion },
    });
    if (!version) {
      throw new QuestionImportError(`Curriculum version ${file.curriculumVersion} not loaded.`);
    }
    const codes = [
      ...new Set([
        ...file.questions.map((q) => q.objective),
        ...file.classroomOnly.map((c) => c.objective),
      ]),
    ];
    const objectives = await tx.objective.findMany({
      where: { curriculumVersionId: version.id, code: { in: codes } },
      select: {
        id: true,
        code: true,
        topic: {
          select: { grade: { select: { number: true } }, subject: { select: { code: true } } },
        },
      },
    });
    const byCode = new Map(objectives.map((o) => [o.code, o]));
    for (const code of codes) {
      const o = byCode.get(code);
      if (!o) throw new QuestionImportError(`Unknown objective ${code}.`);
      if (o.topic.subject.code !== file.subject || o.topic.grade.number !== file.grade) {
        throw new QuestionImportError(
          `${code} is not a ${file.subject} Grade ${file.grade} objective.`,
        );
      }
    }

    let created = 0;
    const conflicts: string[] = [];
    for (const q of file.questions) {
      const objective = byCode.get(q.objective)!;
      const content = storedContent(q, file);
      const existing = await tx.question.findUnique({ where: { authoredKey: q.id } });
      if (existing) {
        if (existing.objectiveId !== objective.id || !sameJson(existing.content, content)) {
          conflicts.push(q.id);
        }
        continue;
      }
      await tx.question.create({
        data: {
          objectiveId: objective.id,
          type: DB_TYPE[q.format],
          source: "authored",
          authoredKey: q.id,
          // Readable copies for the admin pages; marking always uses `content`.
          prompt: q.en.prompt,
          hint: q.en.hint,
          answer: rightAnswer(markKey(q)),
          content: content as unknown as Prisma.InputJsonValue,
        },
      });
      created++;
    }
    if (conflicts.length) {
      throw new QuestionImportError(
        `Import refused: ${conflicts.join(", ")} differ from the stored questions. ` +
          "Stored questions are never changed by an import: add a new question instead.",
      );
    }
    return { created };
  });
}
