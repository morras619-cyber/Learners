/**
 * Loads a check-up content file (data/diagnostics/*.json) into the database. Same safety
 * rules as the curriculum and question-template imports:
 *  - everything new starts as "draft";
 *  - rows that already exist keep their status;
 *  - if an existing row's content differs from the file, the whole import is refused (changes
 *    go through review, never silently over the top).
 *  - Exception (founder, 10 December 2026): on a development or preview database the seed passes
 *    `updateDrafts`, and a changed row that is still a draft is updated in place (and listed in
 *    the result) instead of refused. Production never passes it; reviewed rows never change.
 *
 * Checked before anything is written: every skill points at real ATP objectives, the learning
 * order ("learn after") has no circles, every
 * question uses a known generator with valid settings, and every misconception a generator
 * can point to has a description for parents (and no description is left unused).
 */
import { readFileSync } from "node:fs";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { type ImportOptions, sameJson } from "@/practice/import-templates";
import { THINGS, type Visual as PictureData } from "@/practice/visuals";
import { MISCONCEPTIONS } from "./generators";
import { checkAnyParams, isAnyGeneratorKey, revealsOf } from "./registry";

const Strips = z.object({
  kind: z.literal("fractionStrips"),
  strips: z
    .array(
      z.object({
        n: z.number().int().min(0),
        d: z.number().int().min(1).max(24),
        label: z.string().max(8).optional(),
      }),
    )
    .min(1)
    .max(4),
});
/** Rows of dots, each row a different colour: sharing into equal groups ("fraction of"). */
const Dots = z.object({
  kind: z.literal("dots"),
  rows: z.number().int().min(1).max(10),
  cols: z.number().int().min(1).max(12),
});
/** A 10 by 10 grid with the first `coloured` squares coloured: hundredths and percentages.
 * `byColumn` (decimals, D2): coloured a column (one tenth) at a time, top to bottom, as the
 * decimal lessons say "one column is one tenth"; otherwise a row at a time. */
const HundredGrid = z.object({
  kind: z.literal("hundredGrid"),
  coloured: z.number().int().min(0).max(100),
  byColumn: z.literal(true).optional(),
});
/** Decimals of the same whole as bars (D2): each `h` hundredths long, labelled with the decimal
 * comma. Drawn as the app's existing bars picture, one whole being 10 bar units. */
const DecimalBars = z.object({
  kind: z.literal("decimalBars"),
  bars: z
    .array(
      z.object({
        h: z.number().int().min(0).max(100),
        label: z.string().regex(/^\d,\d{1,2}$|^[01]$/),
      }),
    )
    .min(1)
    .max(3),
});
/** A round "pizza", cut into equal parts (sharing). */
const Pie = z.object({
  kind: z.literal("pie"),
  slices: z
    .array(z.object({ label: z.string().max(8), parts: z.number().int().min(1).max(24) }))
    .min(1)
    .max(6),
});
/** Whole numbers in a place-value chart (D2 lesson B: decimals written as hundredths, then
 * compared like whole numbers; journey lessons: the parts of a number), optionally one place
 * marked (0 = units, 1 = tens, ...). */
const PlaceValue = z.object({
  kind: z.literal("placeValue"),
  numbers: z.array(z.number().int().min(0).max(9_999_999)).min(1).max(4),
  highlightPlace: z.number().int().min(0).max(6).optional(),
});
/** Bundles of ten sticks and loose sticks (D1 lessons: making tens), the practice picture. */
const Bundles = z.object({
  kind: z.literal("bundles"),
  tens: z.number().int().min(0).max(5),
  ones: z.number().int().min(0).max(25),
});
/** Jumps along a number line (D1 lesson B: big jumps of ten; journey lessons: counting on and
 * back), the practice picture: at most 5 numbers, so it fits a phone; null is a number still to
 * be found (drawn as an empty box). */
