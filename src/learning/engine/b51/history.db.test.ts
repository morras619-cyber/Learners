/**
 * A-B51-3 G6: the server reader of a child's history on one skill (b51/history.ts), in the
 * database, with made-up children only.
 *   - Deliveries are read from the journey's own record and its sittings: a lesson read with the
 *     child's answers after it is participation; a lesson read with no answer linked to it is
 *     exposure; a finished "another way" scene with a choice is participation.
 *   - A strategy delivered with participation in an episode ended by a request is failed, keyed
 *     child + skill + focus + strategy: a new journey id (episode 2) does not lift it. Exposure
 *     only is never failed.
 *   - Scoped by the learner: another child's journeys are never read, and a parent screen can
 *     read only its own family's child (another family reads as "not found").
 *   - Availability uses the sittings' own filters (drafts off: only approved content).
 * These tests show the rules hold; they say nothing about whether real children learn better.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { seedCurriculum } from "@/db/seed";
import { resetDb, testDb } from "@/db/test-helpers";
import { giveAccountConsent } from "@/lib/consent";
import { ChildNotFoundError, createChild } from "@/lib/learners";
import { resetConfigForTests } from "@/lib/config";
import { grade6Fractions } from "@/learning/packs/grade6-fractions";
import { drive } from "../replay";
import type { EngineEvent, EngineRequest } from "../types";
import type { StoredEvent } from "../store";
import { deliveredOf } from "@/learning/engine-regression/b51-slice1";
import { anotherWayFailed } from "./guard";
import { contentFor, failedOnSkill, familyTargetHistory, targetHistory } from "./history";
import { ANOTHER_WAY, EXPLANATION_A, EXPLANATION_B } from "./strategies";

const db = testDb();
const SKILL = "FR6-ADDSUB";
const MIX = "ADDS_TOPS_AND_BOTTOMS";
const START = new Date("2027-03-01T00:00:00Z");
const DAY = 86_400_000;
const RULES = grade6Fractions.rules; // v4.3, no entry questions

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

const skillRow = () =>
  db.diagnosticSkill.findFirstOrThrow({ where: { code: SKILL }, orderBy: { createdAt: "desc" } });

/** A made-up child who comes every day and gets everything wrong: v4.3 refers after A and B. */
function wrongChild() {
  let day = -1;
  return (req: EngineRequest): EngineEvent => {
    if (req.type === "visit") return { type: "visit", day: ++day };
    if (req.type === "session") return { type: "session" };
    if (req.type === "help-again") return { type: "help-again", correct: false };
    return {
      type: "ask",
      answer: {
        correct: false,
        notSure: false,
        misconception: MIX,
        form: "f",
        category: "procedural",
      },
    };
  };
}

/**
 * Stores a journey and its sittings: one completed journey sitting per visit, each answer an
 * answer record of that sitting, linked from the journey's events (`link`), or not linked.
 */
