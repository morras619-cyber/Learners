/**
 * Test blueprints (Stage 31a) against the curriculum in the test database: every cited
 * document and ATP task exists, and every Grades 4-7 mathematics topic has a content area.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { mathsContentArea, readBlueprints } from "./blueprints";

const db = testDb();
const { blueprints } = readBlueprints();

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
}, 600_000);

describe("blueprint sources", () => {
  it("cite source documents that are in the curriculum", async () => {
    const titles = new Set(
      (await db.sourceDocument.findMany({ select: { title: true } })).map((d) => d.title),
    );
    for (const b of blueprints) {
      for (const s of b.sources) {
        if (s.kind !== "past_paper")
          expect(titles.has(s.document), `${b.id}: ${s.document}`).toBe(true);
      }
    }
  });

  it("cite ATP formal assessment tasks of the same subject and grade, from that document", async () => {
    for (const b of blueprints) {
      for (const s of b.sources) {
        for (const code of s.topicCodes ?? []) {
          const t = await db.topic.findFirst({
            where: { code },
            include: { subject: true, grade: true, sourceDocument: true },
          });
          expect(t, `${b.id}: ${code}`).not.toBeNull();
          expect(t!.kind, code).toBe("assessment");
          expect(b.subjects, code).toContain(t!.subject.code);
          expect(t!.grade.number, code).toBe(b.grade);
          expect(t!.sourceDocument?.title, code).toBe(s.document);
        }
      }
    }
  });
});

describe("mathematics content areas", () => {
  it("place every Grades 4-7 mathematics topic in a CAPS content area", async () => {
    const topics = await db.topic.findMany({
      where: { kind: "topic", subject: { code: "MATH" }, grade: { number: { gte: 4, lte: 7 } } },
      select: { code: true, title: true },
    });
    expect(topics.length).toBeGreaterThan(50);
    // One Grade 7 project task is filed as a topic in the ATP's layout; it is not teaching content.
    const content = topics.filter((t) => !t.title.startsWith("FORMAL ASSESSMENT TASK"));
    const missing = content.filter((t) => mathsContentArea(t.title) === null);
    expect(missing).toEqual([]);
  });
});
