/**
 * What a child's recorded test offers now, worked out in one place for My Calendar on the website
 * and the phone's calendar and test list, so they can never disagree (#67 Q6-b):
 *
 * - a practice test, when a topic has questions and (planner decision 1, FD-0077, with the
 *   intelligent homepage switch) the Brain holds none of its topics: a test date never bypasses
 *   a hold;
 * - the Stage 47 "Where are we?" check, which keeps its own approved eligibility (OQ-SK4-1) and
 *   leaves out only the skills that rest or were stopped today (#95, exams/where-are-we.ts).
 *
 * It only asks the existing rules; it decides nothing itself.
 */
import "@/practice/fair-draw";
import type { Db } from "@/db/client";
import { canChooseTest } from "@/exams/centre";
import { canPracticeTest } from "@/exams/practice-test";
import { checkOfferToday } from "@/exams/where-are-we";
import { eventPracticeHeld } from "@/learning/planner/test-holds";
import { getConfig } from "./config";
import type { todaysSession } from "./study";

type Learner = Parameters<typeof todaysSession>[1];
type Opts = { allowDraftContent: boolean };
export type TestOffer = { canTest: boolean; check: { continueId: string | null } | null };

/**
 * Whether a practice test for this event is not for this child now: never in Grades 1 to 3 (#105:
 * the calendar offers them the short check without marks, and nothing marked), and, with the
 * intelligent homepage switch, not while the Brain holds one of its topics.
 */
export const practiceWithheld = async (db: Db, learner: Learner, eventId: string, opts: Opts) =>
  !canChooseTest(learner) ||
  (getConfig().intelligentHome && (await eventPracticeHeld(db, learner, eventId, opts)));

export async function testOffer(
  db: Db,
  learner: Learner,
  eventId: string,
  opts: Opts,
): Promise<TestOffer> {
  const [can, held, check] = await Promise.all([
    canPracticeTest(db, learner, eventId, opts.allowDraftContent),
    practiceWithheld(db, learner, eventId, opts),
    checkOfferToday(db, learner, eventId, opts),
  ]);
  return { canTest: can && !held, check };
}

/** What today's session offers besides its topics: a practice test, or the "Where are we?" check. */
export async function studyOffers(
  db: Db,
  learner: Learner,
  session: Awaited<ReturnType<typeof todaysSession>>["session"],
  opts: Opts,
): Promise<TestOffer> {
  const eventId = session?.test.eventId ?? "";
  return {
    // On the day to go over everything, a practice test like the real one (Stage 31d).
    canTest: session?.kind === "review" && (await testOffer(db, learner, eventId, opts)).canTest,
    // On a study day, the "Where are we?" check comes first while it is offered (Stage 47).
    check: session?.kind === "study" ? await checkOfferToday(db, learner, eventId, opts) : null,
  };
}
