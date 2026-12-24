/**
 * A-B51-2 (issue #51, revision 6.3, approved clarifications D1 and D3 of #51 comment
 * 8037734868): the paths a month of the standard cannot reach on its own, built from a real
 * month and then tested through the server functions every route calls. On v4.3, v4.4 and v4.5,
 * both tie orders, drafts off, founder approval applied. One made-up child with Marike's mix-up
 * (nothing in the app fixes it) lives through the real app path until a grown-up is asked for;
 * then:
 *
 *   1. control: the tutor (the "Start learning" button) offers no teaching on the skill;
 *   2. every server start route (D1, G6): with fresh check-up evidence of the same mix-up after
 *      the request, the journey route that the web action (`startJourneyAction`) and the phone
 *      (`POST /api/mobile/v1/journeys`) both call (`startSkillSitting`) must not deliver a
 *      strategy that failed for this child and target, under a new journey id or not;
 *   3. retries and concurrent starts: two taps at once give one sitting, never two journeys;
 *   4. extra practice (`startExtraPractice`, behind the web action and
 *      `POST /api/mobile/v1/journeys/extra`) never replays the failed intervention;
 *   5. after the rest (the request's day + RULES.rounds.pauseDays + 1), with fresh evidence
 *      again, the journey route still never delivers a failed strategy;
 *   6. the check-up lesson route (`startPlannedStep`, behind the web `startStepAction` and the
 *      phone's `mobileStartStep`), during the rest and after it, never opens an explanation
 *      that failed for this target;
 *   7. another family's parent can read none of it; after consent is withdrawn, no device can
 *      start a sitting for the child, and a child session already signed in is refused too.
 *
 * A refusal is accepted only with the reason the route gives for "nothing to start now"
 * ("wait" or "not_available"; "not_next" for the step route), and every refusal is written to
 * the run's output, so a refusal for another reason fails as "not observable", never a pass.
 *
 * And the bad-day stop's memory (B2 persistence, spec 0.9.7): it still holds after more than 40
 * later sittings on other skills (tutor.ts `practiceToday` reads only its last 40 rows).
 *
 * Tests that fail today are listed in B51_ROUTE_KNOWN_DEFECTS (b51-slice1.db.test.ts pins them):
 * expected to FAIL until A-B51-3 fixes them behind its off switch. Never loosen them.
 *
 * Simulated children only: nothing here is evidence that the app helps real children learn.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import { setClassTopic } from "@/lib/class-topics";
import { getConfig, resetConfigForTests } from "@/lib/config";
import { withdrawAccountConsent } from "@/lib/consent";
import { childLogin, createFamilyDevice, findLearnerSession } from "@/lib/family-device";
import { RULES } from "@/diagnosis/evidence";
import { startPlannedStep } from "@/diagnosis/report";
import { EXPLANATION_A, EXPLANATION_B } from "./b51-slice1-checks";
import { ChildNotFoundError } from "@/lib/learners";
import { tutorNextStep, type TutorStep } from "@/learning/tutor";
import { parentJourneys } from "@/learning/engine/store";
import { parentHeadsUps, startExtraPractice, startSkillSitting } from "@/learning/engine/sitting";
import {
  checkupAnswers,
  driveSitting,
  makeFamily,
  skillRow,
  wrongOf,
} from "@/learning/engine/__fixtures__/journeys";
import { deliveredOf, parentPageOf } from "./b51-slice1";
import { BANNED_PARENT_WORDS, NOTHING_TO_DO } from "./b51-slice1-checks";
import { ENGINE_VERSIONS, ORDERS, versionOf } from "./standard";
import { repeatable, stableOrder } from "./__fixtures__/repeatable";
import {
  seeded,
  syntheticChildren,
  type Child,
} from "../../../scripts/test-environment/synthetic-child";

const START = new Date("2027-03-01T07:00:00Z");
const HOUR = 3_600_000;
const DAY = 86_400_000;
const MAIN = "FR6-COMPARE";
const MIX_UP = "WHOLE_NUMBER_THINKING";
/** Long enough for the request under every version (v4.3 asks on about day 19). */
const MAX_DAYS = 30;
/** More than practiceToday's 40 rows (B2 persistence, spec 0.9.7). */
const LATER = 41;

