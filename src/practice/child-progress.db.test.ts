/**
 * LE7 (#67 gap 10), with a real database: the child's My Progress page says only what the existing
 * rules can support, from the child's own work, in kind words and with no score; it shows nothing
 * of another child; and it exists only with the intelligent homepage switch.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  learner: undefined as unknown,
  deviceId: "none",
}));
vi.mock("server-only", () => ({}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/child-session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/child-session")>()),
  requireChild: async () => ({ learner: state.learner, deviceId: state.deviceId }),
}));

import ProgressPage from "@/app/kids/progress/page";
import { renderPage } from "@/app/kids/__fixtures__/render-page";
import { childProgressMessagesFor } from "@/i18n/child-progress";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { scriptedDxAnswer, startSkillSession, submitDx } from "@/diagnosis/checkup";
import { seededRng } from "@/practice/numbers";
import { giveAccountConsent } from "@/lib/consent";
import { createFamilyDevice } from "@/lib/family-device";
import { createChild, getChild } from "@/lib/learners";

const db = testDb();
state.db = db;

function switchTo(on: boolean) {
  vi.stubEnv("INTELLIGENT_HOME", String(on));
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
}
beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  switchTo(true);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child(gradeNumber = 6, language: "en" | "af" = "en") {
  const parent = await db.user.create({
    data: { email: `progress-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber,
    avatarKey: "lion",
    language,
    homeLanguage: "en",
    pin: "1234",
    consent: true,
  });
  const { device } = await createFamilyDevice(db, parent.id);
  const learner = await getChild(db, parent.id, c.id);
  state.learner = learner;
  state.deviceId = device.id;
  return { parentId: parent.id, childId: c.id, learner };
}

const page = () => renderPage(ProgressPage());
const states = (html: string) => [...html.matchAll(/data-state="(\w+)"/g)].map((x) => x[1]);
const day = 86_400_000;

/** `right` answers of 5 on every practisable objective, on each of `days`; `repeat`: same question. */
async function practise(
  learnerId: string,
  topicId: string,
  days: number[],
  opts: { right?: number; repeat?: boolean; hint?: boolean } = {},
) {
  const { right = 5, repeat = false, hint = false } = opts;
  const objectives = await db.objective.findMany({
    where: { topicId, questions: { some: {} } },
    include: { questions: { take: 1 } },
  });
  const level = hint
    ? "not_started"
    : right === 5 && days.length > 1
      ? "strong"
      : "getting_started";
  for (const [n, o] of objectives.entries()) {
    for (const d of days) {
      const at = new Date(Date.now() - d * day + n * 3_600_000);
      const s = await db.practiceSession.create({
        data: { learnerProfileId: learnerId, topicId, startedAt: at, completedAt: at },
      });
      await db.attempt.createMany({
        data: [0, 1, 2, 3, 4].map((i) => ({
          practiceSessionId: s.id,
          learnerProfileId: learnerId,
          objectiveId: o.id,
          questionId: o.questions[0].id,
          questionIndex: i,
          shown: { prompt: repeat ? "The same one" : `Question ${d}-${i}` },
          answerGiven: "1",
          isCorrect: i < right,
          hintShown: hint,
          answeredAt: new Date(at.getTime() + i * 60_000),
        })),
      });
    }
    await db.mastery.create({
      data: {
        learnerProfileId: learnerId,
        objectiveId: o.id,
        level,
        attemptsCount: 5 * days.length,
        correctCount: right * days.length,
        sessionsCount: hint ? 0 : days.length,
      },
    });
  }
  return objectives.length;
}
const aTopic = (grade = 5) =>
  db.topic.findFirstOrThrow({
    where: {
      subject: { code: "MATH" },
      grade: { number: grade },
      kind: "topic",
      objectives: { some: { questions: { some: { source: "template" } } } },
    },
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
  });

