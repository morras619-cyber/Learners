/**
 * CRA5E.2: a diagnostic skill code is unique only within a curriculum version. When a second,
 * inactive version (for example a future 2027 import) has a skill with the same code, the
 * teaching engine must keep using the skill of the ACTIVE version, even if the other row is newer.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { journeyStartCheck } from "./store";

const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();
const MIX_UP = "ADDS_TOPS_AND_BOTTOMS";

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
  process.env.TEACHING_ENGINE = "true";
  resetConfigForTests();
});
afterAll(async () => {
  delete process.env.TEACHING_ENGINE;
  resetConfigForTests();
  await db.$disconnect();
});

describe("skill lookups stay in the active curriculum version (CRA5E.2)", () => {
  it("a newer inactive version with the same skill code is never chosen", async () => {
    const active = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-ADDSUB", curriculumVersion: { isActive: true } },
    });
    // A second, inactive version holding a skill with the same code, created later.
    const other = await fixtures.curriculumVersion.create({
      data: { name: "2027 CRA5E2 TEST", isActive: false },
    });
    const twin = await fixtures.diagnosticSkill.create({
      data: {
        curriculumVersionId: other.id,
        code: active.code,
        topicId: active.topicId,
        kind: active.kind,
        gradeLabel: active.gradeLabel,
        name: active.name,
        description: active.description,
        childName: active.childName,
        childNameAf: active.childNameAf,
        sortOrder: active.sortOrder,
        createdAt: new Date(Date.now() + 60_000),
      },
    });
    expect(await db.diagnosticSkill.count({ where: { code: "FR6-ADDSUB" } })).toBe(2);

    // A child with an open journey on the ACTIVE skill: the check must find that journey.
    const parent = await db.user.create({
      data: { email: "cra5e2-version@example.test", emailVerified: true },
    });
    await giveAccountConsent(db, parent.id);
    const child = await createChild(db, parent.id, {
      nickname: "Version",
      gradeNumber: 6,
      avatarKey: "lion",
      pin: "1234",
      consent: true,
    });
    const journey = await db.skillJourney.create({
      data: {
        learnerProfileId: child.id,
        skillId: active.id,
        packKey: "grade6-fractions",
        rulesVersion: "test",
        poolVersion: "test",
        mixUp: MIX_UP,
        startedOn: new Date("2027-03-01"),
      },
    });

    const check = await journeyStartCheck(db, child.id, "FR6-ADDSUB", MIX_UP);
    expect(check.open?.id).toBe(journey.id);
    expect(check.open?.skillId).not.toBe(twin.id);

    // Clean up so other files see one version only (the database is reset per file anyway).
    await db.skillJourney.deleteMany({ where: { id: journey.id } });
    await fixtures.diagnosticSkill.delete({ where: { id: twin.id } });
    await fixtures.curriculumVersion.delete({ where: { id: other.id } });
  });
});
