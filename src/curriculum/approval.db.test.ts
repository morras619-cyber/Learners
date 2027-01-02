/**
 * Founder approval of the existing content (founder decision, 22 December 2026) against the
 * whole curriculum and question bank in the test database: who may run it, that held items stay
 * draft, that approved content is what learners see with drafts switched off, that the kind of
 * approval is recorded apart from status, and that a teacher approval stays a separate record.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum, seedDemoAdmin, seedDemoFamily } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { getConfig } from "@/lib/config";
import { checkupTopicIds, lessonFor, topicContent } from "@/diagnosis/checkup";
import {
  applyFounderApproval,
  approvalBases,
  ConfirmationError,
  FOUNDER_PHRASE,
  founderApproveTestEnvironment,
  holdList,
  planFounderApproval,
  recordTeacherApproval,
} from "./approval";
import { subjectsForGrade, topicForLearner, topicsForSubject } from "./browse";
import { questionsForTopics } from "@/practice/session";
import { changeContentStatus, NotAuthorizedError } from "./status";

const db = testDb();
let adminId = "";

const countByStatus = async () => ({
  topics: await db.topic.count({ where: { status: "approved" } }),
  questions: await db.question.count({ where: { status: "approved" } }),
});

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  await seedDemoFamily(db, { isProduction: false });
  adminId = (await seedDemoAdmin(db, { isProduction: false, authSecret: getConfig().authSecret }))
    .id;
});
afterAll(() => db.$disconnect());

describe("before the batch: who may approve", () => {
  it("every hold on the list matches content in the database (no typo, nothing silently missed)", async () => {
    const plan = await planFounderApproval(db);
    expect(plan.unmatched).toEqual([]);
    expect(plan.held.every((h) => h.items > 0)).toBe(true);
    expect(holdList().holds.length).toBe(plan.held.length);
  });

  it("a parent (not an admin) is refused and nothing changes", async () => {
    const parent = await db.user.findFirstOrThrow({ where: { role: "parent" } });
    await expect(
      applyFounderApproval(db, parent.id, { confirm: FOUNDER_PHRASE }),
    ).rejects.toBeInstanceOf(NotAuthorizedError);
    expect(await countByStatus()).toEqual({ topics: 0, questions: 0 });
  });

  it("an admin without two-step login is refused", async () => {
    await db.user.update({ where: { id: adminId }, data: { twoFactorEnabled: false } });
    try {
      await expect(
        applyFounderApproval(db, adminId, { confirm: FOUNDER_PHRASE }),
      ).rejects.toBeInstanceOf(NotAuthorizedError);
    } finally {
      await db.user.update({ where: { id: adminId }, data: { twoFactorEnabled: true } });
    }
    expect(await countByStatus()).toEqual({ topics: 0, questions: 0 });
  });

  it("the confirmation must be typed exactly", async () => {
    await expect(
      applyFounderApproval(db, adminId, { confirm: "i approve" }),
    ).rejects.toBeInstanceOf(ConfirmationError);
    expect(await countByStatus()).toEqual({ topics: 0, questions: 0 });
  });

  it("the test-environment route refuses without TEST_ENVIRONMENT=temporary or on a hosted database", async () => {
    const local = "postgresql://u:p@localhost:5432/x";
    await expect(founderApproveTestEnvironment(db, { DATABASE_URL: local })).rejects.toThrow(
      /TEST_ENVIRONMENT/,
    );
    for (const DATABASE_URL of [
      "postgresql://u:p@ep-x.eu-central-1.aws.neon.tech/neondb",
      `${local}?host=db.example.com`,
    ])
      await expect(
        founderApproveTestEnvironment(db, { TEST_ENVIRONMENT: "temporary", DATABASE_URL }),
      ).rejects.toThrow(/not on this machine/);
    await expect(
      founderApproveTestEnvironment(db, {
        TEST_ENVIRONMENT: "temporary",
        VERCEL: "1",
        DATABASE_URL: local,
      }),
    ).rejects.toThrow(/Vercel/);
    expect(await countByStatus()).toEqual({ topics: 0, questions: 0 });
  });

  it("with drafts switched off, a learner sees nothing before approval", async () => {
    expect(
      (await subjectsForGrade(db, { gradeNumber: 4, allowDraftContent: false })).subjects,
    ).toEqual([]);
  });
});

describe("the batch", () => {
  let approved = 0;
  beforeAll(async () => {
    const plan = await planFounderApproval(db);
    const result = await applyFounderApproval(db, adminId, { confirm: ` ${FOUNDER_PHRASE} ` });
    approved = result.approved;
    expect(approved).toBe(plan.toApprove.length);
    expect(approved).toBeGreaterThan(25_000);
  }, 180_000);

  it("approves everything not held, through in_review, with one audit row per item and a summary", async () => {
    expect(await db.topic.count({ where: { status: { not: "approved" } } })).toBe(0);
    expect(await db.objective.count({ where: { status: { not: "approved" } } })).toBe(0);
    const logs = await db.auditLog.count({
      where: { action: "admin.content_status_changed", actorUserId: adminId },
    });
    expect(logs).toBe(approved);
    const one = await db.auditLog.findFirstOrThrow({
      where: { action: "admin.content_status_changed", targetType: "topic" },
    });
    expect(one.metadata).toMatchObject({
      from: "draft",
      via: "in_review",
      to: "approved",
      basis: "founder",
    });
    const summary = await db.auditLog.findMany({
      where: { action: "admin.content_founder_approved" },
    });
    expect(summary).toHaveLength(1);
    expect(summary[0].metadata).toMatchObject({
      approved,
      decision: "Founder decision, 22 December 2026",
    });
    const q = await db.question.findFirstOrThrow({ where: { status: "approved" } });
    expect(q.reviewedById).toBe(adminId);
  });

  it("records the basis as founder, apart from the status, and never as teacher", async () => {
    expect(await db.contentApproval.count({ where: { basis: "founder" } })).toBe(approved);
    expect(await db.contentApproval.count({ where: { basis: "teacher" } })).toBe(0);
  });

  it("held items stay draft, with everything under a held skill", async () => {
    // The Life Skills corrections were released (founder, 22 December 2026); the remaining
    // holds include the Grade 6 fractions items and lessons.
    const held = await db.diagnosticItem.findMany({
      where: {
        OR: [
          { skill: { code: "FR6-EQUIV" }, generatorKey: "simplify" },
          {
            skill: { code: "FR6-MIXED" },
            generatorKey: { in: ["mixed-to-improper", "improper-to-mixed"] },
          },
        ],
      },
    });
    expect(held.map((i) => i.status)).toEqual(["draft", "draft", "draft"]);
    // D1-D3 are no longer held (founder decision, 22 December 2026: approved for the private
    // release candidate): their skills, items and lessons are approved with a founder record.
    for (const code of ["PV2-TENS", "CNT2-COUNT", "DEC6-COMPARE", "DEC6-TENTHS", "OPS7-ORDER"]) {
      const s = await db.diagnosticSkill.findFirstOrThrow({
        where: { code },
        include: { items: true, lessons: true },
      });
      expect(s.status, code).toBe("approved");
      expect(s.items.every((i) => i.status === "approved")).toBe(true);
      expect(s.lessons.every((l) => l.status === "approved")).toBe(true);
      expect(await approvalBases(db, "diagnostic_skill", s.id)).toEqual(["founder"]);
    }
    const simplify = await db.diagnosticItem.findFirstOrThrow({
      where: { skill: { code: "FR6-EQUIV" }, generatorKey: "simplify" },
    });
    expect(simplify.status).toBe("draft");
    const lessons = await db.skillLesson.findMany({ where: { skill: { code: "FR6-MIXED" } } });
    expect(lessons.filter((l) => l.explanation === 2).map((l) => l.status)).toEqual([
      "draft",
      "draft",
    ]);
    expect(lessons.filter((l) => l.explanation === 1).every((l) => l.status === "approved")).toBe(
      true,
    );
  });

  it("a second run changes nothing", async () => {
    const again = await applyFounderApproval(db, adminId, { confirm: FOUNDER_PHRASE });
    expect(again.approved).toBe(0);
  });

  it("with drafts switched off (production mode), learners see the approved content without the prototype banner", async () => {
    const opts = { gradeNumber: 4, allowDraftContent: false };
    const home = await subjectsForGrade(db, opts);
    expect(home.subjects.length).toBeGreaterThan(5);
    expect(home.showsDraft).toBe(false);
    const maths = await topicsForSubject(db, "MATH", opts);
    expect(maths?.showsDraft).toBe(false);
    const t = await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } });
    const topic = await topicForLearner(db, t.id, { ...opts, language: "af" });
    expect(topic?.objectives.length).toBeGreaterThan(0);
    expect(topic?.showsDraft).toBe(false);
  });

  it("with drafts switched off, a held lesson is never offered", async () => {
    const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: "FR6-MIXED" } });
    const learner = {
      id: "00000000-0000-4000-8000-000000000000",
      gradeNumber: 6,
      language: "en",
    };
    const off = await lessonFor(db, learner, skill.id, false, 2);
    expect(off).not.toBeNull();
    expect(off!.explanation).toBe(1);
    expect(off!.hasOtherWay).toBe(false);
    const on = await lessonFor(db, learner, skill.id, true, 2);
    expect(on!.explanation).toBe(2);
  });

  // A-SAF-3 (CAR1 RDG-03): the three Afrikaans FAL Grade 7 reading questions R0 found defective
  // are held. With drafts switched off (production), no child-facing path serves them: practice,
  // quick and memory rounds, practice tests and the phone (all read practiceQuestionWhere through
  // startPractice or questionsForTopics). Their objectives keep their other questions.
  it("with drafts switched off, the held reading questions are never served, and their neighbours are", async () => {
    const held = ["AFRFAL-G7-T1-02-01-Q6", "AFRFAL-G7-T3-02-01-Q7", "AFRFAL-G7-T3-02-02-Q8"];
    const rows = await db.question.findMany({
      where: { authoredKey: { in: held } },
      select: { authoredKey: true, status: true, objective: { select: { topicId: true } } },
    });
    expect(rows.map((r) => r.status)).toEqual(["draft", "draft", "draft"]);
    const learner = { id: "00000000-0000-4000-8000-000000000007", gradeNumber: 7, language: "af" };
    const topicIds = [...new Set(rows.map((r) => r.objective.topicId))];
    const off = await questionsForTopics(db, learner, topicIds, false);
    const offKeys = off.map((q) => q.authoredKey);
    for (const k of held) expect(offKeys, k).not.toContain(k);
    for (const k of ["AFRFAL-G7-T1-02-01-Q5", "AFRFAL-G7-T3-02-02-Q7"])
      expect(offKeys).toContain(k);
    // Locally, with drafts allowed, they are still there for review (open question 310).
    const on = (await questionsForTopics(db, learner, topicIds, true)).map((q) => q.authoredKey);
    for (const k of held) expect(on).toContain(k);
  });

  it("with drafts switched off, the Grade 6 fractions check-up runs on approved skills, and the founder-approved D2 decimals check-up is offered", async () => {
    const g6 = { id: "00000000-0000-4000-8000-000000000000", gradeNumber: 6 };
    const fractions = await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } });
    const decimals = await db.topic.findFirstOrThrow({ where: { code: "G6-T2-06" } });
    const topics = await checkupTopicIds(db, g6, false);
    expect(topics).toContain(fractions.id);
    expect(topics).toContain(decimals.id);
    const content = await topicContent(db, g6, fractions.id, false);
    expect(content).not.toBeNull();
    expect(JSON.stringify(content)).not.toContain('"generatorKey":"simplify"');
  });

  it("a teacher approval of founder-approved content is a separate, later record", async () => {
    const o = await db.objective.findFirstOrThrow({ where: { code: "G4-T1-05-01" } });
    expect(await approvalBases(db, "objective", o.id)).toEqual(["founder"]);
    await recordTeacherApproval(db, adminId, {
      type: "objective",
      id: o.id,
      decision: "T3 teacher review, Grade 4 (example)",
    });
    expect(await approvalBases(db, "objective", o.id)).toEqual(["founder", "teacher"]);
    const rows = await db.contentApproval.findMany({
      where: { contentType: "objective", contentId: o.id },
      orderBy: { approvedAt: "asc" },
    });
    expect(rows.map((r) => r.decision)).toEqual([
      "Founder decision, 22 December 2026",
      "T3 teacher review, Grade 4 (example)",
    ]);
    expect(
      await db.auditLog.count({
        where: { action: "admin.teacher_approval_recorded", targetId: o.id },
      }),
    ).toBe(1);
  });

  it("a teacher approval cannot be recorded on content that is not approved, nor by a parent", async () => {
    // No held question is left (the Life Skills corrections were released), so take an
    // approved question out of approved for the check, then put it back.
    const q = await db.question.findFirstOrThrow({
      where: { status: "approved", authoredKey: { not: null } },
    });
    await changeContentStatus(db, adminId, { type: "question", id: q.id, to: "in_review" });
    await expect(
      recordTeacherApproval(db, adminId, {
        type: "question",
        id: q.id,
        decision: "Teacher review",
      }),
    ).rejects.toThrow(/approved content only/);
    await changeContentStatus(db, adminId, { type: "question", id: q.id, to: "approved" });
    expect(await approvalBases(db, "question", q.id)).toEqual(["founder"]);
    const parent = await db.user.findFirstOrThrow({ where: { role: "parent" } });
    const t = await db.topic.findFirstOrThrow({ where: { status: "approved" } });
    await expect(
      recordTeacherApproval(db, parent.id, { type: "topic", id: t.id, decision: "Teacher review" }),
    ).rejects.toBeInstanceOf(NotAuthorizedError);
  });

  it("taking an item out of approved removes its approval records; approving it again records founder", async () => {
    const t = await db.topic.findFirstOrThrow({ where: { code: "G4-T1-05" } });
    await changeContentStatus(db, adminId, { type: "topic", id: t.id, to: "in_review" });
    expect(await approvalBases(db, "topic", t.id)).toEqual([]);
    await changeContentStatus(db, adminId, { type: "topic", id: t.id, to: "approved" });
    expect(await approvalBases(db, "topic", t.id)).toEqual(["founder"]);
    await changeContentStatus(db, adminId, { type: "topic", id: t.id, to: "in_review" });
    await changeContentStatus(db, adminId, {
      type: "topic",
      id: t.id,
      to: "approved",
      basis: "teacher",
    });
    expect(await approvalBases(db, "topic", t.id)).toEqual(["teacher"]);
  });
});