async function storeJourney(
  learnerId: string,
  o: {
    episode: number;
    link: boolean;
    previousJourneyId?: string | null;
    cut?: number;
    /** The question every answer is on (default: one of the journey's own skill). */
    question?: { skill: string; form: string };
  },
) {
  const skill = await skillRow();
  const item = await db.diagnosticItem.findFirstOrThrow({
    where: o.question
      ? { generatorKey: o.question.form, skill: { code: o.question.skill } }
      : { skillId: skill.id },
  });
  const all = drive(MIX, RULES, wrongChild()).events;
  const events = all.slice(0, o.cut ?? all.length);
  const startedOn = new Date(START.getTime() + (o.episode - 1) * 60 * DAY);
  const journey = await db.skillJourney.create({
    data: {
      learnerProfileId: learnerId,
      skillId: skill.id,
      packKey: grade6Fractions.key,
      rulesVersion: RULES.version,
      poolVersion: grade6Fractions.poolVersion,
      basis: "misconception",
      mixUp: MIX,
      episode: o.episode,
      previousJourneyId: o.previousJourneyId ?? null,
      startedOn,
      open: o.cut ? true : null,
      finishedAt: o.cut ? null : new Date(startedOn.getTime() + 30 * DAY),
      phase: o.cut ? "practising" : "finished",
    },
  });
  const stored: StoredEvent[] = [];
  let session: { id: string } | null = null;
  let index = 0;
  for (const ev of events) {
    if (ev.type === "visit") {
      session = await db.practiceSession.create({
        data: {
          learnerProfileId: learnerId,
          topicId: skill.topicId,
          kind: "journey",
          skillId: skill.id,
          startedAt: new Date(startedOn.getTime() + ev.day * DAY + 8 * 3600_000),
          completedAt: new Date(startedOn.getTime() + ev.day * DAY + 9 * 3600_000),
          plan: { journeyId: journey.id, items: [], shownKeys: [] },
        },
      });
      index = 0;
    }
    if (ev.type === "ask" && session) {
      const a = await db.attempt.create({
        data: {
          practiceSessionId: session.id,
          learnerProfileId: learnerId,
          objectiveId: item.objectiveId,
          questionIndex: index++,
          shown: {},
          answerGiven: "1",
          isCorrect: ev.answer.correct,
          diagnosticItemId: item.id,
          skillId: item.skillId,
          category: item.category,
          skillJourneyId: journey.id,
        },
      });
      stored.push(o.link ? { ...ev, attemptId: a.id } : ev);
    } else stored.push(ev);
  }
  await db.skillJourney.update({
    where: { id: journey.id },
    data: { events: stored, eventCount: stored.length },
  });
  return { journey, skill, startedOn };
}

/** An "another way" scene sitting on a journey day: finished, with or without a choice. */
async function sceneSitting(
  learnerId: string,
  j: { journey: { id: string }; skill: { id: string; topicId: string }; startedOn: Date },
  day: number,
  choice: boolean,
) {
  await db.practiceSession.create({
    data: {
      learnerProfileId: learnerId,
      topicId: j.skill.topicId,
      kind: "journey",
      skillId: j.skill.id,
      startedAt: new Date(j.startedOn.getTime() + day * DAY + 10 * 3600_000),
      completedAt: new Date(j.startedOn.getTime() + day * DAY + 11 * 3600_000),
      plan: {
        journeyId: j.journey.id,
        items: [],
        shownKeys: [],
        scene: {
          why: "another-way",
          difficultyId: "FR-001",
          lessonId: "x",
          revision: "1",
          frameId: "end",
          steps: [
            { frameId: "a", choiceId: null },
            { frameId: "b", choiceId: choice ? "c1" : null },
          ],
          done: true,
        },
      },
    },
  });
}

beforeAll(async () => {
  await resetDb(db);
  await seedCurriculum(db);
});
beforeEach(async () => {
  await db.learnerProfile.deleteMany();
  await db.user.deleteMany();
  process.env.TEACHING_ENGINE = "true";
  process.env.ALLOW_DRAFT_CONTENT = "true";
  resetConfigForTests();
});
afterEach(() => {
  delete process.env.TEACHING_ENGINE;
  delete process.env.ALLOW_DRAFT_CONTENT;
  resetConfigForTests();
});
afterAll(() => db.$disconnect());

