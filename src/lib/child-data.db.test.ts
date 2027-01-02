/**
 * Downloading and deleting a child's data, against the test database.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { seededRng } from "@/practice/numbers";
import { practiceView, startPractice, submitAnswer, submitHelp } from "@/practice/session";
import { ConfirmationMismatchError, deleteChild, exportChildData } from "./child-data";
import { giveAccountConsent } from "./consent";
import { childLogin, createFamilyDevice } from "./family-device";
import { ChildNotFoundError, createChild } from "./learners";

const db = testDb();
let multiplicationId = "";

async function family(email: string, nickname: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 4,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, childId: child.id };
}

/** A child with a bit of everything: a log-in, a finished session, progress and XP. */
async function withHistory(email: string, nickname: string) {
  const f = await family(email, nickname);
  const { token } = await createFamilyDevice(db, f.parentId);
  expect((await childLogin(db, token, f.childId, "1234")).ok).toBe(true);
  const id = (await startPractice(db, { id: f.childId, gradeNumber: 4 }, multiplicationId, {
    allowDraftContent: true,
    rng: seededRng(7),
  }))!;
  for (let i = 0; i < 10; i++) {
    await submitAnswer(db, f.childId, { sessionId: id, index: i, answer: "0", timeTakenMs: 9000 });
  }
  // Stage 49a: the last answer was wrong; the child asks to see the answer (a help try).
  const help = (await practiceView(db, f.childId, id))!.help;
  if (help) {
    await submitHelp(db, f.childId, { sessionId: id, index: 9, step: help.step, gaveUp: true });
  }
  return f;
}

const childRows = async (childId: string) => ({
  profile: await db.learnerProfile.count({ where: { id: childId } }),
  sessions: await db.practiceSession.count({ where: { learnerProfileId: childId } }),
  attempts: await db.attempt.count({ where: { learnerProfileId: childId } }),
  helpTries: await db.helpTry.count({ where: { learnerProfileId: childId } }),
  mastery: await db.mastery.count({ where: { learnerProfileId: childId } }),
  xp: await db.xpLedger.count({ where: { learnerProfileId: childId } }),
  logins: await db.learnerSession.count({ where: { learnerProfileId: childId } }),
  links: await db.guardianLink.count({ where: { learnerProfileId: childId } }),
  consents: await db.consentRecord.count({ where: { learnerProfileId: childId } }),
});

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  multiplicationId = (await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } })).id;
});
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
});
afterAll(() => db.$disconnect());

describe("downloading a child's data", () => {
  it("includes everything stored about the child, but never the PIN", async () => {
    const f = await withHistory("a@example.com", "Lindi");
    const data = await exportChildData(db, f.parentId, f.childId);
    expect(data.profile.nickname).toBe("Lindi");
    expect(data.consents).toHaveLength(1);
    expect(data.practiceSessions).toHaveLength(1);
    expect(data.practiceSessions[0].attempts).toHaveLength(10);
    // Tries after help (Stage 49a) come with the answer they followed.
    const tries = data.practiceSessions[0].attempts.flatMap((a) => a.helpTries);
    expect(tries).toEqual([expect.objectContaining({ gaveUp: true, answerGiven: "" })]);
    expect(data.progress.length).toBeGreaterThan(0);
    // The stored rows are working notes, and the file says so. Each answer names its part of the
    // topic, so the counts can be followed back to the answers (#117).
    expect(data.aboutProgress).toContain("not a conclusion about what your child can do");
    const answers = data.practiceSessions[0].attempts.filter(
      (a) => !a.hintShown && !a.exampleShown,
    );
    for (const p of data.progress)
      expect(answers.filter((a) => a.objective.code === p.objective.code)).toHaveLength(
        p.attemptsCount,
      );
    expect(data.xp.length).toBeGreaterThan(0);
    expect(data.logIns).toHaveLength(1);
    expect(data.linkedPhones).toEqual([]);
    expect(data.events.map((e) => e.action)).toContain("learner.login");
    const text = JSON.stringify(data);
    expect(text).not.toMatch(/pinHash|argon2|tokenHash/);
    const log = await db.auditLog.findFirst({
      where: { action: "learner.data_exported", targetId: f.childId },
    });
    expect(log?.actorUserId).toBe(f.parentId);
  });

  it("another family cannot download it", async () => {
    const a = await withHistory("b@example.com", "Lindi");
    const b = await family("c@example.com", "Sipho");
    await expect(exportChildData(db, b.parentId, a.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
  });
});

describe("deleting a child", () => {
  it("needs the child's name typed again", async () => {
    const f = await family("d@example.com", "Lindi");
    await expect(deleteChild(db, f.parentId, f.childId, "Sipho")).rejects.toBeInstanceOf(
      ConfirmationMismatchError,
    );
    await expect(deleteChild(db, f.parentId, f.childId, "")).rejects.toBeInstanceOf(
      ConfirmationMismatchError,
    );
    expect((await childRows(f.childId)).profile).toBe(1);
  });

  it("really removes the profile and all practice, progress, XP and log-ins", async () => {
    const f = await withHistory("e@example.com", "Lindi");
    const before = await childRows(f.childId);
    expect(Object.values(before).every((n) => n > 0)).toBe(true);

    await deleteChild(db, f.parentId, f.childId, " lindi ");

    expect(await childRows(f.childId)).toEqual({
      profile: 0,
      sessions: 0,
      attempts: 0,
      helpTries: 0,
      mastery: 0,
      xp: 0,
      logins: 0,
      links: 0,
      consents: 0,
    });
    // Nothing anywhere still carries the nickname
    const consent = await db.consentRecord.findFirstOrThrow({
      where: { userId: f.parentId, type: "child_data_processing" },
    });
    expect(consent.learnerProfileId).toBeNull();
    expect(consent.withdrawnAt).not.toBeNull();
    const logs = await db.auditLog.findMany({ where: { targetId: f.childId } });
    expect(JSON.stringify(logs)).not.toContain("Lindi");
    expect(logs.map((l) => l.action)).toContain("learner.deleted");
  });

  it("another family cannot delete the child, even knowing the name", async () => {
    const a = await withHistory("f@example.com", "Lindi");
    const b = await family("g@example.com", "Sipho");
    await expect(deleteChild(db, b.parentId, a.childId, "Lindi")).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    expect((await childRows(a.childId)).attempts).toBe(10);
  });

  it("the parent's other children are not touched", async () => {
    const f = await withHistory("h@example.com", "Lindi");
    const sibling = await createChild(db, f.parentId, {
      nickname: "Kabelo",
      gradeNumber: 2,
      avatarKey: "giraffe",
      pin: "2468",
      consent: true,
    });
    await deleteChild(db, f.parentId, f.childId, "Lindi");
    expect((await childRows(sibling.id)).profile).toBe(1);
    expect((await childRows(sibling.id)).consents).toBe(1);
  });
});
