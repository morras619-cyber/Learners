/**
 * Local demonstration (founder, 25 December 2026, "Demonstrable application progress"): puts the
 * SIMULATED children of simulated-learners.ts into a made-up family, each having lived some weeks
 * that end today, played day by day through the real server functions. Opening the app then shows
 * what the child and the parent would really see. Not evidence that the app helps real children.
 *
 * Run by src/learning/engine-regression/demo-family.engine-regression.test.ts (how to: there).
 * Refuses unless TEST_ENVIRONMENT=temporary and the database is on this machine. It approves the
 * content in that throwaway database only, so the app can run with ALLOW_DRAFT_CONTENT=false.
 */
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import type { Db } from "@/db/client";
import { getConfig } from "@/lib/config";
import { daysBetween, todayInSA } from "@/lib/calendar";
import { setClassTopic } from "@/lib/class-topics";
import { createChild } from "@/lib/learners";
import { deliveredOf } from "@/learning/engine-regression/b51-slice1";
import { EXPLANATION_A, EXPLANATION_B } from "@/learning/engine-regression/b51-slice1-checks";
import { tutorNextStep } from "@/learning/tutor";
import { KINDS, SKILL, type Met } from "./simulated-learners";
import { syntheticChildren, type Child } from "./synthetic-child";

/** How many days each child has lived with the app: each stands at a different point today. */
export const DEMO_DAYS: Record<string, number> = {
  Zinzi: 45,
  Bongi: 12,
  Marike: 45,
  Lerato: 25,
  Fikile: 30,
  Hanna: 30,
};
export const DEMO_PIN = "2580";
/** The day the engine rig calls day 1 (engine-regression/standard.ts START). */
const RIG_FIRST_DAY = "2027-03-01";

export async function playDemoLearner(db: Db, parentId: string, name: string, now: Date) {
  const kind = KINDS.find((k) => k.name === name)!;
  const child = await createChild(db, parentId, {
    nickname: name,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: DEMO_PIN,
    consent: true,
  });
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: SKILL },
    orderBy: { createdAt: "desc" },
  });
  await setClassTopic(db, child.id, skill.topicId, { gradeNumber: 6, allowDraftContent: false });
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  const met: Met = { a: null, b: null, taught: 0, practised: 0, last: 0, lost: null };
  const c: Child = {
    name,
    ...kind.profile(met),
    learner,
    taught: new Set(),
    headsUp: new Set(),
    newPictures: new Set(),
    withHelp: new Set(),
    log: [],
    parentId,
  };
  // The last played day is yesterday at 09:00 South African time, so today is still open.
  const days = DEMO_DAYS[name];
  const start = new Date(Date.parse(todayInSA(now)) + 7 * 3_600_000 - days * 86_400_000);
  const shift = daysBetween(RIG_FIRST_DAY, todayInSA(start));
  const { act, day, opts } = syntheticChildren(db, start, { allowDraftContent: false });
  const log: string[] = [];
  for (let d = 0; d < days; d++) {
    for (let k = 0; k < 3; k++) {
      const at = day(d, k);
      const line = await act(c, await tutorNextStep(db, learner, opts(at)), at);
      if (line === null) break;
      log.push(`day ${d + 1}: ${line}`);
      const rows = await db.skillJourney.findMany({
        where: { learnerProfileId: child.id, skill: { code: SKILL } },
        include: { decisions: true, skill: { select: { code: true } } },
      });
      for (const j of rows)
        for (const x of (await deliveredOf(db, j)).delivered) {
          if (x.level === "offered") continue;
          // The engine rig counts its days from its own first day; this child has another.
          const dayHere = x.day - shift;
          met.taught = Math.max(met.taught, dayHere);
          if (x.strategy === EXPLANATION_A) met.a ??= dayHere;
          if (x.strategy === EXPLANATION_B) met.b ??= dayHere;
        }
    }
  }
  return { id: child.id, log };
}

export async function demoFamily(db: Db, email: string, names: string[]) {
  const cfg = getConfig();
  if (cfg.isProduction || !cfg.previewDayShift || !cfg.b51Slice1)
    throw new Error("Refusing: only for the temporary test environment on this machine.");
  await founderApproveTestEnvironment(db, process.env);
  const parent = await db.user.findUniqueOrThrow({ where: { email } });
  const now = new Date();
  const out: string[] = [];
  for (const name of names) {
    const { id, log } = await playDemoLearner(db, parent.id, name, now);
    out.push(`== ${name} ${id}`, ...log);
  }
  return out;
}
