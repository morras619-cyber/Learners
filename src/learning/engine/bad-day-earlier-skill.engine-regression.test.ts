/**
 * FD-0072 point A (founder, 23 December 2026): right answers on an EARLIER skill alone never lift
 * an applicable bad-day stop on the main skill. The earlier skill is the one
 * data/diagnostics/grade6_fractions.json names (`earlier`): for FR6-COMPARE that is FR5-COMPARE.
 *
 * Under v4.3 the normal app path never puts an earlier-skill question into a journey sitting on
 * the main skill (the engine regression standard's runs: no FR5 answer in any FR6 journey, in
 * either tie order). So the standard's children cannot produce this window, and this test builds
 * it, as the round-3 reviewer suggested, in both tie orders:
 *
 *   1. a made-up child with Marike's mix-up lives 3 days through the real app path: on day 2 a
 *      practice with nothing right on FR6-COMPARE; on day 3 the stop holds (witness: no practice
 *      offered);
 *   2. a completed journey sitting on FR6-COMPARE is written to the database whose only right
 *      answers are on FR5-COMPARE, while its FR6-COMPARE answer stays wrong;
 *   3. the check: the tutor still offers no practice on FR6-COMPARE;
 *   4. the control (witness that practice could be offered at that moment): after a sitting with
 *      a right FR6-COMPARE answer alone, the tutor does offer it (the approved stop lifting).
 *
 * The sitting in step 2 is a constructed state, not one v4.3 reaches by itself. In the gate (db
 * project); if v4.3 fails it, it is reported to the founder before it moves anywhere.
 *
 * Simulated children only: nothing here is evidence that the app helps real children learn.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import { setClassTopic } from "@/lib/class-topics";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { tutorNextStep, type TutorStep } from "@/learning/tutor";
import { ORDERS, versionOf } from "@/learning/engine-regression/standard";
import { repeatable, stableOrder } from "@/learning/engine-regression/__fixtures__/repeatable";
import diagnostics from "../../../data/diagnostics/grade6_fractions.json";
import {
  seeded,
  syntheticChildren,
  type Child,
} from "../../../scripts/test-environment/synthetic-child";
import { makeFamily, skillRow } from "./__fixtures__/journeys";

const START = new Date("2027-03-01T07:00:00Z");
const HOUR = 3_600_000;
const at = (day: number, hours: number) =>
  new Date(START.getTime() + day * 86_400_000 + hours * HOUR);
const MAIN = "FR6-COMPARE";
const EARLIER = diagnostics.skills.find((k) => k.code === MAIN)!.earlier;

const practiceOn = (step: TutorStep, skillId: string) =>
  step.kind === "practice" && step.skillId === skillId;

/** A completed journey sitting on the main skill, written straight to the database. */
async function constructedSitting(
  db: Db,
  learnerId: string,
  when: Date,
  answers: { skillCode: string; correct: boolean; purpose: string }[],
) {
  const main = await skillRow(db, MAIN);
  const journey = await db.skillJourney.findFirstOrThrow({
    where: { learnerProfileId: learnerId, skillId: main.id },
    orderBy: { createdAt: "desc" },
  });
  const rows = [];
  for (const a of answers) {
    const skill = await skillRow(db, a.skillCode);
    const item = await db.diagnosticItem.findFirstOrThrow({
      where: { skillId: skill.id, status: "approved" },
      orderBy: { generatorKey: "asc" },
    });
    rows.push({ ...a, skill, item });
  }
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: main.topicId,
      kind: "journey",
      skillId: main.id,
      startedAt: when,
      completedAt: new Date(when.getTime() + 10 * 60_000),
      questionCount: rows.length,
      correctCount: rows.filter((r) => r.correct).length,
      plan: {
        journeyId: journey.id,
        items: rows.map((r) => ({
          itemId: r.item.id,
          skillId: r.skill.id,
          objectiveId: r.item.objectiveId,
          category: r.item.category,
          generatorKey: r.item.generatorKey,
          key: `constructed-${r.item.id}`,
          purpose: r.purpose,
          hintBefore: false,
          exampleShown: false,
          helpAfterWrong: false,
          q: { answer: "1", wrong: { "2": null } },
        })),
      },
    },
  });
  for (const [k, r] of rows.entries())
    await db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: r.item.objectiveId,
        questionIndex: k,
        shown: { purpose: r.purpose, constructed: true },
        answerGiven: r.correct ? "1" : "2",
        isCorrect: r.correct,
        diagnosticItemId: r.item.id,
        skillId: r.skill.id,
        category: r.item.category,
        misconceptionCode: r.correct ? null : "WHOLE_NUMBER_THINKING",
        answeredAt: new Date(when.getTime() + (k + 1) * 60_000),
      },
    });
}

