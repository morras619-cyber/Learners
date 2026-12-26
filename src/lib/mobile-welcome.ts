/**
 * The child's welcome on the phone (founder, 18 December 2026; src/learning/welcome.ts). Like the
 * tutor's "next" route, these name what to open; the phone then opens it through the existing
 * check-up and practice routes, which check everything again.
 */
import { getDb } from "@/db/client";
import {
  finishWelcome,
  needsWelcome,
  saveWelcomePicks,
  welcomeFirst,
  welcomeGame,
  welcomeSaid,
  welcomeSubjects,
} from "@/learning/welcome";
import { getConfig } from "@/lib/config";
import { mobileJson, mobileLearner } from "@/lib/mobile-api";
import { mobileBody } from "@/lib/mobile-device-api";
import { phoneNext } from "@/lib/mobile-tutor";

/** GET welcome: does this child get the welcome, and their subjects to pick from. */
export async function mobileWelcome(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const db = getDb();
  const learner = auth.session.learner;
  const needed = await needsWelcome(db, learner);
  return mobileJson({
    version: 1,
    needed,
    subjects: needed ? await welcomeSubjects(db, learner, getConfig().allowDraftContent) : [],
    said: needed ? await welcomeSaid(db, learner) : null,
  });
}

/** POST welcome {avatarKey, enjoys, hard}: the buddy and the child's own picks. */
export async function mobileWelcomePicks(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const saved = await saveWelcomePicks(
    getDb(),
    auth.session.learner,
    await mobileBody(request),
    getConfig().allowDraftContent,
  );
  if (!saved) return mobileJson({ error: "invalid_request" }, 400);
  return mobileJson({ version: 1, saved: true });
}

/** GET welcome/first: the first few questions to open (a check-up or a practice round). */
export async function mobileWelcomeFirst(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const first = await welcomeFirst(getDb(), auth.session.learner, {
    allowDraftContent: getConfig().allowDraftContent,
  });
  return mobileJson({ version: 1, first });
}

/** GET welcome/game: the topic to play after the questions (the most wrong answers today). */
export async function mobileWelcomeGame(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  return mobileJson({ version: 1, game: await welcomeGame(getDb(), auth.session.learner) });
}

/**
 * POST welcome/done: the welcome is over; is something ready for tomorrow's button? It asks what
 * that button itself asks (GET next): with the intelligent homepage switch, the shared planner.
 */
export async function mobileWelcomeDone(request: Request) {
  const auth = await mobileLearner(request);
  if (!auth.ok) return auth.response;
  const db = getDb();
  await finishWelcome(db, auth.session.learner);
  const { next } = await phoneNext(db, auth.session);
  return mobileJson({ version: 1, tomorrow: next.kind !== "none" });
}
