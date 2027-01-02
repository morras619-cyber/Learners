/**
 * A-B51-2 (issue #51, revision 6.3, approved clarifications D1 and D3 of #51 comment
 * 8037734868): the paths a month of the standard cannot reach on its own, built from a real
 * month and then tested through the server functions every route calls. On v4.3, v4.4 and v4.5,
 * both tie orders, drafts off, founder approval applied.
 * Each probe gets its own made-up family with Marike's mix-up (nothing in the app fixes it),
 * which lives through the real app path until a grown-up is asked for, so filtering tests with
 * `-t` never changes what a test means. Then:
 *
 *   1. control: the tutor (the "Start learning" button) offers no teaching on the skill;
 *   2. the journey route (`startSkillSitting`, behind `startJourneyAction` and
 *      `POST /api/mobile/v1/journeys`), during the rest and after it (D1, G6): with fresh
 *      check-up evidence of the same mix-up, up to PROBE_SITTINGS sittings are driven; teaching
 *      must be observed (otherwise NOT OBSERVABLE), and no strategy that failed for this child
 *      and target may be offered, opened or delivered again, under a new journey id or not;
 *   3. the check-up lesson route (`startPlannedStep`, behind `startStepAction` and
 *      `mobileStartStep`), during the rest and after it: it must never offer an explanation
 *      that failed for this target. It only offers: never read as a delivery (OQ328, FD-0078);
 *   4. retries and concurrent starts: both taps return, one sitting, one open journey a target;
 *   5. extra practice (`startExtraPractice`): refused today, pinned openly as NOT OBSERVABLE;
 *   6. the parent page, read every day (D5 beside a heads-up; OQ327 the unconditional
 *      "Nothing for you to do now" default);
 *   7. another family's parent can read none of it; after consent is withdrawn, no device can
 *      start a sitting for the child, and a child session already signed in is refused too.
 *
 * A refusal never passes as a control: it fails as NOT OBSERVABLE, with its reason.
 *
 * And the bad-day stop's memory (B2 persistence, spec 0.9.7): it still holds after more than 40
 * later sittings on other skills (tutor.ts `practiceToday` reads only its last 40 rows).
 *
 * Tests that fail today are listed in B51_ROUTE_KNOWN_DEFECTS (b51-slice1.db.test.ts pins them):
 * expected to FAIL until A-B51-3 fixes them behind its off switch. Never loosen them.
 *
 * Simulated children only: nothing here is evidence that the app helps real children learn.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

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
import { deliveredOf, parentPageOf, SLICE_SEED } from "./b51-slice1";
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
/** A route refused: record why, and fail as NOT OBSERVABLE (a refusal is never a control). */
function refused(where: string, reason: string): never {
  refusals.push(`${where}: refused (${reason})`);
  throw new Error(`${where}: refused (${reason}): NOT OBSERVABLE, nothing to judge`);
}

