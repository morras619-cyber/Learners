/**
 * Official names of subjects, topics and objectives in another language (e.g. Afrikaans),
 * read from a "names" spreadsheet (format of data/curriculum/grade4_maths_afrikaans_names.xlsx)
 * and loaded next to the English curriculum.
 *
 * The names are copied from an official document in that language; we never translate
 * curriculum ourselves. Rows with no official wording are left empty in the spreadsheet and
 * skipped: the app then shows the English.
 *
 * Import rules (the same as for the English topic map):
 *  - New names are created with status "draft"; existing ones keep their status.
 *  - Wording is never changed by an import: a difference refuses the whole import.
 *  - Each row repeats the English wording; if it does not match the database, the row points at
 *    the wrong item and the whole import is refused.
 *  - One transaction: it all works, or nothing changes.
 */
import ExcelJS from "exceljs";
import { z } from "zod";
import type { Db } from "@/db/client";
import { ImportConflictError } from "./import";
import { parse, rows, TopicMapError } from "./topic-map";

const str = z.string().trim().min(1);
const optStr = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v));

const SourceSchema = z.object({
  language: z.enum(["af"]),
  curriculum_version: str,
  document_title: str,
  document_version: str,
  document_year: z.coerce.number().int().positive(),
  document_file: optStr,
});

const SubjectSchema = z.object({ code: str, en: str, name: str, pages: str });
const TopicSchema = z.object({
  code: str,
  en: str,
  title: optStr,
  pages: optStr,
  note: optStr,
});
const ObjectiveSchema = z.object({
  code: str,
  en: str,
  concept: optStr,
  text: optStr,
  page: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.coerce.number().int().positive().optional(),
  ),
  note: optStr,
});

export type NamesFile = {
  source: z.infer<typeof SourceSchema>;
  subjects: z.infer<typeof SubjectSchema>[];
  topics: { code: string; en: string; title: string; pages: string; note?: string }[];
  objectives: {
    code: string;
    en: string;
    concept: string;
    text: string;
    page: number;
    note?: string;
  }[];
};

export async function readNamesFile(path: string): Promise<NamesFile> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path);

  const source = parse(
    SourceSchema,
    Object.fromEntries(rows(wb, "Source").map((r) => [r.get("Key").trim(), r.get("Value")])),
    "Source sheet",
  );
  const subjects = rows(wb, "Subject").map((r) =>
    parse(
      SubjectSchema,
      {
        code: r.get("Subject code"),
        en: r.get("English"),
        name: r.get("Official name (as printed)"),
        pages: r.get("Page"),
      },
      `Subject row ${r.rowNumber}`,
    ),
  );

  const topics: NamesFile["topics"] = [];
  for (const r of rows(wb, "Topics")) {
    const t = parse(
      TopicSchema,
      {
        code: r.get("Topic code"),
        en: r.get("English (as printed in ATP)"),
        title: r.get("Official name (as printed)"),
        pages: r.get("Page(s)"),
        note: r.get("Note"),
      },
      `Topics row ${r.rowNumber}`,
    );
    if (!t.title) continue; // no official wording yet: the app shows the English
    if (!t.pages) throw new TopicMapError(`Topics row ${r.rowNumber}: a name needs its page.`);
    topics.push({ code: t.code, en: t.en, title: t.title, pages: t.pages, note: t.note });
  }

  const objectives: NamesFile["objectives"] = [];
  for (const r of rows(wb, "Objectives")) {
    const o = parse(
      ObjectiveSchema,
      {
        code: r.get("Objective code"),
        en: r.get("English (word for word from ATP)"),
        concept: r.get("Official sub-heading"),
        text: r.get("Official wording (word for word)"),
        page: r.get("Page"),
        note: r.get("Note"),
      },
      `Objectives row ${r.rowNumber}`,
    );
    if (!o.text) continue; // no official wording yet: the app shows the English
    if (!o.concept || !o.page) {
      throw new TopicMapError(
        `Objectives row ${r.rowNumber}: wording needs its sub-heading and page.`,
      );
    }
    objectives.push({ ...o, concept: o.concept, text: o.text, page: o.page });
  }

  for (const [label, list] of [
    ["topic", topics],
    ["objective", objectives],
  ] as const) {
    const seen = new Set<string>();
    for (const x of list) {
      if (seen.has(x.code)) throw new TopicMapError(`Duplicate ${label} code ${x.code}.`);
      seen.add(x.code);
    }
  }
  return { source, subjects, topics, objectives };
}

