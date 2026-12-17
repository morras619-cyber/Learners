/**
 * CRA5E.3: a fresh database is seeded with "2026 ATP" active as the grandfathered legacy record,
 * with exactly the facts the backfill gives the existing hosted row, so the activation guard
 * allows it. Seeding again changes nothing.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ACTIVE_VERSION, legacyActivationFacts, seedCurriculum } from "./seed";
import { adminDb, resetDb, testDb } from "./test-helpers";

const db = testDb();
// The value pinned in src/curriculum/version-record-hash.test.ts and passed to the backfill.
const LEGACY_HASH = "61442939b2912aa63ba6c1aeb079891b8c1f8e36cd13242edb7f173e97f00c68";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
});
afterAll(async () => {
  await db.$disconnect();
});

describe("seeding a fresh database", () => {
  it("activates 2026 ATP as the grandfathered legacy record, as the backfill would", async () => {
    const active = await db.curriculumVersion.findMany({ where: { isActive: true } });
    expect(active).toHaveLength(1);
    expect(active[0]).toMatchObject({
      name: ACTIVE_VERSION,
      registryId: "legacy-2026-atp-db",
      academicYear: 2026,
      lifecycleStatus: "draft",
      isGrandfathered: true,
      recordHash: LEGACY_HASH,
      approvedAt: null,
    });
  });

  it("seeding again changes nothing", async () => {
    const before = await db.curriculumVersion.findMany({ orderBy: { name: "asc" } });
    await seedCurriculum(adminDb());
    expect(await db.curriculumVersion.findMany({ orderBy: { name: "asc" } })).toEqual(before);
  });

  it("refuses to activate any other version name", () => {
    expect(() => legacyActivationFacts("2027 CAPS")).toThrow(/only an approved version/);
  });
});
