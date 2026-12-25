/**
 * Question 373: on the website too, with the intelligent homepage switch, a quick, memory or
 * mastery challenge leaves out a topic the Brain rests today, as on the phone. Real server
 * actions, made-up children, a real rest (a finished journey that asked for a grown-up).
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  db: undefined as unknown,
  home: true,
  learner: undefined as unknown,
}));
vi.mock("@/db/client", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/db/client")>();
  return { ...real, getDb: () => state.db };
});
vi.mock("@/lib/config", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/config")>();
  return {
    ...real,
    getConfig: () => ({
      ...real.getConfig(),
      allowDraftContent: true,
      intelligentHome: state.home,
    }),
  };
});
vi.mock("@/lib/child-session", () => ({ requireChild: async () => ({ learner: state.learner }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { DAY } from "@/learning/engine/__fixtures__/journeys";
import { referredJourney } from "@/learning/planner/__fixtures__/referred";
import { giveAccountConsent } from "@/lib/consent";
import { createChild, getChild } from "@/lib/learners";
import { quickSubjects, topicOffers } from "@/practice/activities";
import { startMasteryAction, startMemoryAction, startQuickAction } from "./actions";
import { restedOpts } from "./rested-opts";

const db = testDb();
state.db = db;
let fractions = { id: "", objectives: [] as { id: string }[] };
let others: { id: string; objectives: { id: string }[] }[] = [];

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
  const select = {
    id: true,
    objectives: { where: { questions: { some: {} } }, select: { id: true } },
  };
  const grade6 = { subject: { code: "MATH" }, grade: { number: 6 }, kind: "topic" as const };
  fractions = await db.topic.findFirstOrThrow({
    where: { ...grade6, diagnosticSkills: { some: { code: "FR6-ADDSUB" } } },
    select,
  });
  others = await db.topic.findMany({
    where: {
      ...grade6,
      diagnosticSkills: { none: {} },
      objectives: {
        some: {
          questions: {
            some: { source: "template", NOT: { templateKey: { startsWith: "puzzle." } } },
          },
        },
      },
    },
    select,
    orderBy: [{ term: { number: "asc" } }, { sortOrder: "asc" }],
    take: 2,
  });
}, 600_000);
beforeEach(() => {
  state.home = true;
});
afterAll(() => db.$disconnect());

let made = 0;
/** A child who practised three topics ten days ago and did two rounds on fractions. */
async function child() {
  const parent = await db.user.create({
    data: { email: `rests-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    nickname: "Lindi",
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  const learner = await getChild(db, parent.id, c.id);
  for (const o of [...fractions.objectives, ...others.flatMap((t) => t.objectives)])
    await db.mastery.create({
      data: {
        learnerProfileId: learner.id,
        objectiveId: o.id,
        attemptsCount: 10,
        correctCount: 9,
        sessionsCount: 2,
        lastPractisedAt: new Date(Date.now() - 10 * DAY),
      },
    });
  const objectiveId = fractions.objectives[0].id;
  const question = await db.question.findFirstOrThrow({ where: { objectiveId } });
  for (const back of [3, 2]) {
    const at = new Date(Date.now() - back * DAY);
    await db.practiceSession.create({
      data: {
        learnerProfileId: learner.id,
        topicId: fractions.id,
        kind: "practice",
        activity: "round",
        plan: { items: [] },
        startedAt: at,
        completedAt: at,
        questionCount: 8,
        correctCount: 8,
        attempts: {
          create: Array.from({ length: 8 }, (_, questionIndex) => ({
            learnerProfileId: learner.id,
            questionId: question.id,
            objectiveId,
            questionIndex,
            answerGiven: "1",
            isCorrect: true,
            shown: {},
            answeredAt: at,
          })),
        },
      },
    });
  }
  state.learner = learner;
  return learner;
}
/** Where a server action sent the child. */
const went = (go: Promise<unknown>) =>
  go.then(
    () => "nowhere",
    (e: Error) => e.message,
  );
async function topicsAsked(to: string) {
  const id = /^to:\/kids\/practice\/(.+)$/.exec(to)?.[1];
  if (!id) throw new Error(`no round started: ${to}`);
  const s = await db.practiceSession.findUniqueOrThrow({ where: { id } });
  const ids = (s.plan as { items: { questionId: string }[] }).items.map((i) => i.questionId);
  const rows = await db.question.findMany({
    where: { id: { in: ids } },
    select: { objective: { select: { topicId: true } } },
  });
  return new Set(rows.map((r) => r.objective.topicId));
}

describe("a rest is respected by the website's challenges (question 373)", () => {
  it("mastery is not offered or started, and quick and memory leave the topic out", async () => {
    const learner = await child();
    const mastery = async () =>
      (await topicOffers(db, learner, fractions.id, await restedOpts(learner, fractions.id)))
        .mastery;
    expect(await mastery()).toBe(true); // offered before the rest, so the check below means something
    await referredJourney(db, learner.id, new Date());
    expect(await mastery()).toBe(false);
    expect(await went(startMasteryAction(fractions.id))).toBe(`to:/kids/topics/${fractions.id}`);
    for (const start of [startQuickAction, startMemoryAction])
      expect(await topicsAsked(await went(start("MATH")))).not.toContain(fractions.id);
  });

  it("one other topic practised: too little is left, so the quick page does not offer the subject", async () => {
    const learner = await child();
    await db.mastery.deleteMany({
      where: {
        learnerProfileId: learner.id,
        objectiveId: { in: others[1].objectives.map((o) => o.id) },
      },
    });
    // The other topic was practised yesterday, so it is not yet due for a memory challenge.
    await db.mastery.updateMany({
      where: {
        learnerProfileId: learner.id,
        objectiveId: { in: others[0].objectives.map((o) => o.id) },
      },
      data: { lastPractisedAt: new Date(Date.now() - DAY) },
    });
    const subjects = [{ code: "MATH", name: "Mathematics" }];
    const offered = async () =>
      quickSubjects(db, learner, subjects, await restedOpts(learner, { subjects: ["MATH"] }));
    expect(await offered()).toHaveLength(1);
    await referredJourney(db, learner.id, new Date());
    expect(await offered()).toHaveLength(0);
    expect(await went(startQuickAction("MATH"))).toBe("to:/kids/quick");
    expect(await went(startMemoryAction("MATH"))).toBe("to:/kids/subjects/MATH");
  });

  it("with the switch off nothing changes", async () => {
    state.home = false;
    const learner = await child();
    await referredJourney(db, learner.id, new Date());
    expect(await restedOpts(learner, fractions.id)).toEqual({ allowDraftContent: true });
    expect(await went(startMasteryAction(fractions.id))).toMatch(/^to:\/kids\/practice\//);
  });
});
