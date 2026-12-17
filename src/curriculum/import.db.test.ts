import { copyFileSync } from "node:fs";
import { join } from "node:path";
import ExcelJS from "exceljs";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { ImportConflictError, importTopicMap } from "./import";
import { readTopicMap, TopicMapError } from "./topic-map";
import { DEMO_CHILDREN, seedCurriculum, seedDemoFamily } from "@/db/seed";
import { tmpdir } from "node:os";

const FILE = "data/curriculum/grade4_maths_2026_atp_topic_map.xlsx";
const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();

beforeEach(() => resetDb(db));
afterAll(() => db.$disconnect());

/** Make a copy of the spreadsheet with one cell changed. */
async function editedCopy(sheet: string, row: number, col: number, value: string | number) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(FILE);
  wb.getWorksheet(sheet)!.getRow(row).getCell(col).value = value;
  const out = join(tmpdir(), `topic-map-${Date.now()}-${Math.random()}.xlsx`);
  await wb.xlsx.writeFile(out);
  return out;
}

describe("Grade 4 topic map import", () => {
  it("loads every row as draft, keeping ATP page numbers", async () => {
    const summary = await importTopicMap(fixtures, await readTopicMap(FILE));
    expect(summary.created).toEqual({
      topics: 25,
      objectives: 77,
      priorKnowledge: 52,
      prerequisites: 0,
      flags: 23,
    });
    expect(await db.objective.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.topic.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.priorKnowledge.count({ where: { status: { not: "draft" } } })).toBe(0);
    expect(await db.objectivePrerequisite.count()).toBe(0); // founder: leave empty

    const factors = await db.objective.findFirstOrThrow({
      where: { text: "Factors of two-digit whole numbers to at least 100" },
      include: { topic: { include: { term: true } } },
    });
    expect(factors.sourcePage).toBe(2);
    expect(factors.topic.term.number).toBe(1);
    expect(factors.topic.title).toBe("WHOLE NUMBERS: MULTIPLICATION");
  });

  it("stores objective wording exactly as it is in the spreadsheet", async () => {
    const { version } = await importTopicMap(fixtures, await readTopicMap(FILE));
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(FILE);
    const ws = wb.getWorksheet("Objectives")!;
    let checked = 0;
    for (let r = 2; r <= ws.rowCount; r++) {
      const code = String(ws.getRow(r).getCell(1).value ?? "");
      if (!code) continue;
      const text = String(ws.getRow(r).getCell(6).value);
      const obj = await db.objective.findFirstOrThrow({
        where: { code, topic: { curriculumVersion: { name: version } } },
      });
      expect(obj.text).toBe(text);
      checked++;
    }
    expect(checked).toBe(77);
  });

  it("records CAPS cross-references and which terms CAPS uses", async () => {
    await importTopicMap(fixtures, await readTopicMap(FILE));
    const time = await db.topic.findFirstOrThrow({
      where: { title: "TIME" },
      include: { references: true, term: true },
    });
    expect(time.term.number).toBe(4); // follows the ATP (founder decision)
    expect(time.references[0]).toMatchObject({
      label: "4.4 Time",
      pages: "27",
      placedInTerms: [1],
    });
  });

  it("records the founder's decisions on the flags", async () => {
    await importTopicMap(fixtures, await readTopicMap(FILE));
    expect(await db.curriculumFlag.count({ where: { decision: { not: null } } })).toBe(10);
    const viewing = await db.curriculumFlag.findFirstOrThrow({
      where: { issue: { startsWith: "Viewing objects" } },
    });
    expect(viewing.decision).toMatch(/leave out/);
    // Left-out topics are not imported
    expect(await db.topic.count({ where: { title: { contains: "VIEWING" } } })).toBe(0);
  });

  it("can be run again without creating duplicates", async () => {
    await importTopicMap(fixtures, await readTopicMap(FILE));
    const again = await importTopicMap(fixtures, await readTopicMap(FILE));
    expect(again.created).toEqual({
      topics: 0,
      objectives: 0,
      priorKnowledge: 0,
      prerequisites: 0,
      flags: 0,
    });
    expect(await db.objective.count()).toBe(77);
  });

  it("never changes a reviewed item's status when re-imported", async () => {
    await importTopicMap(fixtures, await readTopicMap(FILE));
    const one = await db.objective.findFirstOrThrow();
    await fixtures.objective.update({ where: { id: one.id }, data: { status: "approved" } });
    await importTopicMap(fixtures, await readTopicMap(FILE));
    expect((await db.objective.findUniqueOrThrow({ where: { id: one.id } })).status).toBe(
      "approved",
    );
  });

  it("refuses to change wording, and changes nothing at all when it refuses", async () => {
    const { version } = await importTopicMap(fixtures, await readTopicMap(FILE));
    const original = await db.objective.findFirstOrThrow({
      where: { code: "G4-T1-01-01", topic: { curriculumVersion: { name: version } } },
    });
    const changed = await editedCopy("Objectives", 2, 6, "Count forwards in 2s (REWORDED)");
    const topicsBefore = await db.topic.count();

    await expect(importTopicMap(fixtures, await readTopicMap(changed))).rejects.toBeInstanceOf(
      ImportConflictError,
    );
    expect((await db.objective.findUniqueOrThrow({ where: { id: original.id } })).text).toBe(
      original.text,
    );
    expect(await db.topic.count()).toBe(topicsBefore);
  });

  it("rejects a spreadsheet with a broken row instead of guessing", async () => {
    const badPage = await editedCopy("Objectives", 2, 7, 0);
    await expect(readTopicMap(badPage)).rejects.toBeInstanceOf(TopicMapError);
    const badTopic = await editedCopy("Objectives", 2, 2, "G4-T9-99");
    await expect(readTopicMap(badTopic)).rejects.toThrow(/unknown topic/);
  });

  it("can read a copy of the file anywhere (no hard-coded paths)", async () => {
    const copy = join(tmpdir(), `copy-${Date.now()}.xlsx`);
    copyFileSync(FILE, copy);
    expect((await readTopicMap(copy)).objectives).toHaveLength(77);
  });
});

