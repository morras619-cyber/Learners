/**
 * Independent review findings P6 and P8 (founder, 23 December 2026), engine v4.3 (the default),
 * drafts off, real configuration. Honest expectations:
 *   - P6: when a question kind a journey needs has no approved item, the journey is not offered,
 *     or the child is never left stuck (and is only ever shown approved questions);
 *   - P8: a question retired while a help try is open is never shown or marked.
 *
 * Both FAIL under v4.3 today (known defects, 23 December 2026: recorded in
 * docs/review/engine-comparison-2026-12-22.md for #51). So this file is in the engine-regression
 * project (`npm run test:engines`), not the db project, and CI is not broken by a known defect.
 * Never loosen these expectations: move the file back to the db project once they pass.
 *
 * Simulated children only: nothing here is evidence that the app helps real children learn.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { versionOf } from "@/learning/engine-regression/standard";
import { ENGINE_RULES } from "./rules";
import { sittingView, startExtraPractice, startSkillSitting, submitJourneyHelp } from "./sitting";
import { journeyStartCheck } from "./store";
import {
  DAY,
  approveTopicOf,
  checkupAnswers,
  driveSitting,
  makeFamily,
  planItems,
  wrongOf,
} from "./__fixtures__/journeys";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const MIX_UP = "ADDS_TOPS_AND_BOTTOMS";

beforeAll(async () => {
  Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" });
  delete process.env.RETEACH_V44;
  delete process.env.TEACHING_V45;
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
  await approveTopicOf(db, "FR6-ADDSUB");
});
afterAll(async () => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  resetConfigForTests();
  await db.$disconnect();
});

describe("engine v4.3 (the default), drafts off: question pool and help tries", () => {
  it("is v4.3 with drafts off", () => {
    expect(versionOf(getConfig())).toBe("v4.3");
    expect(getConfig().allowDraftContent).toBe(false);
  });

  it("P6: a needed question kind with no approved item: the journey is not offered, or the child is never stuck", async () => {
    const { learner } = await makeFamily(db, "pool@example.com");
    const skill = await checkupAnswers(db, learner.id, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: MIX_UP,
    });
    // Only one question form of the skill stays approved: "can do it alone" needs answers in
    // ENGINE_RULES.verify.minForms forms, so every other form the journey asks for is unapproved.
    const items = await db.diagnosticItem.findMany({ where: { skillId: skill.id } });
    const forms = [...new Set(items.map((i) => i.generatorKey))].sort();
    expect(forms.length, "the skill has more forms than one").toBeGreaterThan(1);
    expect(ENGINE_RULES.verify.minForms).toBeGreaterThan(1);
    await db.diagnosticItem.updateMany({
      where: { skillId: skill.id, generatorKey: { not: forms[0] } },
      data: { status: "draft" },
    });
    try {
      const check = await journeyStartCheck(db, learner.id, "FR6-ADDSUB", MIX_UP);
      const stuck: string[] = [];
      let driven = 0;
      const shown: string[] = [];
      if (check.ok) {
        // Offered: the child carries on every day, answering right, and must never be stuck.
        for (let d = 0; d < 21; d++) {
          const now = new Date(NOW.getTime() + d * DAY + 3_600_000);
          const r = await startSkillSitting(db, learner, skill.id, now);
          const open = await db.skillJourney.findFirst({
            where: { learnerProfileId: learner.id, open: true },
          });
          if (!r.ok) {
            // Finished (or never made: then no sitting was driven, which fails below).
            if (!open) break;
            // Open but its sitting cannot start: the child is stuck (a card that leads nowhere).
            if (r.reason !== "wait") {
              stuck.push(`day ${d + 1}: open, but the sitting cannot start (${r.reason})`);
              break;
            }
            continue;
          }
          driven++;
          // A server error on the child's tap leaves the child stuck too.
          const why = await driveSitting(db, learner, r.sessionId, now, {
            answer: (q) => q.answer,
            shown,
          }).catch((e: Error) => `error: ${e.message}`);
          if (why) {
            stuck.push(`day ${d + 1}: ${why}`);
            break;
          }
        }
        const statuses = await db.diagnosticItem.findMany({
          where: { id: { in: shown } },
          select: { status: true },
        });
        expect(
          statuses.filter((s) => s.status !== "approved"),
          "a question that is not approved was shown",
        ).toEqual([]);
      } else {
        // Not offered: no journey was made.
        expect(await db.skillJourney.count({ where: { learnerProfileId: learner.id } })).toBe(0);
      }
      expect(stuck, "the child was left stuck").toEqual([]);
      // It happened: when the journey is offered, at least one sitting was really driven.
      if (check.ok) expect(driven, "offered, but no sitting was driven").toBeGreaterThan(0);
    } finally {
      await db.diagnosticItem.updateMany({
        where: { skillId: skill.id },
        data: { status: "approved" },
      });
    }
  });

  it("P8: a question retired while its help try is open is never shown or marked", async () => {
    const { learner } = await makeFamily(db, "help@example.com");
    const skill = await checkupAnswers(db, learner.id, "FR6-ADDSUB", NOW, {
      answers: 6,
      right: 0,
      days: 3,
      code: MIX_UP,
    });
    // The day's teaching sitting, then the practice after it (help after a wrong try), answered
    // wrong until a help try is open (it happened: required below).
    let open: { sessionId: string; index: number; step: "again" | "twin" } | null = null;
    for (let d = 0; d < 5 && !open; d++) {
      const now = new Date(NOW.getTime() + d * DAY + 3_600_000);
      const r = await startSkillSitting(db, learner, skill.id, now);
      if (r.ok) await driveSitting(db, learner, r.sessionId, now, { answer: wrongOf });
      const later = new Date(now.getTime() + 3_600_000);
      const x = await startExtraPractice(db, learner, skill.id, later);
      if (!x.ok) continue;
      const why = await driveSitting(db, learner, x.sessionId, later, {
        answer: wrongOf,
        stopAtHelp: true,
      });
      if (why === "help") {
        const v = (await sittingView(db, learner.id, x.sessionId))!;
        open = { sessionId: x.sessionId, index: v.index, step: v.help!.step };
      }
    }
    expect(open, "no help try was opened").not.toBeNull();
    const { sessionId, index, step } = open!;
    const before = (await sittingView(db, learner.id, sessionId))!;
    const s = await db.practiceSession.findUniqueOrThrow({ where: { id: sessionId } });
    const plan = s.plan as {
      pending?: { twin?: { itemId: string; q: { prompt: string; answer: string } } };
      items: { itemId: string; q: { prompt: string; answer: string } }[];
    };
    const q = step === "twin" ? plan.pending!.twin!.q : plan.items[index].q;
    const ids = [plan.items[index].itemId, plan.pending?.twin?.itemId].filter(
      (x): x is string => !!x,
    );
    expect(before.current?.prompt).toBe(q.prompt);
    const was = await db.diagnosticItem.findMany({ where: { id: { in: ids } } });
    await db.diagnosticItem.updateMany({ where: { id: { in: ids } }, data: { status: "retired" } });
    try {
      const after = await sittingView(db, learner.id, sessionId);
      expect
        .soft(after?.current?.prompt ?? null, "the retired question is still shown")
        .not.toBe(q.prompt);
      const tries = await db.helpTry.count({ where: { learnerProfileId: learner.id } });
      const res = await submitJourneyHelp(
        db,
        learner,
        { sessionId, index, step, answer: q.answer },
        new Date(NOW.getTime() + 20 * DAY),
      );
      // Refused, as for any question the child can no longer be shown.
      expect.soft(res, "an answer to the retired question was accepted").toEqual({
        ok: false,
        reason: "not_found",
      });
      expect
        .soft(
          await db.helpTry.count({ where: { learnerProfileId: learner.id } }),
          "an answer to the retired question was marked",
        )
        .toBe(tries);
    } finally {
      for (const w of was)
        await db.diagnosticItem.update({ where: { id: w.id }, data: { status: w.status } });
    }
    // The planned items the child had already answered were all approved when shown.
    expect((await planItems(db, sessionId)).length).toBeGreaterThan(0);
  });
});
