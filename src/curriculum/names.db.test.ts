import { tmpdir } from "node:os";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { NAME_FILES, seedCurriculum } from "@/db/seed";
import { readTranscriptions } from "../../scripts/curriculum/build-afrikaans-names";
import { OBJECTIVES, TOPICS } from "../../scripts/curriculum/g4-maths-caps-afrikaans.transcription";
import { subjectsForGrade, topicForLearner, topicsForSubject } from "./browse";
import { ImportConflictError } from "./import";
import { importNames, readNamesFile } from "./names";
import { TopicMapError } from "./topic-map";

const FILE = "data/curriculum/grade4_maths_afrikaans_names.xlsx";
const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();

beforeEach(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb()); // loads the English topic map, then the Afrikaans names
});
afterAll(() => db.$disconnect());

/** A copy of the names spreadsheet with one cell changed. */
async function editedCopy(sheet: string, code: string, col: number, value: string) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(FILE);
  const ws = wb.getWorksheet(sheet)!;
  ws.eachRow((row) => {
    if (row.getCell(1).value === code) row.getCell(col).value = value;
  });
  const out = join(tmpdir(), `names-${Date.now()}-${Math.random()}.xlsx`);
  await wb.xlsx.writeFile(out);
  return out;
}

const G4_AF = { gradeNumber: 4, allowDraftContent: true, language: "af" as const };
const G4_EN = { gradeNumber: 4, allowDraftContent: true, language: "en" as const };

describe("Afrikaans curriculum names", () => {
  it("the seed loads every official name as draft, with its page in the Afrikaans CAPS", async () => {
    expect(NAME_FILES).toContain(FILE);
    // Stage 27a: every non-language subject has its official name (Grade 4 maths is one file).
    expect(await db.subjectTranslation.count()).toBe(
      new Set(["MATH", ...readTranscriptions().map((t) => t.subject.code)]).size,
    );
    const g4Maths = { topic: { code: { in: TOPICS.map((t) => t.code) } } };
    expect(await db.topicTranslation.count({ where: g4Maths })).toBe(
      TOPICS.filter((t) => t.af).length,
    );
    expect(
      await db.objectiveTranslation.count({
        where: { objective: { code: { in: OBJECTIVES.map((o) => o.code) } } },
      }),
    ).toBe(OBJECTIVES.filter((o) => o.af).length);
    expect(await db.topicTranslation.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.objectiveTranslation.count({ where: { status: { not: "draft" } } })).toBe(0);

    const count = await db.objectiveTranslation.findFirstOrThrow({
      where: { objective: { code: "G4-T1-01-01" } },
      include: { sourceDocument: true },
    });
    expect(count.text).toBe(
      "Tel aan en terug in 2’s, 3’e, 5’e, 10e, 25’s, 50’s, 100e tussen 0 en minstens 10 000.",
    );
    expect(count.sourcePage).toBe(15);
    expect(count.sourceDocument.versionLabel).toBe("KABV 2011");
    expect(count.sourceDocument.fileRef).toBe("docs/sources/KABV_IF_Wiskunde_Gr4-6_2011.pdf");
  });

  it("stores the wording exactly as in the spreadsheet", async () => {
    for (const o of OBJECTIVES.filter((x) => x.af)) {
      const row = await db.objectiveTranslation.findFirstOrThrow({
        where: { objective: { code: o.code } },
      });
      expect(row.text, o.code).toBe(o.af!.text);
      expect(row.concept, o.code).toBe(o.af!.concept);
    }
  });

  it("importing again changes nothing", async () => {
    const summary = await importNames(fixtures, await readNamesFile(FILE));
    expect(summary.created).toEqual({ subjects: 0, topics: 0, objectives: 0 });
    expect(summary.unchanged.objectives).toBe(OBJECTIVES.filter((o) => o.af).length);
  });

  it("refuses to change existing Afrikaans wording (and writes nothing)", async () => {
    await fixtures.objectiveTranslation.deleteMany({
      where: { objective: { code: "G4-T1-01-03" } },
    });
    const edited = await editedCopy("Objectives", "G4-T1-01-01", 4, "Tel aan en terug.");
    await expect(importNames(fixtures, await readNamesFile(edited))).rejects.toThrow(
      ImportConflictError,
    );
    // The missing row was not added either: all or nothing.
    expect(
      await db.objectiveTranslation.count({ where: { objective: { code: "G4-T1-01-03" } } }),
    ).toBe(0);
  });

  it("refuses a row whose English does not match the database (wrong row)", async () => {
    await fixtures.objectiveTranslation.deleteMany();
    const edited = await editedCopy("Objectives", "G4-T1-01-01", 2, "Count in 7s");
    await expect(importNames(fixtures, await readNamesFile(edited))).rejects.toThrow(/G4-T1-01-01/);
    expect(await db.objectiveTranslation.count()).toBe(0);
  });

  it("refuses Afrikaans wording without a page", async () => {
    const edited = await editedCopy("Objectives", "G4-T1-01-01", 5, "");
    await expect(readNamesFile(edited)).rejects.toThrow(TopicMapError);
  });

  it("the database only accepts known languages", async () => {
    const t = await db.topicTranslation.findFirstOrThrow();
    await expect(
      fixtures.topicTranslation.update({ where: { id: t.id }, data: { language: "xx" } }),
    ).rejects.toThrow();
  });
});

