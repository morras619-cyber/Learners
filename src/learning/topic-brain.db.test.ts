/**
 * UEI2: one Brain for every registered area (P1, P2, P4), with a real database and made-up
 * children. A later subject joins by a line in the register: shown here with an area of a language
 * that exists in this test only.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const areas = vi.hoisted(() => ({ list: [] as unknown[], real: [] as unknown[] }));
vi.mock("server-only", () => ({}));
vi.mock("./brain-areas", async (original) => {
  const real = await original<typeof import("./brain-areas")>();
  areas.real = [...real.BRAIN_AREAS];
  areas.list.push(...areas.real);
  return { ...real, BRAIN_AREAS: areas.list };
});

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { resetConfigForTests } from "@/lib/config";
import { createEvent } from "@/lib/calendar";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { studyPlanForParent } from "@/lib/study";
import { childProgress, learningProgress } from "@/practice/child-progress";
import { brainsOf, brainStudyNeed, FOR_THE_CHILD } from "@/practice/brain-states";
import type { BrainArea } from "./brain-areas";
import { brainScope } from "./brain-scope";
import { topicBrain } from "./topic-brain";

const db = testDb();
const NOW = new Date("2027-03-01T10:00:00Z");
const DAY = 86_400_000;
const opts = { allowDraftContent: true, now: NOW };
const SKILL = "MADE-UP-WORDS";
let area: BrainArea;
let topicId = "";
let covered: string[] = [];

const register = (...extra: BrainArea[]) => areas.list.splice(0, 99, ...areas.real, ...extra);
function pilot(on: boolean) {
  vi.stubEnv("UEI_PILOT", String(on));
  resetConfigForTests();
}

beforeAll(async () => {
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  await resetDb(db);
  await seedCurriculum(db);
  // A language topic with at least two parts to practise; the made-up skill covers one of them.
  const topic = await db.topic.findFirstOrThrow({
    where: {
      grade: { number: 3 },
      subject: { code: "ENGHL" },
      kind: "topic",
      AND: [0, 1].map(() => ({ objectives: { some: { questions: { some: {} } } } })),
      objectives: { some: { questions: { some: {} } } },
    },
    include: { objectives: { where: { questions: { some: {} } } } },
    orderBy: { objectives: { _count: "desc" } },
  });
  expect(topic.objectives.length).toBeGreaterThan(1);
  topicId = topic.id;
  covered = [topic.objectives[0].id];
  await db.diagnosticSkill.create({
    data: {
      curriculumVersionId: topic.curriculumVersionId,
      code: SKILL,
      topicId,
      kind: "target",
      gradeLabel: "Grade 3",
      name: "Made-up word skill",
      description: "For this test only",
      childName: "Made-up words",
      childNameAf: "Opgemaakte woorde",
      sortOrder: 1,
      objectives: { create: covered.map((objectiveId) => ({ objectiveId })) },
      items: {
        create: (["conceptual", "procedural", "application"] as const).map((category, i) => ({
          objectiveId: covered[0],
          category,
          // Any kind the app can ask will do: here only the stored answers are read.
          generatorKey: ["dec-hundredths", "dec-order", "dec-compare-story"][i],
          params: {},
        })),
      },
    },
  });
  area = {
    grade: 3,
    topicCode: topic.code,
    coverage: "named_objectives",
    skills: [SKILL],
    mixUps: false,
    needsSwitch: true,
  };
}, 600_000);
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  pilot(true);
  register(area);
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function family(language: "en" | "af" = "en", gradeNumber = 3) {
  const parent = await db.user.create({
    data: { email: `areas-${++made}@example.test`, emailVerified: true },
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
  return { parentId: parent.id, child: await getChild(db, parent.id, c.id) };
}

/** Check-ups on the made-up skill, one a day, three questions each; every wrong answer has a code. */
async function checkups(learnerId: string, days: readonly number[], right: boolean) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: SKILL },
    include: { items: { orderBy: { category: "asc" } } },
  });
  for (const ago of days) {
    const at = new Date(NOW.getTime() - ago * DAY);
    await db.practiceSession.create({
      data: {
        learnerProfileId: learnerId,
        topicId,
        kind: "checkup",
        startedAt: at,
        completedAt: at,
        attempts: {
          create: skill.items.map((it, i) => ({
            learnerProfileId: learnerId,
            objectiveId: it.objectiveId,
            questionIndex: i,
            shown: { prompt: `Word ${ago}-${i}`, correctAnswer: "1" },
            answerGiven: "1",
            isCorrect: right,
            diagnosticItemId: it.id,
            skillId: skill.id,
            category: it.category,
            misconceptionCode: right ? null : "MADE_UP_REASON",
            answeredAt: new Date(at.getTime() + i * 60_000),
          })),
        },
      },
    });
  }
}
/** Ordinary practice on the OTHER parts of the topic, or on `objectives`. */
async function practise(learnerId: string, days: number[], right: boolean, all = false) {
  const objectives = await db.objective.findMany({
    where: { topicId, questions: { some: {} }, ...(!all && { id: { notIn: covered } }) },
    include: { questions: { take: 1 } },
  });
  for (const o of objectives) {
    for (const ago of days) {
      const at = new Date(NOW.getTime() - ago * DAY);
      await db.practiceSession.create({
        data: {
          learnerProfileId: learnerId,
          topicId,
          startedAt: at,
          completedAt: at,
          plan: { allowDraft: true },
          attempts: {
            create: [0, 1, 2, 3, 4].map((i) => ({
              learnerProfileId: learnerId,
              objectiveId: o.id,
              questionId: o.questions[0].id,
              questionIndex: i,
              shown: { prompt: `Question ${ago}-${i}`, level: 3 },
              answerGiven: "1",
              isCorrect: right,
              answeredAt: new Date(at.getTime() + i * 60_000),
            })),
          },
        },
      });
    }
    await db.mastery.create({
      data: {
        learnerProfileId: learnerId,
        objectiveId: o.id,
        level: right ? "strong" : "getting_started",
        needsPractice: !right,
        attemptsCount: 5 * days.length,
        correctCount: right ? 5 * days.length : 0,
        sessionsCount: days.length,
        lastPractisedAt: new Date(NOW.getTime() - Math.min(...days) * DAY),
      },
    });
  }
}
async function test(f: Awaited<ReturnType<typeof family>>) {
  await createEvent(
    db,
    f.parentId,
    f.child.id,
    {
      kind: "test",
      title: "Words",
      date: "2027-03-19",
      subjectCode: "ENGHL",
      topicIds: [topicId],
    },
    opts,
  );
  return (await studyPlanForParent(db, f.parentId, f.child.id, opts)).tests[0].topics[0];
}
const seen = async (child: Awaited<ReturnType<typeof family>>["child"]) =>
  (await childProgress(db, child, opts)).subjects.flatMap((s) =>
    s.items.filter((x) => x.topicId === topicId).map((x) => [x.title, x.state]),
  );

