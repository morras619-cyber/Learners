/**
 * P0.1/P0.2 (founder, 19 December 2026): the whole guided Grade 6 fractions journey, as the
 * child's one "Start learning" button drives it, for made-up children with different knowledge.
 * Every day the tutor (src/learning/tutor.ts) names the next activity and the child does it
 * through the same server functions the phone's routes call: check-up, lesson, planned step,
 * teaching sitting, practice. Nothing here is evidence that the app helps real children learn;
 * it shows that the connected system behaves sensibly for very different learners.
 *
 * The suite is shared (FD-0067, FD-0069, 22 December 2026): `guided-journey.db.test.ts` runs it
 * under the default engine (v4.3; part of `npm run ci`), and the
 * `guided-journey.v44/v45.engine-regression.test.ts` files run the same tests, unchanged, with
 * engines v4.4 and v4.5 (the `engine-regression` project, not part of `npm run ci`, until issue
 * #51 is resolved).
 */
import { writeFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { setClassTopic } from "@/lib/class-topics";
import { giveAccountConsent } from "@/lib/consent";
import { createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { daysBetween, todayInSA } from "@/lib/calendar";
import { parentHeadsUps } from "@/learning/engine/sitting";
import {
  syntheticChildren,
  type Child,
  type Profile,
} from "../../scripts/test-environment/synthetic-child";

const db = testDb();
const START = new Date("2027-03-01T07:00:00Z");
const { live } = syntheticChildren(db, START);

async function makeChild(p: Profile, n: number): Promise<Child> {
  const parent = await db.user.create({
    data: { email: `guided-${n}@example.com`, emailVerified: true },
  });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname: p.name,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  // Their class is on fractions ("What I'm doing in class now"), so the tutor starts there and
  // not with Grade 6 topics earlier in the year (22 December 2026).
  const fractions = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: "FR6-ADDSUB" },
    orderBy: { createdAt: "desc" },
    select: { topicId: true },
  });
  const marked = await setClassTopic(db, child.id, fractions.topicId, {
    gradeNumber: 6,
    allowDraftContent: true,
  });
  if (!marked) throw new Error("could not mark the fractions topic as the class topic");
  const learner = await db.learnerProfile.findUniqueOrThrow({
    where: { id: child.id },
    select: { id: true, gradeNumber: true, language: true, homeLanguage: true, artForms: true },
  });
  return {
    ...p,
    learner,
    taught: new Set(),
    headsUp: new Set(),
    newPictures: new Set(),
    withHelp: new Set(),
    log: [],
    parentId: parent.id,
  };
}

