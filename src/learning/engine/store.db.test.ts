/**
 * The shared teaching engine's record in the database (full-app integration, I2), with made-up
 * children only: a journey saved bit by bit and read back resumes at exactly the same step;
 * conclusions keep their evidence; another family can never read or change it; the parent's
 * data download includes it and deleting the child removes it.
 *
 * Founder decisions of 10 December 2026 tested here: only a "likely" mix-up starts a journey
 * (B); one journey per child, skill and mix-up, two at once on one skill (C); the percentage
 * mix-ups are blocked and the question pool version is stored (A).
 *
 * Founder approval of the retention and restart design: memory checks are stored with their
 * number, whether they were late catch-ups, and the practice history; a finished journey is never
 * changed again, and a mix-up that comes back starts a new episode only from fresh evidence.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import { deleteChild, exportChildData } from "@/lib/child-data";
import { resetConfigForTests } from "@/lib/config";
import { devPopulationWide } from "@/simulation/teach/population";
import { grade6Fractions, mixUpBlocked } from "@/learning/packs/grade6-fractions";
import { GENERATORS, isGeneratorKey } from "@/diagnosis/generators";
import { replay, ReplayError } from "./replay";
import { simulate } from "@/simulation/teach/shared-engine-driver";
import { checkupMixUps } from "@/diagnosis/report";
import {
  AnswerOwnershipError,
  EngineOffError,
  JourneyChangedError,
  JourneyFinishedError,
  JourneyNotFoundError,
  NotLikelyError,
  appendEvents,
  appendEventsIn,
  childJourney,
  nextSitting,
  parentJourneys,
  pickJourney,
  positionOf,
  QUESTIONS_CHANGED,
  closeOutdatedJourneys,
  historyOf,
  startJourney,
  type StoredEvent,
} from "./store";

const db = testDb();
const NOW = new Date("2027-03-01T08:00:00Z");
const rules = grade6Fractions.rules;

async function makeFamily(email: string, nickname: string) {
  const parent = await db.user.create({ data: { email, emailVerified: true } });
  await giveAccountConsent(db, parent.id);
  const child = await createChild(db, parent.id, {
    nickname,
    gradeNumber: 6,
    avatarKey: "lion",
    pin: "1234",
    consent: true,
  });
  return { parentId: parent.id, childId: child.id };
}

/**
 * Made-up check-up answers for a child: `sightings` wrong answers showing `code` on the skill's
 * questions (on the given days after NOW, using different question kinds in turn), then `right`
 * correct answers on questions that could show the code.
 */
async function checkup(
  learnerId: string,
  skillCode: string,
  code: string,
  sightings: number[],
  right = 0,
) {
  const skill = await db.diagnosticSkill.findFirstOrThrow({
    where: { code: skillCode },
    orderBy: { createdAt: "desc" },
  });
  const items = await db.diagnosticItem.findMany({
    where: { skillId: skill.id },
    orderBy: { generatorKey: "asc" },
  });
  const reveals = items.filter((it) => {
    const g = isGeneratorKey(it.generatorKey) ? GENERATORS[it.generatorKey] : null;
    return (g?.reveals as readonly string[] | undefined)?.includes(code);
  });
  // The stored questions, in answer order: a right answer counts against the mix-up only when
  // its own question could have shown it (FX1), so each right-answer question lists the code.
  const asked = [
    ...sightings.map((_, k) => items[k % items.length]),
    ...Array.from({ length: right }, (_, k) => reveals[k % reveals.length]),
  ];
  const session = await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: skill.topicId,
      kind: "checkup",
      completedAt: NOW,
      plan: {
        items: asked.map((it) => ({
          generatorKey: it.generatorKey,
          q: { answer: "1", wrong: { "2": code } },
        })),
      },
    },
  });
  const at = (day: number, i: number) => new Date(NOW.getTime() + day * 86_400_000 + i * 60_000);
  let i = 0;
  const answer = (it: (typeof items)[number], correct: boolean, when: Date) =>
    db.attempt.create({
      data: {
        practiceSessionId: session.id,
        learnerProfileId: learnerId,
        objectiveId: it.objectiveId,
        questionIndex: i++,
        shown: {},
        answerGiven: "1",
        isCorrect: correct,
        diagnosticItemId: it.id,
        skillId: skill.id,
        category: it.category,
        misconceptionCode: correct ? null : code,
        answeredAt: when,
      },
    });
  for (const [k, day] of sightings.entries())
    await answer(items[k % items.length], false, at(day, k));
  const last = Math.max(0, ...sightings);
  for (let k = 0; k < right; k++) await answer(reveals[k % reveals.length], true, at(last + 1, k));
}

/** A journey start the live check-up supports: the mix-up seen 3 times on 2 days, 3 kinds. */
async function startLikely(learnerId: string, code: string, skill = "FR6-ADDSUB") {
  await checkup(learnerId, skill, code, [-3, -3, -2]);
  return startJourney(db, learnerId, skill, code, NOW);
}

/** A whole made-up journey (the simulation's learner answering the pack's requests) that
 * reaches at least one later check, for a mix-up the pack can teach. */
function madeUpJourney(response: string) {
  for (const p of devPopulationWide().filter(
    (x) => x.response === response && x.code !== null && mixUpBlocked(x.code) === null,
  )) {
    const run = simulate(p, 11, rules);
    if (run.outcome.laterChecks.length > 0) return { p, ...run };
  }
  throw new Error(`no ${response} learner reaches a later check`);
}