for (const order of ORDERS)
  describe(`FD-0072 A, engine v4.3 (the default), drafts off, ties ${order}`, () => {
    const db = stableOrder(testDb(), order);
    let restore: () => void;
    let learner: Child["learner"];
    let mainId: string;
    let log: string[];
    const opts = (now: Date) => ({ allowDraftContent: false, now, rng: seeded(now.getTime()) });

    beforeAll(async () => {
      restore = repeatable(20270301);
      Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" });
      delete process.env.RETEACH_V44;
      delete process.env.TEACHING_V45;
      resetConfigForTests();
      await resetDb(db);
      await seedCurriculum(db);
      await founderApproveTestEnvironment(db, {
        TEST_ENVIRONMENT: "temporary",
        DATABASE_URL: process.env.TEST_DATABASE_URL,
      });
      const family = await makeFamily(db, `bad-day-${order}@example.com`, "Marike");
      learner = family.learner;
      const main = await skillRow(db, MAIN);
      mainId = main.id;
      if (
        !(await setClassTopic(db, learner.id, main.topicId, {
          gradeNumber: 6,
          allowDraftContent: false,
        }))
      )
        throw new Error("the approved fractions topic could not be the class topic");
      const { live } = syntheticChildren(db, START, { allowDraftContent: false });
      const child: Child = {
        name: "Marike",
        gap: { WHOLE_NUMBER_THINKING: null },
        learner,
        taught: new Set(),
        headsUp: new Set(),
        newPictures: new Set(),
        withHelp: new Set(),
        log: [],
        parentId: family.parentId,
      };
      log = await live(child, 3);
    }, 600_000);
    afterAll(() => {
      restore();
      delete process.env.TEACHING_ENGINE;
      delete process.env.ALLOW_DRAFT_CONTENT;
      resetConfigForTests();
    });

    it("right answers on the earlier skill alone never lift the bad-day stop on the main skill", async () => {
      expect(versionOf(getConfig())).toBe("v4.3");
      expect(EARLIER).toEqual(["FR5-COMPARE"]);
      // It happened (1): a practice with nothing right on the main skill (the real app path)...
      const zero = log.filter((l) => new RegExp(`: practice ${MAIN} 0/`).test(l));
      expect(zero, `no practice with nothing right on ${MAIN}: ${log.join(" | ")}`).toHaveLength(1);
      // ...and the stop applies on the next day: no practice on it, and none offered now.
      expect(log.filter((l) => /^day 3: practice /.test(l))).toEqual([]);
      expect(practiceOn(await tutorNextStep(db, learner, opts(at(2, 3))), mainId)).toBe(false);

      // It happened (2): a sitting on the main skill whose ONLY right answers are on its
      // earlier skill, while the main skill stays wrong.
      await constructedSitting(db, learner.id, at(2, 3.25), [
        { skillCode: EARLIER[0], correct: true, purpose: "practice" },
        { skillCode: EARLIER[0], correct: true, purpose: "practice" },
        { skillCode: MAIN, correct: false, purpose: "check" },
      ]);
      const step = await tutorNextStep(db, learner, opts(at(2, 3.75)));
      // The check (soft, so the control below still runs and shows the witness).
      expect
        .soft(
          practiceOn(step, mainId),
          `practice on ${MAIN} offered after earlier-skill answers only`,
        )
        .toBe(false);

      // Control: after an independent right answer on the main skill itself, practice on it is
      // offered (the approved stop lifts), so the check above looked at a moment where practice
      // could really be offered.
      await constructedSitting(db, learner.id, at(2, 4), [
        { skillCode: MAIN, correct: true, purpose: "check" },
      ]);
      expect(
        practiceOn(await tutorNextStep(db, learner, opts(at(2, 4.5))), mainId),
        "control: no practice offered even after a right answer on the main skill",
      ).toBe(true);
    });
  });
