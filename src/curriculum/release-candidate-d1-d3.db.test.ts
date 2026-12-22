/**
 * The private release candidate with D1-D3 (founder decision, 22 December 2026: "I approve D1–D3
 * for integration and activation in the private release candidate"). The temporary test
 * environment's settings with drafts OFF (TEST_ENVIRONMENT=temporary, APP_ENV=preview,
 * ALLOW_DRAFT_CONTENT=false, TEACHING_ENGINE=true, RETEACH_V44=true), after the founder approval
 * of this throwaway database (prepare.ts --approve): a made-up child is offered the D1, D2 and D3
 * check-ups, can start them, and reads both lessons of each journey skill with their pictures and
 * no prototype banner. The held Grade 6 fractions items and Life Skills questions stay out. Made-up
 * children only; this says nothing about whether real children learn.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { seededRng } from "@/practice/numbers";
import { questionsForTopics } from "@/practice/session";
import {
  checkupTopicIds,
  dxView,
  lessonFor,
  startCheckup,
  topicContent,
} from "@/diagnosis/checkup";
import { approvalBases, founderApproveTestEnvironment } from "./approval";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const RC = {
  TEST_ENVIRONMENT: "temporary",
  APP_ENV: "preview",
  ALLOW_DRAFT_CONTENT: "false",
  TEACHING_ENGINE: "true",
  RETEACH_V44: "true",
  APP_URL: "https://localhost:3000",
  AUTH_SECRET: "a-made-up-test-secret-that-is-long-enough-for-preview-123",
} as const;

/** D1, D2, D3: grade, check-up topic, journey skill, its earlier skill, the lesson pictures. */
const JOURNEYS = [
  {
    name: "D1",
    grade: 2,
    topic: "G2-T2-06",
    skill: "PV2-TENS",
    earlier: "CNT2-COUNT",
    pictures: ["bundles", "numberLine"],
  },
  {
    name: "D2",
    grade: 6,
    topic: "G6-T2-06",
    skill: "DEC6-COMPARE",
    earlier: "DEC6-TENTHS",
    pictures: ["grid", "placeValue"],
  },
  {
    name: "D3",
    grade: 7,
    topic: "G7-T1-01",
    skill: "OPS7-ORDER",
    earlier: null,
    pictures: ["dots", null],
  },
] as const;

const NAMES = { D1: "Ana", D2: "Ben", D3: "Cai" } as const;
const saved: Record<string, string | undefined> = {};

async function makeChild(email: string, nickname: string, gradeNumber: number, language = "en") {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  await db.learnerProfile.update({ where: { id: child.id }, data: { language } });
  return db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
}

beforeAll(async () => {
  for (const k of Object.keys(RC)) saved[k] = process.env[k];
  Object.assign(process.env, RC);
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
  await founderApproveTestEnvironment(db, {
    TEST_ENVIRONMENT: "temporary",
    DATABASE_URL: "postgresql://u:p@localhost:5432/x",
  });
}, 180_000);
afterAll(async () => {
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  resetConfigForTests();
  await db.$disconnect();
});

