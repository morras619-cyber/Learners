/**
 * AUTHORIZATION SUITE: one family's data can never be read or changed by another family, a
 * child, or a signed-out visitor. Each test is an attack by the "nosy" family on the
 * "owner" family, and checks that the attack fails AND that nothing changed.
 *
 * Every function here is the same one the pages and server actions call, so a page cannot
 * show or change more than these allow.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { changeContentStatus, NotAuthorizedError } from "@/curriculum/status";
import { childProgress, familyOverview, weeklySummary } from "@/dashboard/dashboard";
import { seedCurriculum } from "@/db/seed";
import { adminDb, resetDb, testDb } from "@/db/test-helpers";
import {
  EventNotFoundError,
  childCalendar,
  createEvent,
  deleteEvent,
  familyCalendar,
  getEvent,
  setDoneByChild,
  setDoneByParent,
  updateEvent,
} from "@/lib/calendar";
import { deleteChild, exportChildData } from "@/lib/child-data";
import {
  answersToCheck,
  canPracticeTest,
  checkTestAnswer,
  deletePracticeTest,
  practiceTestReport,
  practiceTestsForParent,
  startPracticeTest,
  submitTestAnswer,
  testResult,
  testView,
} from "@/exams/practice-test";
import {
  markBookStepDone,
  missionEnd,
  missionsForParent,
  setMissionsOn,
  startStep,
  swapStep,
  todaysMission,
} from "@/missions/mission";
import { saveAvailability, setStudyDay, studyPlanForParent, todaysSession } from "@/lib/study";
import { giveAccountConsent, withdrawAccountConsent } from "@/lib/consent";
import {
  childForDevice,
  childLogin,
  childrenForDevice,
  createFamilyDevice,
  findLearnerSession,
  listDevices,
  revokeDevice,
} from "@/lib/family-device";
import {
  ChildNotFoundError,
  createChild,
  getChild,
  listChildren,
  resetChildPin,
  updateChild,
} from "@/lib/learners";
import { verifyPin } from "@/lib/pin";
import { createLinkCode } from "@/lib/phone-link";
import { seededRng } from "@/practice/numbers";
import {
  dxView,
  scriptedDxAnswer,
  scriptedDxHelp,
  startSkillSession,
  submitDx,
  submitDxHelp,
} from "@/diagnosis/checkup";
import {
  practiceView,
  startPractice,
  submitAnswer,
  submitHelp,
  totalXp,
  tutorExample,
} from "@/practice/session";

const db = testDb();

type Family = Awaited<ReturnType<typeof makeFamily>>;
let owner: Family;
let nosy: Family;

async function makeFamily(email: string, nickname: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 4,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const { token: deviceToken, device } = await createFamilyDevice(db, parent.id);
  const login = await childLogin(db, deviceToken, child.id, "1234");
  if (!login.ok) throw new Error("login failed");
  const topic = await db.topic.findFirstOrThrow({
    where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
  });
  const sessionId = (await startPractice(db, { id: child.id, gradeNumber: 4 }, topic.id, {
    allowDraftContent: true,
    rng: seededRng(1),
  }))!;
  await submitAnswer(db, child.id, { sessionId, index: 0, answer: "0" });
  return {
    parentId: parent.id,
    childId: child.id,
    deviceId: device.id,
    deviceToken,
    childToken: login.sessionToken,
    sessionId,
  };
}

/** Everything about the owner's child, to check an attack changed nothing. */
async function snapshot() {
  const child = await db.learnerProfile.findUniqueOrThrow({ where: { id: owner.childId } });
  return {
    child,
    attempts: await db.attempt.count({ where: { learnerProfileId: owner.childId } }),
    devices: await db.familyDevice.findMany({ where: { userId: owner.parentId } }),
  };
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(adminDb());
});
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  await db.rateLimit.deleteMany();
  owner = await makeFamily("owner@example.com", "Lindi");
  nosy = await makeFamily("nosy@example.com", "Sipho");
});
afterAll(() => db.$disconnect());

