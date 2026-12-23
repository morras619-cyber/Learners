/**
 * THE CROSS-VERSION EDUCATIONAL REGRESSION STANDARD (founder decision FD-0069, 22 December 2026;
 * docs/standards/engine-regression-standard.md). The same approved-behaviour assertions run for
 * every engine version in ENGINE_VERSIONS, on the same made-up children, as a paying family would
 * see the app: reset, seed, the founder approval batch, drafts off.
 *
 * Rules of the standard:
 *   - A version may become the default only when every assertion here passes for it and the
 *     founder approves. The default version runs in the db project (it gates `npm run ci`); the
 *     others run in the `engine-regression` project until they pass and are approved.
 *   - Adding a version means adding it to ENGINE_VERSIONS. An assertion is never removed or
 *     loosened to let a version pass: fix the engine.
 *
 * Simulated children only. Nothing here is evidence that the app helps real children learn.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { founderApproveTestEnvironment } from "@/curriculum/approval";
import { setClassTopic } from "@/lib/class-topics";
import { daysBetween, todayInSA } from "@/lib/calendar";
import { giveAccountConsent } from "@/lib/consent";
import { resetConfigForTests } from "@/lib/config";
import { createChild } from "@/lib/learners";
import {
  syntheticChildren,
  type Child,
  type Profile,
} from "../../../scripts/test-environment/synthetic-child";

/** Every engine version the standard covers, oldest first. Add new versions; never remove. */
export const ENGINE_VERSIONS = [
  { version: "v4.3", env: { RETEACH_V44: "false", TEACHING_V45: "false" } },
  { version: "v4.4", env: { RETEACH_V44: "true", TEACHING_V45: "false" } },
  { version: "v4.5", env: { RETEACH_V44: "true", TEACHING_V45: "true" } },
] as const;
export type EngineVersion = (typeof ENGINE_VERSIONS)[number]["version"];

/** The default engine (FD-0069: v4.3). It runs in the db project and gates `npm run ci`. */
export const DEFAULT_ENGINE: EngineVersion = "v4.3";

/** The engine version a config runs for new journeys (v4.5 needs v4.4: FD-0067 correction c). */
export const versionOf = (c: { reteachV44: boolean; teachingV45: boolean }): EngineVersion =>
  c.reteachV44 ? (c.teachingV45 ? "v4.5" : "v4.4") : "v4.3";

/** The made-up children (the guided Grade 6 fractions personas). */
export const PERSONAS: Profile[] = [
  // One mix-up that a lesson on adding and subtracting fixes.
  { name: "Sipho", gap: { ADDS_TOPS_AND_BOTTOMS: ["FR6-ADDSUB"] } },
  // A missing earlier idea (equivalent fractions) behind the adding trouble.
  {
    name: "Lerato",
    gap: {
      EQUIV_CHANGES_ONE_PART: ["FR6-EQUIV"],
      NO_COMMON_DENOMINATOR: ["FR6-EQUIV", "FR6-ADDSUB"],
    },
  },
  // A mix-up the app's teaching does not fix: a grown-up should be called in.
  { name: "Marike", gap: { WHOLE_NUMBER_THINKING: null } },
  // The heads-up child: the same mix-up, which only a different picture (scene FR-009) clears.
  { name: "Thando", gap: { WHOLE_NUMBER_THINKING: ["FR-009"] } },
];

const START = new Date("2027-03-01T07:00:00Z");
export const SIMULATED_DAYS = 30;
/** The approved rest after a grown-up is called in (days). */
const REST_DAYS = 14;
const SITTING = /: (teaching \(|lesson |practice |guided |independent |retest )/;

const lines = (log: string[], re: RegExp) => log.filter((l) => re.test(l));
const dayOf = (l: string) => Number(/^day (\d+):/.exec(l)![1]);
const skillOf = (l: string) => /(FR\d-[A-Z]+)/.exec(l.replace(/\(look_back[^)]*\)/, ""))?.[1];
const calendarDay = (d: Date) => daysBetween(todayInSA(START), todayInSA(d)) + 1;

export type Run = {
  logs: Map<string, string[]>;
  journeys: Map<string, { rulesVersion: string }[]>;
  memory: Map<string, { milestone: number | null; checkDays: number[]; scenes: number }[]>;
};

