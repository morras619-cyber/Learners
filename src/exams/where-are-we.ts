/**
 * Founder decision #95: the "Where are we?" check without the skills that rest or were stopped
 * today (learning/planner/resting-skills.ts), on the website and the phone. When it is offered and
 * how it is built stay as approved (practice-test.ts, Stage 47). Children's own events only.
 */
import "@/practice/fair-draw";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Prisma } from "@/generated/prisma/client";
import { takeOutHeld } from "@/curriculum/held-content";
import { leaveOut } from "@/db/leave-out";
import { restingObjectives } from "@/learning/planner/resting-skills";
import { screenOf, takeOut } from "@/practice/open-work";
import { checkOffer, startPracticeTest, topicsOfPlan } from "./practice-test";
import { submitTypedAnswer } from "./typed-answer";

type Learner = Parameters<typeof startPracticeTest>[1] & Parameters<typeof restingObjectives>[1];
type Opts = { allowDraftContent: boolean; now?: Date };

async function restingOn(db: Db, learner: Learner, eventId: string, opts: Opts) {
  if (!z.uuid().safeParse(eventId).success) return new Set<string>();
  const event = await db.calendarEvent.findFirst({
    where: { id: eventId, learnerProfileId: learner.id },
    select: { topics: { select: { topicId: true } } },
  });
  return restingObjectives(db, learner, event?.topics.map((t) => t.topicId) ?? [], opts);
}

/** The check for this event, offered only while something in it may be asked today. Read-only. */
export async function checkOfferToday(db: Db, learner: Learner, eventId: string, opts: Opts) {
  const rests = await restingOn(db, learner, eventId, opts);
  return checkOffer(leaveOut(db, { objectiveIds: [...rests] }), learner, eventId, opts);
}

/** Start it, or carry on with it. Null: not offered, or nothing left to ask today. */
export async function startCheckToday(
  db: Db,
  learner: Learner,
  eventId: string,
  opts: Opts,
): Promise<{ testId: string; resumed: boolean } | null> {
  let offer = await checkOfferToday(db, learner, eventId, opts);
  if (offer?.continueId) {
    if ((await openTestToday(db, learner, offer.continueId, opts)) !== "ended")
      return { testId: offer.continueId, resumed: true };
    offer = await checkOfferToday(db, learner, eventId, opts);
  }
  if (!offer) return null;
  const rests = await restingOn(db, learner, eventId, opts);
  const testId = await startPracticeTest(
    leaveOut(db, { objectiveIds: [...rests] }),
    learner,
    eventId,
    { ...opts, kind: "check" },
  );
  return testId ? { testId, resumed: false } : null;
}

/**
 * A test under way, opened or answered now. Any test: a question no child may be asked any more
 * (#114) is taken out first; a check: what rests too (open-work.ts). "ended": nothing was left to
 * ask, so nothing is marked.
 */
export async function openTestToday(db: Db, learner: Learner, testId: string, opts: Opts) {
  if (!z.uuid().safeParse(testId).success) return "nothing";
  if ((await takeOutHeld(db, learner.id, "test", testId, opts.now)) === "ended") return "ended";
  const t = await db.practiceTest.findFirst({
    where: { id: testId, learnerProfileId: learner.id, kind: "check", completedAt: null },
    select: { plan: true },
  });
  if (!t) return "nothing";
  const rests = await restingObjectives(db, learner, topicsOfPlan(t.plan), opts);
  if (rests.size === 0) return "nothing";
  const out = (i: { objectiveId?: string }) => !!i.objectiveId && rests.has(i.objectiveId);
  return takeOut(db, learner.id, "test", testId, out, opts.now);
}

/** Which screen a test shows now: sent back with the answer, so an older screen is known. */
export async function testScreen(db: Db, learnerId: string, testId: string): Promise<number> {
  if (!z.uuid().safeParse(testId).success) return 0;
  const t = await db.practiceTest.findFirst({
    where: { id: testId, learnerProfileId: learnerId },
    select: { plan: true },
  });
  return screenOf(t?.plan);
}

/**
 * One answer to a test under way. Refused, with nothing marked, when the question it was given to
 * is not the one asked now: it was taken out, here or in another window.
 */
export async function answerTestToday(
  db: Db,
  learner: Learner,
  input: Parameters<typeof submitTypedAnswer>[2] & { screen?: number },
  opts: Opts,
): ReturnType<typeof submitTypedAnswer> {
  const { screen = 0, ...answer } = input;
  if ((await openTestToday(db, learner, input.testId, opts)) === "ended")
    return { ok: false, reason: "not_found" };
  const now = await db.practiceTest.findFirst({
    where: { id: input.testId, learnerProfileId: learner.id },
    select: { plan: true },
  });
  if (!now || screenOf(now.plan) !== screen) return { ok: false, reason: "not_found" };
  try {
    return await submitTypedAnswer(onlyAsRead(db, input.testId, now.plan), learner.id, answer);
  } catch (e) {
    if (e instanceof OtherScreen) return { ok: false, reason: "not_found" };
    throw e;
  }
}

class OtherScreen extends Error {}
const lengthOf = (plan: unknown) => (plan as { items?: unknown[] } | null)?.items?.length ?? 0;
/**
 * The database for storing one answer: the transaction that stores it (submitTestAnswer, part of
 * the content version and so not edited) first locks the test and looks at it once more. A question
 * taken out just before is then noticed, also a later one: how many there are decides whether this
 * answer is the last. One taken out just after waits for the answer.
 */
const onlyAsRead = (db: Db, testId: string, read: unknown): Db =>
  new Proxy(db, {
    get(target, key) {
      if (key !== "$transaction") return Reflect.get(target, key);
      return (store: (tx: Prisma.TransactionClient) => Promise<unknown>) =>
        target.$transaction(async (tx) => {
          const [row] = await tx.$queryRaw<{ plan: unknown }[]>`
            SELECT "plan" FROM "app"."practice_tests" WHERE "id" = ${testId}::uuid FOR UPDATE`;
          if (
            !row ||
            screenOf(row.plan) !== screenOf(read) ||
            lengthOf(row.plan) !== lengthOf(read)
          )
            throw new OtherScreen();
          return store(tx);
        });
    },
  });

/** Does something in this child's own check rest today? Then its end says it was left out. */
export async function checkSkips(db: Db, learner: Learner, testId: string, opts: Opts) {
  if (!z.uuid().safeParse(testId).success) return false;
  const t = await db.practiceTest.findFirst({
    where: { id: testId, learnerProfileId: learner.id, kind: "check" },
    select: { plan: true },
  });
  return !!t && (await restingObjectives(db, learner, topicsOfPlan(t.plan), opts)).size > 0;
}