describe("another parent cannot READ the owner's child", () => {
  it("profile", async () => {
    await expect(getChild(db, nosy.parentId, owner.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
  });
  it("progress page", async () => {
    await expect(childProgress(db, nosy.parentId, owner.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
  });
  it("data download", async () => {
    await expect(exportChildData(db, nosy.parentId, owner.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
  });
  it("lists: children, overview, weekly summary, devices", async () => {
    const names = (xs: { nickname: string }[]) => xs.map((x) => x.nickname);
    expect(names(await listChildren(db, nosy.parentId))).toEqual(["Sipho"]);
    expect(names(await familyOverview(db, nosy.parentId))).toEqual(["Sipho"]);
    expect(names((await weeklySummary(db, nosy.parentId, new Date())).children)).toEqual(["Sipho"]);
    const devices = await listDevices(db, nosy.parentId);
    expect(devices.map((d) => d.id)).toEqual([nosy.deviceId]);
  });
});

describe("another parent cannot CHANGE the owner's child", () => {
  it("edit details", async () => {
    const before = await snapshot();
    await expect(
      updateChild(db, nosy.parentId, owner.childId, {
        nickname: "Hacked",
        gradeNumber: 7,
        avatarKey: "owl",
      }),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    expect(await snapshot()).toEqual(before);
  });
  it("reset the PIN", async () => {
    await expect(resetChildPin(db, nosy.parentId, owner.childId, "0000")).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    const child = await db.learnerProfile.findUniqueOrThrow({ where: { id: owner.childId } });
    expect(await verifyPin(child.pinHash, "1234")).toBe(true);
  });
  it("delete the child", async () => {
    const before = await snapshot();
    await expect(deleteChild(db, nosy.parentId, owner.childId, "Lindi")).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    expect(await snapshot()).toEqual(before);
  });
  it("remove the owner's family device", async () => {
    expect(await revokeDevice(db, nosy.parentId, owner.deviceId)).toBe(false);
    expect(await findLearnerSession(db, owner.childToken)).not.toBeNull();
  });
});

describe("another family's DEVICE cannot be used for the owner's child", () => {
  it("does not list the child", async () => {
    const kids = await childrenForDevice(db, nosy.deviceToken);
    expect(kids!.map((k) => k.nickname)).toEqual(["Sipho"]);
    expect(await childForDevice(db, nosy.deviceToken, owner.childId)).toBeNull();
  });
  it("cannot make a phone-link code for the child (Stage 41)", async () => {
    expect(await createLinkCode(db, nosy.parentId, [owner.childId])).toEqual({
      ok: false,
      reason: "no_children",
    });
    expect(await db.deviceLinkCode.count()).toBe(0);
  });
  it("cannot log in as the child, even with the right PIN", async () => {
    expect(await childLogin(db, nosy.deviceToken, owner.childId, "1234")).toEqual({
      ok: false,
      reason: "not_found",
    });
  });
});

describe("another CHILD cannot see or answer the owner's child's practice", () => {
  it("practice screen", async () => {
    expect(await practiceView(db, nosy.childId, owner.sessionId)).toBeNull();
  });
  it("answering", async () => {
    const before = await snapshot();
    const r = await submitAnswer(db, nosy.childId, {
      sessionId: owner.sessionId,
      index: 1,
      answer: "1",
    });
    expect(r).toEqual({ ok: false, reason: "not_found" });
    expect(await snapshot()).toEqual(before);
  });
  it("help after a wrong answer (Stage 49a): no try, no 'Show me how', nothing stored", async () => {
    const before = await snapshot();
    for (const step of ["again", "twin"] as const) {
      expect(
        await submitHelp(db, nosy.childId, {
          sessionId: owner.sessionId,
          index: 0,
          step,
          gaveUp: true,
        }),
      ).toEqual({ ok: false, reason: "not_found" });
    }
    expect(await tutorExample(db, nosy.childId, owner.sessionId)).toBeNull();
    expect(await db.helpTry.count()).toBe(0);
    expect(await snapshot()).toEqual(before);
  });
  it("help in fractions practice (Stage 49a): no view, no try, nothing stored", async () => {
    const opts = { allowDraftContent: true, rng: seededRng(5) };
    const skill = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-EQUIV", curriculumVersion: { isActive: true } },
    });
    const started = await startSkillSession(
      db,
      { id: owner.childId, gradeNumber: 6, language: "en" },
      skill.id,
      "guided",
      opts,
    );
    if (!started.ok) throw new Error(started.reason);
    const sessionId = started.sessionId;
    const answer = await scriptedDxAnswer(db, sessionId, 0, "wrong");
    await submitDx(db, owner.childId, { sessionId, index: 0, answer }, opts);
    const retry = (await scriptedDxHelp(db, sessionId, true))!;
    const before = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    expect(await dxView(db, nosy.childId, sessionId)).toBeNull();
    expect(await submitDxHelp(db, nosy.childId, { sessionId, ...retry }, opts)).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(
      await submitDxHelp(db, nosy.childId, { sessionId, ...retry, gaveUp: true }, opts),
    ).toEqual({ ok: false, reason: "not_found" });
    expect(await db.helpTry.count()).toBe(0);
    const after = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    expect(after.plan).toEqual(before.plan);
    await db.practiceSession.delete({ where: { id: sessionId } });
  });
  it("XP is counted per child only", async () => {
    expect(await totalXp(db, nosy.childId)).toBe(0);
  });
});

describe("another family cannot reach the owner's CALENDAR", () => {
  const homework = { kind: "homework" as const, title: "Project A", date: "2027-03-08" };
  const opts = { allowDraftContent: true, now: new Date("2027-03-01T10:00:00Z") };
  const events = () => db.calendarEvent.findMany({ where: { learnerProfileId: owner.childId } });

  it("another parent cannot add to, read, change, tick or delete it", async () => {
    const [id] = await createEvent(db, owner.parentId, owner.childId, homework, opts);
    const before = await events();
    await expect(
      createEvent(db, nosy.parentId, owner.childId, homework, opts),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(getEvent(db, nosy.parentId, id)).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(
      updateEvent(db, nosy.parentId, id, { ...homework, title: "Changed" }, opts),
    ).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(setDoneByParent(db, nosy.parentId, id, true)).rejects.toBeInstanceOf(
      EventNotFoundError,
    );
    await expect(deleteEvent(db, nosy.parentId, id)).rejects.toBeInstanceOf(EventNotFoundError);
    const theirs = await familyCalendar(db, nosy.parentId, { now: opts.now });
    expect(theirs.items).toEqual([]);
    expect(await events()).toEqual(before);
  });

  it("another child cannot see it or tick it done", async () => {
    const [id] = await createEvent(db, owner.parentId, owner.childId, homework, opts);
    expect(await childCalendar(db, nosy.childId, "2027-03-01", "2027-03-31")).toEqual([]);
    expect(await setDoneByChild(db, nosy.childId, id, true)).toBe(false);
    expect((await events())[0].doneAt).toBeNull();
  });
});

describe("another family cannot reach the owner's STUDY PLAN", () => {
  it("cannot see the plan, change study times or skip days; their child gets no session", async () => {
    const opts = { allowDraftContent: true, now: new Date("2027-03-01T10:00:00Z") };
    const topic = await db.topic.findFirstOrThrow({
      where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
    });
    await createEvent(
      db,
      owner.parentId,
      owner.childId,
      {
        kind: "test",
        title: "Test",
        date: "2027-03-05",
        subjectCode: "MATH",
        topicIds: [topic.id],
      },
      opts,
    );
    await expect(studyPlanForParent(db, nosy.parentId, owner.childId, opts)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(
      saveAvailability(db, nosy.parentId, owner.childId, {
        weekdays: [6],
        minutes: 10,
        busyDaysOff: true,
      }),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(
      setStudyDay(db, nosy.parentId, owner.childId, "2027-03-02", "skip", true, opts.now),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    expect(await db.studyAvailability.count()).toBe(0);
    expect(await db.studyDay.count()).toBe(0);
    const nosyChild = await getChild(db, nosy.parentId, nosy.childId);
    expect((await todaysSession(db, nosyChild, opts)).session).toBeNull();
  });
});

describe("another family cannot reach the owner's PRACTICE TESTS", () => {
  it("cannot start, see, answer, read the results of or delete them", async () => {
    const opts = { allowDraftContent: true, now: new Date("2027-03-01T10:00:00Z") };
    const topic = await db.topic.findFirstOrThrow({
      where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
    });
    await createEvent(
      db,
      owner.parentId,
      owner.childId,
      {
        kind: "test",
        title: "Test",
        date: "2027-03-05",
        subjectCode: "MATH",
        topicIds: [topic.id],
      },
      opts,
    );
    const event = await db.calendarEvent.findFirstOrThrow({
      where: { learnerProfileId: owner.childId },
    });
    const ownerChild = await getChild(db, owner.parentId, owner.childId);
    const nosyChild = await getChild(db, nosy.parentId, nosy.childId);

    // The nosy child cannot use the owner's calendar to start a test.
    expect(await canPracticeTest(db, nosyChild, event.id, true)).toBe(false);
    expect(await startPracticeTest(db, nosyChild, event.id, opts)).toBeNull();

    const id = (await startPracticeTest(db, ownerChild, event.id, opts))!;
    expect(id).toBeTruthy();
    const before = await db.practiceTest.findUniqueOrThrow({ where: { id } });
    expect(await testView(db, nosy.childId, id)).toBeNull();
    expect(
      await submitTestAnswer(db, nosy.childId, { testId: id, index: 0, answer: "1" }),
    ).toMatchObject({ ok: false });
    expect(await testResult(db, nosy.childId, id)).toBeNull();

    await expect(practiceTestsForParent(db, nosy.parentId, owner.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(practiceTestReport(db, nosy.parentId, owner.childId, id)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    // Their own child's id with the owner's test id: still nothing.
    expect(await practiceTestReport(db, nosy.parentId, nosy.childId, id)).toBeNull();
    await expect(deletePracticeTest(db, nosy.parentId, owner.childId, id)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    expect(await deletePracticeTest(db, nosy.parentId, nosy.childId, id)).toBe(false);
    // Written answers (Stage 46): the nosy parent can neither count nor mark the owner's.
    await expect(answersToCheck(db, nosy.parentId, owner.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(
      checkTestAnswer(db, nosy.parentId, {
        childId: owner.childId,
        testId: id,
        index: 0,
        ticked: [0],
      }),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    expect(
      await checkTestAnswer(db, nosy.parentId, {
        childId: nosy.childId,
        testId: id,
        index: 0,
        ticked: [0],
      }),
    ).toEqual({ ok: false, reason: "not_found" });

    expect(await db.practiceTest.findUniqueOrThrow({ where: { id } })).toEqual(before);
    expect(await db.practiceTestAnswer.count()).toBe(0);
  });
});

describe("another family cannot reach the owner's DAILY MISSIONS", () => {
  it("cannot see them, start, swap or tick a step, or turn them off", async () => {
    const opts = { allowDraftContent: true, now: new Date("2027-03-01T10:00:00Z") };
    const ownerChild = await getChild(db, owner.parentId, owner.childId);
    const nosyChild = await getChild(db, nosy.parentId, nosy.childId);
    const mission = (await todaysMission(db, ownerChild, opts))!;
    const before = await db.dailyMission.findUniqueOrThrow({ where: { id: mission.id } });

    // The nosy child only ever reaches their own mission (they have none yet).
    expect(await startStep(db, nosyChild, 0, opts)).toEqual({ ok: false });
    expect(await swapStep(db, nosyChild, 0, opts)).toBe(false);
    expect(await markBookStepDone(db, nosyChild, 0, opts)).toBe(false);
    expect(await missionEnd(db, nosyChild, opts)).toBeNull();

    await expect(missionsForParent(db, nosy.parentId, owner.childId)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    await expect(setMissionsOn(db, nosy.parentId, owner.childId, false)).rejects.toBeInstanceOf(
      ChildNotFoundError,
    );
    expect(await db.dailyMission.findUniqueOrThrow({ where: { id: mission.id } })).toEqual(before);
    expect(
      (await db.learnerProfile.findUniqueOrThrow({ where: { id: owner.childId } })).missionsOn,
    ).toBe(true);
  });
});

describe("only admins change curriculum status", () => {
  it("a parent is refused", async () => {
    const topic = await db.topic.findFirstOrThrow({
      where: { code: "G4-T1-05", curriculumVersion: { isActive: true } },
    });
    await expect(
      changeContentStatus(db, nosy.parentId, { type: "topic", id: topic.id, to: "in_review" }),
    ).rejects.toBeInstanceOf(NotAuthorizedError);
    expect((await db.topic.findUniqueOrThrow({ where: { id: topic.id } })).status).toBe("draft");
  });
});

describe("access ends when it should", () => {
  it("withdrawing consent stops the family's devices and child log-ins", async () => {
    await withdrawAccountConsent(db, owner.parentId);
    expect(await childrenForDevice(db, owner.deviceToken)).toBeNull();
    expect(await findLearnerSession(db, owner.childToken)).toBeNull();
    expect(await childLogin(db, owner.deviceToken, owner.childId, "1234")).toMatchObject({
      ok: false,
    });
  });
  it("deleting a child ends the child's log-in at once", async () => {
    await deleteChild(db, owner.parentId, owner.childId, "Lindi");
    expect(await findLearnerSession(db, owner.childToken)).toBeNull();
    expect(await practiceView(db, owner.childId, owner.sessionId)).toBeNull();
  });
  it("made-up or broken IDs are simply 'not found'", async () => {
    for (const id of ["", "x", "00000000-0000-0000-0000-000000000000", "' OR 1=1 --"]) {
      await expect(getChild(db, owner.parentId, id)).rejects.toBeInstanceOf(ChildNotFoundError);
      expect(await practiceView(db, owner.childId, id)).toBeNull();
    }
  });
});