// Loading the whole curriculum (every subject's topics and question files) into an empty
// database takes longer than the usual 30 seconds now that Grades 1-3 languages have
// questions (Stage 35), so these tests get two minutes.
const FULL_SEED = 120_000;

describe("seed", () => {
  it(
    "activates the 2026 ATP and creates the made-up demo family once",
    async () => {
      await seedCurriculum(adminDb());
      await seedDemoFamily(db, { isProduction: false });
      await seedDemoFamily(db, { isProduction: false });
      expect(
        (await db.curriculumVersion.findFirstOrThrow({ where: { isActive: true } })).name,
      ).toBe("2026 ATP");
      expect(await db.grade.count()).toBe(7);
      expect(await db.user.count()).toBe(1);
      expect(await db.learnerProfile.count()).toBe(DEMO_CHILDREN.length);
      expect(await db.guardianLink.count()).toBe(DEMO_CHILDREN.length);
      expect(await db.consentRecord.count({ where: { type: "child_data_processing" } })).toBe(
        DEMO_CHILDREN.length,
      );
      expect(await db.account.count({ where: { providerId: "credential" } })).toBe(1);
    },
    FULL_SEED,
  );

  it(
    "adds demo children that an older demo family is missing (Anri, in Afrikaans)",
    async () => {
      await seedCurriculum(adminDb());
      await seedDemoFamily(db, { isProduction: false });
      await db.learnerProfile.deleteMany({ where: { nickname: "Anri" } });
      await seedDemoFamily(db, { isProduction: false });
      const anri = await db.learnerProfile.findFirstOrThrow({ where: { nickname: "Anri" } });
      expect(anri.language).toBe("af");
      expect(await db.learnerProfile.count()).toBe(DEMO_CHILDREN.length);
    },
    FULL_SEED,
  );

  it("refuses to create the demo family in production", async () => {
    await expect(seedDemoFamily(db, { isProduction: true })).rejects.toThrow(/production/);
  });
});