describe("the register decides", () => {
  it("a registered language area works like any other, by data only", async () => {
    const { child } = await family();
    await checkups(child.id, [5, 3, 1], false);
    const b = (await topicBrain(db, child, topicId, opts))!;
    expect(b.scope).toMatchObject({ coverage: "named_objectives", mixUps: false });
    expect(b.scope.objectives.get(SKILL)).toEqual(covered);
    expect(b.skills.map((s) => [s.code, s.understanding.pattern])).toEqual([[SKILL, "pattern"]]);
    // A code was stored, and nobody has said a mix-up may be named here: no name leaves.
    expect(JSON.stringify(b)).not.toContain("MADE_UP_REASON");
    expect(await seen(child)).toEqual([["Made-up words", "learning"]]);
  });

  it("the same area, where its mix-ups may be named", async () => {
    register({ ...area, mixUps: true });
    const { child } = await family();
    await checkups(child.id, [5, 3, 1], false);
    const b = (await topicBrain(db, child, topicId, opts))!;
    expect(b.skills[0].evidence.mixUps.map((m) => m.code)).toEqual(["MADE_UP_REASON"]);
  });

  it("says why an area is not supported, and then nothing is said or read", async () => {
    const { child } = await family();
    await checkups(child.id, [5, 3, 1], false);
    const reason = async (grade = 3, id = topicId) => {
      const s = await brainScope(db, grade, id);
      return s.state === "supported" ? "supported" : s.reason;
    };
    expect(await reason()).toBe("supported");
    // Another grade's child, a topic that is not there, another version of the curriculum, no skill.
    expect(await reason(4)).toBe("not_registered");
    expect(await reason(3, "00000000-0000-4000-8000-000000000000")).toBe("not_registered");
    for (const [change, why] of [
      [{ versions: ["2031 ATP"] }, "other_version"],
      [{ skills: ["NOT-THERE"] }, "no_skill"],
    ] as const) {
      register({ ...area, ...change } as BrainArea);
      expect(await reason()).toBe(why);
      expect(await topicBrain(db, child, topicId, opts)).toBeNull();
      expect((await brainsOf(db, child, { ...opts, ...FOR_THE_CHILD })).size).toBe(0);
      expect(await seen(child)).toEqual([]);
    }
    register(area);
    pilot(false);
    expect(await reason()).toBe("not_registered");
    expect(await seen(child)).toEqual([]);
  });

  it("a reader that did not ask for parts of topics never gets one", async () => {
    const { child } = await family();
    await checkups(child.id, [5, 3, 1], false);
    expect((await brainsOf(db, child, opts)).size).toBe(0);
    // The parent's page reads this one: it has no words for such a skill yet.
    const { subjects } = await learningProgress(db, child, opts);
    expect(subjects.flatMap((s) => s.items)).toEqual([]);
  });

  it("only the registered child's own answers, whoever asks", async () => {
    const owner = await family();
    const nosy = await family();
    await checkups(owner.child.id, [5, 3, 1], false);
    const own = (await topicBrain(db, nosy.child, topicId, opts))!;
    expect(own.skills.map((s) => s.activity.questionsAnswered)).toEqual([0]);
    await expect(studyPlanForParent(db, nosy.parentId, owner.child.id, opts)).rejects.toMatchObject(
      { name: "ChildNotFoundError" },
    );
  });
});