const NumberLine = z.object({
  kind: z.literal("numberLine"),
  numbers: z.array(z.number().int().min(0).max(100).nullable()).min(2).max(5),
  step: z.number().int().min(1).max(10),
  forwards: z.boolean(),
});
/** A few pictures of one thing (journey lessons: putting together and taking away), the
 * practice picture. */
const Objects = z.object({
  kind: z.literal("objects"),
  count: z.number().int().min(1).max(20),
  thing: z.enum(THINGS),
});
/** A sum written in columns, as on paper (journey lessons: the column method). */
const Columns = z.object({
  kind: z.literal("columns"),
  a: z.number().int().min(0).max(9_999_999),
  b: z.number().int().min(0).max(9_999_999),
  op: z.enum(["+", "−"]),
});
/** A two-row table (D3 lesson B: each term of a calculation in its own box, then each term
 * worked out to one number below it). Drawn as the app's existing table picture. */
const Cell = z.string().max(12).nullable();
const Table = z.object({
  kind: z.literal("table"),
  top: z.string().min(1).max(20),
  bottom: z.string().min(1).max(20),
  columns: z
    .array(z.tuple([Cell, Cell]))
    .min(1)
    .max(7),
});
const Visual = z.union([
  Strips,
  Dots,
  HundredGrid,
  Pie,
  DecimalBars,
  PlaceValue,
  Bundles,
  NumberLine,
  Table,
  Objects,
  Columns,
]);

export const LessonStepSchema = z.object({
  text: z.string().min(5).max(400),
  visual: Visual.optional(),
});
export type LessonStep = z.infer<typeof LessonStepSchema>;

/** A lesson screen as the child sees it: the short forms in the file become full pictures. */
export type LessonScreen = { text: string; visual?: PictureData };

export function lessonScreen(step: LessonStep): LessonScreen {
  const v = step.visual;
  if (!v) return { text: step.text };
  if (v.kind === "decimalBars")
    return {
      text: step.text,
      visual: { kind: "bars", bars: v.bars.map((b) => ({ label: b.label, length: b.h / 10 })) },
    };
  if (v.kind !== "hundredGrid") return { text: step.text, visual: v };
  const cells = Array.from({ length: v.coloured }, (_, i): [number, number] =>
    v.byColumn ? [Math.floor(i / 10), i % 10] : [i % 10, Math.floor(i / 10)],
  );
  return { text: step.text, visual: { kind: "grid", width: 10, height: 10, cells } };
}

const CODE = z.string().regex(/^[A-Z0-9-]{3,20}$/);

export const DiagnosticFileSchema = z.object({
  curriculumVersion: z.string().min(1),
  topicCode: z.string().min(1),
  note: z.string().min(10),
  skills: z
    .array(
      z.object({
        code: CODE,
        kind: z.enum(["target", "earlier"]),
        gradeLabel: z.string().min(1),
        name: z.string().min(3),
        description: z.string().min(10),
        childName: z.string().min(3),
        childNameAf: z.string().min(3),
        objectiveCodes: z.array(z.string().min(1)).min(1),
        earlier: z.array(CODE),
        /** Skills of this topic to learn before this one (the learning order). */
        learnAfter: z.array(CODE).default([]),
        /** For parents (Stage 24e): plain words, and something to do with household things. */
        workOnNext: z.string().min(20),
        tryTogether: z.string().min(20),
      }),
    )
    .min(1),
  misconceptions: z.array(
    z.object({
      code: z.enum(MISCONCEPTIONS),
      name: z.string().min(3),
      parentText: z.string().min(10),
      doTogether: z.string().min(10),
    }),
  ),
  items: z.array(
    z.object({
      skill: CODE,
      category: z.enum(["conceptual", "procedural", "application", "misconception_check"]),
      objectiveCode: z.string().min(1),
      generator: z.string().min(1),
      params: z.record(z.string(), z.unknown()),
      /**
       * "practice" (the default): check-ups and practice. "recheck": only "show what you
       * learnt" and the re-check a week later (Stage 24c).
       */
      use: z.enum(["practice", "recheck"]).default("practice"),
    }),
  ),
  lessons: z.array(
    z.object({
      skill: CODE,
      language: z.enum(["en", "af"]),
      /** 1 = the first explanation, 2 = "Learn it another way" (a different method). */
      explanation: z.union([z.literal(1), z.literal(2)]).default(1),
      steps: z.array(LessonStepSchema).min(2).max(12),
    }),
  ),
});
export type DiagnosticFile = z.infer<typeof DiagnosticFileSchema>;