/** One engine version's month for every persona, drafts off, founder approval applied. */
async function runVersion(env: Record<string, string>): Promise<Run> {
  const db = testDb();
  Object.assign(process.env, { TEACHING_ENGINE: "true", ALLOW_DRAFT_CONTENT: "false" }, env);
  resetConfigForTests();
  await resetDb(db);
  await seedCurriculum(db);
  await founderApproveTestEnvironment(db, {
    TEST_ENVIRONMENT: "temporary",
    DATABASE_URL: process.env.TEST_DATABASE_URL,
  });
  const { live } = syntheticChildren(db, START, { allowDraftContent: false });
  const run: Run = { logs: new Map(), journeys: new Map(), memory: new Map() };
  for (const [n, p] of PERSONAS.entries()) {
    const parent = await db.user.create({
      data: { email: `standard-${n}@example.com`, emailVerified: true },
    });
    await giveAccountConsent(db, parent.id);
    const child = await createChild(db, parent.id, {
      nickname: p.name,
      gradeNumber: 6,
      avatarKey: "lion",
      pin: "1234",
      consent: true,
    });
    const fractions = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-ADDSUB" },
      orderBy: { createdAt: "desc" },
      select: { topicId: true },
    });
    const marked = await setClassTopic(db, child.id, fractions.topicId, {
      gradeNumber: 6,
      allowDraftContent: false,
    });
    if (!marked) throw new Error("the approved fractions topic could not be the class topic");
    const learner = await db.learnerProfile.findUniqueOrThrow({
      where: { id: child.id },
      select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
    });
    const c: Child = {
      ...p,
      learner,
      taught: new Set(),
      headsUp: new Set(),
      newPictures: new Set(),
      withHelp: new Set(),
      log: [],
      parentId: parent.id,
    };
    run.logs.set(p.name, await live(c, SIMULATED_DAYS));
    const journeys = await db.skillJourney.findMany({
      where: { learnerProfileId: learner.id },
      include: { decisions: { orderBy: { seq: "asc" } } },
    });
    run.journeys.set(p.name, journeys);
    const sittings = await db.practiceSession.findMany({
      where: { learnerProfileId: learner.id, kind: "journey" },
      orderBy: { startedAt: "asc" },
    });
    run.memory.set(
      p.name,
      journeys.map((j) => {
        const checks = sittings
          .map((s) => ({
            plan: s.plan as { journeyId: string; scene?: unknown; items: { purpose: string }[] },
            at: s.startedAt,
          }))
          .filter((s) => s.plan.journeyId === j.id)
          .filter((s) => s.plan.items.some((i) => i.purpose === "later-check"));
        const confirmed = j.decisions.find((d) => d.kind === "independent_confirmed");
        return {
          milestone: confirmed ? calendarDay(confirmed.decidedOn) : null,
          checkDays: [...new Set(checks.map((s) => calendarDay(s.at)))],
          scenes: checks.filter((s) => s.plan.scene).length,
        };
      }),
    );
  }
  return run;
}

/** Referrals ("-> grown-up") in a log, with their skill and day. */
const referrals = (log: string[]) =>
  lines(log, /-> grown-up/).map((l) => ({ line: l, day: dayOf(l), skill: skillOf(l)! }));

/**
 * The approved behaviours, one test each, for one engine version. Each assertion is the same for
 * every version.
 */