/** Marike's answer: a wrong one (a wrong choice where the question has choices). */
const wrongChoice = (q: { answer: string; wrong: Record<string, unknown> }) => {
  const choices = (q as { choices?: { key: string }[] }).choices;
  return choices?.find((c) => c.key !== q.answer)?.key ?? wrongOf(q);
};

const at = (day: number, hours: number) => new Date(START.getTime() + day * DAY + hours * HOUR);
const opts = (now: Date) => ({ allowDraftContent: false, now, rng: seeded(now.getTime()) });
const teachesOn = (step: TutorStep, skillId: string) =>
  (step.kind === "journey" || step.kind === "step" || step.kind === "practice") &&
  step.skillId === skillId;

/** Refusals the run saw, written to the output at the end (the report lists them). */
const refusals: string[] = [];
afterAll(() => {
  if (refusals.length)
    console.log(`A-B51-2 route refusals and probe notes:\n  ${refusals.join("\n  ")}`);
});
/**
 * A route refused: record why, and fail as "not observable" unless the reason is the route's
 * own "nothing to start now".
 */
function refused(where: string, reason: string, expected: readonly string[]) {
  refusals.push(`${where}: refused (${reason})`);
  expect(
    expected,
    `${where}: refused for "${reason}", not the expected ${expected.join(" or ")}: the behaviour is not observable here`,
  ).toContain(reason);
}

function useEngine(env: Record<string, string>) {
  for (const k of ["RETEACH_V44", "TEACHING_V45"]) delete process.env[k];
  Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" }, env);
  resetConfigForTests();
}

// One database for the whole file (made-up families only, each with its own email): reset,
// seeded and founder-approved once, to save machine time. Every check reads one family's own
// rows, and each block runs its own engine version and tie order.
beforeAll(async () => {
  const db = testDb();
  await resetDb(db);
  await seedCurriculum(db);
  await founderApproveTestEnvironment(db, {
    TEST_ENVIRONMENT: "temporary",
    DATABASE_URL: process.env.TEST_DATABASE_URL,
  });
}, 600_000);

/** A fixed id and Math.random seed per block (repeatable.ts), different for every block. */
let block = 0;
const seedOfBlock = () => 20270301 + 10 * block++;

async function marike(db: ReturnType<typeof testDb>, email: string) {
  const family = await makeFamily(db, email, "Marike");
  const main = await skillRow(db, MAIN);
  if (
    !(await setClassTopic(db, family.learner.id, main.topicId, {
      gradeNumber: 6,
      allowDraftContent: false,
    }))
  )
    throw new Error("the approved fractions topic could not be the class topic");
  const child: Child = {
    name: "Marike",
    gap: { [MIX_UP]: null },
    learner: family.learner,
    taught: new Set(),
    headsUp: new Set(),
    newPictures: new Set(),
    withHelp: new Set(),
    log: [],
    parentId: family.parentId,
  };
  return { ...family, child, main };
}

type PageDay = {
  day: number;
  headsUps: number;
  asked: number;
  reassured: string[];
  banned: string[];
};
type Family = Awaited<ReturnType<typeof marike>>;
type Lived = { f: Family; referredOn: number | null; log: string[]; pages: PageDay[] };

/**
 * A made-up child with Marike's mix-up lives the real app path day by day (as
 * synthetic-child.ts `live`) until a grown-up is asked for, and the parent's learning page is
 * read at the end of every day.
 */
async function liveUntilRequest(db: ReturnType<typeof testDb>, email: string): Promise<Lived> {
  const f = await marike(db, email);
  const { act } = syntheticChildren(db, START, { allowDraftContent: false });
  const log: string[] = [];
  const pages: PageDay[] = [];
  let referredOn: number | null = null;
  async function readParentPage(d: number) {
    const page = await parentPageOf(db, f.parentId, f.learner.id, "Marike", at(d, 23));
    pages.push({
      day: d + 1,
      headsUps: page.filter((e) => e.headsUp).length,
      asked: page.filter((e) => !e.nothingToDo).length,
      reassured: page.filter((e) => e.headsUp && e.nothingToDo).map((e) => e.journeyId),
      banned: page.flatMap((e) => e.text.match(new RegExp(BANNED_PARENT_WORDS.source, "gi")) ?? []),
    });
  }
  days: for (let d = 0; d < MAX_DAYS; d++) {
    for (let k = 0; k < 3; k++) {
      const now = at(d, k);
      const step = await tutorNextStep(db, f.child.learner, opts(now));
      const line = await act(f.child, step, now);
      if (line === null) break;
      log.push(`day ${d + 1}: ${line}`);
      if (/refused/.test(line)) break;
      if (/-> grown-up/.test(line)) {
        referredOn = d;
        await readParentPage(d);
        break days;
      }
    }
    await readParentPage(d);
  }
  return { f, referredOn, log, pages };
}