describe("what an Afrikaans child sees", () => {
  it("subject and topic names come from the Afrikaans CAPS", async () => {
    const home = await subjectsForGrade(db, G4_AF);
    // Every subject now has its official Afrikaans name (Stage 27a); a language keeps its own.
    expect(home.subjects.map((s) => s.name)).toEqual([
      "Afrikaans Eerste Addisionele Taal",
      "Afrikaans Huistaal",
      "English First Additional Language",
      "English Home Language",
      "Lewensvaardigheid",
      "Wiskunde",
      "Natuurwetenskappe en Tegnologie",
      "Sosiale Wetenskappe (Geografie)",
      "Sosiale Wetenskappe (Geskiedenis)",
    ]);
    const list = await topicsForSubject(db, "MATH", G4_AF);
    expect(list!.subject.name).toBe("Wiskunde");
    const titles = list!.terms.flatMap((t) => t.topics.map((x) => x.title));
    expect(titles).toContain("Heelgetalle: Vermenigvuldiging");
    expect(titles).toContain("Gewone breuke");
    expect(titles.some((t) => /WHOLE NUMBERS/.test(t))).toBe(false);
    expect(list!.showsDraft).toBe(true);
  });

  it("the grown-ups list is in Afrikaans where official wording exists, else English (marked)", async () => {
    const t = await db.topic.findFirstOrThrow({
      where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
    });
    const topic = await topicForLearner(db, t.id, G4_AF);
    expect(topic!.title).toBe("Heelgetalle: Vermenigvuldiging");
    expect(topic!.subject.name).toBe("Wiskunde");
    const byText = new Map(topic!.objectives.map((o) => [o.text, o.english]));
    expect(byText.get("Veelvoude van 1-syferheelgetalle tot minstens 100.")).toBe(false);
    // No official Afrikaans wording: shown in English and marked so.
    expect(byText.get("Multiplication of one-digit numbers by numbers up to 10")).toBe(true);
  });

  it("an English child still sees the English", async () => {
    expect((await subjectsForGrade(db, G4_EN)).subjects.map((s) => s.name)).toEqual([
      "Afrikaans Eerste Addisionele Taal",
      "Afrikaans Huistaal",
      "English First Additional Language",
      "English Home Language",
      "Life Skills",
      "Mathematics",
      "Natural Sciences and Technology",
      "Social Sciences (Geography)",
      "Social Sciences (History)",
    ]);
    const t = await db.topic.findFirstOrThrow({
      where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
    });
    const topic = await topicForLearner(db, t.id, G4_EN);
    expect(topic!.title).toBe("WHOLE NUMBERS: MULTIPLICATION");
    expect(topic!.objectives.every((o) => !o.english)).toBe(true);
  });

  it("with drafts off, an approved topic shows its English name until the Afrikaans is approved", async () => {
    const t = await db.topic.findFirstOrThrow({
      where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
    });
    await fixtures.topic.update({ where: { id: t.id }, data: { status: "approved" } });
    const live = { ...G4_AF, allowDraftContent: false };
    let topic = await topicForLearner(db, t.id, live);
    expect(topic!.title).toBe("WHOLE NUMBERS: MULTIPLICATION");
    expect(topic!.showsDraft).toBe(false);

    await fixtures.topicTranslation.update({
      where: { topicId_language: { topicId: t.id, language: "af" } },
      data: { status: "approved" },
    });
    topic = await topicForLearner(db, t.id, live);
    expect(topic!.title).toBe("Heelgetalle: Vermenigvuldiging");
    expect(topic!.showsDraft).toBe(false);
  });

  it("a draft Afrikaans name on an approved topic still shows the prototype banner", async () => {
    const t = await db.topic.findFirstOrThrow({
      where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
    });
    await fixtures.topic.update({ where: { id: t.id }, data: { status: "approved" } });
    await fixtures.objective.updateMany({ where: { topicId: t.id }, data: { status: "approved" } });
    const topic = await topicForLearner(db, t.id, G4_AF); // drafts on
    expect(topic!.title).toBe("Heelgetalle: Vermenigvuldiging");
    expect(topic!.showsDraft).toBe(true);
    expect((await topicForLearner(db, t.id, G4_EN))!.showsDraft).toBe(false);
  });
});
