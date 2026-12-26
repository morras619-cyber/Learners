/**
 * Loads written-answer questions (Stage 46; data/questions/<subject>/gradeN-written.json) into
 * the questions table. Same safety rules as the tap-question import:
 *  - the file must pass every check in written.ts;
 *  - every question is linked to a real objective of the file's subject and grade;
 *  - new questions start as "draft"; existing ones keep their status;
 *  - a question a teacher has reviewed is never changed by an import, and a draft question keeps
 *    its format and marks (a change there is a new question). A draft's wording, memo and
 *    accepted answers may be corrected: answers already given keep the memo they were marked
 *    with (it is stored with each answer).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { sameJson } from "@/practice/import-templates";
import type { Passage } from "./formats";
import { QuestionImportError, readQuestionFile } from "./import";
import {
  WrittenFileSchema,
  writtenFileProblems,
  type WrittenFile,
  type WrittenQuestion,
} from "./written";

/** A whole file is imported in one transaction. Over a network database (the hosted preview)
 * a large file takes far longer than Prisma's 5-second default, so allow up to 5 minutes. */
const BIG_IMPORT_TX = { timeout: 300_000, maxWait: 10_000 };

export type ParsedWrittenFile = {
  file: WrittenFile;
  /** Every passage the questions may use: the tap file's, then this file's own. */
  passages: Record<string, { en: Passage; af: Passage }>;
};

/** Written-question files, one per subject and grade. */
export function writtenFiles(dir = "data/questions") {
  return readdirSync(/* turbopackIgnore: true */ dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) =>
      readdirSync(/* turbopackIgnore: true */ join(/* turbopackIgnore: true */ dir, d.name))
        .filter((f) => /^grade[1-7]-written\.json$/.test(f))
        .map((f) => join(/* turbopackIgnore: true */ dir, d.name, f)),
    )
    .sort();
}

export function parseWrittenFile(
  json: unknown,
  tapPassages: Record<string, { en: Passage; af: Passage }> = {},
): ParsedWrittenFile {
  const r = WrittenFileSchema.safeParse(json);
  if (!r.success) {
    const first = r.error.issues
      .slice(0, 5)
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new QuestionImportError(`Not a written-question file: ${first}`);
  }
  const problems = writtenFileProblems(r.data, tapPassages);
  if (problems.length) {
    throw new QuestionImportError(`Written-question file refused:\n- ${problems.join("\n- ")}`);
  }
  return { file: r.data, passages: { ...tapPassages, ...r.data.passages } };
}

/** Read a written file, with the passages of the same subject and grade's tap file. */
export function readWrittenFile(path: string): ParsedWrittenFile {
  const tapPath = path.replace(/-written\.json$/, ".json");
  const tapPassages = existsSync(/* turbopackIgnore: true */ tapPath)
    ? readQuestionFile(tapPath).passages
    : {};
  return parseWrittenFile(
    JSON.parse(readFileSync(/* turbopackIgnore: true */ path, "utf8")),
    tapPassages,
  );
}

/** What is stored per written question: everything but the id and objective, plus the passage. */
export type StoredWritten = Omit<WrittenQuestion, "id" | "objective"> & {
  passageText?: { en: Passage; af: Passage };
  ownLanguage?: "en" | "af";
};

export function storedWritten(q: WrittenQuestion, parsed: ParsedWrittenFile): StoredWritten {
  const rest: Partial<WrittenQuestion> & Omit<WrittenQuestion, "id" | "objective"> = { ...q };
  delete rest.id;
  delete rest.objective;
  return {
    ...rest,
    ...(q.passage && { passageText: parsed.passages[q.passage] }),
    ...(parsed.file.language && { ownLanguage: parsed.file.language }),
  };
}

/** The question as in the file, from what is stored. */
export function writtenFromStored(id: string, objective: string, content: unknown) {
  const rest = { ...(content as StoredWritten) };
  delete rest.passageText;
  delete rest.ownLanguage;
  return { id, objective, ...rest } as WrittenQuestion;
}

export async function importWrittenFile(db: Db, parsed: ParsedWrittenFile) {
  const { file } = parsed;
  return db.$transaction(async (tx) => {
    const version = await tx.curriculumVersion.findUnique({
      where: { name: file.curriculumVersion },
    });
    if (!version) {
      throw new QuestionImportError(`Curriculum version ${file.curriculumVersion} not loaded.`);
    }
    const codes = [...new Set(file.questions.map((q) => q.objective))];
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
    let updated = 0;
    const conflicts: string[] = [];
    const lang = file.language ?? "en";
    // One read for the whole file, only the columns the comparison needs (Phase 0).
    const stored = await tx.question.findMany({
      where: { authoredKey: { in: file.questions.map((q) => q.id) } },
      select: {
        id: true,
        authoredKey: true,
        objectiveId: true,
        status: true,
        type: true,
        content: true,
      },
    });
    const storedByKey = new Map(stored.map((r) => [r.authoredKey, r]));
    for (const q of file.questions) {
      const objective = byCode.get(q.objective)!;
      const content = storedWritten(q, parsed);
      const readable = { prompt: q[lang].prompt, answer: q[lang].model.slice(0, 600) };
      const existing = storedByKey.get(q.id);
      if (existing) {
        if (existing.objectiveId === objective.id && sameJson(existing.content, content)) continue;
        const was = existing.content as unknown as StoredWritten;
        const mayChange =
          existing.objectiveId === objective.id &&
          existing.status === "draft" &&
          existing.type === q.format &&
          was.marks === q.marks;
        if (!mayChange) {
          conflicts.push(q.id);
          continue;
        }
        await tx.question.update({
          where: { id: existing.id },
          data: { ...readable, content: content as unknown as Prisma.InputJsonValue },
        });
        updated++;
        continue;
      }
      await tx.question.create({
        data: {
          objectiveId: objective.id,
          type: q.format,
          source: "authored",
          authoredKey: q.id,
          ...readable,
          hint: null,
          content: content as unknown as Prisma.InputJsonValue,
        },
      });
      created++;
    }
    if (conflicts.length) {
      throw new QuestionImportError(
        `Import refused: ${conflicts.join(", ")} differ from the stored questions. A reviewed ` +
          "question, or a change of format or marks, is never changed by an import: add a new " +
          "question instead.",
      );
    }
    return { created, updated };
  }, BIG_IMPORT_TX);
}