describe("targetHistory: deliveries and failed strategies", () => {
  it("lessons read with answers are participation; the request fails them, across a new journey id", async () => {
    const { childId } = await makeFamily("a@example.com", "Ana");
    const first = await storeJourney(childId, { episode: 1, link: true });
    await sceneSitting(childId, first, 10, true);
    const h = await targetHistory(db, childId, first.skill.id);
    expect(h.notObservable).toEqual([]);
    expect(h.episodes).toHaveLength(1);
    const [e] = h.episodes;
    expect(e).toMatchObject({ skill: SKILL, focus: MIX, episode: 1, journeyId: first.journey.id });
    const lessons = e.deliveries.filter((d) => d.strategy !== ANOTHER_WAY);
    expect(lessons.map((d) => d.strategy)).toEqual(
      expect.arrayContaining([EXPLANATION_A, EXPLANATION_B]),
    );
    for (const d of lessons) {
      expect(d.level).toBe("participation");
      expect(d.sessionId).not.toBeNull();
    }
    expect(e.deliveries.find((d) => d.strategy === ANOTHER_WAY)?.level).toBe("participation");
    expect(e.failurePoints.map((f) => f.kind)).toEqual(["request"]);
    expect(e.confirmed).toEqual([]);

    const { failed } = await failedOnSkill(db, childId, first.skill.id);
    expect(failed.map((f) => f.strategy).sort()).toEqual(
      [ANOTHER_WAY, EXPLANATION_A, EXPLANATION_B].sort(),
    );
    for (const f of failed) expect(f.key).not.toContain(first.journey.id);

    // Episode 2: a new journey id, under way, nothing confirmed. Still failed.
    await storeJourney(childId, {
      episode: 2,
      link: true,
      previousJourneyId: first.journey.id,
      cut: 3,
    });
    const again = await failedOnSkill(db, childId, first.skill.id);
    expect(again.history.episodes.map((x) => x.episode)).toEqual([1, 2]);
    expect(again.failed.map((f) => f.key).sort()).toEqual(failed.map((f) => f.key).sort());
  });

  // Founder decision OQ343 (FD-0085): a question of a related skill counts as taking part when
  // it serves what is being taught: here adding fractions, ADDS_TOPS_AND_BOTTOMS
  // (Zinzi's demonstration: her second explanation was followed by mixed-number sums only).
  it("OQ343: answers on a related question that can show the mix-up being taught are participation", async () => {
    const { childId } = await makeFamily("rel@example.com", "Rea");
    const j = await storeJourney(childId, {
      episode: 1,
      link: true,
      question: { skill: "FR6-MIXED", form: "mixed-add-sub" },
    });
    const { failed, history } = await failedOnSkill(db, childId, j.skill.id);
    for (const d of history.episodes[0].deliveries) expect(d.level).toBe("participation");
    // So failed-strategy protection now protects this child too; still no mastery from it.
    expect(failed.map((f) => f.strategy).sort()).toEqual([EXPLANATION_A, EXPLANATION_B].sort());
    expect(history.episodes[0].confirmed).toEqual([]);
  });

  it.each([
    ["an unrelated skill (a fraction of an amount)", "FR6-OF", "of-story"],
    [
      "the related skill, but a question that cannot show this mix-up",
      "FR6-MIXED",
      "mixed-compare",
    ],
    ["another mix-up's question kind", "FR6-EQUIV", "equiv-missing"],
  ])(
    "OQ343 control: %s is not participation, whatever the journey asked",
    async (_, skill, form) => {
      const { childId } = await makeFamily("unrel@example.com", "Una");
      const j = await storeJourney(childId, { episode: 1, link: true, question: { skill, form } });
      const { failed, history } = await failedOnSkill(db, childId, j.skill.id);
      for (const d of history.episodes[0].deliveries) expect(d.level).toBe("exposure");
      expect(failed).toEqual([]);
    },
  );

  it("exposure only (no answer linked, a scene with no choice) is never failed", async () => {
    const { childId } = await makeFamily("b@example.com", "Ben");
    const j = await storeJourney(childId, { episode: 1, link: false });
    await sceneSitting(childId, j, 10, false);
    const { failed, history } = await failedOnSkill(db, childId, j.skill.id);
    const [e] = history.episodes;
    expect(e.failurePoints.map((f) => f.kind)).toEqual(["request"]);
    expect(e.deliveries.length).toBeGreaterThan(0);
    for (const d of e.deliveries) expect(d.level).toBe("exposure");
    expect(failed).toEqual([]);
  });

  it("a lesson asked for and not read is offered, never failed", async () => {
    const { childId } = await makeFamily("c@example.com", "Cara");
    const all = drive(MIX, RULES, wrongChild()).events;
    const cut = all.findIndex((ev) => ev.type === "session");
    const j = await storeJourney(childId, { episode: 1, link: true, cut });
    const h = await targetHistory(db, childId, j.skill.id);
    expect(h.episodes[0].deliveries).toEqual([
      expect.objectContaining({ strategy: EXPLANATION_A, level: "offered", sessionId: null }),
    ]);
    expect(h.episodes[0].failurePoints).toEqual([]);
  });
});

