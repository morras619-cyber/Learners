/**
 * Checks that the database itself enforces our rules, even if app code has a bug.
 */
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { resetDb, testDb } from "./test-helpers";

const db = testDb();

async function makeCurriculum(code = "T-01") {
  const version = await db.curriculumVersion.upsert({
    where: { name: "Test version" },
    update: {},
    create: { name: "Test version" },
  });
  const doc = await db.sourceDocument.upsert({
    where: { title_versionLabel: { title: "Test doc", versionLabel: "v1" } },
    update: {},
    create: { title: "Test doc", versionLabel: "v1", year: 2026 },
  });
  const subject = await db.subject.upsert({
    where: { code: "MATH" },
    update: {},
    create: { code: "MATH", name: "Mathematics" },
  });
  const grade = await db.grade.upsert({
    where: { number: 4 },
    update: {},
    create: { number: 4, name: "Grade 4" },
  });
  const term = await db.term.upsert({
    where: { curriculumVersionId_number: { curriculumVersionId: version.id, number: 1 } },
    update: {},
    create: { curriculumVersionId: version.id, number: 1 },
  });
  const topic = await db.topic.create({
    data: {
      curriculumVersionId: version.id,
      subjectId: subject.id,
      gradeId: grade.id,
      termId: term.id,
      code,
      kind: "topic",
      title: "TEST TOPIC",
      weeks: "1",
      hours: "1",
      sortOrder: 1,
      sourceDocumentId: doc.id,
      sourcePages: "1",
    },
  });
  const objective = await db.objective.create({
    data: {
      curriculumVersionId: version.id,
      topicId: topic.id,
      code: `${code}-01`,
      concept: "Concept",
      text: "Objective text",
      sortOrder: 1,
      sourceDocumentId: doc.id,
      sourcePage: 1,
    },
  });
  return { version, doc, topic, objective };
}

async function makeFamily(email = "parent@example.com") {
  const parent = await db.user.create({ data: { email } });
  const child = await db.learnerProfile.create({
    data: { nickname: "Test", gradeNumber: 4, avatarKey: "lion", pinHash: "$argon2id$fake" },
  });
  await db.guardianLink.create({
    data: { userId: parent.id, learnerProfileId: child.id, relationship: "primary" },
  });
  return { parent, child };
}

beforeEach(() => resetDb(db));
afterAll(() => db.$disconnect());

describe("curriculum rules", () => {
  it("new content starts as draft", async () => {
    const { topic, objective } = await makeCurriculum();
    expect(topic.status).toBe("draft");
    expect(objective.status).toBe("draft");
  });

  it("only allows grades 1-7", async () => {
    await expect(db.grade.create({ data: { number: 0, name: "x" } })).rejects.toThrow();
    await expect(db.grade.create({ data: { number: 8, name: "x" } })).rejects.toThrow();
    await expect(db.grade.create({ data: { number: 7, name: "Grade 7" } })).resolves.toBeTruthy();
  });

  it("only allows terms 1-4", async () => {
    const { version } = await makeCurriculum();
    await expect(
      db.term.create({ data: { curriculumVersionId: version.id, number: 5 } }),
    ).rejects.toThrow();
  });

  it("requires a page number above 0 and non-blank objective text", async () => {
    const { version, topic, doc } = await makeCurriculum();
    const base = {
      curriculumVersionId: version.id,
      topicId: topic.id,
      concept: "c",
      sortOrder: 2,
      sourceDocumentId: doc.id,
    };
    await expect(
      db.objective.create({ data: { ...base, code: "X1", text: "ok", sourcePage: 0 } }),
    ).rejects.toThrow();
    await expect(
      db.objective.create({ data: { ...base, code: "X2", text: "   ", sourcePage: 1 } }),
    ).rejects.toThrow();
  });

  it("does not allow the same objective code twice in one version", async () => {
    const { version, topic, doc, objective } = await makeCurriculum();
    await expect(
      db.objective.create({
        data: {
          curriculumVersionId: version.id,
          topicId: topic.id,
          code: objective.code,
          concept: "c",
          text: "t",
          sortOrder: 2,
          sourceDocumentId: doc.id,
          sourcePage: 1,
        },
      }),
    ).rejects.toThrow();
  });

  it("does not allow an objective to be its own prerequisite", async () => {
    const { objective } = await makeCurriculum();
    await expect(
      db.objectivePrerequisite.create({
        data: { objectiveId: objective.id, requiresObjectiveId: objective.id },
      }),
    ).rejects.toThrow();
  });

  it("allows only one active curriculum version", async () => {
    await db.curriculumVersion.create({ data: { name: "A", isActive: true } });
    await expect(
      db.curriculumVersion.create({ data: { name: "B", isActive: true } }),
    ).rejects.toThrow();
    await expect(
      db.curriculumVersion.create({ data: { name: "C", isActive: false } }),
    ).resolves.toBeTruthy();
  });

  it("template questions need a template key; authored ones need a prompt and answer", async () => {
    const { objective } = await makeCurriculum();
    const base = { objectiveId: objective.id, type: "numeric" as const };
    await expect(db.question.create({ data: { ...base, source: "template" } })).rejects.toThrow();
    await expect(
      db.question.create({ data: { ...base, source: "authored", prompt: "2+2?" } }),
    ).rejects.toThrow();
    await expect(
      db.question.create({ data: { ...base, source: "template", templateKey: "add-4-digit" } }),
    ).resolves.toBeTruthy();
  });

  it("will not delete an objective that a child has practised (retire it instead)", async () => {
    const { topic, objective } = await makeCurriculum();
    const { child } = await makeFamily();
    const session = await db.practiceSession.create({
      data: { learnerProfileId: child.id, topicId: topic.id },
    });
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        questionIndex: 0,
        learnerProfileId: child.id,
        objectiveId: objective.id,
        shown: { prompt: "1+1" },
        answerGiven: "2",
        isCorrect: true,
      },
    });
    await expect(db.objective.delete({ where: { id: objective.id } })).rejects.toThrow();
  });
});