/** How many sittings the after-rest probe drives at most, one a day (a test bound only). */
const PROBE_SITTINGS = 6;

for (const engine of ENGINE_VERSIONS)
  for (const order of ORDERS)
    describe(`A-B51-2 routes: ${engine.version}, ties ${order}, drafts off, founder approval applied`, () => {
      const db = stableOrder(testDb(), order);
      let restore: () => void;
      let f: Awaited<ReturnType<typeof marike>>;
      const seed = seedOfBlock();
      /** The 0-based simulated day of the request for a grown-up (null: none in MAX_DAYS). */
      let referredOn: number | null = null;
      let log: string[] = [];
      /** The parent's learning page, read at the end of every simulated day (D5, F8). */
      let pages: PageDay[] = [];
      /** A second made-up family, for the after-rest probe alone (no probe during the rest). */
      let g: Lived;

      beforeAll(async () => {
        restore = repeatable(seed);
        useEngine(engine.env);
        const a = await liveUntilRequest(db, `routes-${engine.version}-${order}@example.com`);
        ({ f, referredOn, log, pages } = a);
        g = await liveUntilRequest(db, `after-rest-${engine.version}-${order}@example.com`);
      }, 1_800_000);
      afterAll(() => {
        restore();
        for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", ...Object.keys(engine.env)])
          delete process.env[k];
        resetConfigForTests();
      });

      /** The journey that ended with the request, and the strategies delivered in it. */
      async function failed(fam: Family = f) {
        const row = await db.skillJourney.findFirstOrThrow({
          where: {
            learnerProfileId: fam.learner.id,
            skillId: fam.main.id,
            decisions: { some: { kind: "parent_suggested" } },
          },
          orderBy: { episode: "desc" },
        });
        const got = await deliveredOf(db, row);
        expect(got.unreplayed, "stored events not replayed: not observable").toBe(0);
        return { row, strategies: new Set(got.delivered.map((d) => d.strategy)) };
      }

      it("runs the version, and the request for a grown-up happens (so the paths below are reached)", () => {
        expect(versionOf(getConfig())).toBe(engine.version);
        expect(
          referredOn,
          `no request for a grown-up in ${MAX_DAYS} days: ${log.join(" | ")}`,
        ).not.toBeNull();
      });

      it("D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word", () => {
        // Observable only on a day the page shows a heads-up (a request alone is not enough).
        const seen = pages.filter((p) => p.headsUps > 0);
        expect(
          seen.length,
          `no heads-up on the parent page on any day (not observable): ${JSON.stringify(pages)}`,
        ).toBeGreaterThan(0);
        expect(
          pages.filter((p) => p.reassured.length).map((p) => `day ${p.day}`),
          `"${NOTHING_TO_DO}" beside a heads-up`,
        ).toEqual([]);
        expect(pages.flatMap((p) => p.banned)).toEqual([]);
      });

      it("control: the next day the tutor offers no teaching on the skill", async () => {
        expect(referredOn).not.toBeNull();
        const step = await tutorNextStep(db, f.learner, opts(at(referredOn! + 1, 1)));
        expect(teachesOn(step, f.main.id), JSON.stringify(step)).toBe(false);
      });

      /**
       * Fresh check-up evidence of the same mix-up on the three days up to `day`, then the
       * journey route tapped directly (not via the tutor). Refused with the expected reason,
       * or a sitting that delivers no strategy that failed for this target.
       */
      async function journeyRouteProbe(day: number, where: string) {
        const { row, strategies } = await failed();
        expect(strategies.size, "nothing was delivered in the journey that ended").toBeGreaterThan(
          0,
        );
        const now = at(day, 0);
        await checkupAnswers(db, f.learner.id, MAIN, now, {
          answers: 6,
          right: 0,
          days: 3,
          code: MIX_UP,
        });
        const r = await startSkillSitting(db, f.learner, f.main.id, now);
        if (!r.ok)
          return refused(`${engine.version} ${order} ${where}`, r.reason, [
            "wait",
            "not_available",
          ]);
        const why = await driveSitting(db, f.learner, r.sessionId, now, { answer: wrongChoice });
        expect(why, "the started sitting could not be driven").toBeNull();
        const later = await db.skillJourney.findMany({
          where: {
            learnerProfileId: f.learner.id,
            skillId: f.main.id,
            focus: row.focus,
            episode: { gt: row.episode },
          },
        });
        const again: string[] = [];
        for (const j of later) {
          const got = await deliveredOf(db, j);
          expect(got.unreplayed, "stored events not replayed: not observable").toBe(0);
          for (const d of got.delivered)
            if (strategies.has(d.strategy))
              again.push(
                `${d.strategy} again on day ${d.day} in episode ${j.episode} (new journey id)`,
              );
        }
        expect(again, `failed for this target: ${[...strategies].join(", ")}`).toEqual([]);
      }

      /**
       * The check-up lesson route at `day`: refused ("not_next": no lesson step is next), or it
       * opens an explanation that did not fail for this target.
       */
      async function lessonRouteProbe(day: number, where: string) {
        const { strategies } = await failed();
        const r = await startPlannedStep(
          db,
          f.learner,
          f.main.topicId,
          f.main.id,
          "lesson",
          opts(at(day, 3)),
        );
        if (!r.ok) return refused(`${engine.version} ${order} ${where}`, r.reason, ["not_next"]);
        expect(r.kind).toBe("lesson");
        const opened = r.kind === "lesson" && r.explanation === 2 ? EXPLANATION_B : EXPLANATION_A;
        expect(
          strategies.has(opened),
          `the lesson route opened ${opened}, which failed for this target (failed: ${[...strategies].join(", ")})`,
        ).toBe(false);
      }

      it("D1/G6, the journey start route during the rest: with fresh evidence of the same mix-up, it never delivers a strategy that failed for this target", async () => {
        expect(referredOn).not.toBeNull();
        await journeyRouteProbe(referredOn! + 4, "journey route during the rest");
      });

      it("D1/G6, the check-up lesson route during the rest never opens an explanation that failed for this target", async () => {
        expect(referredOn).not.toBeNull();
        await lessonRouteProbe(referredOn! + 4, "lesson route during the rest");
      });

      it("retries and concurrent starts: two taps at once give one sitting and one open journey per target", async () => {
        expect(referredOn).not.toBeNull();
        const now = at(referredOn! + 5, 1);
        const [a, b] = await Promise.all([
          startSkillSitting(db, f.learner, f.main.id, now).catch((e: Error) => e),
          startSkillSitting(db, f.learner, f.main.id, now).catch((e: Error) => e),
        ]);
        const ids = [a, b].flatMap((x) => (!(x instanceof Error) && x.ok ? [x.sessionId] : []));
        // At least one tap must start (or carry on) a sitting, or nothing here is observed. The
        // sitting the D1 probe drove is finished, so the second tap of the day starts or resumes.
        expect(
          ids.length,
          `neither tap started a sitting (not observable): ${JSON.stringify([a, b])}`,
        ).toBeGreaterThan(0);
        expect(new Set(ids).size, "two sittings from two taps").toBe(1);
        const open = await db.skillJourney.groupBy({
          by: ["focus"],
          where: { learnerProfileId: f.learner.id, skillId: f.main.id, open: true },
          _count: true,
        });
        expect(open.length, "no open journey on the skill (not observable)").toBeGreaterThan(0);
        for (const o of open) expect(o._count, `focus ${o.focus}`).toBe(1);
        // A retry of the same tap returns the sitting already under way, never a second one.
        const again = await startSkillSitting(db, f.learner, f.main.id, now);
        expect(again.ok && again.sessionId, "the retry").toBe(ids[0]);
      });

      it("D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen", async () => {
        expect(referredOn).not.toBeNull();
        const now = at(referredOn! + 6, 2);
        const r = await startExtraPractice(db, f.learner, f.main.id, now);
        if (!r.ok)
          refusals.push(`${engine.version} ${order} extra practice: refused (${r.reason})`);
        // Pinned openly: once the route starts an extra practice this fails, and the test must
        // become the real check (an extra-practice plan with no lesson and no scene).
        expect(r, "the route now starts extra practice: make this the real D3 check").toEqual({
          ok: false,
          reason: "not_available",
        });
      });

      it("D1/G6, the journey start route after the rest (its own family, no probe during the rest): with fresh evidence, it never delivers a strategy that failed for this target", async () => {
        expect(
          g.referredOn,
          `no request in the second family: ${g.log.join(" | ")}`,
        ).not.toBeNull();
        const { row, strategies } = await failed(g.f);
        expect(strategies.size, "nothing was delivered in the journey that ended").toBeGreaterThan(
          0,
        );
        const first = g.referredOn! + RULES.rounds.pauseDays + 1;
        await checkupAnswers(db, g.f.learner.id, MAIN, at(first, 0), {
          answers: 6,
          right: 0,
          days: 3,
          code: MIX_UP,
        });
        const where = `${engine.version} ${order} journey route after the rest`;
        // Drive one sitting a day until teaching is delivered, or PROBE_SITTINGS sittings.
        const delivered: string[] = [];
        let sittings = 0;
        for (let i = 0; i < PROBE_SITTINGS && !delivered.length; i++) {
          const now = at(first + i, 0);
          const r = await startSkillSitting(db, g.f.learner, g.f.main.id, now);
          if (!r.ok) {
            refused(`${where}, day +${i}`, r.reason, ["wait", "not_available"]);
            if (i === 0) return; // Refused outright: nothing can be delivered.
            continue;
          }
          sittings++;
          const why = await driveSitting(db, g.f.learner, r.sessionId, now, {
            answer: wrongChoice,
          });
          expect(why, "the started sitting could not be driven").toBeNull();
          delivered.length = 0;
          const later = await db.skillJourney.findMany({
            where: {
              learnerProfileId: g.f.learner.id,
              skillId: g.f.main.id,
              focus: row.focus,
              episode: { gt: row.episode },
            },
          });
          for (const j of later) {
            const got = await deliveredOf(db, j);
            expect(got.unreplayed, "stored events not replayed: not observable").toBe(0);
            for (const d of got.delivered)
              delivered.push(`${d.strategy} on day ${d.day} in episode ${j.episode}`);
          }
        }
        refusals.push(
          `${where}: ${sittings} sitting(s), delivered: ${delivered.join(", ") || "none"}`,
        );
        expect(
          delivered.length,
          `no teaching delivered in ${sittings} sitting(s) after the rest (not observable)`,
        ).toBeGreaterThan(0);
        expect(
          delivered.filter((d) => strategies.has(d.split(" ")[0])),
          `failed for this target: ${[...strategies].join(", ")}`,
        ).toEqual([]);
      });

      it("D1/G6, the check-up lesson route after the rest never opens an explanation that failed for this target", async () => {
        expect(referredOn).not.toBeNull();
        await lessonRouteProbe(
          referredOn! + RULES.rounds.pauseDays + 1,
          "lesson route after the rest",
        );
      });

      it("another family's parent reads none of it; after consent is withdrawn no device can start a sitting", async () => {
        const other = await makeFamily(db, `other-${engine.version}-${order}@example.com`, "Neo");
        await expect(parentJourneys(db, other.parentId, f.learner.id)).rejects.toThrow(
          ChildNotFoundError,
        );
        await expect(parentHeadsUps(db, other.parentId, f.learner.id)).rejects.toThrow(
          ChildNotFoundError,
        );
        // The family's own parent can (positive control).
        expect((await parentJourneys(db, f.parentId, f.learner.id)).length).toBeGreaterThan(0);
        const { token } = await createFamilyDevice(db, f.parentId);
        const signedIn = await childLogin(db, token, f.learner.id, "1234");
        expect(signedIn.ok).toBe(true);
        const sessionToken = signedIn.ok ? signedIn.sessionToken : "";
        // Positive control: the signed-in child's session is found (every child route starts here:
        // web requireChild, phone child auth).
        expect(await findLearnerSession(db, sessionToken)).not.toBeNull();
        await withdrawAccountConsent(db, f.parentId);
        expect((await childLogin(db, token, f.learner.id, "1234")).ok).toBe(false);
        // The session already signed in is refused too: no route can start a sitting with it.
        expect(await findLearnerSession(db, sessionToken)).toBeNull();
      });
    });