describe("levels agree with the A-B51-2 oracle's reader (deliveredOf, read-only)", () => {
  /** Strategy and level of each delivery, in a stable order, from both readers. */
  const mine = async (childId: string, skillId: string) =>
    (await targetHistory(db, childId, skillId)).episodes
      .flatMap((e) => e.deliveries.map((d) => `${d.strategy} ${d.level}`))
      .sort();
  const theirs = async (journeyId: string) => {
    const row = await db.skillJourney.findUniqueOrThrow({ where: { id: journeyId } });
    const r = await deliveredOf(db, row);
    expect(r.unreplayed).toBe(0);
    return r.delivered.map((d) => `${d.strategy} ${d.level}`).sort();
  };

  it("linked answers, unlinked answers, a sitting left part-way, scenes with and without a choice, a lesson offered", async () => {
    const levels = new Set<string>();
    // Lessons read with answers linked: participation; a scene finished with a choice.
    const a = await makeFamily("o1@example.com", "Ola");
    const ja = await storeJourney(a.childId, { episode: 1, link: true });
    await sceneSitting(a.childId, ja, 10, true);
    // No answer linked: exposure; a scene with no choice.
    const b = await makeFamily("o2@example.com", "Pim");
    const jb = await storeJourney(b.childId, { episode: 1, link: false });
    await sceneSitting(b.childId, jb, 10, false);
    // The sitting a lesson was read in left part-way (answers in it, never completed): exposure.
    const c = await makeFamily("o3@example.com", "Rae");
    const jc = await storeJourney(c.childId, { episode: 1, link: true });
    const firstRead = (await db.skillJourney.findUniqueOrThrow({ where: { id: jc.journey.id } }))
      .events as StoredEvent[];
    const at = firstRead.findIndex((e) => e.type === "session");
    const answer = firstRead.slice(at).find((e) => e.type === "ask" && !!e.attemptId);
    const attempt = await db.attempt.findUniqueOrThrow({
      where: { id: (answer as { attemptId: string }).attemptId },
    });
    await db.practiceSession.update({
      where: { id: attempt.practiceSessionId },
      data: { completedAt: null },
    });
    // A lesson asked for, not read: offered.
    const d = await makeFamily("o4@example.com", "Sol");
    const all = drive(MIX, RULES, wrongChild()).events;
    const jd = await storeJourney(d.childId, {
      episode: 1,
      link: true,
      cut: all.findIndex((ev) => ev.type === "session"),
    });
    for (const [kid, j] of [
      [a, ja],
      [b, jb],
      [c, jc],
      [d, jd],
    ] as const) {
      const m = await mine(kid.childId, j.skill.id);
      expect(m.length).toBeGreaterThan(0);
      expect(m).toEqual(await theirs(j.journey.id));
      for (const x of m) levels.add(x.split(" ")[1]);
    }
    // Part-way: the first lesson is exposure on both sides, the later ones participation.
    expect(await mine(c.childId, jc.skill.id)).toContain(`${EXPLANATION_A} exposure`);
    // Never vacuous: every level was compared.
    expect([...levels].sort()).toEqual(["exposure", "offered", "participation"]);
  });
});