describe("account and child-data rules", () => {
  it("stores emails in lower case and only once", async () => {
    await expect(db.user.create({ data: { email: "Parent@Example.com" } })).rejects.toThrow();
    await db.user.create({ data: { email: "parent@example.com" } });
    await expect(db.user.create({ data: { email: "parent@example.com" } })).rejects.toThrow();
  });

  it("only allows grades 1-7 and nicknames of 1-30 characters for children", async () => {
    const base = { avatarKey: "lion", pinHash: "x" };
    await expect(
      db.learnerProfile.create({ data: { ...base, nickname: "A", gradeNumber: 8 } }),
    ).rejects.toThrow();
    await expect(
      db.learnerProfile.create({ data: { ...base, nickname: "A".repeat(31), gradeNumber: 4 } }),
    ).rejects.toThrow();
    await expect(
      db.learnerProfile.create({ data: { ...base, nickname: "   ", gradeNumber: 4 } }),
    ).rejects.toThrow();
    await expect(
      db.learnerProfile.create({ data: { ...base, nickname: "A".repeat(30), gradeNumber: 1 } }),
    ).resolves.toBeTruthy();
  });

  it("limits a child's answer to 50 characters", async () => {
    const { topic, objective } = await makeCurriculum();
    const { child } = await makeFamily();
    const session = await db.practiceSession.create({
      data: { learnerProfileId: child.id, topicId: topic.id },
    });
    await expect(
      db.attempt.create({
        data: {
          practiceSessionId: session.id,
          questionIndex: 0,
          learnerProfileId: child.id,
          objectiveId: objective.id,
          shown: {},
          answerGiven: "9".repeat(51),
          isCorrect: false,
        },
      }),
    ).rejects.toThrow();
  });

  it("rejects impossible mastery and session counts", async () => {
    const { topic, objective } = await makeCurriculum();
    const { child } = await makeFamily();
    await expect(
      db.mastery.create({
        data: {
          learnerProfileId: child.id,
          objectiveId: objective.id,
          attemptsCount: 2,
          correctCount: 3,
        },
      }),
    ).rejects.toThrow();
    await expect(
      db.practiceSession.create({
        data: { learnerProfileId: child.id, topicId: topic.id, questionCount: 5, correctCount: 6 },
      }),
    ).rejects.toThrow();
  });

  it("XP: amounts must be positive and rows can never be edited", async () => {
    const { child } = await makeFamily();
    await expect(
      db.xpLedger.create({
        data: { learnerProfileId: child.id, amount: 0, reason: "session_completed" },
      }),
    ).rejects.toThrow();
    const xp = await db.xpLedger.create({
      data: { learnerProfileId: child.id, amount: 10, reason: "session_completed" },
    });
    await expect(
      db.xpLedger.update({ where: { id: xp.id }, data: { amount: 1000 } }),
    ).rejects.toThrow(/append-only/);
  });

  it("audit log rows can never be edited or deleted", async () => {
    const row = await db.auditLog.create({ data: { actorType: "system", action: "test.event" } });
    await expect(
      db.auditLog.update({ where: { id: row.id }, data: { action: "changed" } }),
    ).rejects.toThrow(/append-only/);
    await expect(db.auditLog.delete({ where: { id: row.id } })).rejects.toThrow(/append-only/);
    expect(await db.auditLog.count()).toBe(1);
  });

  it("a guardian can be linked to a child only once", async () => {
    const { parent, child } = await makeFamily();
    await expect(
      db.guardianLink.create({
        data: { userId: parent.id, learnerProfileId: child.id, relationship: "guardian" },
      }),
    ).rejects.toThrow();
  });

  it("deleting a child really removes their learning data, keeps consent proof and the audit log", async () => {
    const { topic, objective } = await makeCurriculum();
    const { parent, child } = await makeFamily();
    const session = await db.practiceSession.create({
      data: { learnerProfileId: child.id, topicId: topic.id },
    });
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        questionIndex: 0,
        learnerProfileId: child.id,
        objectiveId: objective.id,
        shown: {},
        answerGiven: "2",
        isCorrect: true,
      },
    });
    await db.mastery.create({ data: { learnerProfileId: child.id, objectiveId: objective.id } });
    await db.xpLedger.create({
      data: {
        learnerProfileId: child.id,
        practiceSessionId: session.id,
        amount: 5,
        reason: "session_completed",
      },
    });
    const consent = await db.consentRecord.create({
      data: {
        userId: parent.id,
        learnerProfileId: child.id,
        type: "child_data_processing",
        documentVersion: "v1",
      },
    });
    await db.auditLog.create({
      data: {
        actorType: "parent",
        actorUserId: parent.id,
        action: "learner.created",
        targetType: "learner",
        targetId: child.id,
      },
    });

    await db.learnerProfile.delete({ where: { id: child.id } });

    expect(await db.practiceSession.count()).toBe(0);
    expect(await db.attempt.count()).toBe(0);
    expect(await db.mastery.count()).toBe(0);
    expect(await db.xpLedger.count()).toBe(0);
    expect(await db.guardianLink.count()).toBe(0);
    const kept = await db.consentRecord.findUniqueOrThrow({ where: { id: consent.id } });
    expect(kept.learnerProfileId).toBeNull();
    expect(await db.auditLog.count()).toBe(1);
    // Curriculum is untouched
    expect(await db.objective.count()).toBe(1);
  });
});