const lines = (log: string[], re: RegExp) => log.filter((l) => re.test(l));
const dayOf = (l: string) => Number(/^day (\d+):/.exec(l)![1]);
/** The safeguards every child's month must keep. */
function expectSafeJourney(log: string[]) {
  expect(lines(log, /refused/)).toEqual([]);
  // At most one practice sitting a day.
  const practiceDays = lines(log, /: practice /).map(dayOf);
  expect(new Set(practiceDays).size).toBe(practiceDays.length);
  // Never a practice again straight after one with nothing right, without teaching progress.
  const zeroPractice = lines(log, /: practice .* 0\//);
  expect(zeroPractice.length).toBeLessThanOrEqual(1);
}

/** The simulated month's day of a date (day 1 is START), as the log counts days. */
const calendarDay = (d: Date) => daysBetween(todayInSA(START), todayInSA(d)) + 1;
const SIMULATED_DAYS = 30;

/**
 * The engine's memory checks of a child's journeys: the "can do it alone" day, the days its
 * later-check sittings were held, whether any of them carried a teaching scene, and the
 * conclusions they led to. CALENDAR days of the simulated month (FD-0067 (f), review row 7: a
 * journey that starts later in the month has journey days that run past the month's end, so
 * journey days would expect memory checks after the simulation stopped).
 */
async function memoryChecksOf(c: Child) {
  const journeys = await db.skillJourney.findMany({
    where: { learnerProfileId: c.learner.id },
    include: { decisions: { orderBy: { seq: "asc" } } },
  });
  const sittings = await db.practiceSession.findMany({
    where: { learnerProfileId: c.learner.id, kind: "journey" },
    orderBy: { startedAt: "asc" },
  });
  return journeys.map((j) => {
    const mine = sittings
      .map((s) => ({
        ...(s.plan as {
          journeyId: string;
          day: number;
          scene?: unknown;
          items: { purpose: string }[];
        }),
        at: s.startedAt,
      }))
      .filter((p) => p.journeyId === j.id);
    const checks = mine.filter((p) => p.items.some((i) => i.purpose === "later-check"));
    const confirmed = j.decisions.find((d) => d.kind === "independent_confirmed");
    return {
      milestone: confirmed ? calendarDay(confirmed.decidedOn) : null,
      checkDays: [...new Set(checks.map((p) => calendarDay(p.at)))],
      scenesInChecks: checks.filter((p) => p.scene).length,
      kinds: j.decisions.map((d) => d.kind),
    };
  });
}

/** Defines the suite for one engine configuration (`env` is set for the whole run). */
export function guidedJourneySuite(engine: { label: string; env: Record<string, string> }) {
  beforeAll(async () => {
    process.env.ALLOW_DRAFT_CONTENT = "true";
    process.env.TEACHING_ENGINE = "true";
    Object.assign(process.env, engine.env);
    resetConfigForTests();
    await resetDb(db);
    await seedCurriculum(db);
  }, 600_000);
  afterAll(async () => {
    delete process.env.TEACHING_ENGINE;
    delete process.env.ALLOW_DRAFT_CONTENT;
    for (const k of Object.keys(engine.env)) delete process.env[k];
    resetConfigForTests();
    await db.$disconnect();
  });

  describe(`the guided Grade 6 fractions journey, made-up children (P0.1/P0.2), ${engine.label}`, () => {
    const logs = new Map<string, string[]>();
    const memory = new Map<string, Awaited<ReturnType<typeof memoryChecksOf>>>();
    const children = new Map<string, Child>();
    beforeAll(async () => {
      const profiles: Profile[] = [
        // Knows Grade 6 fractions already.
        { name: "Ayanda", gap: {} },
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
        // The same mix-up, which a different picture (the number line scene) clears up.
        { name: "Thando", gap: { WHOLE_NUMBER_THINKING: ["FR-009"] } },
      ];
      for (const [n, p] of profiles.entries()) {
        const c = await makeChild(p, n);
        children.set(p.name, c);
        logs.set(p.name, await live(c, SIMULATED_DAYS));
        memory.set(p.name, await memoryChecksOf(c));
      }
      // The same two children without early help, for the comparison (founder, 19 December).
      process.env.EARLY_HELP = "false";
      resetConfigForTests();
      for (const [n, p] of profiles
        .filter((x) => ["Marike", "Thando"].includes(x.name))
        .entries()) {
        const c = await makeChild(p, 100 + n);
        logs.set(`${p.name} (no early help)`, await live(c, SIMULATED_DAYS));
      }
      delete process.env.EARLY_HELP;
      resetConfigForTests();
      if (process.env.GUIDED_LOG) {
        const out = [...logs].map(([name, log]) => `${name}\n  ` + log.join("\n  "));
        writeFileSync(process.env.GUIDED_LOG, out.join("\n\n") + "\n");
      }
    }, 600_000);

    it("Ayanda (knows it): a short first check-up, no teaching she does not need, then a check-up a week later to see what stuck", () => {
      const log = logs.get("Ayanda")!;
      expectSafeJourney(log);
      expect(log[0]).toMatch(/^day 1: check-up \(discover\)/);
      expect(lines(log, /teaching|lesson|practice|guided|independent|retest/)).toEqual([]);
      const memory = lines(log, /check-up \(memory_check\)/).map(dayOf);
      expect(memory.length).toBeGreaterThanOrEqual(2);
      expect(memory[0]).toBeGreaterThanOrEqual(8);
      expect(log.at(-1)).toMatch(/rest \(well_done\)/);
    });

    it("Sipho (one mix-up): taught it, practised while learning, never practised while a memory check waits, can do it alone", () => {
      const log = logs.get("Sipho")!;
      expectSafeJourney(log);
      const firstTeach = lines(log, /teaching \(teach\) FR6-ADDSUB/)[0];
      expect(dayOf(firstTeach)).toBeLessThanOrEqual(3);
      expect(lines(log, /FR6-ADDSUB .* -> alone/)).toHaveLength(1);
      // The journey reached "can do it alone" on day 7: no practice until its memory check.
      expect(
        lines(log, /: practice /)
          .map(dayOf)
          .filter((d) => d > 7 && d < 14),
      ).toEqual([]);
      // No lesson again for a skill the journey taught well (the weekly check-up kept the
      // Brain's evidence fresh).
      expect(lines(log, /: lesson FR6-ADDSUB/)).toEqual([]);
    });

    it("Lerato (missing earlier idea): looks back, finds equivalent fractions, teaches them first, then adding works", () => {
      const log = logs.get("Lerato")!;
      expectSafeJourney(log);
      const lookBack = lines(log, /check-up \(look_back .*FR6-EQUIV/);
      expect(lookBack.length).toBeGreaterThanOrEqual(1);
      const equivLesson = lines(log, /: lesson FR6-EQUIV/)[0];
      expect(equivLesson).toBeDefined();
      expect(log.indexOf(lookBack[0])).toBeLessThan(log.indexOf(equivLesson));
      // Adding unlike fractions shown alone afterwards (fresh questions, no help).
      const passed = lines(log, /: (retest|independent) FR6-ADDSUB (5\/5|6\/6)/)[0];
      expect(passed).toBeDefined();
      expect(log.indexOf(equivLesson)).toBeLessThan(log.indexOf(passed));
      expect(dayOf(passed)).toBeLessThanOrEqual(7);
      expect(lines(log, /grown-up/)).toEqual([]);
    });

    it("Marike (the app cannot fix it): a grown-up is called in, and the same mix-up is then given a rest", () => {
      const log = logs.get("Marike")!;
      expectSafeJourney(log);
      const referral = lines(log, /FR6-COMPARE .* -> grown-up/)[0];
      expect(referral).toBeDefined();
      const after = log.slice(log.indexOf(referral) + 1);
      expect(lines(after, /teaching|lesson|practice|guided/)).toEqual([]);
      expect(lines(after, /rest \(grown_up\)/).length).toBeGreaterThan(0);
    });

    it("memory checks keep their 7 and 21 days: look-backs, weekly check-ups, practice and scenes never move or spoil them", () => {
      let checked = 0;
      for (const [name, journeys] of memory) {
        for (const j of journeys) {
          expect(j.scenesInChecks, name).toBe(0);
          if (j.milestone === null) continue;
          const expected = [j.milestone + 7, j.milestone + 21].filter((d) => d <= SIMULATED_DAYS);
          expect(j.checkDays.slice(0, expected.length), name).toEqual(expected);
          checked++;
        }
      }
      expect(checked).toBeGreaterThanOrEqual(2);
      // The tutor names them as memory checks, first in the day's order.
      expect(lines(logs.get("Sipho")!, /teaching \(memory_check\) FR6-ADDSUB/).map(dayOf)).toEqual([
        14, 28,
      ]);
      // Sipho's three weeks without practice: his memory is "remembered", the strict claim.
      expect(memory.get("Sipho")!.flatMap((j) => j.kinds)).toContain("remembered");
    });

    it("teaching scenes: the mix-up's scene teaches explanation A; another way only after three unsuccessful sittings", () => {
      expect(lines(logs.get("Sipho")!, /\[scene FR-005 lesson\]/).length).toBeGreaterThan(0);
      const thando = logs.get("Thando")!;
      const another = lines(thando, /another-way/);
      expect(another[0]).toMatch(/\[scene FR-009 another-way\]/);
      expect(lines(thando, /grown-up/)).toEqual([]);
      // Without early help the same child keeps failing until the unchanged formal referral.
      const without = logs.get("Thando (no early help)")!;
      expect(lines(without, /another-way/)).toEqual([]);
      expect(lines(without, /-> grown-up/)).toHaveLength(1);
      // The formal referral is unchanged by early help: the same day for Marike either way.
      const day = (log: string[]) => dayOf(lines(log, /-> grown-up/)[0]);
      expect(day(logs.get("Marike")!)).toBe(day(logs.get("Marike (no early help)")!));
    });

    it("the parent's gentle heads-up: after five hard sittings on 2+ days, withdrawn once things improve (founder, 20 December 2026)", async () => {
      const shown = (name: string) => lines(logs.get(name)!, /\(parent heads-up\)/).map(dayOf);
      const gone = (name: string) => lines(logs.get(name)!, /heads-up withdrawn/).map(dayOf);
      // Thando: shown once, never from one day, then withdrawn after the new pictures helped.
      expect(shown("Thando")).toHaveLength(1);
      expect(shown("Thando")[0]).toBeGreaterThanOrEqual(1);
      expect(gone("Thando")).toHaveLength(1);
      expect(gone("Thando")[0]).toBeGreaterThan(shown("Thando")[0]);
      // Better with help comes first (the scene's sitting was taught, so supported); only two
      // sittings that went well on his own answers withdraw the note (founder, 20 December 2026).
      const withHelp = lines(logs.get("Thando")!, /parent note: better with help/).map(dayOf);
      expect(withHelp).toHaveLength(1);
      expect(withHelp[0]).toBeGreaterThan(shown("Thando")[0]);
      expect(gone("Thando")[0]).toBeGreaterThan(withHelp[0]);
      // Marike never improves, with help or alone: no progress note.
      expect(lines(logs.get("Marike")!, /better with help/)).toEqual([]);
      // The note speaks of new pictures only from the day the "another way" scene was finished.
      const pictures = lines(logs.get("Thando")!, /heads-up: new pictures/).map(dayOf);
      const scene = lines(logs.get("Thando")!, /\[scene [^\]]*another-way/).map(dayOf);
      expect(pictures).toHaveLength(1);
      expect(pictures[0]).toBeGreaterThanOrEqual(scene[0]);
      // Marike: shown, and it gives way to the formal referral (unchanged), never both at once.
      expect(shown("Marike")).toHaveLength(1);
      expect(gone("Marike")[0]).toBe(dayOf(lines(logs.get("Marike")!, /-> grown-up/)[0]));
      // Children who are getting on: no heads-up. Without early help: none at all.
      for (const name of [
        "Ayanda",
        "Sipho",
        "Lerato",
        "Thando (no early help)",
        "Marike (no early help)",
      ])
        expect(shown(name), name).toEqual([]);
      // Only the child's own parent can read it.
      const thando = children.get("Thando")!;
      await expect(
        parentHeadsUps(db, children.get("Sipho")!.parentId!, thando.learner.id),
      ).rejects.toThrow();
    });
  });
}