function useEngine(env: Record<string, string>) {
  for (const k of ["RETEACH_V44", "TEACHING_V45", "B51_SLICE1", "B51_JOINED"])
    delete process.env[k];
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
const seedOfBlock = () => SLICE_SEED + 10 * block++;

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
  /** Journey boxes on the page, and how many say "Nothing for you to do now." */
  entries: number;
  nothingToDo: number;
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
      entries: page.length,
      nothingToDo: page.filter((e) => e.nothingToDo).length,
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

/** How many sittings a journey-route probe drives at most, one a day (a test bound only). */
const PROBE_SITTINGS = 6;

for (const engine of ENGINE_VERSIONS)
  for (const order of ORDERS)
    describe(`A-B51-2 routes: ${engine.version}, ties ${order}, drafts off, founder approval applied`, () => {
      const db = stableOrder(testDb(), order);
      let restore: () => void;
      const seed = seedOfBlock();
      /** One family per probe (N8): each lives its own month until the request. */
      const PROBES = [
        "page",
        "journey-during",
        "lesson-during",
        "retries",
        "extra",
        "journey-after",
        "lesson-after",
        "consent",
      ] as const;
      const fam = {} as Record<(typeof PROBES)[number], Lived>;
      const where = (what: string) => `${engine.version} ${order} ${what}`;

      beforeAll(async () => {
        restore = repeatable(seed);
        useEngine(engine.env);
        for (const k of PROBES)
          fam[k] = await liveUntilRequest(db, `routes-${k}-${engine.version}-${order}@example.com`);
      }, 3_600_000);
      afterAll(() => {
        restore();
        for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", ...Object.keys(engine.env)])
          delete process.env[k];
        resetConfigForTests();
      });

      /** The family's request day, or a failure saying the path was not reached. */
      const referred = (l: Lived) => {
        expect(
          l.referredOn,
          `no request for a grown-up in ${MAX_DAYS} days (NOT OBSERVABLE): ${l.log.join(" | ")}`,
        ).not.toBeNull();
        return l.referredOn!;
      };

      /**
       * The journey that ended with the request, and the strategies that FAILED in it: only
       * those delivered with the child's participation (OQ328, FD-0078: an offer, an opened
       * lesson or a lesson read is not a delivery, so never an established failure).
       */
      async function failed(f: Family) {
        const row = await db.skillJourney.findFirstOrThrow({
          where: {
            learnerProfileId: f.learner.id,
            skillId: f.main.id,
            decisions: { some: { kind: "parent_suggested" } },
          },
          orderBy: { episode: "desc" },
        });
        const got = await deliveredOf(db, row);
        expect(got.unreplayed, "stored events not replayed: NOT OBSERVABLE").toBe(0);
        const strategies = new Set(
          got.delivered.filter((d) => d.level === "participation").map((d) => d.strategy),
        );
        expect(
          strategies.size,
          "no strategy was delivered with participation in the journey that ended: NOT OBSERVABLE",
        ).toBeGreaterThan(0);
        return { row, strategies };
      }

      /**
       * D1/G6 through the journey route: fresh check-up evidence of the same mix-up, then up to
       * PROBE_SITTINGS sittings, one a day from `first` (all of them, F4), then what the later
       * episodes on the target offered or delivered. Nothing seen (or only refusals): NOT
       * OBSERVABLE, with each sitting's journey, focus, episode and contents in the message. Seen: no failed strategy may
       * be offered, opened or delivered again.
       */
      async function journeyProbe(l: Lived, first: number, what: string) {
        const f = l.f;
        const { row, strategies } = await failed(f);
        // Fresh evidence of the referred journey's OWN target (F5): its mix-up, or for a
        // skill-gap journey wrong answers with no mix-up code. Evidence of another mix-up would
        // start a journey on another target, which says nothing about this one.
        await checkupAnswers(db, f.learner.id, MAIN, at(first, 0), {
          answers: 6,
          right: 0,
          days: 3,
          code: row.focus === "skill-gap" ? undefined : row.focus,
        });
        const seen: { strategy: string; day: number; level: string; episode: number }[] = [];
        const notes: string[] = [];
        // F4: every probe drives all PROBE_SITTINGS days (never stopping at the first teaching
        // seen), then reads what the later episodes offered or delivered.
        for (let i = 0; i < PROBE_SITTINGS; i++) {
          const now = at(first + i, 0);
          const r = await startSkillSitting(db, f.learner, f.main.id, now);
          if (!r.ok) {
            notes.push(`day +${i}: refused (${r.reason})`);
            continue;
          }
          const why = await driveSitting(db, f.learner, r.sessionId, now, { answer: wrongChoice });
          expect(why, "the started sitting could not be driven").toBeNull();
          // F5: which journey, target and episode the sitting belonged to, and what it held.
          const sat = await db.practiceSession.findUniqueOrThrow({
            where: { id: r.sessionId },
            select: { plan: true, _count: { select: { attempts: true } } },
          });
          const plan = sat.plan as {
            journeyId: string;
            taught?: boolean;
            extra?: boolean;
            scene?: { why: string } | null;
            items?: { purpose: string }[];
          };
          const jr = await db.skillJourney.findUniqueOrThrow({
            where: { id: plan.journeyId },
            select: { focus: true, episode: true, startedOn: true },
          });
          // Another journey on the skill: was it already open when the grown-up was asked for?
          // (Teaching resumed in it would be the D3 stale-resume defect, not NOT OBSERVABLE.)
          const ask = row.finishedAt?.toISOString().slice(0, 10) ?? "unknown";
          const began = jr.startedOn.toISOString().slice(0, 10);
          const other =
            plan.journeyId === row.id
              ? ""
              : `, started ${began}, request ${ask}${row.finishedAt && jr.startedOn <= row.finishedAt ? ", STARTED ON OR BEFORE THE REQUEST DAY (open at it unless started later that day)" : ""}`;
          const kind = [
            plan.scene ? `scene ${plan.scene.why}` : null,
            plan.taught ? "taught" : null,
            plan.extra ? "extra" : null,
            [...new Set((plan.items ?? []).map((x) => x.purpose))].join("+") || "no items",
            `${sat._count.attempts} answers`,
          ]
            .filter(Boolean)
            .join(", ");
          if (i === 0) notes.push(`referred journey: focus ${row.focus}, episode ${row.episode}`);
          notes.push(
            `day +${i}: a sitting in ${plan.journeyId === row.id ? "the referred journey" : `journey ${plan.journeyId.slice(0, 8)}`} (focus ${jr.focus}, episode ${jr.episode}${jr.focus === row.focus ? "" : ", ANOTHER FOCUS"}${other}): ${kind}`,
          );
        }
        const later = await db.skillJourney.findMany({
          where: {
            learnerProfileId: f.learner.id,
            skillId: f.main.id,
            focus: row.focus,
            episode: { gt: row.episode },
          },
        });
        for (const j of later) {
          const got = await deliveredOf(db, j);
          expect(got.unreplayed, "stored events not replayed: NOT OBSERVABLE").toBe(0);
          for (const d of got.delivered) seen.push({ ...d, episode: j.episode });
        }
        refusals.push(
          `${where(what)}: ${notes.join(", ")}; seen: ${seen.map((d) => `${d.strategy} (${d.level}) day ${d.day} episode ${d.episode}`).join(", ") || "none"}`,
        );
        expect(
          seen.length,
          `${where(what)}: no teaching offered or delivered in a later episode (${notes.join(", ")}): NOT OBSERVABLE`,
        ).toBeGreaterThan(0);
        expect(
          seen
            .filter((d) => strategies.has(d.strategy))
            .map((d) => `${d.strategy} ${d.level} again on day ${d.day} in episode ${d.episode}`),
          `failed for this target: ${[...strategies].join(", ")} (${notes.join("; ")})`,
        ).toEqual([]);
      }

      /**
       * The check-up lesson route at `day`: it must not OFFER an explanation that failed for
       * this target. Refused ("not_next"): NOT OBSERVABLE. Never read as a delivery (OQ328).
       * Explanation 1 is the journey's explanation A: the same approved lesson content
       * (lessonFor, way 1, on the same lesson page; OQ326, FD-0078), code-read, not
       * teacher-verified.
       */
      async function lessonOfferProbe(l: Lived, day: number, what: string) {
        const f = l.f;
        const { strategies } = await failed(f);
        const r = await startPlannedStep(
          db,
          f.learner,
          f.main.topicId,
          f.main.id,
          "lesson",
          opts(at(day, 3)),
        );
        if (!r.ok) refused(where(what), r.reason);
        expect(r.kind).toBe("lesson");
        // F13: explanation 1 is A and 2 is B; anything else is not a known strategy.
        const offered =
          r.kind !== "lesson"
            ? null
            : r.explanation === 1
              ? EXPLANATION_A
              : r.explanation === 2
                ? EXPLANATION_B
                : null;
        if (offered === null)
          refused(where(what), `an explanation the slice cannot name (${JSON.stringify(r)})`);
        expect(
          strategies.has(offered),
          `the lesson route offers ${offered}, which failed for this target (failed: ${[...strategies].join(", ")}): a route defect even though nothing is delivered`,
        ).toBe(false);
      }

      it("runs the version, and every family reaches the request for a grown-up", () => {
        expect(versionOf(getConfig())).toBe(engine.version);
        for (const k of PROBES) referred(fam[k]);
      });

      it("D5/AC9, read every day: the parent page never says 'Nothing for you to do now' beside a heads-up, and uses no banned word", () => {
        const pages = fam.page.pages;
        // Observable only on a day the page shows a heads-up (a request alone is not enough).
        expect(
          pages.filter((p) => p.headsUps > 0).length,
          `no heads-up on the parent page on any day: NOT OBSERVABLE: ${JSON.stringify(pages)}`,
        ).toBeGreaterThan(0);
        expect(
          pages.filter((p) => p.reassured.length).map((p) => `day ${p.day}`),
          `"${NOTHING_TO_DO}" beside a heads-up`,
        ).toEqual([]);
        expect(pages.flatMap((p) => p.banned)).toEqual([]);
      });

      it("D5/OQ327, read every day: the parent page never shows the unconditional 'Nothing for you to do now' default (no review outcome justifies it today)", () => {
        const pages = fam.page.pages;
        expect(
          pages.filter((p) => p.entries > 0).length,
          "no journey on the parent page on any day: NOT OBSERVABLE",
        ).toBeGreaterThan(0);
        expect(
          pages.filter((p) => p.nothingToDo > 0).map((p) => `day ${p.day}`),
          `"${NOTHING_TO_DO}" shown`,
        ).toEqual([]);
      });

      it("control: the next day the tutor offers no teaching on the skill", async () => {
        const l = fam.page;
        const step = await tutorNextStep(db, l.f.learner, opts(at(referred(l) + 1, 1)));
        expect(teachesOn(step, l.f.main.id), JSON.stringify(step)).toBe(false);
      });

      it("D1/G6, the journey route during the rest: with fresh evidence of the same mix-up, it never offers or delivers a strategy that failed for this target", async () => {
        const l = fam["journey-during"];
        await journeyProbe(l, referred(l) + 4, "journey route during the rest");
      });

      it("D1/G6 route offer, the check-up lesson route during the rest: it never offers an explanation that failed for this target (an offer, not a delivery)", async () => {
        const l = fam["lesson-during"];
        await lessonOfferProbe(l, referred(l) + 4, "lesson route during the rest");
      });

      it("retries and concurrent starts: both taps return, giving one sitting and one open journey per target", async () => {
        const l = fam.retries;
        const f = l.f;
        const now = at(referred(l) + 4, 1);
        await checkupAnswers(db, f.learner.id, MAIN, now, {
          answers: 6,
          right: 0,
          days: 3,
          code: MIX_UP,
        });
        const taps = await Promise.allSettled([
          startSkillSitting(db, f.learner, f.main.id, now),
          startSkillSitting(db, f.learner, f.main.id, now),
        ]);
        // Both taps must return: a throw is never a pass.
        expect(
          taps.flatMap((t) => (t.status === "rejected" ? [String(t.reason)] : [])),
          "a tap threw",
        ).toEqual([]);
        const results = taps.flatMap((t) => (t.status === "fulfilled" ? [t.value] : []));
        refusals.push(`${where("retries")}: taps ${JSON.stringify(results)}`);
        const ids = results.flatMap((x) => (x.ok ? [x.sessionId] : []));
        expect(
          ids.length,
          `neither tap started a sitting: NOT OBSERVABLE: ${JSON.stringify(results)}`,
        ).toBeGreaterThan(0);
        expect(new Set(ids).size, "two sittings from two taps").toBe(1);
        const open = await db.skillJourney.groupBy({
          by: ["focus"],
          where: { learnerProfileId: f.learner.id, skillId: f.main.id, open: true },
          _count: true,
        });
        expect(open.length, "no open journey on the skill: NOT OBSERVABLE").toBeGreaterThan(0);
        for (const o of open) expect(o._count, `focus ${o.focus}`).toBe(1);
        // A retry of the same tap returns the sitting already under way, never a second one.
        const again = await startSkillSitting(db, f.learner, f.main.id, now);
        expect(again.ok && again.sessionId, "the retry").toBe(ids[0]);
      });

      it("D3: the extra-practice route, not observable today: it refuses (not_available), so 'never replays the failed intervention' is not seen", async () => {
        const l = fam.extra;
        const r = await startExtraPractice(db, l.f.learner, l.f.main.id, at(referred(l) + 6, 2));
        if (!r.ok) refusals.push(`${where("extra practice")}: refused (${r.reason})`);
        // Pinned openly: once the route starts an extra practice this fails, and the test must
        // become the real check (an extra-practice plan with no lesson and no scene).
        expect(r, "the route now starts extra practice: make this the real D3 check").toEqual({
          ok: false,
          reason: "not_available",
        });
      });

      it("D1/G6, the journey route after the rest: with fresh evidence, it never offers or delivers a strategy that failed for this target", async () => {
        const l = fam["journey-after"];
        await journeyProbe(
          l,
          referred(l) + RULES.rounds.pauseDays + 1,
          "journey route after the rest",
        );
      });

      it("D1/G6 route offer, the check-up lesson route after the rest: it never offers an explanation that failed for this target (an offer, not a delivery)", async () => {
        const l = fam["lesson-after"];
        await lessonOfferProbe(
          l,
          referred(l) + RULES.rounds.pauseDays + 1,
          "lesson route after the rest",
        );
      });

      it("another family's parent reads none of it; after consent is withdrawn no device can start a sitting", async () => {
        const f = fam.consent.f;
        referred(fam.consent);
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
        // Positive control: the signed-in child's session is found (every child route starts
        // here: web requireChild, phone child auth).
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
      for (const k of [
        "TEACHING_ENGINE",
        "ALLOW_DRAFT_CONTENT",
        "RETEACH_V44",
        "TEACHING_V45",
        "B51_SLICE1",
        "B51_JOINED",
      ])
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
