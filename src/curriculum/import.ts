/**
 * Loads a topic map into the curriculum tables.
 *
 * Safety rules:
 *  - New items are created with status "draft" (founder decision, 22 December 2026: approval
 *    is a separate step, by the founder or after teacher review, never by an import).
 *  - Existing items keep their status and reviewer (re-importing never "un-approves" or
 *    "approves" anything).
 *  - Wording is never changed by an import. If the spreadsheet's wording differs from what is
 *    already in the database, the whole import is refused and nothing is written. Wording
 *    changes must go through review (admin area, Stage 4).
 *  - Everything happens in one transaction: it all works, or nothing changes.
 */
import type { Db } from "@/db/client";
import type { TopicMap } from "./topic-map";

export class ImportConflictError extends Error {
  constructor(public conflicts: string[]) {
    super(
      `Import refused: ${conflicts.length} item(s) would have their wording changed.\n` +
        conflicts.map((c) => `  - ${c}`).join("\n"),
    );
    this.name = "ImportConflictError";
  }
}

export type ImportSummary = {
  version: string;
  created: {
    topics: number;
    objectives: number;
    priorKnowledge: number;
    prerequisites: number;
    flags: number;
  };
  unchanged: { topics: number; objectives: number; priorKnowledge: number };
};

const same = (a: string | null | undefined, b: string | null | undefined) =>
  (a ?? "") === (b ?? "");