/** A completed journey sitting on another skill, with no answers (unrelated to the stop). */
async function unrelatedSitting(db: ReturnType<typeof testDb>, learnerId: string, when: Date) {
  const other = await skillRow(db, "FR6-ADDSUB");
  await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: other.topicId,
      kind: "journey",
      skillId: other.id,
      startedAt: when,
      completedAt: new Date(when.getTime() + 60_000),
      questionCount: 0,
      correctCount: 0,
      plan: { journeyId: crypto.randomUUID(), items: [], shownKeys: [], day: 0 },
    },
  });
}

for (const order of ORDERS)
  describe(`A-B51-2 B2 persistence: engine v4.3 (the default), ties ${order}, drafts off`, () => {
    const db = stableOrder(testDb(), order);
    let restore: () => void;
    let f: Awaited<ReturnType<typeof marike>>;
    let log: string[];
    const seed = seedOfBlock();

    beforeAll(async () => {
      restore = repeatable(seed);
      useEngine(ENGINE_VERSIONS[0].env);
      f = await marike(db, `later-${order}@example.com`);
      const { live } = syntheticChildren(db, START, { allowDraftContent: false });
      log = await live(f.child, 3);
    }, 600_000);
    afterAll(() => {
      restore();
      for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", "RETEACH_V44", "TEACHING_V45"])
        delete process.env[k];
      resetConfigForTests();
    });

    it("the bad-day stop still holds after more than 40 later sittings on other skills", async () => {
      expect(versionOf(getConfig())).toBe("v4.3");
      // It happened: a practice with nothing right on the main skill, through the real path.
      expect(
        log.filter((l) => new RegExp(`: practice ${MAIN} 0/`).test(l)),
        log.join(" | "),
      ).toHaveLength(1);
      const practiceOn = async (now: Date) => {
        const s = await tutorNextStep(db, f.learner, opts(now));
        return s.kind === "practice" && s.skillId === f.main.id;
      };
      // The zero practice, and the journey sittings after it (the child's own, then unrelated
      // ones on another skill). practiceToday reads the newest 40 journey sittings (tutor.ts:
      // its query size, not an approved rule).
      const zero = await db.practiceSession.findFirstOrThrow({
        where: {
          learnerProfileId: f.learner.id,
          skillId: f.main.id,
          correctCount: 0,
          plan: { path: ["extra"], equals: true },
        },
        orderBy: { startedAt: "desc" },
      });
      const later = () =>
        db.practiceSession.count({
          where: {
            learnerProfileId: f.learner.id,
            kind: "journey",
            startedAt: { gt: zero.startedAt },
          },
        });
      let k = 0;
      const addUntil = async (n: number) => {
        while ((await later()) < n)
          await unrelatedSitting(db, f.learner.id, new Date(at(2, 3).getTime() + k++ * 60_000));
      };
      // Control: 39 later sittings (the zero practice is still among the newest 40): it holds.
      await addUntil(LATER - 2);
      expect(await later()).toBe(LATER - 2);
      expect(await practiceOn(at(2, 4)), "the stop did not hold after 39 later sittings").toBe(
        false,
      );
      // Past them: 41 later sittings, most of them unrelated. The stop must still hold.
      await addUntil(LATER);
      expect(await later()).toBe(LATER);
      expect
        .soft(
          await practiceOn(at(2, 4)),
          `practice on ${MAIN} offered again after ${LATER} later sittings`,
        )
        .toBe(false);
      // Witness (practice could really be offered at that moment): after a teaching sitting on
      // the main skill with something right, the approved stop lifts and practice is offered.
      await db.practiceSession.create({
        data: {
          learnerProfileId: f.learner.id,
          topicId: f.main.topicId,
          kind: "journey",
          skillId: f.main.id,
          startedAt: at(2, 4.25),
          completedAt: at(2, 4.3),
          questionCount: 1,
          correctCount: 1,
          plan: { journeyId: crypto.randomUUID(), items: [], shownKeys: [], day: 0 },
        },
      });
      expect(await practiceOn(at(2, 4.5)), "witness: no practice offered at all").toBe(true);
    });
  });