export class DiagnosticImportError extends Error {}

/** Every skill needs at least this many re-check question forms of its own. */
export const MIN_RECHECK_FORMS = 3;

/** Read and check a file; throws DiagnosticImportError with a plain reason. */
export function readDiagnosticFile(path: string): DiagnosticFile {
  return checkDiagnosticFile(JSON.parse(readFileSync(path, "utf8")));
}

export function checkDiagnosticFile(json: unknown): DiagnosticFile {
  const parsed = DiagnosticFileSchema.safeParse(json);
  if (!parsed.success) throw new DiagnosticImportError(parsed.error.message);
  const file = parsed.data;
  const skills = new Map(file.skills.map((s) => [s.code, s]));
  if (skills.size !== file.skills.length) throw new DiagnosticImportError("Duplicate skill code.");
  for (const s of file.skills) {
    for (const e of s.earlier) {
      const earlier = skills.get(e);
      if (!earlier || earlier.kind !== "earlier") {
        throw new DiagnosticImportError(`${s.code}: earlier skill ${e} is not an "earlier" skill.`);
      }
    }
  }
  for (const s of file.skills) {
    for (const f of s.learnAfter) {
      const first = skills.get(f);
      if (s.kind !== "target" || !first || first.kind !== "target" || f === s.code) {
        throw new DiagnosticImportError(
          `${s.code}: "learn after" ${f} must be another target skill of this topic.`,
        );
      }
    }
  }
  // No circles in the learning order (A after B after A).
  const visiting = new Set<string>();
  const done = new Set<string>();
  const visit = (code: string) => {
    if (done.has(code)) return;
    if (visiting.has(code)) {
      throw new DiagnosticImportError(`The learning order goes round in a circle at ${code}.`);
    }
    visiting.add(code);
    for (const f of skills.get(code)!.learnAfter) visit(f);
    visiting.delete(code);
    done.add(code);
  };
  for (const s of file.skills) visit(s.code);

  const seen = new Set<string>();
  const usedCodes = new Set<string>();
  for (const item of file.items) {
    const where = `${item.skill} ${item.category} ${item.generator}`;
    if (!skills.has(item.skill)) throw new DiagnosticImportError(`${where}: unknown skill.`);
    if (seen.has(where)) throw new DiagnosticImportError(`${where}: listed twice.`);
    seen.add(where);
    if (!isAnyGeneratorKey(item.generator)) {
      throw new DiagnosticImportError(`${where}: unknown generator.`);
    }
    const check = checkAnyParams(item.generator, item.params);
    if (!check.ok) throw new DiagnosticImportError(`${where}: bad settings: ${check.error}`);
    for (const c of revealsOf(item.generator)) usedCodes.add(c);
  }
  for (const s of file.skills) {
    const mine = file.items.filter((i) => i.skill === s.code);
    const practice = mine.filter((i) => i.use === "practice");
    const recheck = mine.filter((i) => i.use === "recheck");
    if (practice.length === 0) {
      throw new DiagnosticImportError(`${s.code}: has no practice questions.`);
    }
    // Re-checks show what stuck, so they need their own question forms (spec 6.7).
    if (new Set(recheck.map((i) => i.generator)).size < MIN_RECHECK_FORMS) {
      throw new DiagnosticImportError(
        `${s.code}: needs at least ${MIN_RECHECK_FORMS} different re-check question forms.`,
      );
    }
    for (const r of recheck) {
      if (practice.some((p) => p.generator === r.generator)) {
        throw new DiagnosticImportError(
          `${s.code}: re-check form ${r.generator} is also a practice form for this skill.`,
        );
      }
    }
  }
  const described = new Set<string>(file.misconceptions.map((m) => m.code));
  for (const c of usedCodes) {
    if (!described.has(c)) throw new DiagnosticImportError(`Misconception ${c} is not described.`);
  }
  for (const c of described) {
    if (!usedCodes.has(c)) throw new DiagnosticImportError(`Misconception ${c} is never used.`);
  }
  const lessonKeys = new Set<string>();
  for (const l of file.lessons) {
    if (!skills.has(l.skill))
      throw new DiagnosticImportError(`Lesson for unknown skill ${l.skill}.`);
    const key = `${l.skill} ${l.language} ${l.explanation}`;
    if (lessonKeys.has(key)) throw new DiagnosticImportError(`Lesson ${key} is listed twice.`);
    lessonKeys.add(key);
  }
  return file;
}