export function engineStandardSuite(version: EngineVersion) {
  const engine = ENGINE_VERSIONS.find((e) => e.version === version)!;
  describe(`engine regression standard: ${version} (drafts off, founder approval applied)`, () => {
    let run: Run;
    beforeAll(async () => {
      run = await runVersion(engine.env);
      if (process.env.ENGINE_STANDARD_LOG) {
        const { appendFileSync } = await import("node:fs");
        const out = [...run.logs].map(([name, log]) => `${version} ${name}\n  ${log.join("\n  ")}`);
        appendFileSync(process.env.ENGINE_STANDARD_LOG, out.join("\n\n") + "\n\n");
      }
    }, 3_000_000);
    afterAll(() => {
      for (const k of ["TEACHING_ENGINE", "ALLOW_DRAFT_CONTENT", ...Object.keys(engine.env)])
        delete process.env[k];
      resetConfigForTests();
    });
    const log = (name: string) => run.logs.get(name)!;

    it(`runs ${version} for every new journey`, () => {
      for (const p of PERSONAS)
        for (const j of run.journeys.get(p.name)!) expect(j.rulesVersion, p.name).toBe(version);
    });

    it("no answer before answering, and no refused step (the driver checks every screen)", () => {
      for (const p of PERSONAS) expect(lines(log(p.name), /refused/), p.name).toEqual([]);
    });

    it("the earlier idea is taught first (Lerato: equivalent fractions before more adding, then adding works)", () => {
      const l = log("Lerato");
      const lookBack = l.findIndex((x) => /look_back/.test(x));
      const earlier = l.findIndex((x) =>
        /: (lesson|guided|teaching \([a-z_]+\)) FR6-EQUIV/.test(x),
      );
      expect(lookBack, "no look-back for an earlier idea").toBeGreaterThanOrEqual(0);
      expect(earlier, "no teaching of the earlier idea").toBeGreaterThanOrEqual(0);
      // Once the look-back has found the gap, the earlier idea comes before more adding teaching.
      const between = l
        .slice(lookBack, earlier)
        .filter((x) => SITTING.test(x) && skillOf(x) === "FR6-ADDSUB");
      expect(between, "adding was taught again before the earlier idea").toEqual([]);
      const works = l.findIndex((x) =>
        /: (retest|independent) FR6-ADDSUB (5\/5|6\/6)|FR6-ADDSUB .*-> alone/.test(x),
      );
      expect(works, "adding never worked alone").toBeGreaterThan(earlier);
    });

    it("no grown-up is called in before the earlier idea is taught, checked, and the skill tried again", () => {
      for (const p of PERSONAS) {
        const l = log(p.name);
        const first = referrals(l)[0];
        if (!first || !lines(l, /look_back/).length) continue;
        const at = l.indexOf(first.line);
        const why = `${p.name}: grown-up on day ${first.day}`;
        // Teaching of an earlier (prerequisite) skill, a check of it alone, then the original
        // skill tried again, all before the request for a grown-up.
        const taught = l.findIndex(
          (x) => /: (lesson|guided) FR\d-/.test(x) && skillOf(x) !== first.skill,
        );
        expect(taught, `${why} before the earlier idea was taught`).toBeGreaterThanOrEqual(0);
        expect(taught, `${why} before the earlier idea was taught`).toBeLessThan(at);
        const checked = l.findIndex(
          (x, i) =>
            i > taught && /: (independent|retest) FR\d-/.test(x) && skillOf(x) !== first.skill,
        );
        expect(checked, `${why} before the earlier idea was checked`).toBeGreaterThanOrEqual(0);
        expect(checked, `${why} before the earlier idea was checked`).toBeLessThan(at);
        const retried = l
          .slice(taught + 1, at)
          .filter((x) => SITTING.test(x) && skillOf(x) === first.skill);
        expect(retried.length, `${why} before the original skill was tried again`).toBeGreaterThan(
          0,
        );
      }
    });

    it("the bad-day stop holds: never practice again straight after one with nothing right; one practice a day", () => {
      for (const p of PERSONAS) {
        const l = log(p.name);
        const practiceDays = lines(l, /: practice /).map(dayOf);
        expect(new Set(practiceDays).size, p.name).toBe(practiceDays.length);
        expect(lines(l, /: practice .* 0\//).length, p.name).toBeLessThanOrEqual(1);
      }
    });

    it(`after a grown-up is called in, the skill rests ${REST_DAYS} days, whatever the journey type`, () => {
      for (const p of PERSONAS) {
        const l = log(p.name);
        for (const r of referrals(l)) {
          const during = l.filter(
            (x) =>
              SITTING.test(x) &&
              skillOf(x) === r.skill &&
              dayOf(x) > r.day &&
              dayOf(x) < r.day + REST_DAYS,
          );
          expect(during, `${p.name} after ${r.line}`).toEqual([]);
        }
      }
    });

    it("no automatic restart of the same unsuccessful cycle after the rest", () => {
      for (const p of PERSONAS) {
        const l = log(p.name);
        const first = referrals(l)[0];
        if (!first) continue;
        const after = l.slice(l.indexOf(first.line) + 1);
        expect(
          lines(after, new RegExp(`: (teaching \\(teach\\)|lesson|practice) ${first.skill}`)),
          `${p.name}: the cycle on ${first.skill} restarted`,
        ).toEqual([]);
        expect(
          referrals(after).filter((r) => r.skill === first.skill),
          p.name,
        ).toEqual([]);
      }
    });

    it("the parent's heads-up comes before, and separately from, a request for a grown-up", () => {
      for (const name of ["Marike", "Thando"]) {
        const l = log(name);
        const shown = lines(l, /\(parent heads-up\)/).map(dayOf);
        for (const r of referrals(l)) {
          expect(r.line, `${name}: heads-up and referral at once`).not.toMatch(
            /\(parent heads-up\)/,
          );
          expect(
            shown.filter((d) => d < r.day).length,
            `${name}: referral without an earlier heads-up`,
          ).toBeGreaterThan(0);
        }
      }
    });

    it("memory checks fall on the calendar day 7 and 21 days after 'can do it alone', never with a scene", () => {
      let checked = 0;
      for (const p of PERSONAS)
        for (const j of run.memory.get(p.name)!) {
          expect(j.scenes, p.name).toBe(0);
          if (j.milestone === null) continue;
          const expected = [j.milestone + 7, j.milestone + 21].filter((d) => d <= SIMULATED_DAYS);
          expect(j.checkDays.slice(0, expected.length), p.name).toEqual(expected);
          checked++;
        }
      expect(checked).toBeGreaterThanOrEqual(1);
    });
  });
}