describe("release-candidate mode with D1-D3 approved by the founder", () => {
  it("runs with drafts off and engine v4.4 on", () => {
    expect(getConfig()).toMatchObject({
      allowDraftContent: false,
      teachingEngine: true,
      reteachV44: true,
      isProduction: false,
    });
  });

  it("the D1-D3 skills, items and lessons are approved with a founder record, never teacher", async () => {
    for (const j of JOURNEYS) {
      for (const code of [j.skill, j.earlier].filter((c) => c !== null)) {
        const s = await db.diagnosticSkill.findFirstOrThrow({
          where: { code },
          include: { items: true, lessons: true },
        });
        expect(s.status, code).toBe("approved");
        expect(
          s.items.every((i) => i.status === "approved"),
          code,
        ).toBe(true);
        expect(
          s.lessons.every((l) => l.status === "approved"),
          code,
        ).toBe(true);
        expect(await approvalBases(db, "diagnostic_skill", s.id)).toEqual(["founder"]);
      }
    }
  });

  for (const j of JOURNEYS) {
    it(`${j.name}: a Grade ${j.grade} child is offered the check-up and can start it, with no banner`, async () => {
      const learner = await makeChild(
        `${j.name.toLowerCase()}@example.com`,
        `Kid ${NAMES[j.name]}`,
        j.grade,
      );
      const topic = await db.topic.findFirstOrThrow({
        where: { code: j.topic, diagnosticSkills: { some: { code: j.skill } } },
      });
      expect(await checkupTopicIds(db, learner, false)).toContain(topic.id);
      const content = await topicContent(db, learner, topic.id, false);
      expect(content?.showsDraft).toBe(false);
      expect(content?.skills.map((s) => s.code)).toContain(j.skill);
      const started = await startCheckup(db, learner, topic.id, {
        allowDraftContent: false,
        now: NOW,
        rng: seededRng(7),
      });
      expect(started.ok).toBe(true);
      const view = await dxView(db, learner.id, (started as { sessionId: string }).sessionId);
      expect(view).not.toBeNull();
    });

    it(`${j.name}: lesson A, then B another way, in English and Afrikaans, approved, no banner`, async () => {
      const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: j.skill } });
      for (const language of ["en", "af"]) {
        const learner = await makeChild(
          `${j.name.toLowerCase()}-${language}@example.com`,
          `Lee ${NAMES[j.name]} ${language === "af" ? "Af" : "En"}`,
          j.grade,
          language,
        );
        const a = await lessonFor(db, learner, skill.id, false, 1);
        const b = await lessonFor(db, learner, skill.id, false, 2);
        expect(a).toMatchObject({ explanation: 1, hasOtherWay: true, showsDraft: false });
        expect(b).toMatchObject({ explanation: 2, showsDraft: false });
        expect(a!.english).toBe(false);
        expect(b!.english).toBe(false);
        expect(a!.steps.length).toBeGreaterThan(0);
        expect(b!.steps.length).toBeGreaterThan(0);
        const kinds = (l: typeof a) => l!.steps.map((s) => s.visual?.kind ?? null);
        if (j.pictures[0]) expect(kinds(a)).toContain(j.pictures[0]);
        if (j.pictures[1]) expect(kinds(b)).toContain(j.pictures[1]);
      }
    });
  }

  it("the held Grade 6 fractions items and lessons stay draft and unavailable", async () => {
    const g6 = await makeChild("g6-held@example.com", "Held", 6);
    const fractions = await db.topic.findFirstOrThrow({ where: { code: "G6-T2-05" } });
    const content = await topicContent(db, g6, fractions.id, false);
    expect(content).not.toBeNull();
    const text = JSON.stringify(content);
    for (const g of ["simplify", "mixed-to-improper", "improper-to-mixed"])
      expect(text).not.toContain(`"generatorKey":"${g}"`);
    for (const code of ["FR6-EQUIV", "FR6-MIXED"]) {
      const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code } });
      const two = await db.skillLesson.findMany({ where: { skillId: skill.id, explanation: 2 } });
      expect(two.map((l) => l.status)).toEqual(["draft", "draft"]);
      const shown = await lessonFor(db, g6, skill.id, false, 2);
      expect(shown?.explanation).not.toBe(2);
    }
  });

  it("the replaced Life Skills originals are retired and never offered; their founder-released corrections are", async () => {
    // Founder, 22 December 2026: the corrected (v2) questions are released into the approved bank;
    // "Ensure the previous incorrect versions remain retired and cannot be presented to children."
    for (const [key, grade] of [
      ["LS-G1-T4-03-04-Q3", 1],
      ["LS-G1-T2-04-04-Q3", 1],
      ["LS-G1-T2-04-04-Q5", 1],
      ["LS-G3-T3-01-05-Q3", 3],
    ] as const) {
      // A fresh database never stores a replaced original; an upgraded one keeps it retired.
      const original = await db.question.findUnique({ where: { authoredKey: key } });
      if (original) expect(original.status, key).toBe("retired");
      const corrected = await db.question.findUniqueOrThrow({
        where: { authoredKey: `${key}v2` },
        include: { objective: { select: { topicId: true } } },
      });
      expect(corrected.status, `${key}v2`).toBe("approved");
      const learner = { id: "00000000-0000-4000-8000-000000000000", gradeNumber: grade };
      const shown = await questionsForTopics(db, learner, [corrected.objective.topicId], false);
      if (original) expect(shown.map((q) => q.id)).not.toContain(original.id);
      expect(shown.map((q) => q.id)).toContain(corrected.id);
    }
  });
});