export async function importDiagnostics(db: Db, file: DiagnosticFile, opts: ImportOptions = {}) {
  return db.$transaction(
    async (tx) => {
      const version = await tx.curriculumVersion.findUnique({
        where: { name: file.curriculumVersion },
      });
      if (!version) {
        throw new DiagnosticImportError(`Curriculum version ${file.curriculumVersion} not loaded.`);
      }
      const topic = await tx.topic.findUnique({
        where: {
          curriculumVersionId_code: { curriculumVersionId: version.id, code: file.topicCode },
        },
      });
      if (!topic) throw new DiagnosticImportError(`Unknown topic ${file.topicCode}.`);
      const objectiveId = async (code: string) => {
        const o = await tx.objective.findUnique({
          where: { curriculumVersionId_code: { curriculumVersionId: version.id, code } },
          select: { id: true },
        });
        if (!o) throw new DiagnosticImportError(`Unknown objective ${code}.`);
        return o.id;
      };

      const conflicts: string[] = [];
      const updated: string[] = [];
      let created = 0;
      /** A draft row may be updated in place when the seed allows it (never in production). */
      const mayUpdate = (row: { status: string }) => !!opts.updateDrafts && row.status === "draft";

      for (const m of file.misconceptions) {
        const existing = await tx.misconception.findUnique({ where: { code: m.code } });
        const data = { name: m.name, parentText: m.parentText, doTogether: m.doTogether };
        if (!existing) {
          await tx.misconception.create({ data: { code: m.code, ...data } });
          created++;
        } else if (!sameJson(pickKeys(existing, data), data)) {
          if (mayUpdate(existing)) {
            await tx.misconception.update({ where: { id: existing.id }, data });
            updated.push(`misconception ${m.code}`);
          } else conflicts.push(`misconception ${m.code}`);
        }
      }

      const skillIds = new Map<string, string>();
      for (const [i, s] of file.skills.entries()) {
        const data = {
          topicId: topic.id,
          kind: s.kind,
          gradeLabel: s.gradeLabel,
          name: s.name,
          description: s.description,
          childName: s.childName,
          childNameAf: s.childNameAf,
          workOnNext: s.workOnNext,
          tryTogether: s.tryTogether,
          sortOrder: i + 1,
        };
        const objectiveIds = [];
        for (const code of s.objectiveCodes) objectiveIds.push(await objectiveId(code));
        const existing = await tx.diagnosticSkill.findUnique({
          where: { curriculumVersionId_code: { curriculumVersionId: version.id, code: s.code } },
          include: { objectives: true },
        });
        if (!existing) {
          const row = await tx.diagnosticSkill.create({
            data: {
              curriculumVersionId: version.id,
              code: s.code,
              ...data,
              objectives: { create: objectiveIds.map((id) => ({ objectiveId: id })) },
            },
          });
          skillIds.set(s.code, row.id);
          created++;
        } else {
          skillIds.set(s.code, existing.id);
          // The parent texts came later (Stage 24e): an empty one is filled in once; after that a
          // change is a conflict like any other.
          const fill = {
            ...(existing.workOnNext === "" && { workOnNext: s.workOnNext }),
            ...(existing.tryTogether === "" && { tryTogether: s.tryTogether }),
          };
          if (Object.keys(fill).length > 0) {
            await tx.diagnosticSkill.update({ where: { id: existing.id }, data: fill });
            Object.assign(existing, fill);
          }
          const same =
            sameJson(pickKeys(existing, data), data) &&
            sameJson(
              existing.objectives.map((o) => o.objectiveId).sort(),
              [...objectiveIds].sort(),
            );
          if (!same && mayUpdate(existing)) {
            await tx.diagnosticSkillObjective.deleteMany({ where: { skillId: existing.id } });
            await tx.diagnosticSkill.update({
              where: { id: existing.id },
              data: {
                ...data,
                objectives: { create: objectiveIds.map((id) => ({ objectiveId: id })) },
              },
            });
            updated.push(`skill ${s.code}`);
          } else if (!same) conflicts.push(`skill ${s.code}`);
        }
      }
      for (const s of file.skills) {
        for (const e of s.earlier) {
          await tx.diagnosticSkillEarlier.upsert({
            where: {
              skillId_earlierSkillId: {
                skillId: skillIds.get(s.code)!,
                earlierSkillId: skillIds.get(e)!,
              },
            },
            create: { skillId: skillIds.get(s.code)!, earlierSkillId: skillIds.get(e)! },
            update: {},
          });
        }
        for (const f of s.learnAfter) {
          const link = { skillId: skillIds.get(s.code)!, firstSkillId: skillIds.get(f)! };
          await tx.diagnosticSkillOrder.upsert({
            where: { skillId_firstSkillId: link },
            create: link,
            update: {},
          });
        }
      }

      for (const item of file.items) {
        const skillId = skillIds.get(item.skill)!;
        const objId = await objectiveId(item.objectiveCode);
        const existing = await tx.diagnosticItem.findUnique({
          where: {
            skillId_category_generatorKey: {
              skillId,
              category: item.category,
              generatorKey: item.generator,
            },
          },
        });
        if (!existing) {
          await tx.diagnosticItem.create({
            data: {
              skillId,
              objectiveId: objId,
              category: item.category,
              generatorKey: item.generator,
              params: item.params as Prisma.InputJsonValue,
              use: item.use,
            },
          });
          created++;
        } else if (
          !sameJson(existing.params, item.params) ||
          existing.objectiveId !== objId ||
          existing.use !== item.use
        ) {
          const label = `question ${item.skill} ${item.category} ${item.generator}`;
          if (mayUpdate(existing)) {
            await tx.diagnosticItem.update({
              where: { id: existing.id },
              data: {
                objectiveId: objId,
                params: item.params as Prisma.InputJsonValue,
                use: item.use,
              },
            });
            updated.push(label);
          } else conflicts.push(label);
        }
      }

      for (const l of file.lessons) {
        const skillId = skillIds.get(l.skill)!;
        const key = { skillId, language: l.language, explanation: l.explanation };
        const existing = await tx.skillLesson.findUnique({
          where: { skillId_language_explanation: key },
        });
        if (!existing) {
          await tx.skillLesson.create({
            data: { ...key, steps: l.steps as Prisma.InputJsonValue },
          });
          created++;
        } else if (!sameJson(existing.steps, l.steps)) {
          const label = `lesson ${l.skill} ${l.language} ${l.explanation}`;
          if (mayUpdate(existing)) {
            await tx.skillLesson.update({
              where: { id: existing.id },
              data: { steps: l.steps as Prisma.InputJsonValue },
            });
            updated.push(label);
          } else conflicts.push(label);
        }
      }

      if (conflicts.length) {
        throw new DiagnosticImportError(
          `Import refused: ${conflicts.join(", ")} differ from what is stored. Change them through review.`,
        );
      }
      return { created, updated };
    },
    { timeout: 60_000 },
  );
}

function pickKeys<T extends object>(row: object, like: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(like)) out[k] = (row as Record<string, unknown>)[k];
  return out as Partial<T>;
}