export async function importTopicMap(db: Db, map: TopicMap): Promise<ImportSummary> {
  const { source } = map;
  const summary: ImportSummary = {
    version: source.curriculum_version,
    created: { topics: 0, objectives: 0, priorKnowledge: 0, prerequisites: 0, flags: 0 },
    unchanged: { topics: 0, objectives: 0, priorKnowledge: 0 },
  };

  await db.$transaction(
    async (tx) => {
      const conflicts: string[] = [];

      const version = await tx.curriculumVersion.upsert({
        where: { name: source.curriculum_version },
        update: {},
        create: { name: source.curriculum_version },
      });
      const mainDoc = await tx.sourceDocument.upsert({
        where: {
          title_versionLabel: {
            title: source.main_document_title,
            versionLabel: source.main_document_version,
          },
        },
        update: {},
        create: {
          title: source.main_document_title,
          versionLabel: source.main_document_version,
          year: source.main_document_year,
          fileRef: source.main_document_file,
        },
      });
      const refDoc =
        source.reference_document_title && source.reference_document_version
          ? await tx.sourceDocument.upsert({
              where: {
                title_versionLabel: {
                  title: source.reference_document_title,
                  versionLabel: source.reference_document_version,
                },
              },
              update: {},
              create: {
                title: source.reference_document_title,
                versionLabel: source.reference_document_version,
                year: source.reference_document_year ?? 0,
                fileRef: source.reference_document_file,
              },
            })
          : null;
      const subject = await tx.subject.upsert({
        where: { code: source.subject_code },
        update: {},
        create: { code: source.subject_code, name: source.subject_name },
      });
      const grade = await tx.grade.upsert({
        where: { number: source.grade },
        update: {},
        create: { number: source.grade, name: `Grade ${source.grade}` },
      });

      const termIds = new Map<number, string>();
      for (const n of [...new Set(map.topics.map((t) => t.term))]) {
        const term = await tx.term.upsert({
          where: { curriculumVersionId_number: { curriculumVersionId: version.id, number: n } },
          update: {},
          create: { curriculumVersionId: version.id, number: n },
        });
        termIds.set(n, term.id);
      }

      // Topics
      const topicIds = new Map<string, string>();
      for (const [i, t] of map.topics.entries()) {
        const existing = await tx.topic.findUnique({
          where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: t.code } },
        });
        if (existing) {
          if (!same(existing.title, t.title)) conflicts.push(`Topic ${t.code} title`);
          if (!same(existing.note, t.note)) conflicts.push(`Topic ${t.code} note`);
          topicIds.set(t.code, existing.id);
          summary.unchanged.topics++;
          continue;
        }
        const created = await tx.topic.create({
          data: {
            curriculumVersionId: version.id,
            subjectId: subject.id,
            gradeId: grade.id,
            termId: termIds.get(t.term)!,
            code: t.code,
            kind: t.kind,
            title: t.title,
            note: t.note,
            weeks: t.weeks,
            hours: t.hours,
            sortOrder: i + 1,
            sourceDocumentId: mainDoc.id,
            sourcePages: t.atpPages,
            references: refDoc
              ? {
                  create: t.references.map((r) => ({
                    sourceDocumentId: refDoc.id,
                    label: r.label,
                    pages: r.pages,
                    placedInTerms: r.terms,
                  })),
                }
              : undefined,
          },
        });
        topicIds.set(t.code, created.id);
        summary.created.topics++;
      }

      // Objectives
      const objectiveIds = new Map<string, string>();
      for (const [i, o] of map.objectives.entries()) {
        const existing = await tx.objective.findUnique({
          where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: o.code } },
        });
        if (existing) {
          if (!same(existing.text, o.text)) conflicts.push(`Objective ${o.code} text`);
          if (!same(existing.concept, o.concept)) conflicts.push(`Objective ${o.code} concept`);
          if (existing.sourcePage !== o.page) conflicts.push(`Objective ${o.code} page`);
          objectiveIds.set(o.code, existing.id);
          summary.unchanged.objectives++;
          continue;
        }
        const created = await tx.objective.create({
          data: {
            curriculumVersionId: version.id,
            topicId: topicIds.get(o.topicCode)!,
            code: o.code,
            concept: o.concept,
            text: o.text,
            transcriberNote: o.transcriberNote,
            sortOrder: i + 1,
            sourceDocumentId: mainDoc.id,
            sourcePage: o.page,
          },
        });
        objectiveIds.set(o.code, created.id);
        summary.created.objectives++;
      }

      // Prior knowledge: identified by topic + position within the topic
      const positions = new Map<string, number>();
      for (const p of map.priorKnowledge) {
        const sortOrder = (positions.get(p.topicCode) ?? 0) + 1;
        positions.set(p.topicCode, sortOrder);
        const topicId = topicIds.get(p.topicCode)!;
        const existing = await tx.priorKnowledge.findFirst({ where: { topicId, sortOrder } });
        if (existing) {
          if (!same(existing.text, p.text)) {
            conflicts.push(`Prior knowledge ${p.topicCode} #${sortOrder} text`);
          }
          summary.unchanged.priorKnowledge++;
          continue;
        }
        await tx.priorKnowledge.create({
          data: {
            topicId,
            text: p.text,
            sortOrder,
            sourceDocumentId: mainDoc.id,
            sourcePage: p.page,
          },
        });
        summary.created.priorKnowledge++;
      }

      // Prerequisites (teacher-supplied links). Never removed by an import.
      for (const p of map.prerequisites) {
        const key = {
          objectiveId: objectiveIds.get(p.objectiveCode)!,
          requiresObjectiveId: objectiveIds.get(p.requiresCode)!,
        };
        const existing = await tx.objectivePrerequisite.findUnique({
          where: { objectiveId_requiresObjectiveId: key },
        });
        if (!existing) {
          await tx.objectivePrerequisite.create({ data: { ...key, reason: p.reason } });
          summary.created.prerequisites++;
        }
      }

      // Flags: add new ones; fill in a decision only where none is recorded yet.
      for (const f of map.flags) {
        const existing = await tx.curriculumFlag.findFirst({
          where: { curriculumVersionId: version.id, area: f.area, issue: f.issue },
        });
        if (!existing) {
          await tx.curriculumFlag.create({
            data: {
              curriculumVersionId: version.id,
              area: f.area,
              issue: f.issue,
              whereToLook: f.where,
              decision: f.decision,
              decidedAt: f.decision ? new Date() : null,
            },
          });
          summary.created.flags++;
        } else if (!existing.decision && f.decision) {
          await tx.curriculumFlag.update({
            where: { id: existing.id },
            data: { decision: f.decision, decidedAt: new Date() },
          });
        }
      }

      if (conflicts.length > 0) throw new ImportConflictError(conflicts);
    },
    { timeout: 60_000, maxWait: 10_000 },
  );

  return summary;
}