export type NamesSummary = {
  language: string;
  created: { subjects: number; topics: number; objectives: number };
  unchanged: { subjects: number; topics: number; objectives: number };
};

const same = (a: string | null | undefined, b: string | null | undefined) =>
  (a ?? "") === (b ?? "");

export async function importNames(db: Db, file: NamesFile): Promise<NamesSummary> {
  const { source } = file;
  const lang = source.language;
  const summary: NamesSummary = {
    language: lang,
    created: { subjects: 0, topics: 0, objectives: 0 },
    unchanged: { subjects: 0, topics: 0, objectives: 0 },
  };

  await db.$transaction(
    async (tx) => {
      const conflicts: string[] = [];
      const version = await tx.curriculumVersion.findUnique({
        where: { name: source.curriculum_version },
      });
      if (!version) {
        throw new TopicMapError(
          `Curriculum version "${source.curriculum_version}" is not imported yet.`,
        );
      }
      const doc = await tx.sourceDocument.upsert({
        where: {
          title_versionLabel: {
            title: source.document_title,
            versionLabel: source.document_version,
          },
        },
        update: {},
        create: {
          title: source.document_title,
          versionLabel: source.document_version,
          year: source.document_year,
          fileRef: source.document_file,
        },
      });

      for (const s of file.subjects) {
        const subject = await tx.subject.findUnique({ where: { code: s.code } });
        if (!subject || subject.name !== s.en) {
          conflicts.push(`Subject ${s.code} is not "${s.en}" in the database`);
          continue;
        }
        const existing = await tx.subjectTranslation.findUnique({
          where: { subjectId_language: { subjectId: subject.id, language: lang } },
        });
        if (existing) {
          if (!same(existing.name, s.name)) conflicts.push(`Subject ${s.code} name`);
          summary.unchanged.subjects++;
          continue;
        }
        await tx.subjectTranslation.create({
          data: {
            subjectId: subject.id,
            language: lang,
            name: s.name,
            sourceDocumentId: doc.id,
            sourcePages: s.pages,
          },
        });
        summary.created.subjects++;
      }

      for (const t of file.topics) {
        const topic = await tx.topic.findUnique({
          where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: t.code } },
        });
        if (!topic || topic.title !== t.en) {
          conflicts.push(`Topic ${t.code} is not "${t.en}" in the database`);
          continue;
        }
        const existing = await tx.topicTranslation.findUnique({
          where: { topicId_language: { topicId: topic.id, language: lang } },
        });
        if (existing) {
          if (!same(existing.title, t.title)) conflicts.push(`Topic ${t.code} name`);
          summary.unchanged.topics++;
          continue;
        }
        await tx.topicTranslation.create({
          data: {
            topicId: topic.id,
            language: lang,
            title: t.title,
            note: t.note,
            sourceDocumentId: doc.id,
            sourcePages: t.pages,
          },
        });
        summary.created.topics++;
      }

      for (const o of file.objectives) {
        const objective = await tx.objective.findUnique({
          where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: o.code } },
        });
        if (!objective || objective.text !== o.en) {
          conflicts.push(`Objective ${o.code} does not match the English in the database`);
          continue;
        }
        const existing = await tx.objectiveTranslation.findUnique({
          where: { objectiveId_language: { objectiveId: objective.id, language: lang } },
        });
        if (existing) {
          if (!same(existing.text, o.text)) conflicts.push(`Objective ${o.code} text`);
          if (!same(existing.concept, o.concept)) conflicts.push(`Objective ${o.code} sub-heading`);
          if (existing.sourcePage !== o.page) conflicts.push(`Objective ${o.code} page`);
          summary.unchanged.objectives++;
          continue;
        }
        await tx.objectiveTranslation.create({
          data: {
            objectiveId: objective.id,
            language: lang,
            concept: o.concept,
            text: o.text,
            transcriberNote: o.note,
            sourceDocumentId: doc.id,
            sourcePage: o.page,
          },
        });
        summary.created.objectives++;
      }

      if (conflicts.length > 0) throw new ImportConflictError(conflicts);
    },
    { timeout: 60_000, maxWait: 10_000 },
  );
  return summary;
}