describe("a Brain that covers only a part of the topic (P4)", () => {
  it("known there, hard elsewhere: the difficulty and its item stay, never strong", async () => {
    const f = await family();
    await checkups(f.child.id, [5, 4, 3, 2, 1], true);
    await practise(f.child.id, [4, 2], false);
    const states = await seen(f.child);
    expect(states).toContainEqual(["Made-up words", "alone"]);
    expect(states).toHaveLength(2);
    expect(states.find(([t]) => t !== "Made-up words")![1]).toBe("learning");
    expect((await brainStudyNeed(db, f.child, [topicId], opts)).size).toBe(0);
    const on = await test(f);
    expect(on).toMatchObject({ evidence: "difficult" });
    expect(on).not.toHaveProperty("brain");
  });

  it("known there, and nothing else done: the topic is still new in the plan", async () => {
    const f = await family();
    await checkups(f.child.id, [5, 4, 3, 2, 1], true);
    expect(await test(f)).toMatchObject({ evidence: "new", lastPractised: null });
  });

  it("hard there, well practised otherwise: the child's page hears of it, the plan does not", async () => {
    const f = await family();
    await practise(f.child.id, [6, 4], true, true);
    await checkups(f.child.id, [5, 3, 1], false);
    // The plan is the parent's too, and it is the child's day: practice alone decides it (P5).
    const on = await test(f);
    expect(on).toMatchObject({ evidence: "strong", lastPractised: "2027-02-25" });
    // "On my own" is not said of the whole topic while a skill in it is still being learned.
    const states = await seen(f.child);
    expect(states.map(([, s]) => s)).toEqual(["learning", "learning"]);
    pilot(false);
    expect((await seen(f.child)).map(([, s]) => s)).toEqual(["alone"]);
    const off = (await studyPlanForParent(db, f.parentId, f.child.id, opts)).tests[0].topics[0];
    expect(on).toEqual(off);
  });

  it("the same area as a whole topic behaves as fractions do", async () => {
    register({ ...area, coverage: "whole_topic" } as BrainArea);
    const f = await family("af");
    await practise(f.child.id, [4, 2], false);
    await checkups(f.child.id, [5, 4, 3, 2, 1], true);
    expect(await seen(f.child)).toEqual([["Opgemaakte woorde", "alone"]]);
    expect(await test(f)).toMatchObject({ evidence: "strong", brain: true });
  });
});
