/**
 * #143 on the test database with made-up children: a new child's first days through the real
 * check-up and practice code. Practice in the topic just checked comes before the next check-up, on
 * the website and the phone alike, and one first check-up a day is enough.
 */
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { loopKit } from "@/diagnosis/loop-test-kit";
import { giveAccountConsent } from "@/lib/consent";
import { addDays, dayToDate, todayInSA } from "@/lib/calendar";
import { resetConfigForTests } from "@/lib/config";
import { createChild, getChild } from "@/lib/learners";
import { launchOf } from "@/lib/mobile-tutor";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import {
  practiceView,
  scriptedAnswer,
  startPractice,
  submitAnswer,
  submitHelp,
} from "@/practice/session";
import { tutorStepInTopic } from "../tutor";
import { plannerFacts } from "./facts";
import { plan } from "./plan";

const db = testDb();
const DAY = 86_400_000;
const START = Date.parse("2027-03-08T08:00:00Z");
const opts = (at: number) => ({ allowDraftContent: true, now: new Date(at) });
const kit = loopKit(db, { allowDraftContent: true });

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
}, 600_000);
beforeEach(async () => {
  await db.user.deleteMany();
  await db.learnerProfile.deleteMany();
  vi.stubEnv("INTELLIGENT_HOME", "true");
  vi.stubEnv("TEACHING_ENGINE", "true");
  vi.stubEnv("ALLOW_DRAFT_CONTENT", "true");
  resetConfigForTests();
});
afterEach(() => {
  vi.unstubAllEnvs();
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

let made = 0;
async function child() {
  const parent = await db.user.create({
    data: { email: `first-${++made}@example.test`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const c = await createChild(db, parent.id, {
    ...{ nickname: "Lindi", gradeNumber: 6, avatarKey: "lion", homeLanguage: "en" },
    ...{ pin: "1234", consent: true },
  });
  return { id: c.id, parentId: parent.id, learner: await getChild(db, parent.id, c.id) };
}
type Kid = Awaited<ReturnType<typeof child>>;
const home = async (kid: Kid, at: number) =>
  plan(await plannerFacts(db, kid.parentId, kid.id, opts(at)), "home");

/** One finished practice round. What was answered does not matter here, only that it was done. */
async function round(kid: Kid, topicId: string, at: number) {
  const id = (await startPractice(db, kid.learner, topicId, { ...opts(at), size: 5 }))!;
  await db.practiceSession.update({
    where: { id },
    data: { startedAt: new Date(at), completedAt: new Date(at + 60_000) },
  });
  return id;
}

/** A whole round, through the app's own code, with every answer wrong and the help not used. */
async function wrongRound(kid: Kid, topicId: string, at: number) {
  const id = (await startPractice(db, kid.learner, topicId, { ...opts(at), size: 5 }))!;
  for (let guard = 0; guard < 40; guard++) {
    const v = (await practiceView(db, kid.id, id))!;
    if (v.completed) return;
    const now = new Date(at + guard * 30_000);
    const at0 = { sessionId: id, index: v.index };
    if (v.help) await submitHelp(db, kid.id, { ...at0, step: v.help.step, gaveUp: true }, now);
    else
      await submitAnswer(
        db,
        kid.id,
        { ...at0, answer: await scriptedAnswer(db, id, v.index, false) },
        now,
      );
  }
  throw new Error("the round did not end");
}

it("a first check-up, then practice in that topic, then no other first check-up that day", async () => {
  const kid = await child();
  const first = (await home(kid, START)).primary!;
  expect(first).toMatchObject({ kind: "checkup", purpose: "diagnose" });
  await kit.checkup(kid.learner, first.topicId, new Date(START), () => "right");

  const before = await tutorStepInTopic(db, kid.learner, first.topicId, opts(START + 3_600_000));
  const next = await home(kid, START + 3_600_000);
  expect(next.primary).toMatchObject({ topicId: first.topicId, source: "just_checked" });
  // The phone opens the same ordinary round on that topic.
  expect(launchOf(next.primary)).toEqual({
    ...{ kind: "topic", topicId: first.topicId, subjectCode: "MATH" },
  });

  // Not practised that day: the next day it still comes before any check-up.
  expect((await home(kid, START + DAY)).primary).toMatchObject({ source: "just_checked" });

  await round(kid, first.topicId, START + 2 * 3_600_000);
  const later = await home(kid, START + 3 * 3_600_000);
  const offered = [later.primary, ...later.alternatives];
  expect(offered.filter((c) => c?.kind === "checkup")).toEqual([]);
  // The round changed nothing in what the Brain itself says about the topic.
  expect(
    await tutorStepInTopic(db, kid.learner, first.topicId, opts(START + 3 * 3_600_000)),
  ).toEqual(before);
  // The next day check-ups go on as always.
  expect((await home(kid, START + DAY)).primary).toMatchObject({ kind: "checkup" });
}, 240_000);

it("teaching found in the check-up comes before practice, and a second check-up brings no round", async () => {
  const kid = await child();
  const { topicId } = (await home(kid, START)).primary!;
  for (const day of [0, 1])
    await kit.checkup(kid.learner, topicId, new Date(START + day * DAY), () => "wrong");
  for (const at of [START + DAY + 3_600_000, START + 2 * DAY])
    expect((await home(kid, at)).primary?.source).not.toBe("just_checked");
}, 240_000);

it("a child who cannot do it yet: looks and rounds with teaching take turns", async () => {
  const kid = await child();
  const { topicId } = (await home(kid, START)).primary!;
  await kit.checkup(kid.learner, topicId, new Date(START), () => "wrong");
  expect((await home(kid, START + 3_600_000)).primary).toMatchObject({
    ...{ topicId, source: "just_checked" },
  });
  await wrongRound(kid, topicId, START + 2 * 3_600_000);
  // Day 2: the Brain's own look at what was hard leads, not another general round.
  expect((await home(kid, START + DAY)).primary).toMatchObject({ kind: "checkup", topicId });
  await kit.checkup(kid.learner, topicId, new Date(START + DAY), () => "wrong");
  // Day 3: never a third check-up straight after the second: the round with a lesson first.
  expect((await home(kid, START + 2 * DAY)).primary).toMatchObject({
    ...{ topicId, detail: { way: "lesson" } },
  });
  await wrongRound(kid, topicId, START + 2 * DAY);
  // Day 4: the next look leads again…
  expect((await home(kid, START + 3 * DAY)).primary).toMatchObject({ kind: "checkup", topicId });
  await kit.checkup(kid.learner, topicId, new Date(START + 3 * DAY), () => "wrong");
  // …and the day after it teaching does. (On which skill: mobile-family-journey.db.test.ts.)
  expect((await home(kid, START + 4 * DAY)).primary).toMatchObject({ topicId, purpose: "teach" });
}, 240_000);

it("the seven days before a memory check are quiet in that topic, and only there", async () => {
  const kid = await child();
  const { topicId } = (await home(kid, START)).primary!;
  const skill = await db.diagnosticSkill.findFirstOrThrow({ where: { topicId } });
  await wrongRound(kid, topicId, START);
  const at = START + DAY;
  const hard = async () => (await plannerFacts(db, kid.parentId, kid.id, opts(at))).difficulties!;
  expect(await hard()).toMatchObject([{ topicId }]);
  expect((await hard())[0].quiet).toBeUndefined();
  const day = (n: number) => dayToDate(addDays(todayInSA(new Date(at)), n));
  const { id } = await db.skillJourney.create({
    data: {
      ...{
        learnerProfileId: kid.id,
        skillId: skill.id,
        packKey: "grade6-fractions",
        startedOn: day(-1),
      },
      ...{ rulesVersion: "v4.3", poolVersion: "g6-pool-3", basis: "skill_gap" },
      nextDueOn: day(1),
    },
  });
  const quiet = [];
  for (const n of [0, 1, 7, 8]) {
    await db.skillJourney.update({ where: { id }, data: { nextDueOn: day(n) } });
    quiet.push(!!(await hard())[0].quiet);
  }
  expect(quiet).toEqual([false, true, true, false]);
  // Another topic's check, or a journey that is over, keeps nothing waiting.
  const other = await db.diagnosticSkill.findFirstOrThrow({ where: { topicId: { not: topicId } } });
  await db.skillJourney.update({ where: { id }, data: { nextDueOn: day(3), skillId: other.id } });
  expect((await hard())[0].quiet).toBeUndefined();
  const over = { skillId: skill.id, open: null, finishedAt: new Date(at) };
  await db.skillJourney.update({ where: { id }, data: over });
  expect((await hard())[0].quiet).toBeUndefined();
}, 240_000);

it("another child's check-up changes nothing here", async () => {
  const [kid, other] = [await child(), await child()];
  const first = (await home(other, START)).primary!;
  await kit.checkup(other.learner, first.topicId, new Date(START), () => "right");
  const p = await home(kid, START + 3_600_000);
  expect(p.primary).toMatchObject({ kind: "checkup", topicId: first.topicId });
});
