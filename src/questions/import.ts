/**
 * Loads hand-written tap questions (data/questions/<subject>/gradeN.json) into the questions
 * table. Same safety rules as the other content imports:
 *  - the file must pass every check in formats.ts (both languages, same shape, real keys...);
 *  - every question is linked to a real objective of the file's subject and grade;
 *  - new questions start as "draft"; existing ones keep their status;
 *  - a stored question keeps how it is marked: if the file changes the format, the answer, the
 *    option keys or the mix-ups, the whole import is refused (that becomes a new question);
 *  - a corrected question gets a new id; the file lists the old id under "superseded" and the
 *    import retires the old (draft) question, keeping its row and answers (13 December 2026);
 *  - only the WORDING of a question that is still "draft" (not yet approved by the founder or
 *    reviewed by a teacher) may be corrected by an import (Stage 27b: official Afrikaans terms). A reviewed question is never
 *    changed.
 */
import { readFileSync } from "node:fs";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { audit } from "@/lib/audit";
import { sameJson } from "@/practice/import-templates";
import {
  DB_TYPE,
  fileProblems,
  markKey,
  rightAnswer,
  QuestionFileSchema,
  type Passage,
  type QuestionDef,
  type QuestionFile,
} from "./formats";

/** A whole file is imported in one transaction. Over a network database (the hosted preview)
 * a large file takes far longer than Prisma's 5-second default, so allow up to 5 minutes. */
const BIG_IMPORT_TX = { timeout: 300_000, maxWait: 10_000 };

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
  /** Reading questions: the passage itself, so a stored question is complete on its own. */
  passageText?: { en: Passage; af: Passage };
  /** Language subjects: the one language the question is in (for "Read to me", Stage 35). */
  ownLanguage?: "en" | "af";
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
    ...(q.passage && { passageText: file.passages[q.passage] }),
    ...(file.language && { ownLanguage: file.language }),
  };
}

/** The question as written in the file, from what is stored (for marking and showing). */
export function fromStored(id: string, objective: string, content: unknown): QuestionDef {
  const rest = { ...(content as StoredContent) };
  delete rest.mixUpText;
  delete rest.passageText;
  delete rest.ownLanguage;
  return { id, objective, ...rest };
}

/** Everything about a question except its wording: how it is marked, and its option keys. */
export function markingPlan(c: StoredContent) {
  const keys = (b: QuestionDef["en"]) => ({
    options: Object.keys(b.options ?? {}).sort(),
    targets: Object.keys(b.targets ?? {}).sort(),
  });
  return {
    format: c.format,
    answer: c.answer,
    accept: c.accept ?? null,
    wordLanguage: c.wordLanguage ?? null,
    mixUps: c.mixUps ?? null,
    mixUpCodes: Object.keys(c.mixUpText ?? {}).sort(),
    en: keys(c.en),
    af: keys(c.af),
  };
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

    // Superseded questions (founder, 13 December 2026): retire the old one so it is never
    // chosen again. Only a "draft" question is retired here; a question a teacher has reviewed
    // is retired by an admin. The row and every answer given to it stay (learning history).
    let retired = 0;
    if (file.superseded.length) {
      const old = await tx.question.findMany({
        where: { authoredKey: { in: file.superseded.map((r) => r.id) } },
        select: {
          id: true,
          authoredKey: true,
          status: true,
          objective: {
            select: {
              topic: {
                select: {
                  grade: { select: { number: true } },
                  subject: { select: { code: true } },
                },
              },
            },
          },
        },
      });
      const oldByKey = new Map(old.map((r) => [r.authoredKey, r]));
      for (const r of file.superseded) {
        const row = oldByKey.get(r.id);
        if (!row || row.status === "retired") continue; // fresh database, or already done
        const topic = row.objective.topic;
        if (topic.subject.code !== file.subject || topic.grade.number !== file.grade) {
          throw new QuestionImportError(
            `${r.id} is not a ${file.subject} Grade ${file.grade} question; it cannot be retired here.`,
          );
        }
        if (row.status !== "draft") {
          throw new QuestionImportError(
            `${r.id} has been reviewed (${row.status}); an admin must retire it, not an import.`,
          );
        }
        await tx.question.update({ where: { id: row.id }, data: { status: "retired" } });
        await audit(tx, {
          action: "content.question_superseded",
          actorType: "system",
          targetType: "question",
          targetId: row.id,
          metadata: { authoredKey: r.id, replacedBy: r.by, why: r.why },
        });
        retired++;
      }
    }

    let created = 0;
    let reworded = 0;
    const conflicts: string[] = [];
    // One read for the whole file, only the columns the comparison needs (Phase 0), instead
    // of one full row per question.
    const stored = await tx.question.findMany({
      where: { authoredKey: { in: file.questions.map((q) => q.id) } },
      select: { id: true, authoredKey: true, objectiveId: true, status: true, content: true },
    });
    const storedByKey = new Map(stored.map((r) => [r.authoredKey, r]));
    for (const q of file.questions) {
      const objective = byCode.get(q.objective)!;
      const content = storedContent(q, file);
      const existing = storedByKey.get(q.id);
      if (existing) {
        if (existing.objectiveId === objective.id && sameJson(existing.content, content)) continue;
        const wordingOnly =
          existing.objectiveId === objective.id &&
          existing.status === "draft" &&
          sameJson(markingPlan(existing.content as unknown as StoredContent), markingPlan(content));
        if (!wordingOnly) {
          conflicts.push(q.id);
          continue;
        }
        await tx.question.update({
          where: { id: existing.id },
          data: {
            prompt: q.en.prompt,
            hint: q.en.hint,
            content: content as unknown as Prisma.InputJsonValue,
          },
        });
        reworded++;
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
          "An import only corrects the wording of a draft question; a reviewed question, or a " +
          "change to how a question is marked, is never changed by an import: add a new question instead.",
      );
    }
    return { created, reworded, retired };
  }, BIG_IMPORT_TX);
}
