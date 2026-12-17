/**
 * What learners can see (status, ALLOW_DRAFT_CONTENT, grade, active version) and who can
 * change content status, against the real Grade 4 topic map in the test database.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum, seedDemoAdmin } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import { setAdmin } from "@/lib/admins";
import { getConfig } from "@/lib/config";
import { subjectsForGrade, topicForLearner, topicsForSubject } from "./browse";
import { changeContentStatus, InvalidTransitionError, NotAuthorizedError } from "./status";

const db = testDb();
// Curriculum is read-only to the website role: fixtures and imports go through the privileged test connection.
const fixtures = adminDb();
const G4 = { gradeNumber: 4, allowDraftContent: false };
const G4_DRAFTS = { gradeNumber: 4, allowDraftContent: true };

let adminId = "";

async function approve(type: "topic" | "objective", id: string) {
  await changeContentStatus(db, adminId, { type, id, to: "in_review" });
  await changeContentStatus(db, adminId, { type, id, to: "approved" });
}

const multiplication = () =>
  db.topic.findFirstOrThrow({
    where: { code: "G4-T1-05" },
    include: { objectives: { orderBy: { sortOrder: "asc" } } },
  });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
});
beforeEach(async () => {
  // Put every item back to draft between tests (the curriculum itself stays loaded).
  await fixtures.topic.updateMany({
    data: { status: "draft", reviewedById: null, reviewedAt: null },
  });
  await fixtures.objective.updateMany({
    data: { status: "draft", reviewedById: null, reviewedAt: null },
  });
  await fixtures.curriculumVersion.updateMany({ data: { isActive: true } });
  await db.session.deleteMany();
  await db.account.deleteMany();
  await db.consentRecord.deleteMany();
  await db.user.deleteMany();
  adminId = (await seedDemoAdmin(db, { isProduction: false, authSecret: getConfig().authSecret }))
    .id;
});
afterAll(() => db.$disconnect());

describe("what learners see", () => {
  it("with drafts switched off, unreviewed content is hidden", async () => {
    expect((await subjectsForGrade(db, G4)).subjects).toEqual([]);
    expect(await topicsForSubject(db, "MATH", G4)).toBeNull();
    const t = await multiplication();
    expect(await topicForLearner(db, t.id, G4)).toBeNull();
  });

  it("with drafts switched on, draft content is shown and flagged for the prototype banner", async () => {
    const home = await subjectsForGrade(db, G4_DRAFTS);
    expect(home.subjects.map((s) => s.name)).toEqual([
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
    expect(home.showsDraft).toBe(true);
    const topics = await topicsForSubject(db, "MATH", G4_DRAFTS);
    expect(topics!.terms.map((t) => t.number)).toEqual([1, 2, 3, 4]);
    expect(topics!.showsDraft).toBe(true);
  });

  it("does not list assessment or revision rows as topics", async () => {
    const topics = await topicsForSubject(db, "MATH", G4_DRAFTS);
    const titles = topics!.terms.flatMap((t) => t.topics.map((x) => x.title));
    expect(titles.length).toBe(
      await db.topic.count({
        where: { kind: "topic", grade: { number: 4 }, subject: { code: "MATH" } },
      }),
    );
    expect(titles.some((t) => /ASSESSMENT|REVISION/i.test(t))).toBe(false);
  });

  it("an approved topic shows without drafts, with only its approved objectives", async () => {
    const t = await multiplication();
    await approve("topic", t.id);
    await approve("objective", t.objectives[0].id);

    const home = await subjectsForGrade(db, G4);
    expect(home).toEqual({
      subjects: [expect.objectContaining({ code: "MATH" })],
      showsDraft: false,
    });
    const topic = await topicForLearner(db, t.id, G4);
    expect(topic!.objectives.map((o) => o.id)).toEqual([t.objectives[0].id]);
    expect(topic!.showsDraft).toBe(false);

    // With drafts on, the same topic also shows its draft objectives -> banner needed
    const withDrafts = await topicForLearner(db, t.id, G4_DRAFTS);
    expect(withDrafts!.objectives).toHaveLength(t.objectives.length);
    expect(withDrafts!.showsDraft).toBe(true);
  });

  it("retired content is never shown, even with drafts on", async () => {
    const t = await multiplication();
    await approve("topic", t.id);
    await changeContentStatus(db, adminId, { type: "topic", id: t.id, to: "retired" });
    expect(await topicForLearner(db, t.id, G4_DRAFTS)).toBeNull();
  });

  it("children only see their own grade", async () => {
    const t = await multiplication();
    await approve("topic", t.id);
    expect(await topicForLearner(db, t.id, { gradeNumber: 2, allowDraftContent: true })).toBeNull();
    expect(await topicForLearner(db, t.id, { gradeNumber: 5, allowDraftContent: true })).toBeNull();
  });

  it("only the active curriculum version is shown", async () => {
    await fixtures.curriculumVersion.updateMany({ data: { isActive: false } });
    expect((await subjectsForGrade(db, G4_DRAFTS)).subjects).toEqual([]);
  });
});

describe("changing content status", () => {
  it("an admin moves content through review; reviewer, time and audit are recorded", async () => {
    const t = await multiplication();
    const start = new Date();
    await approve("topic", t.id);
    const after = await db.topic.findUniqueOrThrow({ where: { id: t.id } });
    expect(after.status).toBe("approved");
    expect(after.reviewedById).toBe(adminId);
    expect(after.reviewedAt).not.toBeNull();
    const logs = await db.auditLog.findMany({
      where: { action: "admin.content_status_changed", targetId: t.id, createdAt: { gte: start } },
      orderBy: { createdAt: "asc" },
    });
    expect(logs.map((l) => l.metadata)).toEqual([
      { code: t.code, from: "draft", to: "in_review" },
      { code: t.code, from: "in_review", to: "approved" },
    ]);
    expect(logs[0].actorUserId).toBe(adminId);
  });

  it("practice questions are reviewed the same way, recorded by template name", async () => {
    const t = await multiplication();
    const q = await db.question.findFirstOrThrow({
      where: { objectiveId: { in: t.objectives.map((o) => o.id) }, templateKey: "multiply" },
    });
    await fixtures.question.update({ where: { id: q.id }, data: { status: "draft" } });
    const start = new Date();
    await expect(
      changeContentStatus(db, adminId, { type: "question", id: q.id, to: "approved" }),
    ).rejects.toBeInstanceOf(InvalidTransitionError);
    await changeContentStatus(db, adminId, { type: "question", id: q.id, to: "in_review" });
    await changeContentStatus(db, adminId, { type: "question", id: q.id, to: "approved" });
    const after = await db.question.findUniqueOrThrow({ where: { id: q.id } });
    expect(after.status).toBe("approved");
    expect(after.reviewedById).toBe(adminId);
    const logs = await db.auditLog.findMany({
      where: { action: "admin.content_status_changed", targetId: q.id, createdAt: { gte: start } },
      orderBy: { createdAt: "asc" },
    });
    expect(logs.map((l) => l.metadata)).toEqual([
      { code: "multiply", from: "draft", to: "in_review" },
      { code: "multiply", from: "in_review", to: "approved" },
    ]);
    await fixtures.question.update({ where: { id: q.id }, data: { status: "draft" } });
  });

  it("an admin without two-step login set up cannot change status", async () => {
    const t = await multiplication();
    await db.user.update({ where: { id: adminId }, data: { twoFactorEnabled: false } });
    try {
      await expect(
        changeContentStatus(db, adminId, { type: "topic", id: t.id, to: "in_review" }),
      ).rejects.toBeInstanceOf(NotAuthorizedError);
    } finally {
      await db.user.update({ where: { id: adminId }, data: { twoFactorEnabled: true } });
    }
  });

  it("content cannot skip review (draft straight to approved)", async () => {
    const t = await multiplication();
    await expect(
      changeContentStatus(db, adminId, { type: "topic", id: t.id, to: "approved" }),
    ).rejects.toBeInstanceOf(InvalidTransitionError);
    expect((await db.topic.findUniqueOrThrow({ where: { id: t.id } })).status).toBe("draft");
  });

  it("a parent (not an admin) cannot change status", async () => {
    const parent = await db.user.create({ data: { email: "p@example.com", emailVerified: true } });
    const t = await multiplication();
    await expect(
      changeContentStatus(db, parent.id, { type: "topic", id: t.id, to: "in_review" }),
    ).rejects.toBeInstanceOf(NotAuthorizedError);
    expect((await db.topic.findUniqueOrThrow({ where: { id: t.id } })).status).toBe("draft");
  });

  it("re-importing the topic map never undoes an approval", async () => {
    const t = await multiplication();
    await approve("topic", t.id);
    await seedCurriculum(adminDb());
    expect((await db.topic.findUniqueOrThrow({ where: { id: t.id } })).status).toBe("approved");
  });
});

describe("admin accounts", () => {
  it("can only be granted to an existing account with a confirmed email", async () => {
    await expect(setAdmin(db, "nobody@example.com", true)).rejects.toThrow(/sign up first/);
    await db.user.create({ data: { email: "new@example.com" } });
    await expect(setAdmin(db, "new@example.com", true)).rejects.toThrow(/not confirmed/);
  });

  it("granting and removing admin is recorded and signs the person out", async () => {
    const u = await db.user.create({ data: { email: "teacher@example.com", emailVerified: true } });
    await db.session.create({
      data: { userId: u.id, token: "t", expiresAt: new Date(Date.now() + 3600_000) },
    });
    expect((await setAdmin(db, "Teacher@Example.com", true)).role).toBe("admin");
    expect(await db.session.count({ where: { userId: u.id } })).toBe(0);
    expect((await setAdmin(db, "teacher@example.com", false)).role).toBe("parent");
    const actions = (await db.auditLog.findMany({ where: { targetId: u.id } })).map(
      (a) => a.action,
    );
    expect(actions).toEqual(expect.arrayContaining(["admin.granted", "admin.revoked"]));
  });

  it("the demo admin is never created in production", async () => {
    await expect(seedDemoAdmin(db, { isProduction: true, authSecret: "x" })).rejects.toThrow(
      /production/,
    );
  });
});