describe("My Progress", () => {
  it("a new child: says so, with something to do, never a zero", async () => {
    await child(5);
    const html = await page();
    expect(html).toContain("Nothing to show yet");
    expect(states(html)).toEqual([]);
  });

  it.each([
    ["their own right answers over two sessions", [4, 1], {}, ["alone"]],
    ["one good sitting is not enough", [1], {}, ["unknown"]],
    ["two sessions, mostly wrong", [4, 1], { right: 1 }, ["learning"]],
    ["the same question over and over", [4, 1], { repeat: true }, ["unknown"]],
    ["only answers with a hint", [4, 1], { hint: true }, []],
  ])("%s", async (_, days, opts, expected) => {
    const f = await child(5);
    const topic = await aTopic();
    expect(await practise(f.childId, topic.id, days, opts)).toBeGreaterThan(0);
    const html = await page();
    expect(states(html)).toEqual(expected);
    if (expected.length) expect(html).toContain(`href="/kids/topics/${topic.id}"`);
    // No score, no comparison, no word for a weakness.
    const words = html.replace(/<[^>]+>/g, " ");
    expect(words).not.toMatch(/%|out of|\d+ of \d+|weak|struggl|wrong|behind|fail/i);
  });

  it("one strong part of a topic never speaks for the whole topic", async () => {
    const f = await child(5);
    const topic = await db.topic.findFirstOrThrow({
      where: {
        subject: { code: "MATH" },
        grade: { number: 5 },
        AND: [0, 1].map(() => ({ objectives: { some: { questions: { some: {} } } } })),
      },
      include: { objectives: { where: { questions: { some: {} } } } },
      orderBy: { objectives: { _count: "desc" } },
    });
    expect(topic.objectives.length).toBeGreaterThan(1);
    await practise(f.childId, topic.id, [4, 1]);
    expect(states(await page())).toEqual(["alone"]);
    await db.mastery.delete({
      where: {
        learnerProfileId_objectiveId: {
          learnerProfileId: f.childId,
          objectiveId: topic.objectives[0].id,
        },
      },
    });
    expect(states(await page())).toEqual(["learning"]);
  });

  it("Grade 6 fractions: skill by skill, from the Learning Brain", async () => {
    const f = await child(6);
    const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { code: "FR6-EQUIV" } });
    // Four days of "practise on my own", all right, as in fractions-brain.db.test.ts.
    for (const ago of [5, 4, 3, 2]) {
      const opts = (minute: number) => ({
        allowDraftContent: true,
        now: new Date(Date.now() - ago * day + minute * 60_000),
        rng: seededRng(ago * 100 + minute + 1),
      });
      const r = await startSkillSession(db, f.learner!, skill.id, "independent", opts(0));
      if (!r.ok) throw new Error(r.reason);
      const s = await db.practiceSession.findUniqueOrThrow({ where: { id: r.sessionId } });
      for (let index = 0; index < (s.plan as { items: unknown[] }).items.length; index++) {
        const answer = await scriptedDxAnswer(db, r.sessionId, index, "right");
        const input = { sessionId: r.sessionId, index, answer };
        expect((await submitDx(db, f.childId, input, opts(index + 1))).ok).toBe(true);
      }
      if (ago === 5) expect(states(await page())).toEqual(["unknown"]);
    }
    const html = await page();
    expect(states(html)).toEqual(["alone"]);
    expect(html).toContain(`href="/kids/topics/${skill.topicId}"`);
  });

  it("shows only this child's progress, in the child's language", async () => {
    const other = await child(5);
    await practise(other.childId, (await aTopic()).id, [4, 1]);
    await child(5, "af");
    const html = await page();
    expect(states(html)).toEqual([]);
    expect(html).toContain(childProgressMessagesFor("af").none);
  });

  it("switch off: the page does not exist", async () => {
    await child(5);
    switchTo(false);
    await expect(ProgressPage().props.children.type()).rejects.toMatchObject({
      digest: expect.stringContaining("404"),
    });
  });
});