describe("scoping (CLAUDE.md: every learner-data query is scoped)", () => {
  it("never reads another child's journeys, and another family reads as not found", async () => {
    const a = await makeFamily("p1@example.com", "Ana");
    const b = await makeFamily("p2@example.com", "Ben");
    const ja = await storeJourney(a.childId, { episode: 1, link: true });
    const jb = await storeJourney(b.childId, { episode: 1, link: true });
    await sceneSitting(b.childId, jb, 10, true);

    const ha = await targetHistory(db, a.childId, ja.skill.id);
    expect(ha.episodes.map((e) => e.journeyId)).toEqual([ja.journey.id]);
    // B's another-way sitting is B's alone.
    expect(ha.episodes[0].deliveries.some((d) => d.strategy === ANOTHER_WAY)).toBe(false);
    const hb = await targetHistory(db, b.childId, jb.skill.id);
    expect(hb.episodes.map((e) => e.journeyId)).toEqual([jb.journey.id]);

    // A parent screen: only the parent's own child.
    const own = await familyTargetHistory(db, a.parentId, a.childId, ja.skill.id);
    expect(own.episodes.map((e) => e.journeyId)).toEqual([ja.journey.id]);
    await expect(
      familyTargetHistory(db, a.parentId, b.childId, jb.skill.id),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    await expect(
      familyTargetHistory(db, b.parentId, a.childId, ja.skill.id),
    ).rejects.toBeInstanceOf(ChildNotFoundError);
    // A made-up id reads as an empty history for no one (never another child's).
    const none = await targetHistory(db, "00000000-0000-4000-8000-000000000000", ja.skill.id);
    expect(none.episodes).toEqual([]);
  });
});

describe("contentFor: the sittings' own content filters", () => {
  it("drafts allowed: the draft lessons count; drafts off: only approved content", async () => {
    const { childId } = await makeFamily("d@example.com", "Dee");
    const skill = await skillRow();
    const on = await contentFor(db, childId, skill.id, MIX);
    expect(on).toMatchObject({ lesson1: true, lesson2: true });
    process.env.ALLOW_DRAFT_CONTENT = "false";
    resetConfigForTests();
    const approved = await db.skillLesson.count({
      where: { skillId: skill.id, status: "approved" },
    });
    const off = await contentFor(db, childId, skill.id, MIX);
    if (approved === 0) expect(off).toMatchObject({ lesson1: false, lesson2: false });
    // Every scene is a draft today (scenes.ts): none is released with drafts off.
    expect(off?.anotherScene).toBe(false);
    expect(await contentFor(db, "00000000-0000-4000-8000-000000000000", skill.id, MIX)).toBeNull();
  });
});

describe("anotherWayFailed: early help's guard (review N5)", () => {
  it('failed for this focus: no "another way"; failed for another focus: still allowed', async () => {
    const { childId } = await makeFamily("aw@example.com", "Tia");
    const j = await storeJourney(childId, { episode: 1, link: true });
    await sceneSitting(childId, j, 10, true);
    const { failed } = await failedOnSkill(db, childId, j.skill.id);
    expect(failed.map((f) => f.strategy)).toContain(ANOTHER_WAY);
    expect(await anotherWayFailed(db, childId, { skillId: j.skill.id, mixUp: MIX })).toBe(true);
    expect(
      await anotherWayFailed(db, childId, { skillId: j.skill.id, mixUp: "NO_COMMON_DENOMINATOR" }),
    ).toBe(false);
    expect(await anotherWayFailed(db, childId, { skillId: j.skill.id, mixUp: null })).toBe(false);
    // Exposure only (a scene with no choice) never fails it.
    const other = await makeFamily("aw2@example.com", "Uma");
    const k = await storeJourney(other.childId, { episode: 1, link: true });
    await sceneSitting(other.childId, k, 10, false);
    expect(await anotherWayFailed(db, other.childId, { skillId: k.skill.id, mixUp: MIX })).toBe(
      false,
    );
  });
});