/** A whole made-up journey whose explanation `worked` (A or B) for a mix-up the pack teaches. */
function journeyThatWorked(worked: "A" | "B") {
  for (const p of devPopulationWide().filter(
    (x) => x.code !== null && mixUpBlocked(x.code) === null,
  )) {
    const run = simulate(p, 11, rules);
    if (run.outcome.worked === worked) return { p, ...run };
  }
  throw new Error(`no learner for whom explanation ${worked} worked`);
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  // An explicit engine v4.3 suite (kept while journeys started under v4.3 still run). v4.4 is
  // the default (FD-0040) and has its own suites (sitting.v44, journey-basis, same-day); v4.5 is
  // off by default (FD-0067) and RETEACH_V44=false switches it off too.
  process.env.RETEACH_V44 = "false";
  resetConfigForTests();
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
});
afterEach(() => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.RETEACH_V44;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("saving and resuming a journey", () => {
  it("resumes at exactly the same step after every save, and keeps every conclusion", async () => {
    const { childId } = await makeFamily("a@example.com", "Ana");
    const { p, events, trace, outcome } = madeUpJourney("forgets");
    const j = await startLikely(childId, p.code!);
    // Save in uneven pieces, as real sessions would; read back from the database each time.
    let saved = 0;
    for (const size of [1, 3, 7, 2, 40, 11, 100, 5000]) {
      if (saved >= events.length) break;
      const piece = events.slice(saved, saved + size) as StoredEvent[];
      await appendEvents(db, childId, j.id, saved, piece, NOW);
      saved += piece.length;
      const row = await childJourney(db, childId, j.id);
      const fromDb = positionOf(row!);
      const inMemory = replay(p.code, rules, events.slice(0, saved));
      expect(fromDb.next).toEqual(inMemory.next);
      expect(fromDb.trace).toEqual(inMemory.trace);
      expect(row!.eventCount).toBe(saved);
    }
    const row = await db.skillJourney.findUniqueOrThrow({ where: { id: j.id } });
    expect(positionOf(row).outcome).toEqual(outcome);
    expect(row.phase).toBe("finished");
    expect(row.finishedAt).not.toBeNull();

    const decisions = await db.learningDecision.findMany({
      where: { journeyId: j.id },
      orderBy: { seq: "asc" },
    });
    expect(decisions.map((d) => d.kind.replaceAll("_", "-"))).toEqual(
      trace.decisions.map((d) => d.kind),
    );
    expect(decisions.map((d) => d.evidence)).toEqual(trace.decisions.map((d) => d.evidence));
    // Memory checks keep which check, whether it was a late catch-up, and the practice history.
    expect(
      decisions.map((d) => [
        d.laterCheck,
        d.lateCheck,
        d.practiceSessions,
        d.daysSincePractice,
        d.mixUpShown,
      ]),
    ).toEqual(
      trace.decisions.map((d) =>
        d.check
          ? [
              d.check.number,
              d.check.late,
              d.check.practiceSessions,
              d.check.daysSincePractice,
              d.check.mixUpShown,
            ]
          : [null, null, null, null, null],
      ),
    );
    expect(decisions.some((d) => d.laterCheck !== null)).toBe(true);
    // Confirmations rest only on answers given alone.
    for (const d of decisions.filter((x) => x.kind === "independent_confirmed"))
      expect(d.independentOnly).toBe(true);
    // Dates are counted from the journey's start, in calendar days.
    expect(decisions[0].decidedOn.toISOString().slice(0, 10)).toBe(
      new Date(Date.UTC(2027, 2, 1 + decisions[0].day)).toISOString().slice(0, 10),
    );
  });

  it("stores the rules and question pool versions the journey runs with (decision A)", async () => {
    const { childId } = await makeFamily("v@example.com", "Vus");
    const j = await startLikely(childId, "ADDS_TOPS_AND_BOTTOMS");
    expect(j.rulesVersion).toBe("v4.3");
    expect(j.episode).toBe(1);
    expect(j.previousJourneyId).toBeNull();
    expect(j.startMethod).toBeNull();
    expect(j.open).toBe(true);
    expect(j.poolVersion).toBe("g6-pool-3");
    expect(j.mixUp).toBe("ADDS_TOPS_AND_BOTTOMS");
  });

  // Founder, 11 December 2026 (option 2): a preview database kept journeys from the old pool
  // (g6-pool-2) after the pool changed, and every child's home page crashed on them. An
  // unfinished journey from an older pool is closed with a note; nothing is removed; the child
  // starts afresh on the same check-up evidence.
  it("closes unfinished journeys from an older pool; keeps everything; the child starts afresh", async () => {
    const { parentId, childId } = await makeFamily("old@example.com", "Olu");
    const { p, events } = madeUpJourney("immediate");
    const old = await startLikely(childId, p.code!);
    await appendEvents(db, childId, old.id, 0, events.slice(0, 3) as StoredEvent[], NOW);
    await db.skillJourney.update({ where: { id: old.id }, data: { poolVersion: "g6-pool-2" } });
    // A finished journey from the older pool is history and stays exactly as it was.
    const done = await db.skillJourney.create({
      data: {
        learnerProfileId: childId,
        skillId: old.skillId,
        packKey: old.packKey,
        rulesVersion: old.rulesVersion,
        poolVersion: "g6-pool-2",
        mixUp: "WHOLE_NUMBER_THINKING",
        startedOn: old.startedOn,
        open: null,
        finishedAt: NOW,
        phase: "finished",
      },
    });
    const stale = await db.skillJourney.findUniqueOrThrow({ where: { id: old.id } });
    expect(() => positionOf(stale)).toThrow(/differs from pack pool/);
    expect(historyOf(stale)).not.toBeNull();

    expect(await closeOutdatedJourneys(db, NOW)).toBe(1);
    expect(await closeOutdatedJourneys(db, NOW)).toBe(0);
    const closed = await db.skillJourney.findUniqueOrThrow({ where: { id: old.id } });
    expect(closed).toMatchObject({
      open: null,
      phase: "finished",
      nextDueOn: null,
      closedReason: QUESTIONS_CHANGED,
    });
    expect(closed.finishedAt).not.toBeNull();
    expect(closed.events).toEqual(stale.events);
    const after = await db.skillJourney.findUniqueOrThrow({ where: { id: done.id } });
    expect(after.closedReason).toBeNull();
    expect(after.updatedAt).toEqual(done.updatedAt);

    // The parent still sees the closed journey and its answers, with no conclusion.
    const view = await parentJourneys(db, parentId, childId);
    const shown = view.find((v) => v.mixUp === p.code)!;
    expect(shown).toMatchObject({ closedReason: QUESTIONS_CHANGED, finished: true, outcome: null });

    // The child starts afresh on the current questions, without a new check-up.
    const again = await startJourney(db, childId, "FR6-ADDSUB", p.code!, NOW);
    expect(again).toMatchObject({
      episode: 2,
      previousJourneyId: old.id,
      poolVersion: "g6-pool-3",
      open: true,
    });
    expect(again.startMethod).toBe(old.startMethod);
    expect(await nextSitting(db, childId, "FR6-ADDSUB", NOW)).not.toBeNull();
  });

  it("sets the date a later check is due (calendar time), never earlier than a week", async () => {
    const { childId } = await makeFamily("c@example.com", "Cara");
    const { p, events } = madeUpJourney("immediate");
    const j = await startLikely(childId, p.code!);
    const k = events.findIndex((_e, i) => {
      const next = replay(p.code, rules, events.slice(0, i)).next;
      return next?.type === "visit" && next.reason === "later-check";
    });
    expect(k).toBeGreaterThan(0);
    await appendEvents(db, childId, j.id, 0, events.slice(0, k) as StoredEvent[], NOW);
    const row = await db.skillJourney.findUniqueOrThrow({ where: { id: j.id } });
    expect(row.phase).toBe("waiting_for_later_check");
    const pos = positionOf(row);
    expect(row.nextDueOn).not.toBeNull();
    expect(pos.outcome).toBeNull();
    const due = Math.round((row.nextDueOn!.getTime() - row.startedOn.getTime()) / 86_400_000);
    expect(due).toBeGreaterThanOrEqual(pos.trace.steps.at(-1)!.day + 1);
  });

  it("refuses a stale save from a second device, and a record that does not fit", async () => {
    const { childId } = await makeFamily("d@example.com", "Dan");
    const { p, events } = madeUpJourney("immediate");
    const j = await startLikely(childId, p.code!);
    await appendEvents(db, childId, j.id, 0, events.slice(0, 5) as StoredEvent[], NOW);
    await expect(
      appendEvents(db, childId, j.id, 3, events.slice(3, 6) as StoredEvent[], NOW),
    ).rejects.toThrow(JourneyChangedError);
    // An answer where the engine expects a visit (or the reverse) is refused; nothing is saved.
    const wrong: StoredEvent = { type: "visit", day: 0 };
    await expect(appendEvents(db, childId, j.id, 5, [wrong, wrong], NOW)).rejects.toThrow(
      ReplayError,
    );
    const row = await db.skillJourney.findUniqueOrThrow({ where: { id: j.id } });
    expect(row.eventCount).toBe(5);
    // Typed answers or other fields are never accepted into the record.
    await expect(
      appendEvents(
        db,
        childId,
        j.id,
        5,
        [{ ...events[5], typed: "free text" } as unknown as StoredEvent],
        NOW,
      ),
    ).resolves.toBeTruthy();
    const after = await db.skillJourney.findUniqueOrThrow({ where: { id: j.id } });
    expect(JSON.stringify(after.events)).not.toContain("free text");
  });
});

describe("one journey per child, skill and mix-up (decision C)", () => {
  it("starting the same mix-up again returns the same journey", async () => {
    const { childId } = await makeFamily("b@example.com", "Ben");
    const a = await startLikely(childId, "ADDS_TOPS_AND_BOTTOMS");
    const b = await startJourney(db, childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW);
    expect(b.id).toBe(a.id);
    expect(await db.skillJourney.count()).toBe(1);
  });

  it("two mix-ups on one skill get two journeys, open at once, saved and resumed independently", async () => {
    const { parentId, childId } = await makeFamily("k@example.com", "Kea");
    const first = await startLikely(childId, "ADDS_TOPS_AND_BOTTOMS");
    const second = await startLikely(childId, "NO_COMMON_DENOMINATOR");
    expect(second.id).not.toBe(first.id);
    expect(second.skillId).toBe(first.skillId);

    // Two different made-up journeys, saved in turns: neither waits for the other.
    const one = madeUpJourney("immediate");
    const two = madeUpJourney("forgets");
    const runs = [
      { j: first, code: "ADDS_TOPS_AND_BOTTOMS", events: one.events, saved: 0 },
      { j: second, code: "NO_COMMON_DENOMINATOR", events: two.events, saved: 0 },
    ];
    for (let turn = 0; turn < 4; turn++)
      for (const r of runs) {
        const piece = r.events.slice(r.saved, r.saved + 9) as StoredEvent[];
        if (!piece.length) continue;
        // The other journey's sittings may have added "practice elsewhere" events here
        // (decision 2), so the stored count is read back before saving.
        const now = await childJourney(db, childId, r.j.id);
        await appendEvents(db, childId, r.j.id, now!.eventCount, piece, NOW);
        r.saved += piece.length;
      }
    for (const r of runs) {
      const row = await childJourney(db, childId, r.j.id);
      expect(row!.mixUp).toBe(r.code);
      const stored = positionOf(row!).events;
      // Each journey's own record is exactly its own events; the only additions are practice
      // history from the other journey's sittings (one per day), never answers.
      expect(stored.filter((e) => e.type !== "elsewhere")).toEqual(r.events.slice(0, r.saved));
      const elsewhere = stored.filter((e) => e.type === "elsewhere");
      expect(elsewhere).toEqual([{ type: "elsewhere", day: 0 }]);
      expect(positionOf(row!).trace.answers).toEqual(
        replay(r.code, rules, r.events.slice(0, r.saved)).trace.answers,
      );
    }
    const view = await parentJourneys(db, parentId, childId);
    expect(view.map((v) => v.mixUp).sort()).toEqual([
      "ADDS_TOPS_AND_BOTTOMS",
      "NO_COMMON_DENOMINATOR",
    ]);
  });

  it("the database itself refuses a second open journey for the same child, skill and mix-up", async () => {
    const { childId } = await makeFamily("l@example.com", "Lia");
    const j = await startLikely(childId, "ADDS_TOPS_AND_BOTTOMS");
    const same = {
      learnerProfileId: j.learnerProfileId,
      skillId: j.skillId,
      packKey: j.packKey,
      rulesVersion: j.rulesVersion,
      poolVersion: j.poolVersion,
      mixUp: j.mixUp,
      startedOn: j.startedOn,
    };
    await expect(db.skillJourney.create({ data: same })).rejects.toThrow();
    // Not even as a second episode while the first is still open.
    await expect(
      db.skillJourney.create({ data: { ...same, episode: 2, previousJourneyId: j.id } }),
    ).rejects.toThrow();
    // An episode chain must be consistent: episode 1 names no previous one, later ones do.
    await expect(
      db.skillJourney.create({ data: { ...same, mixUp: "NO_COMMON_DENOMINATOR", episode: 2 } }),
    ).rejects.toThrow();
    // Only a finished journey can be closed, and only A or B can be a starting explanation.
    await expect(
      db.skillJourney.update({ where: { id: j.id }, data: { open: null } }),
    ).rejects.toThrow();
    await expect(
      db.skillJourney.update({ where: { id: j.id }, data: { startMethod: "C" } }),
    ).rejects.toThrow();
    // An empty mix-up name is refused too.
    await expect(db.skillJourney.create({ data: { ...same, mixUp: "" } })).rejects.toThrow();
  });
});

describe("a mix-up that comes back starts a new episode (approved restart design)", () => {
  it("a finished journey is never changed again", async () => {
    const { childId } = await makeFamily("t@example.com", "Tumi");
    const { p, events } = madeUpJourney("immediate");
    const j = await startLikely(childId, p.code!);
    await appendEvents(db, childId, j.id, 0, events as StoredEvent[], NOW);
    const done = await db.skillJourney.findUniqueOrThrow({ where: { id: j.id } });
    expect(done.finishedAt).not.toBeNull();
    expect(done.open).toBeNull();
    expect(done.worked).toBe(positionOf(done).outcome!.worked);
    await expect(
      appendEvents(db, childId, j.id, events.length, [{ type: "visit", day: 400 }], NOW),
    ).rejects.toThrow(JourneyFinishedError);
    // Asking to start the same mix-up with no new evidence never reopens it or starts another.
    await expect(startJourney(db, childId, "FR6-ADDSUB", p.code!, NOW)).rejects.toThrow(
      NotLikelyError,
    );
    expect(await db.skillJourney.count()).toBe(1);
  });

  it("episode 2 needs fresh 'likely' evidence from after episode 1 finished", async () => {
    const { childId } = await makeFamily("u@example.com", "Uma");
    const { p, events } = madeUpJourney("immediate");
    const j = await startLikely(childId, p.code!);
    // More sightings before the journey finished: old evidence, never counted again.
    await checkup(childId, "FR6-ADDSUB", p.code!, [-1, -1, 0]);
    const finished = new Date(NOW.getTime() + 0.5 * 86_400_000);
    await appendEvents(db, childId, j.id, 0, events as StoredEvent[], finished);
    await expect(startJourney(db, childId, "FR6-ADDSUB", p.code!, finished)).rejects.toThrow(
      /not seen in the check-up since the last episode finished/,
    );
    // One fresh wrong answer is only "possible": still no episode 2.
    await checkup(childId, "FR6-ADDSUB", p.code!, [30]);
    await expect(startJourney(db, childId, "FR6-ADDSUB", p.code!, finished)).rejects.toThrow(
      /possible/,
    );
    // Fresh evidence on two more days after it finished: "likely" again, so episode 2 starts.
    await checkup(childId, "FR6-ADDSUB", p.code!, [31, 32]);
    const later = new Date(NOW.getTime() + 33 * 86_400_000);
    const two = await startJourney(db, childId, "FR6-ADDSUB", p.code!, later);
    expect(two.episode).toBe(2);
    expect(two.previousJourneyId).toBe(j.id);
    expect(two.open).toBe(true);
    expect(two.eventCount).toBe(0);
    // Starting again returns the open episode 2.
    expect((await startJourney(db, childId, "FR6-ADDSUB", p.code!, later)).id).toBe(two.id);
  });

  it("episode 2 starts with the explanation that worked, checks it afresh, and keeps episode 1 unchanged", async () => {
    const { parentId, childId } = await makeFamily("w@example.com", "Wim");
    const first = journeyThatWorked("B");
    const j = await startLikely(childId, first.p.code!);
    await appendEvents(db, childId, j.id, 0, first.events as StoredEvent[], NOW);
    const before = await db.skillJourney.findUniqueOrThrow({
      where: { id: j.id },
      include: { decisions: { orderBy: { seq: "asc" } } },
    });
    expect(before.worked).toBe("B");

    await checkup(childId, "FR6-ADDSUB", first.p.code!, [40, 40, 41]);
    const two = await startJourney(
      db,
      childId,
      "FR6-ADDSUB",
      first.p.code!,
      new Date(NOW.getTime() + 42 * 86_400_000),
    );
    expect(two.startMethod).toBe("B");
    // The same made-up learner again, now starting with B: B is taught first and judged only on
    // the new episode's own answers.
    const again = simulate(first.p, 12, rules, () => 1, { start: "B" });
    expect(again.outcome.explanationsTried[0]).toBe("B");
    await appendEvents(db, childId, two.id, 0, again.events as StoredEvent[], NOW);
    const row2 = await db.skillJourney.findUniqueOrThrow({ where: { id: two.id } });
    expect(positionOf(row2).trace).toEqual(
      replay(first.p.code, rules, again.events, { start: "B" }).trace,
    );
    const evidence2 = await db.learningDecision.findMany({ where: { journeyId: two.id } });
    expect(evidence2.length).toBeGreaterThan(0);
    for (const d of evidence2)
      for (const k of d.evidence) expect(k).toBeLessThan(positionOf(row2).trace.answers.length);

    // Episode 1: the same record, the same conclusions, still finished.
    const after = await db.skillJourney.findUniqueOrThrow({
      where: { id: j.id },
      include: { decisions: { orderBy: { seq: "asc" } } },
    });
    expect(after.events).toEqual(before.events);
    expect(after.eventCount).toBe(before.eventCount);
    expect(after.finishedAt).toEqual(before.finishedAt);
    expect(after.decisions).toEqual(before.decisions);

    // The parent sees both episodes, in order.
    const view = await parentJourneys(db, parentId, childId);
    expect(view.map((v) => [v.episode, v.startMethod])).toEqual([
      [1, null],
      [2, "B"],
    ]);
  });

  it("an episode whose first try had no explanation that worked starts as usual", async () => {
    const { childId } = await makeFamily("x@example.com", "Xoli");
    const { p, events, outcome } = madeUpJourney("immediate");
    const j = await startLikely(childId, p.code!);
    await appendEvents(db, childId, j.id, 0, events as StoredEvent[], NOW);
    await checkup(childId, "FR6-ADDSUB", p.code!, [40, 40, 41]);
    const two = await startJourney(db, childId, "FR6-ADDSUB", p.code!, NOW);
    expect(two.startMethod).toBe(
      outcome.worked === "A" || outcome.worked === "B" ? outcome.worked : null,
    );
  });
});

describe("only a likely mix-up starts a journey (decision B)", () => {
  it("never starts from a mix-up the check-up has not seen", async () => {
    const { childId } = await makeFamily("m@example.com", "Mo");
    await expect(
      startJourney(db, childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(NotLikelyError);
    expect(await db.skillJourney.count()).toBe(0);
  });

  it("never starts from one wrong answer, or a 'possible' mix-up (too few days or kinds)", async () => {
    const { childId } = await makeFamily("n@example.com", "Nia");
    await checkup(childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", [-1]);
    await expect(
      startJourney(db, childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(/possible/);
    // Three more sightings, all on one day: still only "possible" (one day).
    await checkup(childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", [-1, -1, -1]);
    await expect(
      startJourney(db, childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(/possible/);
    expect(await db.skillJourney.count()).toBe(0);
  });

  it("never starts for a mix-up the child has grown out of", async () => {
    const { childId } = await makeFamily("o@example.com", "Oli");
    await checkup(childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", [-5, -5, -4], 3);
    await expect(
      startJourney(db, childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(/grown_out_of/);
  });

  it("never starts on a skill where the mix-up was not seen", async () => {
    const { childId } = await makeFamily("p@example.com", "Pam");
    await checkup(childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", [-3, -3, -2]);
    await expect(
      startJourney(db, childId, "FR6-MIXED", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(NotLikelyError);
  });

  it("another child's answers never count", async () => {
    const mine = await makeFamily("q@example.com", "Que");
    const other = await makeFamily("r@example.com", "Ray");
    await checkup(other.childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", [-3, -3, -2]);
    await expect(
      startJourney(db, mine.childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(NotLikelyError);
  });
});

describe("only where approved", () => {
  it("never starts the two percentage mix-ups: no Grade 6 story question yet (decision A)", async () => {
    const { childId } = await makeFamily("s@example.com", "Sam");
    for (const code of ["PERCENT_FROM_DIGITS", "PERCENT_AS_PLAIN_NUMBER"]) {
      await checkup(childId, "FR6-PERCENT", code, [-3, -3, -2]);
      await expect(startJourney(db, childId, "FR6-PERCENT", code, NOW)).rejects.toThrow(
        EngineOffError,
      );
    }
    expect(await db.skillJourney.count()).toBe(0);
  });

  it("refuses to start when the switch is off, or for a skill with no subject pack", async () => {
    const { childId } = await makeFamily("e@example.com", "Eli");
    await expect(
      startJourney(db, childId, "FR5-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(EngineOffError);
    process.env.TEACHING_ENGINE = "false";
    resetConfigForTests();
    await expect(
      startJourney(db, childId, "FR6-ADDSUB", "ADDS_TOPS_AND_BOTTOMS", NOW),
    ).rejects.toThrow(EngineOffError);
    expect(await db.skillJourney.count()).toBe(0);
  });
});

describe("one owner per answer, one journey per sitting (decision 2, I3-0b)", () => {
  /** An answer record in an "independent" sitting (a kind the check-up counts as evidence). */
  async function answerRow(learnerId: string, misconception: string | null, at = NOW) {
    return db.attempt.create({ data: await answerData(learnerId, misconception, at) });
  }
  /** The data of an answer record in an "independent" sitting (its own new sitting). */
  async function answerData(learnerId: string, misconception: string | null, at = NOW) {
    const skill = await db.diagnosticSkill.findFirstOrThrow({
      where: { code: "FR6-ADDSUB" },
      orderBy: { createdAt: "desc" },
    });
    const item = await db.diagnosticItem.findFirstOrThrow({
      where: { skillId: skill.id, category: "procedural" },
    });
    const session = await db.practiceSession.create({
      data: {
        learnerProfileId: learnerId,
        topicId: skill.topicId,
        skillId: skill.id,
        kind: "independent",
      },
    });
    return {
      practiceSessionId: session.id,
      learnerProfileId: learnerId,
      objectiveId: item.objectiveId,
      questionIndex: 0,
      shown: {},
      answerGiven: "1",
      isCorrect: misconception === null,
      diagnosticItemId: item.id,
      skillId: skill.id,
      category: item.category,
      misconceptionCode: misconception,
      answeredAt: at,
    };
  }
  /** A journey's opening events up to its first answer, with that answer set to `misconception`
   * (wrong) or right, and linked to the answer record `attemptId`. */
  function opening(
    code: string,
    misconception: string | null,
    attemptId: string,
    category = "procedural",
  ) {
    const { events } = replayable(code);
    const k = events.findIndex((e) => e.type === "ask");
    const ask = events[k] as Extract<StoredEvent, { type: "ask" }>;
    return [
      ...(events.slice(0, k) as StoredEvent[]),
      {
        type: "ask" as const,
        attemptId,
        answer: {
          ...ask.answer,
          category,
          correct: misconception === null,
          notSure: false,
          misconception,
        },
      },
    ];
  }
  function replayable(code: string) {
    // A made-up learner's journey, run on this journey's mix-up.
    const p = devPopulationWide().find((x) => x.code !== null && x.response === "immediate")!;
    return simulate({ ...p, code }, 11, rules);
  }
  const C1 = "ADDS_TOPS_AND_BOTTOMS";
  const C2 = "NO_COMMON_DENOMINATOR";

  it("an answer joins exactly one journey; using it again, twice, or another child's is refused", async () => {
    const { childId } = await makeFamily("o1@example.com", "Ola");
    const other = await makeFamily("o2@example.com", "Oli");
    const j1 = await startLikely(childId, C1);
    const j2 = await startLikely(childId, C2);
    const a = await answerRow(childId, C1);
    await appendEvents(db, childId, j1.id, 0, opening(C1, C1, a.id), NOW);
    expect((await db.attempt.findUniqueOrThrow({ where: { id: a.id } })).skillJourneyId).toBe(
      j1.id,
    );
    // The same answer can never also be evidence for the second journey.
    const before = (await childJourney(db, childId, j2.id))!.eventCount;
    await expect(
      appendEvents(db, childId, j2.id, before, opening(C2, C1, a.id), NOW),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    // Nothing was saved by the refused call.
    expect((await childJourney(db, childId, j2.id))!.eventCount).toBe(before);

    // Named twice in one batch.
    const b = await answerRow(childId, C2);
    const twice = [...opening(C2, C2, b.id), ...opening(C2, C2, b.id).slice(-1)];
    await expect(appendEvents(db, childId, j2.id, before, twice, NOW)).rejects.toThrow();
    // Another child's answer record.
    const foreign = await answerRow(other.childId, C2);
    await expect(
      appendEvents(db, childId, j2.id, before, opening(C2, C2, foreign.id), NOW),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    // A record that says something different from the event (right, but the event says wrong).
    const right = await answerRow(childId, null);
    await expect(
      appendEvents(db, childId, j2.id, before, opening(C2, C2, right.id), NOW),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    expect((await db.attempt.findUniqueOrThrow({ where: { id: b.id } })).skillJourneyId).toBeNull();
    // A device can never add practice-history events itself.
    await expect(
      appendEvents(db, childId, j2.id, before, [{ type: "elsewhere", day: 0 }], NOW),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
  });

  it("never takes over an answer from before the journey, nor one whose question type differs", async () => {
    const { childId } = await makeFamily("o7@example.com", "Ora");
    const j1 = await startLikely(childId, C1);
    // An answer from the day before the journey started (like the check-up answers behind it).
    const old = await answerRow(childId, C1, new Date(NOW.getTime() - 86_400_000));
    await expect(
      appendEvents(db, childId, j1.id, 0, opening(C1, C1, old.id), NOW),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    // The check-up answers that made the mix-up "likely" stay check-up evidence.
    const checkupAnswer = await db.attempt.findFirstOrThrow({
      where: {
        learnerProfileId: childId,
        misconceptionCode: C1,
        practiceSession: { kind: "checkup" },
      },
    });
    await expect(
      appendEvents(db, childId, j1.id, 0, opening(C1, C1, checkupAnswer.id), NOW),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    // Same answer, but the event claims a story question.
    const now = await answerRow(childId, C1);
    await expect(
      appendEvents(db, childId, j1.id, 0, opening(C1, C1, now.id, "application"), NOW),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    await appendEvents(db, childId, j1.id, 0, opening(C1, C1, now.id), NOW);
  });

  it("just after midnight in South Africa (still the day before in UTC), today's answer is accepted", async () => {
    const { childId } = await makeFamily("o8@example.com", "Oma");
    // 00:30 in South Africa on 2 March is 22:30 UTC on 1 March.
    const night = new Date("2027-03-01T22:30:00Z");
    await checkup(childId, "FR6-ADDSUB", C1, [-3, -3, -2]);
    const j = await startJourney(db, childId, "FR6-ADDSUB", C1, night);
    expect(j.startedOn.toISOString().slice(0, 10)).toBe("2027-03-02");
    const a = await answerRow(childId, C1, new Date(night.getTime() + 60_000));
    await appendEvents(db, childId, j.id, 0, opening(C1, C1, a.id), night);
    expect((await db.attempt.findUniqueOrThrow({ where: { id: a.id } })).skillJourneyId).toBe(j.id);
    // An answer from before midnight in South Africa is still from the day before: refused.
    const before = await answerRow(childId, C1, new Date("2027-03-01T21:50:00Z"));
    const count = (await childJourney(db, childId, j.id))!.eventCount;
    await expect(
      appendEvents(db, childId, j.id, count, opening(C1, C1, before.id).slice(-1), night),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
  });

  it("the app's rules: answers need their record, the stored form must match, and a refused save leaves nothing", async () => {
    const { childId } = await makeFamily("o9@example.com", "Oni");
    const j1 = await startLikely(childId, C1);
    // Without an answer record: refused when the app asks for it.
    const bare = opening(C1, C1, "00000000-0000-4000-8000-000000000000").map((e) =>
      e.type === "ask" ? { type: "ask" as const, answer: e.answer } : e,
    );
    await expect(
      appendEvents(db, childId, j1.id, 0, bare, NOW, { requireAttemptIds: true }),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    // The form stored with the answer record (by the server) must be the event's form.
    const a = await answerRow(childId, C1);
    await db.attempt.update({
      where: { id: a.id },
      data: { shown: { generatorKey: "other-form" } },
    });
    await expect(
      appendEvents(db, childId, j1.id, 0, opening(C1, C1, a.id), NOW, { requireAttemptIds: true }),
    ).rejects.toBeInstanceOf(AnswerOwnershipError);
    // Inside one transaction with the answer record: a refused journey update leaves no record.
    const before = await db.attempt.count({ where: { learnerProfileId: childId } });
    await expect(
      db.$transaction(async (tx) => {
        const made = await tx.attempt.create({
          data: { ...(await answerData(childId, C1)) },
        });
        await appendEventsIn(tx, childId, j1.id, 99, opening(C1, C1, made.id), NOW);
      }),
    ).rejects.toBeInstanceOf(JourneyChangedError);
    expect(await db.attempt.count({ where: { learnerProfileId: childId } })).toBe(before);
  });

  it("a memory check under way keeps its place: the next sitting finishes it first", async () => {
    const { childId } = await makeFamily("o8@example.com", "Oba");
    const run = madeUpJourney("immediate");
    const code = run.p.code!;
    const other = code === C1 ? C2 : C1;
    const a = await startLikely(childId, code);
    const b = await startLikely(childId, other);
    // Save journey A up to its first memory-check answer.
    const ev = run.events as StoredEvent[];
    let k = 0;
    for (; k < ev.length; k++) {
      const next = replay(code, rules, ev.slice(0, k)).next;
      if (next?.type === "ask" && next.purpose === "later-check") break;
    }
    expect(k).toBeLessThan(ev.length);
    await appendEvents(db, childId, a.id, 0, ev.slice(0, k + 1), NOW);
    expect(positionOf((await childJourney(db, childId, a.id))!).next).toMatchObject({
      type: "ask",
      purpose: "later-check",
    });
    // B has waited longer than A (set explicitly), but A's check is finished first.
    await db.skillJourney.update({
      where: { id: b.id },
      data: { updatedAt: new Date("2020-01-01T00:00:00Z") },
    });
    expect(
      pickJourney(
        [
          {
            id: b.id,
            nextDueOn: null,
            updatedAt: new Date("2020-01-01T00:00:00Z"),
            midCheck: false,
          },
        ],
        NOW,
      )!.id,
    ).toBe(b.id);
    expect((await nextSitting(db, childId, "FR6-ADDSUB", NOW))!.id).toBe(a.id);
  });

  it("a journey's answers are not check-up evidence any more (no double-counting)", async () => {
    const { childId } = await makeFamily("o3@example.com", "Oma");
    const j1 = await startLikely(childId, C1);
    const topicId = (await db.diagnosticSkill.findUniqueOrThrow({ where: { id: j1.skillId } }))
      .topicId;
    const a = await answerRow(childId, C2, new Date(NOW.getTime() + 3_600_000));
    const seen = async () =>
      (await checkupMixUps(db, childId, topicId)).find((f) => f.code === C2)?.times ?? 0;
    expect(await seen()).toBe(1);
    await appendEvents(db, childId, j1.id, 0, opening(C1, C2, a.id), NOW);
    expect(await seen()).toBe(0);
  });

  it("a sitting in one journey is practice history for the other open journey on the skill", async () => {
    const { childId } = await makeFamily("o4@example.com", "Oko");
    const j1 = await startLikely(childId, C1);
    const j2 = await startLikely(childId, C2);
    const ev = replayable(C1).events as StoredEvent[];
    const s = ev.findIndex((e) => e.type === "session");
    expect(s).toBeGreaterThanOrEqual(0);
    await appendEvents(db, childId, j1.id, 0, ev.slice(0, s + 1), NOW);
    let row = (await childJourney(db, childId, j2.id))!;
    expect(positionOf(row).events).toEqual([{ type: "elsewhere", day: 0 }]);
    expect(positionOf(row).trace.elsewhere).toEqual([0]);
    // Its own answers are untouched: none.
    expect(positionOf(row).trace.answers).toEqual([]);
    // At most one a day: another sitting the same day adds nothing.
    const s2 = ev.findIndex((e, i) => i > s && e.type === "session");
    await appendEvents(db, childId, j1.id, s + 1, ev.slice(s + 1, s2 + 1), NOW);
    row = (await childJourney(db, childId, j2.id))!;
    expect(row.eventCount).toBe(1);
    // A device that read the second journey before the addition must reload.
    await expect(
      appendEvents(db, childId, j2.id, 0, [{ type: "visit", day: 0 }], NOW),
    ).rejects.toBeInstanceOf(JourneyChangedError);
    // On a later day a new entry is added, and the second journey still continues normally.
    const later = new Date(NOW.getTime() + 2 * 86_400_000);
    const s3 = ev.findIndex((e, i) => i > s2 && e.type === "session");
    await appendEvents(db, childId, j1.id, s2 + 1, ev.slice(s2 + 1, s3 + 1), later);
    row = (await childJourney(db, childId, j2.id))!;
    expect(positionOf(row).trace.elsewhere).toEqual([0, 2]);
    const own = replayable(C2).events as StoredEvent[];
    await appendEvents(db, childId, j2.id, row.eventCount, own.slice(0, 6), later);
  });

  it("chooses one journey per sitting: a due memory check first, otherwise the longest waiting", async () => {
    const d = (x: string) => new Date(`${x}T00:00:00Z`);
    const today = d("2027-03-10");
    const j = (id: string, due: string | null, updated: string, midCheck = false) => ({
      id,
      nextDueOn: due ? d(due) : null,
      updatedAt: d(updated),
      midCheck,
    });
    // A memory check under way is finished before anything else, even a check that is due.
    expect(
      pickJourney([j("a", "2027-03-09", "2027-03-01"), j("b", null, "2027-03-08", true)], today)!
        .id,
    ).toBe("b");
    expect(
      pickJourney([j("a", null, "2027-03-01"), j("b", "2027-03-09", "2027-03-05")], today)!.id,
    ).toBe("b");
    expect(
      pickJourney([j("a", "2027-03-10", "2027-03-01"), j("b", "2027-03-08", "2027-03-05")], today)!
        .id,
    ).toBe("b");
    expect(pickJourney([j("a", null, "2027-03-04"), j("b", null, "2027-03-02")], today)!.id).toBe(
      "b",
    );
    // A check not yet due is waited for, not brought forward.
    expect(pickJourney([j("a", "2027-03-12", "2027-03-01")], today)).toBeNull();

    const { childId } = await makeFamily("o5@example.com", "Ona");
    const j1 = await startLikely(childId, C1);
    const j2 = await startLikely(childId, C2);
    expect((await nextSitting(db, childId, "FR6-ADDSUB", NOW))!.id).toBe(j1.id);
    await db.skillJourney.update({ where: { id: j1.id }, data: { mixUp: C1 } }); // touch
    expect((await nextSitting(db, childId, "FR6-ADDSUB", NOW))!.id).toBe(j2.id);
    expect(await nextSitting(db, childId, "FR6-MULT", NOW)).toBeNull();
  });

  it("the parent sees other journeys' sightings of a mix-up as history, apart from its evidence", async () => {
    const { parentId, childId } = await makeFamily("o6@example.com", "Odi");
    const j1 = await startLikely(childId, C1);
    await startLikely(childId, C2);
    const a = await answerRow(childId, C2);
    await appendEvents(db, childId, j1.id, 0, opening(C1, C2, a.id), NOW);
    const view = await parentJourneys(db, parentId, childId);
    const one = view.find((v) => v.mixUp === C1)!;
    const two = view.find((v) => v.mixUp === C2)!;
    expect(two.observations).toEqual([{ seenOn: a.answeredAt, kind: "history" }]);
    expect(two.answers).toEqual([]);
    expect(two.decisions).toEqual([]);
    // The answer is the first journey's (as an answer showing a different mix-up), and its own
    // observations never include its own answers.
    expect(one.answers[0].misconception).toBe(C2);
    expect(one.observations).toEqual([]);
  });
});

describe("family scoping, download and deletion", () => {
  it("another family can neither read nor add to a child's journey", async () => {
    const mine = await makeFamily("f@example.com", "Fay");
    const other = await makeFamily("g@example.com", "Gus");
    const { p, events } = madeUpJourney("immediate");
    const j = await startLikely(mine.childId, p.code!);
    await appendEvents(db, mine.childId, j.id, 0, events.slice(0, 20) as StoredEvent[], NOW);

    expect(await childJourney(db, other.childId, j.id)).toBeNull();
    await expect(
      appendEvents(db, other.childId, j.id, 20, events.slice(20, 21) as StoredEvent[], NOW),
    ).rejects.toThrow(JourneyNotFoundError);
    await expect(parentJourneys(db, other.parentId, mine.childId)).rejects.toThrow(
      ChildNotFoundError,
    );
    const own = await parentJourneys(db, mine.parentId, mine.childId);
    expect(own).toHaveLength(1);
    expect(own[0].skillCode).toBe("FR6-ADDSUB");
    expect(await parentJourneys(db, other.parentId, other.childId)).toEqual([]);
  });

  it("the parent's download includes the journey and its conclusions; deleting removes them", async () => {
    const { parentId, childId } = await makeFamily("h@example.com", "Hana");
    const { p, events, trace } = madeUpJourney("forgets");
    const j = await startLikely(childId, p.code!);
    await appendEvents(db, childId, j.id, 0, events as StoredEvent[], NOW);

    const data = await exportChildData(db, parentId, childId, NOW);
    expect(data.teachingJourneys).toHaveLength(1);
    const exported = data.teachingJourneys[0];
    expect(exported.skillCode).toBe("FR6-ADDSUB");
    expect((exported.events as unknown[]).length).toBe(events.length);
    expect(exported.decisions.map((d) => d.evidence)).toEqual(
      trace.decisions.map((d) => d.evidence),
    );
    expect(exported.episode).toBe(1);
    expect(exported.decisions.map((d) => d.laterCheck)).toEqual(
      trace.decisions.map((d) => d.check?.number ?? null),
    );
    // Nothing identifying in the record: no nickname, no typed answers.
    expect(JSON.stringify(exported)).not.toContain("Hana");

    // A second episode: both are downloaded, and deleting the child removes both.
    await checkup(childId, "FR6-ADDSUB", p.code!, [60, 60, 61]);
    const two = await startJourney(db, childId, "FR6-ADDSUB", p.code!, NOW);
    expect(two.episode).toBe(2);
    const both = await exportChildData(db, parentId, childId, NOW);
    expect(both.teachingJourneys.map((x) => x.episode)).toEqual([1, 2]);

    await deleteChild(db, parentId, childId, "Hana");
    expect(await db.skillJourney.count({ where: { id: { in: [j.id, two.id] } } })).toBe(0);
    expect(await db.learningDecision.count({ where: { journeyId: j.id } })).toBe(0);
  });
});

describe("the migration's safeguards", () => {
  it("a conclusion cannot be edited after it is written, but can be deleted", async () => {
    const { childId } = await makeFamily("i@example.com", "Ivy");
    const { p, events } = madeUpJourney("immediate");
    const j = await startLikely(childId, p.code!);
    await appendEvents(db, childId, j.id, 0, events as StoredEvent[], NOW);
    const d = await db.learningDecision.findFirstOrThrow({ where: { journeyId: j.id } });
    await expect(
      db.learningDecision.update({ where: { id: d.id }, data: { note: "changed" } }),
    ).rejects.toThrow();
    await db.learningDecision.delete({ where: { id: d.id } });
    expect(await db.learningDecision.count({ where: { id: d.id } })).toBe(0);
  });

  it("the stored count must match the record", async () => {
    const { childId } = await makeFamily("j@example.com", "Jo");
    const j = await startLikely(childId, "ADDS_TOPS_AND_BOTTOMS");
    await expect(
      db.skillJourney.update({ where: { id: j.id }, data: { eventCount: 3 } }),
    ).rejects.toThrow();
    await expect(
      db.skillJourney.update({ where: { id: j.id }, data: { events: {}, eventCount: 0 } }),
    ).rejects.toThrow();
  });
});
